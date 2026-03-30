import { BrandConfig, Tokens } from '../types';
import { addRect, addText, addFrame, addImageRect, solid } from '../helpers';
import { createSidebar } from '../components/sidebar';
import { createHeader } from '../components/header';

export function createProducts(
  tokens: Tokens,
  logoHash: string | null,
  productImageHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '04 - Products', 0, 0, 1440, 838, tokens.colors.surface);

  createSidebar(frame, tokens, 'Products', logoHash, config.brand.name);
  createHeader(frame, tokens, config.storeName);

  // ── Page header ────────────────────────────────────────────────────────
  addText(frame, 'Products', 215, 88, 22, tokens.fonts.bold, tokens.colors.text,
    { name: 'page-title' });

  // Search bar
  const searchBar = addFrame(frame, 'Search', 215, 120, 500, 40, tokens.colors.surface);
  searchBar.cornerRadius = 6;
  searchBar.strokes = [solid(tokens.colors.border)];
  searchBar.strokeWeight = 1;
  addText(searchBar, '🔍  Search products...', 14, 11, 13,
    tokens.fonts.regular, tokens.colors.textMuted);

  // Category tabs
  const allCats = ['All', ...config.categories.slice(0, 6)];
  allCats.forEach((cat, i) => {
    const isActive = i === 0;
    const tabW = Math.max(60, cat.length * 8 + 24);
    const tabX = 215 + allCats.slice(0, i).reduce((acc, c) => acc + Math.max(60, c.length * 8 + 24) + 8, 0);
    const tab = addFrame(frame, `cat-${cat}`, tabX, 174, tabW, 32);
    tab.fills = isActive ? [solid(tokens.colors.primary)] : [solid(tokens.colors.bg)];
    tab.cornerRadius = 16;
    addText(tab, cat, 0, 8, 12,
      isActive ? tokens.fonts.semibold : tokens.fonts.regular,
      isActive ? tokens.colors.primaryText : tokens.colors.textMuted,
      { width: tabW, align: 'CENTER' }
    );
  });

  // ── Product grid: 4 columns × 3 rows ──────────────────────────────────
  const gridStartX = 215;
  const gridStartY = 218;
  const cardW = 285;
  const cardH = 188;
  const gapX = 14;
  const gapY = 12;
  const cols = 4;
  const rows = 3;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = row * cols + col;
      const cx = gridStartX + col * (cardW + gapX);
      const cy = gridStartY + row * (cardH + gapY);

      const card = addFrame(frame, `ProductCard-${idx}`, cx, cy, cardW, cardH,
        tokens.colors.surface);
      card.cornerRadius = 8;
      card.effects = [{
        type: 'DROP_SHADOW',
        color: { r: 0, g: 0, b: 0, a: 0.06 },
        offset: { x: 0, y: 2 },
        radius: 8,
        spread: 0,
        visible: true,
        blendMode: 'NORMAL',
      }];

      // Product image area
      if (productImageHash) {
        addImageRect(card, 0, 0, cardW, 104, productImageHash, 'FILL', 8);
      } else {
        addRect(card, 0, 0, cardW, 104, tokens.colors.bg, { cornerRadius: 8 });
        addText(card, '📦', 0, 38, 22, tokens.fonts.regular, tokens.colors.textMuted,
          { width: cardW, align: 'CENTER' });
      }

      // Product info
      const productLabel = idx === 0
        ? config.product.name
        : `${config.categories[idx % config.categories.length] ?? 'Product'} Item ${idx + 1}`;

      addText(card, productLabel, 10, 112, 11, tokens.fonts.medium,
        tokens.colors.text, { width: cardW - 20, name: 'product-name' });
      addText(card, `₹${config.product.price}`, 10, 130, 13, tokens.fonts.bold,
        tokens.colors.primary, { name: 'product-price' });

      // Add to cart button
      const addBtn = addFrame(card, 'AddBtn', 10, 154, cardW - 20, 26, tokens.colors.primary);
      addBtn.cornerRadius = 4;
      addText(addBtn, '+ Add to Cart', 0, 7, 11, tokens.fonts.semibold,
        tokens.colors.primaryText, { width: cardW - 20, align: 'CENTER' });
    }
  }

  return frame;
}
