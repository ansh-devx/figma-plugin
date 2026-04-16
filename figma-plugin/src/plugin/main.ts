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

function contrastText(hex: string): RGB {
  return brightness(hexToRGBA(hex)) > 0.5
    ? { r: 0.075, g: 0.075, b: 0.075 }
    : { r: 1, g: 1, b: 1 };
}

function progress(step: string, done = false, pct?: number) {
  figma.ui.postMessage({ type: 'progress', step, done, pct });
}

function makeSolidPaint(color: RGB, opacity?: number): SolidPaint {
  return {
    type: 'SOLID',
    color: { r: color.r, g: color.g, b: color.b },
    opacity: opacity !== undefined ? opacity : 1,
    visible: true,
  };
}

// ─── Template detection ─────────────────────────────────────

function findTemplatePage(): PageNode | null {
  const names = ['figma-test-UI', 'UI', 'Base Template', 'Template'];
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

// ─── Detect UNBOUND old colors ──────────────────────────────
// Only look at fills that are NOT bound to Brand variables.
// Variable-bound fills are already handled by updateBrandVars().

function detectUnboundColors(page: PageNode): RGB[] {
  const brandCollectionId = figma.variables
    .getLocalVariableCollections()
    .find(c => c.name === 'Brand')?.id;

  const counts = new Map<string, { count: number; color: RGB }>();
  const frames = page.children.slice(0, 8);

  for (const frame of frames) {
    if (!('findAll' in frame)) continue;
    for (const node of (frame as FrameNode).findAll()) {
      if (!('fills' in node)) continue;
      const fills = (node as any).fills;
      if (!fills || typeof fills === 'symbol' || !Array.isArray(fills)) continue;

      for (const f of fills) {
        if (f.type !== 'SOLID' || f.visible === false) continue;

        // SKIP variable-bound fills — they're already handled
        if (f.boundVariables && f.boundVariables.color) {
          if (brandCollectionId) {
            try {
              const v = figma.variables.getVariableById(f.boundVariables.color.id);
              if (v && v.variableCollectionId === brandCollectionId) continue;
            } catch { /* not found, proceed */ }
          }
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
  progress(`Unbound colors: ${top}`);

  // Return top unique colors (up to 6) — these all need to be swapped
  return sorted.slice(0, 6).map(([, e]) => e.color);
}

// ─── Color swap ─────────────────────────────────────────────

function swapColors(page: PageNode, unboundOldColors: RGB[], newConfig: BrandConfig['colors']): number {
  const newPrimary = hexToRGBA(newConfig.primary);
  const newAccent  = hexToRGBA(newConfig.accent);

  // Map Brand variable names → new colors
  const varMap: Record<string, RGB> = {
    'brand/primary': newPrimary,
    'brand/primary-text': contrastText(newConfig.primary),
    'brand/accent': newAccent,
    'brand/accent-text': contrastText(newConfig.accent),
    'brand/text': hexToRGBA(newConfig.text),
    'brand/bg': hexToRGBA(newConfig.bg),
  };

  // For unbound fills: map all detected old colors to primary or accent
  // First color → primary, rest → primary (unless they're clearly different, then accent)
  const unboundRules: [RGB, RGB][] = [];
  for (let i = 0; i < unboundOldColors.length; i++) {
    const old = unboundOldColors[i];
    // If color is warm/bright (yellow, orange, gold) → map to primary
    // If color is cool/dark → map to accent
    const isWarm = old.r > 0.6 && old.g > 0.4 && old.b < 0.5;
    unboundRules.push([old, isWarm ? newPrimary : newAccent]);
  }

  progress(`Swap rules: ${unboundRules.length} unbound + variable-bound`);

  const allNodes = page.findAll();
  let swapCount = 0;

  for (const node of allNodes) {
    // ── Swap fills ──
    if ('fills' in node) {
      const fills = (node as any).fills;
      if (!fills || typeof fills === 'symbol' || !Array.isArray(fills) || fills.length === 0) {
        // don't continue — still check strokes below
      } else {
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

          // 2. Unbound fills → match by color with tolerance 0.10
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

  progress(`Swapped ${swapCount} nodes`);
  return swapCount;
}

// ─── Update Brand variables ─────────────────────────────────

function updateBrandVars(config: BrandConfig) {
  const collection = figma.variables.getLocalVariableCollections().find(c => c.name === 'Brand');
  if (!collection) return;
  const modeId = collection.modes[0].modeId;

  for (const v of figma.variables.getLocalVariables('COLOR')) {
    if (v.variableCollectionId !== collection.id) continue;
    switch (v.name) {
      case 'brand/primary':      v.setValueForMode(modeId, hexToRGBA(config.colors.primary)); break;
      case 'brand/primary-text': v.setValueForMode(modeId, { ...contrastText(config.colors.primary), a: 1 } as RGBA); break;
      case 'brand/accent':       v.setValueForMode(modeId, hexToRGBA(config.colors.accent)); break;
      case 'brand/accent-text':  v.setValueForMode(modeId, { ...contrastText(config.colors.accent), a: 1 } as RGBA); break;
      case 'brand/text':         v.setValueForMode(modeId, hexToRGBA(config.colors.text)); break;
      case 'brand/bg':           v.setValueForMode(modeId, hexToRGBA(config.colors.bg)); break;
    }
  }
  for (const v of figma.variables.getLocalVariables('STRING')) {
    if (v.variableCollectionId !== collection.id) continue;
    if (v.name === 'brand/store-name') v.setValueForMode(modeId, config.storeName);
  }
}

// ─── Find logo nodes ────────────────────────────────────────
// Logo is typically an SVG imported as a FRAME named 'Layer_2' inside Title/sidebar areas.
// It has vector children (not IMAGE fills), so we find the frame and replace its fill.

function findLogoNodes(page: PageNode): SceneNode[] {
  return page.findAll(n => {
    // Match brand-logo or Layer_2 frames
    if (n.name !== 'brand-logo' && n.name !== 'Layer_2') return false;
    if (n.type !== 'FRAME' && n.type !== 'GROUP' && n.type !== 'RECTANGLE') return false;

    // Verify it's in a logo-typical area (Title, sidebar, header, login)
    let cur: BaseNode | null = n.parent;
    while (cur) {
      const name = cur.name.toLowerCase();
      if (name.includes('title') || name.includes('sidebar') || name.includes('menu') ||
          name.includes('nav') || name.includes('header') || name.includes('login') ||
          name.includes('brand')) {
        return true;
      }
      cur = cur.parent;
    }
    // If named brand-logo, always include
    return n.name === 'brand-logo';
  });
}

// ─── Main: apply brand ──────────────────────────────────────

async function applyBrand(
  config: BrandConfig,
  logoData: number[] | null,
  productImages: (number[] | null)[],
) {
  const templatePage = findTemplatePage();
  if (!templatePage) throw new Error('No template page found. Need a page named "UI", "Base Template", or "Template".');
  progress(`Template: "${templatePage.name}" (${templatePage.children.length} frames)`, false, 20);

  // 1. Detect unbound old colors (skips variable-bound fills)
  progress('Detecting unbound colors…', false, 25);
  const unboundOldColors = detectUnboundColors(templatePage);

  // 2. Update Brand variables (handles the 1000+ variable-bound fills instantly)
  progress('Updating brand variables…', false, 30);
  updateBrandVars(config);

  // 3. Duplicate template
  progress('Duplicating template…', false, 35);
  const newPage = templatePage.clone();
  newPage.name = `${config.storeName} POS`;

  // 4. Remove hidden screens FIRST (reduces node count)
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

  // 5. Direct color swap on unbound fills + variable-bound fill override
  progress('Swapping colors…', false, 45);
  swapColors(newPage, unboundOldColors, config.colors);

  // 6. Replace logos — find Layer_2/brand-logo frames, set image fill, remove vector children
  if (logoData) {
    progress('Replacing logos…', false, 60);
    const logoImage = figma.createImage(new Uint8Array(logoData));
    const logoFill: ImagePaint = { type: 'IMAGE', scaleMode: 'FIT', imageHash: logoImage.hash };

    const logoNodes = findLogoNodes(newPage);
    progress(`Found ${logoNodes.length} logo nodes`);

    for (const node of logoNodes) {
      try {
        if ('fills' in node) {
          (node as GeometryMixin).fills = [logoFill];
        }
        // Remove vector children (SVG paths) so image is visible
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
  }

  // 7. Replace ALL product images across entire page
  // Find every node with an IMAGE fill, skip tiny icons (<50px) and logo nodes.
  // Cycle through available product images.
  const validImages = productImages.filter(Boolean) as number[][];
  progress(`Product images: ${validImages.length} available`);
  if (validImages.length > 0) {
    progress('Replacing product images…', false, 65);
    const figmaImages = validImages.map(imgData => {
      const img = figma.createImage(new Uint8Array(imgData));
      return { type: 'IMAGE' as const, scaleMode: 'FILL' as const, imageHash: img.hash } as ImagePaint;
    });

    // Find ALL nodes with IMAGE fills (generalized — not name-dependent)
    const allImageNodes = newPage.findAll(n => {
      if (!('fills' in n)) return false;
      const fills = (n as any).fills;
      if (!fills || typeof fills === 'symbol' || !Array.isArray(fills)) return false;
      if (!fills.some((f: any) => f.type === 'IMAGE')) return false;
      // Skip logo nodes (already handled)
      if (n.name === 'brand-logo' || n.name === 'Layer_2') return false;
      // Skip tiny images (<50px) — likely icons/avatars
      if ('width' in n && 'height' in n) {
        const w = (n as any).width as number;
        const h = (n as any).height as number;
        if (w < 50 && h < 50) return false;
      }
      return true;
    });

    let count = 0;
    for (let i = 0; i < allImageNodes.length; i++) {
      const node = allImageNodes[i];
      const idx = i % figmaImages.length; // Cycle through available images
      try {
        (node as GeometryMixin).fills = [figmaImages[idx]];
        count++;
      } catch { /* skip read-only */ }
    }
    progress(`Replaced ${count} product images across all screens`);
  }

  // 8. Fix button text contrast — text on dark primary backgrounds should be white
  progress('Fixing text contrast…', false, 80);
  const newPrimaryRGB = hexToRGBA(config.colors.primary);
  const primaryIsDark = brightness(newPrimaryRGB) < 0.4;
  if (primaryIsDark) {
    const allText = newPage.findAll(n => n.type === 'TEXT') as TextNode[];
    let contrastFixed = 0;
    for (const textNode of allText) {
      // Check if parent has a primary-colored fill
      let parent: BaseNode | null = textNode.parent;
      let onPrimary = false;
      let depth = 0;
      while (parent && depth < 3) {
        if ('fills' in parent) {
          const pFills = (parent as any).fills;
          if (pFills && typeof pFills !== 'symbol' && Array.isArray(pFills)) {
            for (const pf of pFills) {
              if (pf.type === 'SOLID' && pf.visible !== false) {
                if (colorsMatch(pf.color, newPrimaryRGB, 0.10)) {
                  onPrimary = true; break;
                }
              }
            }
          }
        }
        if (onPrimary) break;
        parent = parent.parent;
        depth++;
      }
      if (onPrimary) {
        // Check if text is dark → needs to become white
        const fills = (textNode as any).fills;
        if (fills && typeof fills !== 'symbol' && Array.isArray(fills) && fills.length > 0) {
          const f = fills[0];
          if (f.type === 'SOLID' && brightness(f.color) < 0.3) {
            try {
              (textNode as any).fills = [makeSolidPaint({ r: 1, g: 1, b: 1 }, f.opacity)];
              contrastFixed++;
            } catch { /* skip */ }
          }
        }
      }
    }
    if (contrastFixed > 0) progress(`Fixed ${contrastFixed} text contrast issues`);
  }

  // 9. Replace product names and prices
  if (config.products && config.products.length > 0) {
    progress('Replacing product text…', false, 85);

    // Detect old product names: scan template for repeated non-UI text
    const textCounts = new Map<string, number>();
    const UI_WORDS = new Set([
      'home','products','sales','orders','inventory','cms','employees','returns',
      'coupons','sku','search','filter','sort','view','add to cart','cart',
      'checkout','total','subtotal','qty','category','all','custom orders',
      'status','price','name','date','action','edit','delete','login','logout',
      'settings','vendor','vendors','scan barcode','show more','sort by',
      'bestsellers','filters','services','appointments','pickups','payments',
      'store name','apply','cancel','confirm','save','close','back','next',
      'email','password','phone','address','notes','description','title',
      'sku / grn','return & exchange','reports','order report','sales report',
    ]);

    const templateTexts = templatePage.findAll(n => n.type === 'TEXT') as TextNode[];
    for (const t of templateTexts) {
      if (t.name === 'store-name') continue;
      const chars = t.characters?.trim();
      if (!chars || chars.length < 4 || chars.length > 80) continue;
      if (UI_WORDS.has(chars.toLowerCase())) continue;
      // Skip pure numbers or dates
      if (/^\d[\d\s:,./APMapm-]*$/.test(chars)) continue;
      // Skip if starts with currency (handle separately as price)
      if (/^[₹$€£]/.test(chars)) continue;
      // Skip percentage/discount patterns
      if (/^\d+%/.test(chars) || /\+\s*Extra/.test(chars)) continue;
      // Skip CHF prices
      if (/CHF/.test(chars)) continue;
      // Skip very common single-word UI text
      if (chars.split(' ').length === 1 && chars.length < 8) continue;

      textCounts.set(chars, (textCounts.get(chars) || 0) + 1);
    }

    // Product names = text appearing 2+ times (template placeholders repeat)
    const oldProductNames: string[] = [];
    for (const [text, count] of [...textCounts.entries()].sort((a, b) => b[1] - a[1])) {
      if (count >= 2) oldProductNames.push(text);
      if (oldProductNames.length >= 10) break; // Cap at 10 unique names
    }

    // Also detect old prices: find ₹-prefixed text appearing 3+ times
    const priceCounts = new Map<string, number>();
    for (const t of templateTexts) {
      const chars = t.characters?.trim();
      if (!chars || !/^₹/.test(chars)) continue;
      priceCounts.set(chars, (priceCounts.get(chars) || 0) + 1);
    }
    const oldPrices: string[] = [];
    for (const [text, count] of [...priceCounts.entries()].sort((a, b) => b[1] - a[1])) {
      if (count >= 3) oldPrices.push(text);
      if (oldPrices.length >= 6) break;
    }

    progress(`Found ${oldProductNames.length} product names, ${oldPrices.length} prices to replace`);

    // Build replacement maps
    const nameMap = new Map<string, string>();
    for (let i = 0; i < oldProductNames.length; i++) {
      nameMap.set(oldProductNames[i], config.products[i % config.products.length].name);
    }
    const priceMap = new Map<string, string>();
    for (let i = 0; i < oldPrices.length; i++) {
      priceMap.set(oldPrices[i], config.products[i % config.products.length].price);
    }

    // Walk all text nodes on the NEW page and replace
    const allText = newPage.findAll(n => n.type === 'TEXT') as TextNode[];
    const fontsNeeded = new Set<string>();
    const toReplace: { node: TextNode; newText: string }[] = [];

    for (const t of allText) {
      if (t.name === 'store-name') continue;
      const chars = t.characters?.trim();
      if (!chars) continue;

      let replacement: string | null = null;
      if (nameMap.has(chars)) {
        replacement = nameMap.get(chars)!;
      } else if (priceMap.has(chars)) {
        replacement = priceMap.get(chars)!;
      }

      if (replacement) {
        const font = t.fontName;
        if (font !== figma.mixed) fontsNeeded.add(JSON.stringify(font));
        toReplace.push({ node: t, newText: replacement });
      }
    }

    // Load fonts and apply replacements
    if (toReplace.length > 0) {
      await Promise.all([...fontsNeeded].map(f => figma.loadFontAsync(JSON.parse(f))));
      let replaced = 0;
      for (const { node, newText } of toReplace) {
        try { node.characters = newText; replaced++; } catch { /* skip mixed fonts */ }
      }
      progress(`Replaced ${replaced} product texts`);
    }
  }

  // 10. Update store-name text nodes
  const storeNameNodes = newPage.findAll(n => n.name === 'store-name' && n.type === 'TEXT') as TextNode[];
  if (storeNameNodes.length > 0) {
    progress('Updating store names…', false, 95);
    const fontsToLoad = new Set<string>();
    for (const node of storeNameNodes) {
      const font = node.fontName;
      if (font !== figma.mixed) fontsToLoad.add(JSON.stringify(font));
    }
    await Promise.all([...fontsToLoad].map(f => figma.loadFontAsync(JSON.parse(f))));
    for (const node of storeNameNodes) {
      try { node.characters = config.storeName; } catch { /* skip */ }
    }
    progress(`Updated ${storeNameNodes.length} store names`);
  }

  // 9. Switch to new page
  figma.currentPage = newPage;
  progress('Done!', true, 100);
  figma.ui.postMessage({ type: 'done', pageName: newPage.name });
}

// ─── Message handler ────────────────────────────────────────

figma.ui.onmessage = async (msg: any) => {
  switch (msg.type) {
    case 'cancel':
      figma.closePlugin();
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
