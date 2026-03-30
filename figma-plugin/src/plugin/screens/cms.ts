import { BrandConfig, Tokens } from '../types';
import { addRect, addText, addLine, addFrame, solid } from '../helpers';
import { createSidebar } from '../components/sidebar';
import { createHeader } from '../components/header';

export function createCMS(
  tokens: Tokens,
  logoHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '10 - CMS', 0, 0, 1440, 838, tokens.colors.surface);

  createSidebar(frame, tokens, 'CMS', logoHash, config.brand.name);
  createHeader(frame, tokens, config.storeName);

  const cx = 215;
  const cy = 88;

  addText(frame, 'Cash Management', cx, cy, 22, tokens.fonts.bold, tokens.colors.text, { name: 'page-title' });

  // ── Day Status banner ─────────────────────────────────────────────────
  const banner = addFrame(frame, 'day-status', cx, cy + 38, 1210, 48, tokens.colors.bg);
  banner.cornerRadius = 8;
  banner.strokes = [solid(tokens.colors.border, 0.6)];
  banner.strokeWeight = 1;
  addText(banner, 'Day Status:', 16, 14, 13, tokens.fonts.medium, tokens.colors.textMuted);
  const openBadge = addFrame(banner, 'status-badge', 100, 12, 64, 24, tokens.colors.success);
  openBadge.cornerRadius = 4;
  (openBadge as FrameNode).fills = [solid(tokens.colors.success, 0.12)];
  addText(openBadge, 'OPEN', 0, 6, 11, tokens.fonts.bold, tokens.colors.success, { width: 64, align: 'CENTER' });
  addText(banner, 'Opened at 09:00 AM  |  Cashier: Store Admin  |  Session #001', 180, 14, 12, tokens.fonts.regular, tokens.colors.textMuted);

  // Close Day button
  const closeBtn = addFrame(banner, 'close-day-btn', 1090, 10, 100, 28, tokens.colors.danger);
  closeBtn.cornerRadius = 4;
  (closeBtn as FrameNode).fills = [solid(tokens.colors.danger, 0.1)];
  closeBtn.strokes = [solid(tokens.colors.danger, 0.6)];
  closeBtn.strokeWeight = 1;
  addText(closeBtn, 'Close Day', 0, 7, 12, tokens.fonts.semibold, tokens.colors.danger, { width: 100, align: 'CENTER' });

  // ── Stat cards ────────────────────────────────────────────────────────
  const paymentStats = [
    { label: 'Opening Balance', value: '₹5,000',   sub: 'Cash in drawer' },
    { label: 'Total Cash',      value: '₹12,450',  sub: '+₹7,450 today' },
    { label: 'Card / UPI',      value: '₹28,600',  sub: '18 transactions' },
    { label: 'Expected Drawer', value: '₹12,450',  sub: 'End of day' },
  ];
  const cardW = (1210 - 60) / 4;
  paymentStats.forEach((s, i) => {
    const card = addFrame(frame, `cms-stat-${i}`, cx + i * (cardW + 20), cy + 106, cardW, 90, tokens.colors.bg);
    card.cornerRadius = 8;
    card.strokes = [solid(tokens.colors.border, 0.6)];
    card.strokeWeight = 1;
    addText(card, s.label, 16, 12, 11, tokens.fonts.medium, tokens.colors.textMuted, { width: cardW - 32 });
    addText(card, s.value, 16, 30, 24, tokens.fonts.bold,
      i === 0 ? tokens.colors.text : tokens.colors.primary);
    addText(card, s.sub, 16, 62, 10, tokens.fonts.regular, tokens.colors.textMuted);
  });

  // ── Denominations ─────────────────────────────────────────────────────
  addText(frame, 'Denomination Breakdown', cx, cy + 218, 16, tokens.fonts.semibold, tokens.colors.text);

  const denoms = [
    { note: '₹2000', qty: 1, total: '₹2,000' },
    { note: '₹500',  qty: 8, total: '₹4,000' },
    { note: '₹200',  qty: 5, total: '₹1,000' },
    { note: '₹100',  qty: 10, total: '₹1,000' },
    { note: '₹50',   qty: 4, total: '₹200' },
    { note: '₹20',   qty: 12, total: '₹240' },
  ];

  const denomHeaderY = cy + 248;
  addRect(frame, cx, denomHeaderY, 580, 36, tokens.colors.bg);
  const dCols = [
    { label: 'Denomination', x: cx + 16, w: 140 },
    { label: 'Quantity',     x: cx + 180, w: 100 },
    { label: 'Total',        x: cx + 300, w: 120 },
  ];
  dCols.forEach((c) => {
    addText(frame, c.label, c.x, denomHeaderY + 11, 11, tokens.fonts.semibold,
      tokens.colors.textMuted, { width: c.w });
  });
  addLine(frame, cx, denomHeaderY + 36, 580, tokens.colors.border, 1);

  denoms.forEach((d, i) => {
    const ry = denomHeaderY + 46 + i * 40;
    addText(frame, d.note,         cx + 16,  ry + 12, 13, tokens.fonts.semibold, tokens.colors.text);
    addText(frame, String(d.qty),  cx + 180, ry + 12, 13, tokens.fonts.regular,  tokens.colors.text);
    addText(frame, d.total,        cx + 300, ry + 12, 13, tokens.fonts.semibold, tokens.colors.primary);
    if (i < denoms.length - 1)
      addLine(frame, cx, ry + 38, 580, tokens.colors.border, 0.5);
  });

  // ── Recent Transactions ───────────────────────────────────────────────
  const txX = cx + 620;
  addText(frame, 'Recent Transactions', txX, cy + 218, 16, tokens.fonts.semibold, tokens.colors.text);

  const txHeaderY = cy + 248;
  addRect(frame, txX, txHeaderY, 590, 36, tokens.colors.bg);
  const txCols = [
    { label: 'Time',    x: txX + 12, w: 80  },
    { label: 'Type',    x: txX + 100, w: 80 },
    { label: 'Amount',  x: txX + 190, w: 110 },
    { label: 'Mode',    x: txX + 310, w: 80 },
    { label: 'By',      x: txX + 400, w: 100 },
  ];
  txCols.forEach((c) => {
    addText(frame, c.label, c.x, txHeaderY + 11, 11, tokens.fonts.semibold,
      tokens.colors.textMuted, { width: c.w });
  });
  addLine(frame, txX, txHeaderY + 36, 590, tokens.colors.border, 1);

  const txData = [
    { time: '10:14 AM', type: 'Sale',    amount: '₹799',   mode: 'Cash',  by: 'Admin' },
    { time: '10:32 AM', type: 'Sale',    amount: '₹1,598', mode: 'UPI',   by: 'Admin' },
    { time: '11:05 AM', type: 'Refund',  amount: '-₹799',  mode: 'Cash',  by: 'Admin' },
    { time: '11:48 AM', type: 'Sale',    amount: '₹2,397', mode: 'Card',  by: 'Admin' },
    { time: '12:20 PM', type: 'Sale',    amount: '₹799',   mode: 'UPI',   by: 'Admin' },
    { time: '01:10 PM', type: 'Expense', amount: '-₹200',  mode: 'Cash',  by: 'Admin' },
  ];

  txData.forEach((tx, i) => {
    const ry = txHeaderY + 46 + i * 40;
    const isRefund = tx.type === 'Refund' || tx.type === 'Expense';
    addText(frame, tx.time,   txX + 12,  ry + 12, 12, tokens.fonts.regular,  tokens.colors.textMuted);
    addText(frame, tx.type,   txX + 100, ry + 12, 12, tokens.fonts.medium,   tokens.colors.text);
    addText(frame, tx.amount, txX + 190, ry + 12, 13, tokens.fonts.semibold,
      isRefund ? tokens.colors.danger : tokens.colors.success);
    addText(frame, tx.mode,   txX + 310, ry + 12, 12, tokens.fonts.regular,  tokens.colors.text);
    addText(frame, tx.by,     txX + 400, ry + 12, 12, tokens.fonts.regular,  tokens.colors.textMuted);
    if (i < txData.length - 1)
      addLine(frame, txX, ry + 38, 590, tokens.colors.border, 0.5);
  });

  return frame;
}
