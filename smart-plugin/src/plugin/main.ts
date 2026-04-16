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

function hexToRGB(hex: string): RGB {
  const c = hex.replace('#', '');
  return {
    r: parseInt(c.slice(0, 2), 16) / 255,
    g: parseInt(c.slice(2, 4), 16) / 255,
    b: parseInt(c.slice(4, 6), 16) / 255,
  };
}

function rgbToHex(c: RGB): string {
  const r = Math.round(c.r * 255).toString(16).padStart(2, '0');
  const g = Math.round(c.g * 255).toString(16).padStart(2, '0');
  const b = Math.round(c.b * 255).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

function colorsMatch(a: RGB, b: RGB, tol = 0.06): boolean {
  return Math.abs(a.r - b.r) < tol
    && Math.abs(a.g - b.g) < tol
    && Math.abs(a.b - b.b) < tol;
}

function brightness(c: RGB | RGBA): number {
  return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
}

function isGrayOrWhiteOrBlack(c: RGB): boolean {
  return Math.max(Math.abs(c.r - c.g), Math.abs(c.g - c.b), Math.abs(c.r - c.b)) < 0.08;
}

function contrastColor(hex: string): RGBA {
  return brightness(hexToRGBA(hex)) > 0.5
    ? { r: 0.075, g: 0.075, b: 0.075, a: 1 }
    : { r: 1, g: 1, b: 1, a: 1 };
}

function contrastText(hex: string): RGB {
  return brightness(hexToRGBA(hex)) > 0.5
    ? { r: 0.075, g: 0.075, b: 0.075 }
    : { r: 1, g: 1, b: 1 };
}

function makeSolidPaint(color: RGB, opacity?: number): SolidPaint {
  return {
    type: 'SOLID',
    color: { r: color.r, g: color.g, b: color.b },
    opacity: opacity !== undefined ? opacity : 1,
    visible: true,
  };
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

/** Mix a color with white to create a light tint */
function lightTint(hex: string, amount: number = 0.08): RGB {
  const c = hexToRGBA(hex);
  return {
    r: c.r * amount + 1 * (1 - amount),
    g: c.g * amount + 1 * (1 - amount),
    b: c.b * amount + 1 * (1 - amount),
  };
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
  const names = ['figma-test-UI', 'New', 'New 2', 'UI', 'Base Template', 'Template'];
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

function findBrandCollection(): VariableCollection | null {
  return figma.variables.getLocalVariableCollections().find(c => c.name === 'Brand') || null;
}

// ─── COLOR SWEEP: Detect unbound old colors ─────────────────
// Scan the template page BEFORE duplication to find the most common
// non-neutral, non-variable-bound solid fill colors. These represent
// the "old" brand colors (e.g. Astrotalk yellows/golds).

function detectUnboundColors(page: PageNode): RGB[] {
  const brandCollectionId = findBrandCollection()?.id;
  const counts = new Map<string, { count: number; color: RGB }>();

  // Sample first 8 frames for speed
  const frames = page.children.slice(0, 8);
  for (const frame of frames) {
    if (!('findAll' in frame)) continue;
    for (const node of (frame as FrameNode).findAll()) {
      if (!('fills' in node)) continue;
      const fills = (node as any).fills;
      if (!fills || typeof fills === 'symbol' || !Array.isArray(fills)) continue;

      for (const f of fills) {
        if (f.type !== 'SOLID' || f.visible === false) continue;

        // Skip variable-bound fills — they're already handled
        if (f.boundVariables && f.boundVariables.color && brandCollectionId) {
          try {
            const v = figma.variables.getVariableById(f.boundVariables.color.id);
            if (v && v.variableCollectionId === brandCollectionId) continue;
          } catch { /* not found, proceed */ }
        }

        const c = f.color as RGB;
        if (isGrayOrWhiteOrBlack(c)) continue;
        if (brightness(c) > 0.97) continue; // skip near-white

        const hex = rgbToHex(c);
        const entry = counts.get(hex);
        if (entry) entry.count++;
        else counts.set(hex, { count: 1, color: c });
      }
    }
  }

  const sorted = [...counts.entries()].sort((a, b) => b[1].count - a[1].count);
  const top = sorted.slice(0, 8).map(([hex, e]) => `${hex}(${e.count})`).join(', ');
  progress(`Detected unbound colors: ${top}`);

  return sorted.slice(0, 6).map(([, e]) => e.color);
}

// ─── COLOR SWEEP: Swap all fills and strokes ────────────────

function swapColors(page: PageNode, unboundOldColors: RGB[], newColors: BrandConfig['colors']): number {
  const newPrimary = hexToRGBA(newColors.primary);
  const newAccent  = hexToRGBA(newColors.accent);

  // Variable name → new color mapping
  const varMap: Record<string, RGB> = {
    'brand/primary': newPrimary,
    'brand/primary-text': contrastText(newColors.primary),
    'brand/accent': newAccent,
    'brand/accent-text': contrastText(newColors.accent),
    'brand/text': hexToRGBA(newColors.text),
    'brand/bg': hexToRGBA(newColors.bg),
  };

  // Unbound color → new color rules
  const unboundRules: [RGB, RGB][] = [];
  for (const old of unboundOldColors) {
    // Warm colors (yellow, orange, gold) → primary; cool/dark → accent
    const isWarm = old.r > 0.6 && old.g > 0.4 && old.b < 0.5;
    unboundRules.push([old, isWarm ? newPrimary : newAccent]);
  }

  progress(`Swapping colors: ${unboundRules.length} unbound rules`);

  const allNodes = page.findAll();
  let swapCount = 0;

  for (const node of allNodes) {
    // ── Swap fills ──
    if ('fills' in node) {
      const fills = (node as any).fills;
      if (fills && typeof fills !== 'symbol' && Array.isArray(fills) && fills.length > 0) {
        let changed = false;
        const newFills: Paint[] = [];

        for (const f of fills) {
          if (f.type !== 'SOLID') { newFills.push(f); continue; }
          let matched = false;

          // 1. Variable-bound fills → replace based on variable name
          if (f.boundVariables && f.boundVariables.color) {
            try {
              const v = figma.variables.getVariableById(f.boundVariables.color.id);
              if (v && varMap[v.name]) {
                newFills.push(makeSolidPaint(varMap[v.name], f.opacity));
                changed = true; matched = true;
              }
            } catch { /* not found */ }
          }

          // 2. Unbound fills → match by color with tolerance
          if (!matched) {
            for (const [oldC, newC] of unboundRules) {
              if (colorsMatch(f.color, oldC, 0.10)) {
                newFills.push(makeSolidPaint(newC, f.opacity));
                changed = true; matched = true;
                break;
              }
            }
          }

          if (!matched) newFills.push(f);
        }

        if (changed) {
          try { (node as any).fills = newFills; swapCount++; } catch { /* read-only */ }
        }
      }
    }

    // ── Swap strokes ──
    if ('strokes' in node) {
      const strokes = (node as any).strokes;
      if (strokes && typeof strokes !== 'symbol' && Array.isArray(strokes) && strokes.length > 0) {
        let changed = false;
        const newStrokes: Paint[] = [];

        for (const s of strokes) {
          if (s.type !== 'SOLID') { newStrokes.push(s); continue; }
          let matched = false;

          if (s.boundVariables && s.boundVariables.color) {
            try {
              const v = figma.variables.getVariableById(s.boundVariables.color.id);
              if (v && varMap[v.name]) {
                newStrokes.push(makeSolidPaint(varMap[v.name], s.opacity));
                changed = true; matched = true;
              }
            } catch { /* not found */ }
          }

          if (!matched) {
            for (const [oldC, newC] of unboundRules) {
              if (colorsMatch(s.color, oldC, 0.10)) {
                newStrokes.push(makeSolidPaint(newC, s.opacity));
                changed = true; matched = true;
                break;
              }
            }
          }

          if (!matched) newStrokes.push(s);
        }

        if (changed) {
          try { (node as any).strokes = newStrokes; swapCount++; } catch { /* read-only */ }
        }
      }
    }
  }

  progress(`Swapped colors on ${swapCount} nodes`);
  return swapCount;
}

// ─── LOGO: Find all logo nodes ──────────────────────────────

function findLogoNodes(page: PageNode, oldLogoHash?: string): SceneNode[] {
  return page.findAll(n => {
    // 1. Exact/known names
    if (n.name === 'Brand Logo' || n.name === 'brand-logo') return true;

    // 2. Case-insensitive 'logo' in name (but not 'Logo Icon' tiny icons)
    const nameLower = n.name.toLowerCase();
    if (nameLower.includes('logo') && !nameLower.includes('icon')) {
      if (n.type === 'FRAME' || n.type === 'GROUP' || n.type === 'RECTANGLE' || n.type === 'INSTANCE') return true;
    }

    // 3. Astrotalk-specific: node named 'Astrotalk' (the text+logo group on login)
    if (nameLower === 'astrotalk') return true;

    // 4. Layer_2 frames in logo-typical parent hierarchy
    if (n.name === 'Layer_2' && (n.type === 'FRAME' || n.type === 'GROUP')) {
      let cur: BaseNode | null = n.parent;
      while (cur) {
        const pName = cur.name.toLowerCase();
        if (pName.includes('title') || pName.includes('sidebar') || pName.includes('header') ||
            pName.includes('login') || pName.includes('brand') || pName.includes('nav') ||
            pName.includes('menu')) {
          return true;
        }
        cur = cur.parent;
      }
    }

    // 5. Image hash match: node with IMAGE fill matching old logo
    if (oldLogoHash && 'fills' in n) {
      const fills = (n as any).fills;
      if (fills && Array.isArray(fills)) {
        for (const f of fills) {
          if (f.type === 'IMAGE' && f.imageHash === oldLogoHash) return true;
        }
      }
    }

    return false;
  });
}

// ─── TEXT CONTRAST FIX ──────────────────────────────────────
// When primary color is dark (e.g. green), text on primary backgrounds
// needs to be white instead of dark.

async function fixTextContrast(page: PageNode, primaryHex: string): Promise<number> {
  const primaryRGB = hexToRGBA(primaryHex);
  if (brightness(primaryRGB) >= 0.4) return 0; // light primary, no fix needed

  const allText = page.findAll(n => n.type === 'TEXT') as TextNode[];
  let fixed = 0;

  for (const textNode of allText) {
    let parent: BaseNode | null = textNode.parent;
    let onPrimary = false;
    let depth = 0;
    while (parent && depth < 3) {
      if ('fills' in parent) {
        const pFills = (parent as any).fills;
        if (pFills && typeof pFills !== 'symbol' && Array.isArray(pFills)) {
          for (const pf of pFills) {
            if (pf.type === 'SOLID' && pf.visible !== false && colorsMatch(pf.color, primaryRGB, 0.10)) {
              onPrimary = true; break;
            }
          }
        }
      }
      if (onPrimary) break;
      parent = parent.parent;
      depth++;
    }

    if (onPrimary) {
      const fills = (textNode as any).fills;
      if (fills && typeof fills !== 'symbol' && Array.isArray(fills) && fills.length > 0) {
        const f = fills[0];
        if (f.type === 'SOLID' && brightness(f.color) < 0.3) {
          try {
            (textNode as any).fills = [makeSolidPaint({ r: 1, g: 1, b: 1 }, f.opacity)];
            fixed++;
          } catch { /* skip */ }
        }
      }
    }
  }

  return fixed;
}

// ─── Apply brand ────────────────────────────────────────────

async function applyBrand(
  config: BrandConfig,
  logoData: number[] | null,
  productImages: (number[] | null)[],
) {
  figma.skipInvisibleInstanceChildren = true;

  const templatePage = findTemplatePage();
  if (!templatePage) throw new Error('No template page found.');

  // ── 1. Detect unbound old colors BEFORE duplication ──
  progress('Detecting template colors…');
  const unboundOldColors = detectUnboundColors(templatePage);

  // ── 2. Update paint styles ──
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

  // Update Brand variables
  const collection = findBrandCollection();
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

  // ── 3. Duplicate page ──
  progress('Duplicating template page…');
  const newPage = templatePage.clone();
  newPage.name = `${config.storeName} POS`;

  // ── 4. Remove hidden screens ──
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
        if (child.name.startsWith(frameName)) { child.remove(); removed++; }
      }
    }
  }

  for (const child of [...newPage.children]) {
    if (child.type !== 'FRAME') continue;
    const frame = child as FrameNode;
    if (frame.children.length === 1 && frame.children[0].type === 'TEXT') {
      const text = (frame.children[0] as TextNode).characters?.toLowerCase();
      if (text && hiddenLabels.has(text)) { frame.remove(); removed++; }
    }
  }
  if (removed > 0) progress(`Removed ${removed} hidden frames`);

  // ── 5. COLOR SWEEP — swap ALL inline fills and strokes ──
  progress('Swapping all brand colors…');
  swapColors(newPage, unboundOldColors, config.colors);

  // ── 6. Replace logos (comprehensive search) ──
  if (logoData) {
    progress('Replacing logos…');
    const logoImage = figma.createImage(new Uint8Array(logoData));
    const logoFill: ImagePaint = { type: 'IMAGE', scaleMode: 'FIT', imageHash: logoImage.hash };

    // Try to capture old logo hash for broader matching
    let oldLogoHash: string | undefined;
    const firstBrandLogo = templatePage.findOne(n => n.name === 'Brand Logo');
    if (firstBrandLogo && 'fills' in firstBrandLogo) {
      const fills = (firstBrandLogo as any).fills;
      if (fills && Array.isArray(fills)) {
        for (const f of fills) {
          if (f.type === 'IMAGE') { oldLogoHash = f.imageHash; break; }
        }
      }
    }

    const logoNodes = findLogoNodes(newPage, oldLogoHash);
    for (const node of logoNodes) {
      try {
        if ('fills' in node) {
          (node as GeometryMixin).fills = [logoFill];
        }
        // Remove vector children (SVG paths) so image fill is visible
        if ('children' in node) {
          const frame = node as FrameNode;
          frame.clipsContent = true;
          for (const child of [...frame.children]) {
            try { child.remove(); } catch { /* skip locked */ }
          }
        }
      } catch { /* skip read-only */ }
    }
    progress(`Replaced ${logoNodes.length} logos`);
  } else {
    progress('Logo download failed — skipped');
  }

  // ── 7. Replace product images ──
  const products = config.products || [];

  if (productImages.some(Boolean)) {
    progress('Replacing product images…');
    let count = 0;
    const IMAGES_PER_CARD = 3;

    const numProducts = Math.min(products.length, 8);
    const productImgObjects = productImages.slice(0, numProducts).map(data =>
      data ? figma.createImage(new Uint8Array(data)) : null
    );
    const pdpImgObjects = productImages.slice(numProducts).map(data =>
      data ? figma.createImage(new Uint8Array(data)) : null
    );

    // Product grid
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

    // PDP + Cart + Returns: "Product Image" nodes
    const genericImgNodes = newPage.findAll(n => n.name === 'Product Image');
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

    // Also replace ALL remaining product image nodes (cart thumbnails, order details, returns)
    if (validProductImgs.length > 0) {
      const additionalImageNames = ['Product image', 'product-image', 'Cart Product Image'];
      for (const imgName of additionalImageNames) {
        const nodes = newPage.findAll(n => n.name === imgName && 'fills' in n);
        for (let i = 0; i < nodes.length; i++) {
          const img = validProductImgs[i % validProductImgs.length];
          try {
            (nodes[i] as GeometryMixin).fills = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: img.hash }];
            count++;
          } catch { /* skip */ }
        }
      }
    }

    progress(`Replaced ${count} images (${allGridNodes.length} grid, ${genericImgNodes.length} PDP)`);
  }

  // ── 8. Update product text ──
  if (products.length > 0) {
    progress('Updating product text…');
    let updated = 0;
    let failed = 0;

    // Product grid: Product Name, Vendor Name, Product Price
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

    // Cart items: Product name (lowercase n) and Price
    const cartNameNodes = newPage.findAll(n => n.name === 'Product name' && n.type === 'TEXT') as TextNode[];
    for (const node of cartNameNodes) {
      if (await safeSetText(node, products[0].name)) updated++; else failed++;
    }
    const cartPriceNodes = newPage.findAll(n => n.name === 'Price' && n.type === 'TEXT') as TextNode[];
    for (const node of cartPriceNodes) {
      if (await safeSetText(node, products[0].price)) updated++; else failed++;
    }

    // PDP pricing
    const firstPrice = products[0].price;
    const priceNum = parsePrice(firstPrice);

    for (const node of newPage.findAll(n => n.name === 'Single Item Price' && n.type === 'TEXT') as TextNode[]) {
      if (await safeSetText(node, firstPrice)) updated++; else failed++;
    }
    for (const node of newPage.findAll(n => n.name === 'Product price' && n.type === 'TEXT') as TextNode[]) {
      if (await safeSetText(node, formatPrice(priceNum))) updated++; else failed++;
    }

    // Bill summary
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

    progress(`Text: ${updated} updated, ${failed} failed`);
  }

  // ── 9. Update store names ──
  progress('Updating store & header text…');
  let storeCount = 0;
  const storeNameNodes = newPage.findAll(n => n.name === 'store-name' && n.type === 'TEXT') as TextNode[];
  for (const node of storeNameNodes) {
    if (await safeSetText(node, config.storeName)) storeCount++;
  }

  // ── 10. HEADER/SIDEBAR TEXT — replace hardcoded placeholders ──
  const storeLocation = config.storeLocation || `${config.storeName} Store`;
  const textReplacements: [string, string, boolean][] = [
    // [oldText, newText, exactMatch]
    ['Athwa, Surat', storeLocation, false],
    ['Naman Desai', 'Store Manager', false],
    ['Astrotalk Store', `${config.storeName} Store`, false],
    ['Astrotalk', config.storeName, false],
  ];

  const allTextNodes = newPage.findAll(n => n.type === 'TEXT') as TextNode[];
  let headerTextFixed = 0;

  for (const node of allTextNodes) {
    const chars = node.characters?.trim();
    if (!chars) continue;

    for (const [oldText, newText, exact] of textReplacements) {
      if (exact ? chars === oldText : chars.includes(oldText)) {
        const replaced = chars.replace(oldText, newText);
        if (await safeSetText(node, replaced)) headerTextFixed++;
        break; // only apply first match per node
      }
    }
  }

  // Sidebar bottom user "Anant" — exact match only, in sidebar context
  for (const node of allTextNodes) {
    if (node.characters?.trim() !== 'Anant') continue;
    // Verify it's in sidebar area
    let inSidebar = false;
    let cur: BaseNode | null = node.parent;
    while (cur) {
      const pName = cur.name.toLowerCase();
      if (pName.includes('sidebar') || pName.includes('nav') || pName.includes('menu') ||
          pName.includes('screen')) {
        inSidebar = true; break;
      }
      cur = cur.parent;
    }
    if (inSidebar && await safeSetText(node, 'Admin')) headerTextFixed++;
  }

  progress(`Updated ${storeCount} store names, ${headerTextFixed} header/sidebar texts`);

  // ── 11. CATEGORY TABS — replace Astrotalk categories ──
  if (config.categories && config.categories.length > 0) {
    progress('Updating category tabs…');
    let catUpdated = 0;
    const categoryPattern = /^.+\s*\(\d+\)$/; // "Gemstones (100)"

    // Find text nodes matching "Name (count)" pattern
    const catNodes = allTextNodes.filter(n => categoryPattern.test(n.characters?.trim() || ''));

    for (let i = 0; i < catNodes.length; i++) {
      const cat = config.categories[i % config.categories.length];
      if (await safeSetText(catNodes[i], `${cat} (100)`)) catUpdated++;
    }

    // Also replace the "All (999)" tab
    for (const node of allTextNodes) {
      if (node.characters?.trim() === 'All (999)') {
        if (await safeSetText(node, 'All (999)')) { /* keep as-is, it's generic */ }
      }
    }

    progress(`Updated ${catUpdated} category tabs`);
  }

  // ── 12. Fix text contrast (dark primary needs white text) ──
  progress('Fixing text contrast…');
  const contrastFixed = await fixTextContrast(newPage, config.colors.primary);
  if (contrastFixed > 0) progress(`Fixed ${contrastFixed} text contrast issues`);

  // ── 13. Switch to new page ──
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
