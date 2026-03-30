import { BrandConfig, Tokens } from '../types';
import { addRect, addText, addLine, addFrame, solid } from '../helpers';
import { createSidebar } from '../components/sidebar';
import { createHeader } from '../components/header';

export type OrderFilter = 'All' | 'Pending' | 'Completed' | 'Returned';

const ALL_ORDER_DATA = [
  { id: '#ORD-1000', customer: 'Priya Sharma',  items: 3, payment: 'UPI',  status: 'Completed' },
  { id: '#ORD-1001', customer: 'Rahul Gupta',   items: 1, payment: 'Cash', status: 'Pending'   },
  { id: '#ORD-1002', customer: 'Anita Singh',   items: 2, payment: 'Card', status: 'Completed' },
  { id: '#ORD-1003', customer: 'Vikram Nair',   items: 4, payment: 'UPI',  status: 'Returned'  },
  { id: '#ORD-1004', customer: 'Sunita Rao',    items: 1, payment: 'Cash', status: 'Pending'   },
  { id: '#ORD-1005', customer: 'Deepak Joshi',  items: 2, payment: 'Card', status: 'Completed' },
];

export function createOrders(
  tokens: Tokens,
  logoHash: string | null,
  config: BrandConfig,
  filter: OrderFilter = 'All'
): FrameNode {
  const frameName = filter === 'All' ? '06 - Orders' : `06 - Orders (${filter})`;
  const frame = addFrame(null, frameName, 0, 0, 1440, 838, tokens.colors.surface);

  createSidebar(frame, tokens, 'Orders', logoHash, config.brand.name);
  createHeader(frame, tokens, config.storeName);

  addText(frame, 'Orders', 215, 88, 22, tokens.fonts.bold, tokens.colors.text,
    { name: 'page-title' });

  // Filter tabs
  const filterBtns: OrderFilter[] = ['All', 'Pending', 'Completed', 'Returned'];
  filterBtns.forEach((label, i) => {
    const isActive = label === filter;
    const btn = addFrame(frame, `filter-${label}`, 215 + i * 130, 122, 118, 32);
    btn.fills = isActive ? [solid(tokens.colors.primary)] : [solid(tokens.colors.bg)];
    btn.cornerRadius = 16;
    addText(btn, label === 'All' ? 'All Orders' : label, 0, 8, 12,
      isActive ? tokens.fonts.semibold : tokens.fonts.regular,
      isActive ? tokens.colors.primaryText : tokens.colors.textMuted,
      { width: 118, align: 'CENTER' }
    );
  });

  // Table header
  const headerY = 170;
  addRect(frame, 215, headerY, 1210, 40, tokens.colors.bg);
  const cols = [
    { label: 'Order ID',    x: 230,  w: 140 },
    { label: 'Customer',    x: 380,  w: 180 },
    { label: 'Items',       x: 570,  w: 80  },
    { label: 'Total',       x: 660,  w: 110 },
    { label: 'Payment',     x: 780,  w: 100 },
    { label: 'Status',      x: 890,  w: 120 },
    { label: 'Date',        x: 1020, w: 140 },
    { label: 'Action',      x: 1170, w: 100 },
  ];

  cols.forEach((col) => {
    addText(frame, col.label, col.x, headerY + 12, 11, tokens.fonts.semibold,
      tokens.colors.textMuted, { width: col.w, name: `th-${col.label}` });
  });
  addLine(frame, 215, headerY + 40, 1210, tokens.colors.border, 1);

  // Filter rows
  const visibleOrders = filter === 'All'
    ? ALL_ORDER_DATA
    : ALL_ORDER_DATA.filter(o => o.status === filter);

  const statusColors: Record<string, RGB> = {
    Completed:  tokens.colors.success,
    Pending:    { r: 0.95, g: 0.6,  b: 0.1 },
    Processing: tokens.colors.primary,
    Returned:   tokens.colors.danger,
  };

  if (visibleOrders.length === 0) {
    addText(frame, `No ${filter.toLowerCase()} orders`, 215, 320, 14, tokens.fonts.regular,
      tokens.colors.textMuted, { width: 1210, align: 'CENTER' });
  }

  const today = new Date();
  visibleOrders.forEach((order, i) => {
    const rowY = headerY + 50 + i * 56;
    const sc = statusColors[order.status] ?? tokens.colors.textMuted;
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;

    addText(frame, order.id, 230, rowY + 16, 13, tokens.fonts.medium,
      tokens.colors.primary, { name: `order-id-${i}` });
    addText(frame, order.customer, 380, rowY + 16, 13, tokens.fonts.regular,
      tokens.colors.text, { width: 170 });
    addText(frame, String(order.items), 570, rowY + 16, 13, tokens.fonts.regular,
      tokens.colors.text);
    addText(frame, `₹${config.product.price * order.items}`, 660, rowY + 16, 13,
      tokens.fonts.semibold, tokens.colors.text);
    addText(frame, order.payment, 780, rowY + 16, 13, tokens.fonts.regular,
      tokens.colors.text);

    // Status badge
    const badgeW = order.status.length * 8 + 16;
    const badge = addFrame(frame, `badge-${i}`, 890, rowY + 10, badgeW, 24);
    badge.fills = [solid(sc, 0.12)];
    badge.cornerRadius = 4;
    addText(badge, order.status, 0, 6, 11, tokens.fonts.semibold, sc,
      { width: badgeW, align: 'CENTER' });

    addText(frame, dateStr, 1020, rowY + 16, 12, tokens.fonts.regular,
      tokens.colors.textMuted);

    // View button
    const viewBtn = addFrame(frame, `view-${i}`, 1170, rowY + 8, 72, 28, tokens.colors.bg);
    viewBtn.cornerRadius = 4;
    viewBtn.strokes = [solid(tokens.colors.border, 0.8)];
    viewBtn.strokeWeight = 1;
    addText(viewBtn, 'View', 0, 7, 12, tokens.fonts.medium, tokens.colors.text,
      { width: 72, align: 'CENTER' });

    if (i < visibleOrders.length - 1) {
      addLine(frame, 215, rowY + 50, 1210, tokens.colors.border, 0.6);
    }
  });

  return frame;
}
