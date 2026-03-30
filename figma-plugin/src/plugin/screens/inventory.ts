import { BrandConfig, Tokens } from '../types';
import { addRect, addText, addLine, addFrame, solid } from '../helpers';
import { createSidebar } from '../components/sidebar';
import { createHeader } from '../components/header';

export function createInventory(
  tokens: Tokens,
  logoHash: string | null,
  productImageHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '07 - Inventory', 0, 0, 1440, 838, tokens.colors.surface);

  createSidebar(frame, tokens, 'Inventory', logoHash, config.brand.name);
  createHeader(frame, tokens, config.storeName);

  addText(frame, 'Inventory', 215, 88, 22, tokens.fonts.bold, tokens.colors.text);

  // Summary stat cards
  const stats = [
    { label: 'Total Products', value: '248', sub: 'In catalog' },
    { label: 'In Stock',       value: '186', sub: '75% available' },
    { label: 'Low Stock',      value: '34',  sub: 'Needs reorder' },
    { label: 'Out of Stock',   value: '28',  sub: 'Unavailable' },
  ];
  stats.forEach((s, i) => {
    const card = addFrame(frame, `stat-${s.label}`, 215 + i * 250, 122, 230, 80, tokens.colors.bg);
    card.cornerRadius = 8;
    card.strokes = [solid(tokens.colors.border, 0.6)];
    card.strokeWeight = 1;
    addText(card, s.value, 16, 12, 26, tokens.fonts.bold,
      i === 0 ? tokens.colors.primary : tokens.colors.text);
    addText(card, s.label, 16, 46, 11, tokens.fonts.medium, tokens.colors.textMuted, { width: 198 });
    addText(card, s.sub, 16, 62, 10, tokens.fonts.regular, tokens.colors.textMuted);
  });

  // Table header
  const headerY = 224;
  addRect(frame, 215, headerY, 1210, 40, tokens.colors.bg);
  const cols = [
    { label: 'Product',   x: 230,  w: 240 },
    { label: 'SKU',       x: 480,  w: 140 },
    { label: 'Category',  x: 630,  w: 140 },
    { label: 'In Stock',  x: 780,  w: 90  },
    { label: 'Threshold', x: 880,  w: 90  },
    { label: 'Status',    x: 980,  w: 120 },
    { label: 'Last Updated', x: 1110, w: 140 },
  ];
  cols.forEach((c) => {
    addText(frame, c.label, c.x, headerY + 12, 11, tokens.fonts.semibold,
      tokens.colors.textMuted, { width: c.w });
  });
  addLine(frame, 215, headerY + 40, 1210, tokens.colors.border, 1);

  // Product rows
  const stockLevels = [120, 45, 8, 0, 200, 33];
  const stockStatus = (n: number) => n === 0 ? 'Out of Stock' : n < 10 ? 'Low Stock' : 'In Stock';
  const stockColor = (n: number): RGB => n === 0
    ? tokens.colors.danger
    : n < 10 ? { r: 0.95, g: 0.6, b: 0.1 }
    : tokens.colors.success;

  Array.from({ length: 6 }).forEach((_, i) => {
    const rowY = headerY + 50 + i * 56;
    const stock = stockLevels[i];
    const cat = config.categories[i % config.categories.length] ?? 'General';
    const productName = i === 0
      ? config.product.name
      : `${cat} Product ${i + 1}`;
    const sku = i === 0 ? config.product.sku : `SKU-${1000 + i}`;

    // Thumbnail — plain letter placeholder (avoids SmartAnimate pull-in animation)
    const thumb = addFrame(frame, `thumb-${i}`, 230, rowY + 8, 40, 40, tokens.colors.bg);
    thumb.cornerRadius = 4;
    const initials = productName.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
    addText(thumb, initials, 0, 12, 11, tokens.fonts.bold, tokens.colors.textMuted,
      { width: 40, align: 'CENTER' });

    addText(frame, productName, 280, rowY + 16, 12, tokens.fonts.medium,
      tokens.colors.text, { width: 190 });
    addText(frame, sku, 480, rowY + 16, 12, tokens.fonts.regular,
      tokens.colors.textMuted, { width: 130 });
    addText(frame, cat, 630, rowY + 16, 12, tokens.fonts.regular,
      tokens.colors.text, { width: 130 });
    addText(frame, String(stock), 780, rowY + 16, 13, tokens.fonts.semibold,
      stockColor(stock));
    addText(frame, '10', 880, rowY + 16, 12, tokens.fonts.regular, tokens.colors.textMuted);

    // Status badge
    const status = stockStatus(stock);
    const badgeW = status.length * 7 + 16;
    const badge = addFrame(frame, `inv-badge-${i}`, 980, rowY + 8, badgeW, 26);
    const sc = stockColor(stock);
    badge.fills = [solid(sc, 0.1)];
    badge.cornerRadius = 4;
    addText(badge, status, 0, 7, 10, tokens.fonts.semibold, sc,
      { width: badgeW, align: 'CENTER' });

    // Last updated
    const d = new Date();
    d.setDate(d.getDate() - i);
    addText(frame, `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`, 1110, rowY + 16,
      11, tokens.fonts.regular, tokens.colors.textMuted);

    if (i < 5) addLine(frame, 215, rowY + 52, 1210, tokens.colors.border, 0.5);
  });

  return frame;
}
