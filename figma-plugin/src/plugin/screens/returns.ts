import { BrandConfig, Tokens } from '../types';
import { addRect, addText, addLine, addFrame, solid } from '../helpers';
import { createSidebar } from '../components/sidebar';
import { createHeader } from '../components/header';

export function createReturns(
  tokens: Tokens,
  logoHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '12 - Returns', 0, 0, 1440, 838, tokens.colors.surface);

  createSidebar(frame, tokens, 'Returns', logoHash, config.brand.name);
  createHeader(frame, tokens, config.storeName);

  const cx = 215;
  const cy = 88;

  addText(frame, 'Returns & Refunds', cx, cy, 22, tokens.fonts.bold, tokens.colors.text, { name: 'page-title' });

  // ── Filter tabs ───────────────────────────────────────────────────────
  const filters = ['All Returns', 'Pending', 'Approved', 'Rejected'];
  filters.forEach((label, i) => {
    const isActive = i === 0;
    const btn = addFrame(frame, `filter-${label}`, cx + i * 130, cy + 38, 118, 32);
    btn.fills = isActive ? [solid(tokens.colors.primary)] : [solid(tokens.colors.bg)];
    btn.cornerRadius = 16;
    addText(btn, label, 0, 8, 12,
      isActive ? tokens.fonts.semibold : tokens.fonts.regular,
      isActive ? tokens.colors.primaryText : tokens.colors.textMuted,
      { width: 118, align: 'CENTER' });
  });

  // ── Stat cards ────────────────────────────────────────────────────────
  const stats = [
    { label: 'Total Returns',  value: '18',        color: tokens.colors.text },
    { label: 'Pending',        value: '5',         color: { r: 0.95, g: 0.6, b: 0.1 } as RGB },
    { label: 'Approved',       value: '11',        color: tokens.colors.success },
    { label: 'Refund Amount',  value: '₹8,790',    color: tokens.colors.danger },
  ];
  const cardW = (1210 - 60) / 4;
  stats.forEach((s, i) => {
    const card = addFrame(frame, `ret-stat-${i}`, cx + i * (cardW + 20), cy + 86, cardW, 72, tokens.colors.bg);
    card.cornerRadius = 8;
    card.strokes = [solid(tokens.colors.border, 0.6)];
    card.strokeWeight = 1;
    addText(card, s.value, 16, 10, 26, tokens.fonts.bold, s.color);
    addText(card, s.label, 16, 46, 11, tokens.fonts.medium, tokens.colors.textMuted, { width: cardW - 32 });
  });

  // ── Table ─────────────────────────────────────────────────────────────
  const headerY = cy + 180;
  addRect(frame, cx, headerY, 1210, 40, tokens.colors.bg);
  const cols = [
    { label: 'Return ID',  x: cx + 16,  w: 110 },
    { label: 'Order ID',   x: cx + 140, w: 100 },
    { label: 'Customer',   x: cx + 250, w: 160 },
    { label: 'Product',    x: cx + 420, w: 220 },
    { label: 'Reason',     x: cx + 650, w: 140 },
    { label: 'Amount',     x: cx + 800, w: 100 },
    { label: 'Status',     x: cx + 910, w: 100 },
    { label: 'Action',     x: cx + 1020, w: 80 },
  ];
  cols.forEach((c) => {
    addText(frame, c.label, c.x, headerY + 12, 11, tokens.fonts.semibold,
      tokens.colors.textMuted, { width: c.w });
  });
  addLine(frame, cx, headerY + 40, 1210, tokens.colors.border, 1);

  const reasons = ['Defective', 'Wrong item', 'Not as described', 'Damaged in transit', 'Changed mind', 'Duplicate order'];
  const statuses = ['Approved', 'Pending', 'Approved', 'Rejected', 'Pending', 'Approved'];
  const statusColors: Record<string, RGB> = {
    Approved: tokens.colors.success,
    Pending:  { r: 0.95, g: 0.6, b: 0.1 },
    Rejected: tokens.colors.danger,
  };

  Array.from({ length: 6 }).forEach((_, i) => {
    const ry = headerY + 50 + i * 56;
    const status = statuses[i];
    const sc = statusColors[status] ?? tokens.colors.textMuted;

    addText(frame, `#RET-${2001 + i}`,  cx + 16,  ry + 16, 13, tokens.fonts.medium, tokens.colors.primary);
    addText(frame, `#ORD-${1000 + i}`,  cx + 140, ry + 16, 12, tokens.fonts.regular, tokens.colors.text);
    addText(frame, `Customer ${i + 1}`, cx + 250, ry + 16, 12, tokens.fonts.regular, tokens.colors.text, { width: 150 });
    addText(frame, i === 0 ? config.product.name : `Product ${i + 1}`,
      cx + 420, ry + 16, 12, tokens.fonts.medium, tokens.colors.text, { width: 210 });
    addText(frame, reasons[i],   cx + 650, ry + 16, 12, tokens.fonts.regular, tokens.colors.textMuted, { width: 130 });
    addText(frame, `₹${config.product.price}`, cx + 800, ry + 16, 13, tokens.fonts.semibold, tokens.colors.text);

    const stW = status.length * 8 + 16;
    const stBadge = addFrame(frame, `ret-st-${i}`, cx + 910, ry + 10, stW, 24);
    stBadge.fills = [solid(sc, 0.1)];
    stBadge.cornerRadius = 4;
    addText(stBadge, status, 0, 6, 10, tokens.fonts.semibold, sc,
      { width: stW, align: 'CENTER' });

    if (status === 'Pending') {
      const approveBtn = addFrame(frame, `approve-${i}`, cx + 1020, ry + 8, 68, 28, tokens.colors.success);
      approveBtn.fills = [solid(tokens.colors.success, 0.1)];
      approveBtn.cornerRadius = 4;
      approveBtn.strokes = [solid(tokens.colors.success, 0.6)];
      approveBtn.strokeWeight = 1;
      addText(approveBtn, 'Approve', 0, 7, 11, tokens.fonts.medium, tokens.colors.success,
        { width: 68, align: 'CENTER' });
    } else {
      const viewBtn = addFrame(frame, `ret-view-${i}`, cx + 1020, ry + 8, 64, 28, tokens.colors.bg);
      viewBtn.cornerRadius = 4;
      viewBtn.strokes = [solid(tokens.colors.border, 0.8)];
      viewBtn.strokeWeight = 1;
      addText(viewBtn, 'View', 0, 7, 12, tokens.fonts.medium, tokens.colors.text,
        { width: 64, align: 'CENTER' });
    }

    if (i < 5) addLine(frame, cx, ry + 50, 1210, tokens.colors.border, 0.5);
  });

  return frame;
}
