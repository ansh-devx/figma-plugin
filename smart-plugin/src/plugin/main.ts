import { BrandConfig, SCREEN_GROUPS } from './types';

figma.showUI(__html__, { width: 420, height: 640, themeColors: true });

// ─── Helpers ────────────────────────────────────────────────

function hexToRGBA(hex: string): RGBA {
  const c = hex.replace('#', '');
  return {
    r: parseInt(c.slice(0, 2), 16) / 255,
    g: parseInt(c.slice(2, 4), 16) / 255,
    b: parseInt(c.slice(4, 6), 16) / 255,
    a: 1,
  };
}

function brightness(c: RGBA): number {
  return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
}

function contrastColor(hex: string): RGBA {
  return brightness(hexToRGBA(hex)) > 0.5
    ? { r: 0.075, g: 0.075, b: 0.075, a: 1 }
    : { r: 1, g: 1, b: 1, a: 1 };
}

function progress(step: string, done = false) {
  figma.ui.postMessage({ type: 'progress', step, done });
}

function parsePrice(priceStr: string): number {
  return parseFloat(priceStr.replace(/[^0-9.]/g, '')) || 0;
}

function formatPrice(amount: number): string {
  if (amount === 0) return '₹0.00';
  const isInt = Number.isInteger(amount);
  const [intPart, decPart] = (isInt ? amount.toString() : amount.toFixed(2)).split('.');
  const formatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return '₹' + formatted + (decPart ? '.' + decPart : '');
}

/** Load all fonts used by a text node (handles mixed fonts) */
async function loadFontsForNode(node: TextNode): Promise<void> {
  const font = node.fontName;
  if (font !== figma.mixed) {
    await figma.loadFontAsync(font);
    return;
  }
  const fonts = new Set<string>();
  const len = node.characters.length;
  for (let i = 0; i < len; i++) {
    const f = node.getRangeFontName(i, i + 1);
    if (f !== figma.mixed) fonts.add(JSON.stringify(f));
  }
  await Promise.all([...fonts].map(f => figma.loadFontAsync(JSON.parse(f))));
}

/** Safely update a text node's characters with font loading */
async function safeSetText(node: TextNode, text: string): Promise<boolean> {
  try {
    await loadFontsForNode(node);
    node.characters = text;
    return true;
  } catch {
    return false;
  }
}

// ─── Template detection ─────────────────────────────────────

function findTemplatePage(): PageNode | null {
  const names = ['figma-test-UI', 'New', 'UI', 'Base Template', 'Template'];
  for (const name of names) {
    const page = figma.root.children.find(p => p.name === name);
    if (page) return page;
  }
  let best: PageNode | null = null;
  let bestCount = 0;
  for (const page of figma.root.children) {
    if (page.children.length > bestCount) {
      bestCount = page.children.length;
      best = page;
    }
  }
  return best;
}

/** Mix a color with white to create a light tint */
function lightTint(hex: string, amount: number = 0.08): RGB {
  const c = hexToRGBA(hex);
  return {
    r: c.r * amount + 1 * (1 - amount),
    g: c.g * amount + 1 * (1 - amount),
    b: c.b * amount + 1 * (1 - amount),
  };
}

function hexToRGB(hex: string): RGB {
  const c = hex.replace('#', '');
  return {
    r: parseInt(c.slice(0, 2), 16) / 255,
    g: parseInt(c.slice(2, 4), 16) / 255,
    b: parseInt(c.slice(4, 6), 16) / 255,
  };
}

// ─── Apply brand ────────────────────────────────────────────

async function applyBrand(
  config: BrandConfig,
  logoData: number[] | null,
  productImages: (number[] | null)[],
) {
  const templatePage = findTemplatePage();
  if (!templatePage) throw new Error('No template page found.');

  // ── 1. Update paint styles (affects all pages instantly) ──
  progress('Updating brand colors…');
  let stylesUpdated = 0;

  const styleMap: Record<string, RGB> = {
    'Brand/Primary':     hexToRGB(config.colors.primary),
    'Brand/Secondary':   hexToRGB(config.colors.accent),
    'Brand/Yellow BG':   lightTint(config.colors.primary, 0.08),
    'Neutral/Text':      hexToRGB(config.colors.text),
    'Neutral/Text Light': hexToRGB(config.colors.text),
    'Neutral/White':     hexToRGB(config.colors.bg),
  };

  for (const style of figma.getLocalPaintStyles()) {
    const target = styleMap[style.name];
    if (target) {
      style.paints = [{ type: 'SOLID', color: target, opacity: 1 }];
      stylesUpdated++;
    }
  }

  // Also update variables if a Brand collection exists
  const collection = figma.variables.getLocalVariableCollections().find(c => c.name === 'Brand') || null;
  if (collection) {
    const modeId = collection.modes[0].modeId;
    for (const v of figma.variables.getLocalVariables('COLOR')) {
      if (v.variableCollectionId !== collection.id) continue;
      switch (v.name) {
        case 'brand/primary':      v.setValueForMode(modeId, hexToRGBA(config.colors.primary)); break;
        case 'brand/primary-text': v.setValueForMode(modeId, contrastColor(config.colors.primary)); break;
        case 'brand/accent':       v.setValueForMode(modeId, hexToRGBA(config.colors.accent)); break;
        case 'brand/accent-text':  v.setValueForMode(modeId, contrastColor(config.colors.accent)); break;
        case 'brand/text':         v.setValueForMode(modeId, hexToRGBA(config.colors.text)); break;
        case 'brand/bg':           v.setValueForMode(modeId, hexToRGBA(config.colors.bg)); break;
      }
    }
    for (const v of figma.variables.getLocalVariables('STRING')) {
      if (v.variableCollectionId !== collection.id) continue;
      if (v.name === 'brand/store-name') v.setValueForMode(modeId, config.storeName);
    }
  }

  progress(`Updated ${stylesUpdated} paint styles${collection ? ' + variables' : ''}`);

  // ── 2. Duplicate page ──
  progress('Duplicating template page…');
  const newPage = templatePage.clone();
  newPage.name = `${config.storeName} POS`;

  // ── 3. Remove hidden screens ──
  progress('Removing hidden screens…');
  let removed = 0;
  const hiddenLabels = new Set<string>();

  for (const [key, enabled] of Object.entries(config.screens)) {
    if (enabled) continue;
    const group = SCREEN_GROUPS[key];
    if (!group) continue;
    hiddenLabels.add(group.label.toLowerCase());
    for (const frameName of group.frames) {
      for (const child of [...newPage.children]) {
        if (child.name.startsWith(frameName)) {
          child.remove();
          removed++;
        }
      }
    }
  }

  for (const child of [...newPage.children]) {
    if (child.type !== 'FRAME') continue;
    const frame = child as FrameNode;
    if (frame.children.length === 1 && frame.children[0].type === 'TEXT') {
      const text = (frame.children[0] as TextNode).characters?.toLowerCase();
      if (text && hiddenLabels.has(text)) {
        frame.remove();
        removed++;
      }
    }
  }
  if (removed > 0) progress(`Removed ${removed} hidden frames`);

  // ── 4. Replace logos ──
  if (logoData) {
    const logoImage = figma.createImage(new Uint8Array(logoData));
    const logoFill: ImagePaint = { type: 'IMAGE', scaleMode: 'FIT', imageHash: logoImage.hash };
    const logoNodes = newPage.findAll(n => n.name === 'Brand Logo');
    for (const node of logoNodes) {
      if ('fills' in node) (node as GeometryMixin).fills = [logoFill];
    }
    progress(`Replaced ${logoNodes.length} logos`);
  } else {
    progress('Logo download failed — skipped');
  }

  // ── 5. Replace product images ──
  const products = config.products || [];

  if (productImages.some(Boolean)) {
    progress('Replacing product images…');
    let count = 0;
    const IMAGES_PER_CARD = 3;

    // Create Figma image objects: first are product images, then PDP images
    // productImages layout: [product0, product1, ..., productN, pdpImg0, pdpImg1, ...]
    const numProducts = Math.min(products.length, 8);
    const productImgObjects = productImages.slice(0, numProducts).map(data =>
      data ? figma.createImage(new Uint8Array(data)) : null
    );
    const pdpImgObjects = productImages.slice(numProducts).map(data =>
      data ? figma.createImage(new Uint8Array(data)) : null
    );

    // Product grid: find ALL product-image-N nodes, cycle through products
    const allGridNodes = newPage.findAll(n => /^product-image-\d+$/.test(n.name));
    const validProductImgs = productImgObjects.filter(Boolean) as Image[];

    if (validProductImgs.length > 0) {
      for (const node of allGridNodes) {
        const match = node.name.match(/^product-image-(\d+)$/);
        if (!match || !('fills' in node)) continue;
        const num = parseInt(match[1]);
        const cardIdx = Math.floor((num - 1) / IMAGES_PER_CARD);
        const productIdx = cardIdx % validProductImgs.length;
        const img = validProductImgs[productIdx];
        (node as GeometryMixin).fills = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: img.hash }];
        count++;
      }
    }

    // PDP + Cart: "Product Image" nodes → cycle through PDP images (or first product)
    const genericImgNodes = newPage.findAll(n => n.name === 'Product Image');
    // Use PDP-specific images if available, otherwise fall back to first product image
    const pdpValidImgs = pdpImgObjects.filter(Boolean) as Image[];
    const pdpImages = pdpValidImgs.length > 0 ? pdpValidImgs : validProductImgs.slice(0, 1);

    if (pdpImages.length > 0) {
      for (let i = 0; i < genericImgNodes.length; i++) {
        const node = genericImgNodes[i];
        if (!('fills' in node)) continue;
        const img = pdpImages[i % pdpImages.length];
        (node as GeometryMixin).fills = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: img.hash }];
        count++;
      }
    }

    progress(`Replaced ${count} images (${allGridNodes.length} grid, ${genericImgNodes.length} PDP)`);
  }

  // ── 6. Update product text ──
  if (products.length > 0) {
    progress('Updating product text…');
    let updated = 0;
    let failed = 0;

    // 6a. Product grid: Product Name, Vendor Name, Product Price
    const productNameNodes = newPage.findAll(n => n.name === 'Product Name' && n.type === 'TEXT') as TextNode[];
    const vendorNameNodes = newPage.findAll(n => n.name === 'Vendor Name' && n.type === 'TEXT') as TextNode[];
    const productPriceNodes = newPage.findAll(n => n.name === 'Product Price' && n.type === 'TEXT') as TextNode[];

    for (let i = 0; i < productNameNodes.length; i++) {
      const p = products[i % products.length];
      if (await safeSetText(productNameNodes[i], p.name)) updated++; else failed++;
    }
    for (let i = 0; i < vendorNameNodes.length; i++) {
      const p = products[i % products.length];
      if (await safeSetText(vendorNameNodes[i], p.vendor || config.storeName)) updated++; else failed++;
    }
    for (let i = 0; i < productPriceNodes.length; i++) {
      const p = products[i % products.length];
      if (await safeSetText(productPriceNodes[i], p.price)) updated++; else failed++;
    }

    // 6b. Cart item: Product name (lowercase n) and Price
    const cartNameNodes = newPage.findAll(n => n.name === 'Product name' && n.type === 'TEXT') as TextNode[];
    for (const node of cartNameNodes) {
      if (await safeSetText(node, products[0].name)) updated++; else failed++;
    }
    const cartPriceNodes = newPage.findAll(n => n.name === 'Price' && n.type === 'TEXT') as TextNode[];
    for (const node of cartPriceNodes) {
      if (await safeSetText(node, products[0].price)) updated++; else failed++;
    }

    // 6c. PDP pricing
    const firstPrice = products[0].price;
    const priceNum = parsePrice(firstPrice);

    for (const node of newPage.findAll(n => n.name === 'Single Item Price' && n.type === 'TEXT') as TextNode[]) {
      if (await safeSetText(node, firstPrice)) updated++; else failed++;
    }
    for (const node of newPage.findAll(n => n.name === 'Product price' && n.type === 'TEXT') as TextNode[]) {
      if (await safeSetText(node, formatPrice(priceNum))) updated++; else failed++;
    }

    // 6d. Bill summary
    for (const node of newPage.findAll(n => n.name === 'Total price' && n.type === 'TEXT') as TextNode[]) {
      if (await safeSetText(node, formatPrice(priceNum))) updated++; else failed++;
    }
    for (const node of newPage.findAll(n => n.name === 'Tax price' && n.type === 'TEXT') as TextNode[]) {
      if (await safeSetText(node, formatPrice(0))) updated++; else failed++;
    }
    for (const node of newPage.findAll(n => n.name === 'Shopify coupon price' && n.type === 'TEXT') as TextNode[]) {
      if (await safeSetText(node, formatPrice(0))) updated++; else failed++;
    }
    for (const node of newPage.findAll(n => n.name === 'Store coupon price' && n.type === 'TEXT') as TextNode[]) {
      if (await safeSetText(node, formatPrice(0))) updated++; else failed++;
    }
    for (const node of newPage.findAll(n => n.name === 'Amount payable value' && n.type === 'TEXT') as TextNode[]) {
      if (await safeSetText(node, formatPrice(priceNum))) updated++; else failed++;
    }

    progress(`Text: ${updated} updated, ${failed} failed | Names: ${productNameNodes.length}, Vendors: ${vendorNameNodes.length}, Prices: ${productPriceNodes.length}`);
  }

  // ── 7. Update store names ──
  const storeNameNodes = newPage.findAll(n => n.name === 'store-name' && n.type === 'TEXT') as TextNode[];
  if (storeNameNodes.length > 0) {
    let count = 0;
    for (const node of storeNameNodes) {
      if (await safeSetText(node, config.storeName)) count++;
    }
    progress(`Updated ${count}/${storeNameNodes.length} store names`);
  }

  // ── 8. Switch to new page ──
  figma.currentPage = newPage;
  progress('Done!', true);
  figma.ui.postMessage({ type: 'done', pageName: newPage.name });
}

// ─── Message handler ────────────────────────────────────────

figma.ui.onmessage = async (msg: any) => {
  switch (msg.type) {
    case 'cancel':
      figma.closePlugin();
      break;

    case 'save-api-key':
      await figma.clientStorage.setAsync('ai-api-key', msg.key);
      await figma.clientStorage.setAsync('ai-provider', msg.provider || 'anthropic');
      figma.ui.postMessage({ type: 'api-key', key: msg.key, provider: msg.provider || 'anthropic' });
      break;

    case 'get-api-key':
      const key = await figma.clientStorage.getAsync('ai-api-key');
      const provider = await figma.clientStorage.getAsync('ai-provider');
      figma.ui.postMessage({ type: 'api-key', key: key || null, provider: provider || 'anthropic' });
      break;

    case 'check-template':
      const page = findTemplatePage();
      const coll = findBrandCollection();
      figma.ui.postMessage({
        type: 'template-status',
        ready: !!(page && coll),
        pageName: page?.name || null,
      });
      break;

    case 'apply':
      try {
        await applyBrand(msg.config, msg.logoData, msg.productImages);
      } catch (e: any) {
        figma.ui.postMessage({ type: 'error', message: e.message || String(e) });
      }
      break;
  }
};
