import { BrandConfig, Tokens } from '../types';
import { addRect, addText, addLine, addFrame, solid } from '../helpers';
import { createSidebar } from '../components/sidebar';
import { createHeader } from '../components/header';

export function createSkuGrn(
  tokens: Tokens,
  logoHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '13 - SKU GRN', 0, 0, 1440, 838, tokens.colors.surface);

  createSidebar(frame, tokens, 'SKU / GRN', logoHash, config.brand.name);
  createHeader(frame, tokens, config.storeName);

  const cx = 215;
  const cy = 88;

  addText(frame, 'SKU / GRN', cx, cy, 22, tokens.fonts.bold, tokens.colors.text, { name: 'page-title' });

  // ── Tabs: SKU Master | GRN ────────────────────────────────────────────
  const tabs = ['SKU Master', 'Goods Receipt Note (GRN)'];
  tabs.forEach((tab, i) => {
    const isActive = i === 0;
    const tabFrame = addFrame(frame, `tab-${tab}`, cx + i * 200, cy + 36, 186, 36);
    tabFrame.fills = [];
    addText(tabFrame, tab, 12, 10, 13,
      isActive ? tokens.fonts.semibold : tokens.fonts.medium,
      isActive ? tokens.colors.primary : tokens.colors.textMuted);
    if (isActive) {
      addRect(tabFrame, 12, 34, tab.length * 7.5, 2, tokens.colors.primary);
    }
  });
  addLine(frame, cx, cy + 72, 1210, tokens.colors.border, 1);

  // Add SKU button
  const addBtn = addFrame(frame, 'add-sku-btn', 1290, cy + 38, 135, 34, tokens.colors.primary);
  addBtn.cornerRadius = 6;
  addText(addBtn, '+ Add SKU', 0, 9, 12, tokens.fonts.semibold, tokens.colors.primaryText,
    { width: 135, align: 'CENTER' });

  // Search bar
  const searchBar = addFrame(frame, 'sku-search', cx, cy + 90, 360, 38, tokens.colors.bg);
  searchBar.cornerRadius = 6;
  searchBar.strokes = [solid(tokens.colors.border)];
  searchBar.strokeWeight = 1;
  addText(searchBar, '🔍  Search SKU, barcode, product name...', 12, 10, 12,
    tokens.fonts.regular, tokens.colors.textMuted, { width: 336 });

  // ── Stat cards ────────────────────────────────────────────────────────
  const stats = [
    { label: 'Total SKUs',    value: '248' },
    { label: 'Active SKUs',   value: '220' },
    { label: 'GRNs This Month', value: '12' },
    { label: 'Pending GRNs', value: '3'   },
  ];
  const cardW = (1210 - 60) / 4;
  stats.forEach((s, i) => {
    const card = addFrame(frame, `sku-stat-${i}`, cx + i * (cardW + 20), cy + 148, cardW, 64, tokens.colors.bg);
    card.cornerRadius = 8;
    card.strokes = [solid(tokens.colors.border, 0.6)];
    card.strokeWeight = 1;
    addText(card, s.value, 16, 8,  22, tokens.fonts.bold,   tokens.colors.primary);
    addText(card, s.label, 16, 38, 10, tokens.fonts.medium, tokens.colors.textMuted, { width: cardW - 32 });
  });

  // ── SKU Table ─────────────────────────────────────────────────────────
  const headerY = cy + 234;
  addRect(frame, cx, headerY, 1210, 40, tokens.colors.bg);
  const cols = [
    { label: 'SKU Code',    x: cx + 16,  w: 140 },
    { label: 'Product Name',x: cx + 170, w: 240 },
    { label: 'Category',    x: cx + 420, w: 140 },
    { label: 'Barcode',     x: cx + 570, w: 140 },
    { label: 'In Stock',    x: cx + 720, w: 80  },
    { label: 'Unit',        x: cx + 810, w: 70  },
    { label: 'MRP',         x: cx + 890, w: 90  },
    { label: 'Action',      x: cx + 990, w: 100 },
  ];
  cols.forEach((c) => {
    addText(frame, c.label, c.x, headerY + 12, 11, tokens.fonts.semibold,
      tokens.colors.textMuted, { width: c.w });
  });
  addLine(frame, cx, headerY + 40, 1210, tokens.colors.border, 1);

  const skuData = Array.from({ length: 6 }).map((_, i) => {
    const cat = config.categories[i % config.categories.length] ?? 'General';
    return {
      sku:     i === 0 ? config.product.sku : `SKU-${1001 + i}`,
      name:    i === 0 ? config.product.name : `${cat} Item ${i + 1}`,
      cat,
      barcode: `893${String(i).padStart(10, '0')}`,
      stock:   [120, 45, 8, 0, 200, 33][i],
      unit:    'Pcs',
      mrp:     `₹${config.product.price}`,
    };
  });

  skuData.forEach((row, i) => {
    const ry = headerY + 50 + i * 52;
    addText(frame, row.sku,     cx + 16,  ry + 14, 12, tokens.fonts.medium,  tokens.colors.primary);
    addText(frame, row.name,    cx + 170, ry + 14, 12, tokens.fonts.medium,  tokens.colors.text,    { width: 230 });
    addText(frame, row.cat,     cx + 420, ry + 14, 12, tokens.fonts.regular, tokens.colors.text,    { width: 130 });
    addText(frame, row.barcode, cx + 570, ry + 14, 11, tokens.fonts.regular, tokens.colors.textMuted, { width: 130 });
    addText(frame, String(row.stock), cx + 720, ry + 14, 13, tokens.fonts.semibold,
      row.stock === 0 ? tokens.colors.danger : row.stock < 10 ? { r: 0.95, g: 0.6, b: 0.1 } as RGB : tokens.colors.text);
    addText(frame, row.unit, cx + 810, ry + 14, 12, tokens.fonts.regular, tokens.colors.textMuted);
    addText(frame, row.mrp,  cx + 890, ry + 14, 13, tokens.fonts.semibold, tokens.colors.text);

    const editBtn = addFrame(frame, `sku-edit-${i}`, cx + 990, ry + 8, 56, 28, tokens.colors.bg);
    editBtn.cornerRadius = 4;
    editBtn.strokes = [solid(tokens.colors.border, 0.8)];
    editBtn.strokeWeight = 1;
    addText(editBtn, 'Edit', 0, 7, 12, tokens.fonts.medium, tokens.colors.text, { width: 56, align: 'CENTER' });

    if (i < skuData.length - 1)
      addLine(frame, cx, ry + 48, 1210, tokens.colors.border, 0.5);
  });

  return frame;
}
