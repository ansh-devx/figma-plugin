import { BrandConfig, Tokens } from '../types';
import { addRect, addText, addLine, addFrame, solid } from '../helpers';
import { createSidebar } from '../components/sidebar';
import { createHeader } from '../components/header';

function statCard(
  parent: FrameNode,
  x: number, y: number, w: number, h: number,
  label: string,
  value: string,
  change?: string,
  changeUp?: boolean,
  tokens?: Tokens
): FrameNode {
  const card = addFrame(parent, `stat-${label}`, x, y, w, h, { r: 0.973, g: 0.976, b: 0.976 });
  addText(card, label, 20, 16, 13, tokens!.fonts.medium, tokens!.colors.textMuted, { width: w - 40 });
  addText(card, value, 20, 40, 22, tokens!.fonts.bold, tokens!.colors.text, { width: w - 80 });
  if (change) {
    const cx = 20 + value.length * 13 + 10;
    addText(card, change, cx, 46, 13, tokens!.fonts.medium,
      changeUp ? tokens!.colors.success : tokens!.colors.danger);
  }
  return card;
}

export function createSales(
  tokens: Tokens,
  logoHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '09 - Sales', 0, 0, 1440, 838, tokens.colors.surface);

  createSidebar(frame, tokens, 'Sales', logoHash, config.brand.name);
  createHeader(frame, tokens, config.storeName);

  // ── Scrollable content area (right side, below header) ─────────────────
  const scrollArea = addFrame(frame, 'ContentScrollArea', 215, 68, 1225, 770,
    tokens.colors.surface);
  scrollArea.clipsContent = true;
  (scrollArea as any).overflowDirection = 'VERTICAL';

  // Inner content frame — taller than viewport so it can scroll
  const content = addFrame(scrollArea, 'Content', 0, 0, 1225, 900);
  content.fills = [];

  const cx = 0;   // x relative to content frame
  const cy = 20;  // y padding from top

  // ── Title + date filter ──────────────────────────────────────────────
  addText(content, 'Sales Report', cx, cy, 24, tokens.fonts.bold, tokens.colors.text,
    { name: 'page-title' });

  // Date filter buttons
  const filterBtns = ['Yesterday', 'Today'];
  filterBtns.forEach((label, i) => {
    const btn = addFrame(content, `filter-${label}`, 865 + i * 90, cy + 2, 82, 32,
      tokens.colors.surface);
    btn.cornerRadius = 4;
    btn.strokes = [solid(tokens.colors.border)];
    btn.strokeWeight = 1;
    addText(btn, label, 0, 8, 12, tokens.fonts.medium, tokens.colors.textMuted,
      { width: 82, align: 'CENTER' });
  });

  // Date range chip
  const dateChip = addFrame(content, 'dateChip', 1050, cy + 2, 172, 32, tokens.colors.surface);
  dateChip.strokes = [solid(tokens.colors.border)];
  dateChip.strokeWeight = 1;
  addText(dateChip, 'Feb 9 – Feb 10, 2026', 10, 8, 11, tokens.fonts.medium,
    tokens.colors.text, { width: 152 });

  // ── SECTION: Daily Performance ───────────────────────────────────────
  addText(content, 'Daily Performance', cx, cy + 50, 17, tokens.fonts.bold,
    tokens.colors.text, { name: 'daily-title' });

  const daily = [
    { label: 'Sales',      value: '₹15,000', change: '↓30%', up: false },
    { label: 'Target',     value: '₹50,000' },
    { label: 'Orders',     value: '76' },
    { label: 'Units Sold', value: '90' },
  ];
  const cardW = (1225 - 60) / 4;
  daily.forEach((d, i) => {
    statCard(content, cx + i * (cardW + 20), cy + 78, cardW, 90,
      d.label, d.value, d.change, d.up, tokens);
  });

  // ── SECTION: MTD Performance ─────────────────────────────────────────
  addText(content, 'MTD Performance', cx, cy + 188, 17, tokens.fonts.bold,
    tokens.colors.text);

  const mtdRow1 = [
    { label: 'Sales',        value: '₹98,146', change: '↑0.0%', up: true },
    { label: 'Target',       value: '₹0' },
    { label: 'Average/Day',  value: '₹3,635' },
    { label: 'Orders',       value: '7' },
  ];
  const mtdRow2 = [
    { label: 'Units Sold',     value: '9' },
    { label: 'YTD Average',    value: '₹3,240' },
    { label: 'Monthly Target', value: '₹0' },
  ];

  mtdRow1.forEach((d, i) => {
    statCard(content, cx + i * (cardW + 20), cy + 218, cardW, 88,
      d.label, d.value, d.change, d.up, tokens);
  });
  mtdRow2.forEach((d, i) => {
    statCard(content, cx + i * (cardW + 20), cy + 320, cardW, 88,
      d.label, d.value, undefined, undefined, tokens);
  });

  // ── SECTION: Daily Sales ─────────────────────────────────────────────
  addText(content, 'Daily Sales', cx, cy + 428, 17, tokens.fonts.bold, tokens.colors.text);

  const grossSaleCards = [
    { label: 'Gross Sales',    value: '₹50,000', change: '↓30%', up: false },
    { label: 'Returned Sales', value: '₹10,000' },
    { label: 'Net Sales',      value: '₹80,000' },
  ];
  const wideCardW = (1225 - 40) / 3;
  grossSaleCards.forEach((d, i) => {
    statCard(content, cx + i * (wideCardW + 20), cy + 458, wideCardW, 88,
      d.label, d.value, d.change, d.up, tokens);
  });

  // ── Top products table ────────────────────────────────────────────────
  addText(content, 'Top Products Today', cx, cy + 566, 15, tokens.fonts.semibold,
    tokens.colors.text);
  addLine(content, cx, cy + 590, 1200, tokens.colors.border, 1);

  const tpCols = ['Product', 'SKU', 'Units Sold', 'Revenue'];
  const tpWidths = [380, 200, 120, 140];
  let tpX = cx;
  tpCols.forEach((col, i) => {
    addText(content, col, tpX + 8, cy + 596, 11, tokens.fonts.semibold,
      tokens.colors.textMuted, { width: tpWidths[i] });
    tpX += tpWidths[i];
  });

  Array.from({ length: 3 }).forEach((_, i) => {
    const ry = cy + 620 + i * 44;
    addLine(content, cx, ry - 6, 1200, tokens.colors.border, 0.5);
    addText(content,
      i === 0 ? config.product.name : `${config.categories[i] ?? 'Product'} Item ${i + 1}`,
      cx + 8, ry, 12, tokens.fonts.medium, tokens.colors.text, { width: 372 });
    addText(content, i === 0 ? config.product.sku : `SKU-${2000 + i}`,
      cx + 388, ry, 12, tokens.fonts.regular, tokens.colors.textMuted);
    addText(content, String(30 - i * 8), cx + 588, ry, 13, tokens.fonts.semibold,
      tokens.colors.text);
    addText(content, `₹${(config.product.price * (30 - i * 8)).toLocaleString()}`,
      cx + 708, ry, 13, tokens.fonts.semibold, tokens.colors.primary);
  });

  return frame;
}
