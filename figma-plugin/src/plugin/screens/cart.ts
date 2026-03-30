import { BrandConfig, Tokens } from '../types';
import { addRect, addText, addLine, addFrame, addImageRect, solid } from '../helpers';
import { createSidebar } from '../components/sidebar';
import { createHeader } from '../components/header';

export function createCart(
  tokens: Tokens,
  logoHash: string | null,
  productImageHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '05 - Cart & Checkout', 0, 0, 1440, 838, tokens.colors.surface);

  createSidebar(frame, tokens, 'Sales', logoHash, config.brand.name);
  createHeader(frame, tokens, config.storeName);

  // ── Left: Cart items ──────────────────────────────────────────────────
  addText(frame, 'Cart', 215, 88, 22, tokens.fonts.bold, tokens.colors.text, { name: 'page-title' });
  addText(frame, '3 items', 215, 118, 12, tokens.fonts.regular, tokens.colors.textMuted);

  // Cart items
  const cartItems = [
    { name: config.product.name, price: config.product.price, qty: 2 },
    { name: `${config.categories[1] ?? 'Item'} Special`, price: Math.round(config.product.price * 0.6), qty: 1 },
    { name: `${config.categories[0] ?? 'Product'} Premium`, price: Math.round(config.product.price * 1.2), qty: 1 },
  ];

  cartItems.forEach((item, i) => {
    const y = 148 + i * 80;
    addLine(frame, 215, y, 600, tokens.colors.border, 0.8);

    // Product thumbnail
    if (productImageHash) {
      addImageRect(frame, 215, y + 10, 56, 56, productImageHash, 'FILL', 4);
    } else {
      addRect(frame, 215, y + 10, 56, 56, tokens.colors.bg, { cornerRadius: 4 });
    }

    addText(frame, item.name, 282, y + 14, 13, tokens.fonts.medium,
      tokens.colors.text, { width: 350, name: `cart-item-${i}` });
    addText(frame, `SKU: ${config.product.sku}`, 282, y + 36, 11,
      tokens.fonts.regular, tokens.colors.textMuted, { width: 200 });
    addText(frame, `₹${item.price * item.qty}`, 740, y + 20, 15, tokens.fonts.bold,
      tokens.colors.text, { align: 'RIGHT' });

    // Qty controls
    const qtyFrame = addFrame(frame, `qty-${i}`, 640, y + 14, 80, 28, tokens.colors.bg);
    qtyFrame.cornerRadius = 4;
    addText(qtyFrame, '−', 8, 6, 14, tokens.fonts.bold, tokens.colors.text);
    addText(qtyFrame, String(item.qty), 0, 6, 14, tokens.fonts.semibold,
      tokens.colors.text, { width: 80, align: 'CENTER' });
    addText(qtyFrame, '+', 58, 6, 14, tokens.fonts.bold, tokens.colors.primary);
  });

  // ── Right panel: Payment summary ──────────────────────────────────────
  addRect(frame, 842, 68, 598, 770, tokens.colors.bg, { name: 'PaymentBg' });
  addText(frame, 'Order Summary', 862, 92, 16, tokens.fonts.bold, tokens.colors.text);

  const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = Math.round(subtotal * 0.1);
  const total = subtotal - discount;

  // Summary rows
  const rows = [
    { label: 'Subtotal', value: `₹${subtotal}` },
    { label: 'Discount (10%)', value: `-₹${discount}`, highlight: true },
    { label: 'Delivery', value: 'Free' },
  ];
  rows.forEach((r, i) => {
    addText(frame, r.label, 862, 140 + i * 36, 13, tokens.fonts.regular,
      r.highlight ? tokens.colors.success : tokens.colors.textMuted);
    addText(frame, r.value, 862, 140 + i * 36, 13, tokens.fonts.semibold,
      r.highlight ? tokens.colors.success : tokens.colors.text,
      { width: 558, align: 'RIGHT' });
  });

  addLine(frame, 862, 256, 558, tokens.colors.border, 1);
  addText(frame, 'Total', 862, 270, 16, tokens.fonts.bold, tokens.colors.text);
  addText(frame, `₹${total}`, 862, 270, 18, tokens.fonts.bold,
    tokens.colors.primary, { width: 558, align: 'RIGHT' });

  // Coupon
  addText(frame, 'Apply Coupon', 862, 312, 12, tokens.fonts.medium, tokens.colors.textMuted);
  const couponInput = addFrame(frame, 'CouponInput', 862, 330, 460, 40, tokens.colors.surface);
  couponInput.cornerRadius = 6;
  couponInput.strokes = [solid(tokens.colors.border)];
  couponInput.strokeWeight = 1;
  addText(couponInput, 'Enter coupon code', 14, 12, 12, tokens.fonts.regular, tokens.colors.textMuted);
  const applyBtn = addFrame(frame, 'ApplyBtn', 862 + 470, 330, 80, 40, tokens.colors.primary);
  applyBtn.cornerRadius = 6;
  addText(applyBtn, 'Apply', 10, 12, 12, tokens.fonts.semibold, tokens.colors.primaryText);

  // Payment methods
  addText(frame, 'Payment Method', 862, 390, 13, tokens.fonts.semibold, tokens.colors.text);
  const methods = ['Cash', 'Card', 'UPI', 'EMI'];
  methods.forEach((m, i) => {
    const isActive = i === 0;
    const mBtn = addFrame(frame, `pay-${m}`, 862 + i * 134, 412, 120, 52);
    mBtn.cornerRadius = 8;
    mBtn.fills = isActive ? [solid(tokens.colors.primary)] : [solid(tokens.colors.surface)];
    mBtn.strokes = isActive ? [] : [solid(tokens.colors.border)];
    mBtn.strokeWeight = 1;
    addRect(mBtn, 48, 10, 24, 20, isActive ? tokens.colors.primaryText : tokens.colors.border,
      { cornerRadius: 3 });
    addText(mBtn, m, 0, 36, 12, tokens.fonts.semibold,
      isActive ? tokens.colors.primaryText : tokens.colors.textMuted,
      { width: 120, align: 'CENTER' });
  });

  // Place order button
  const orderBtn = addFrame(frame, 'PlaceOrderBtn', 862, 740, 558, 52, tokens.colors.primary);
  orderBtn.cornerRadius = 8;
  addText(orderBtn, `PLACE ORDER  •  ₹${total}`, 0, 16, 14, tokens.fonts.bold,
    tokens.colors.primaryText, { width: 558, align: 'CENTER', letterSpacing: 0.6 });

  return frame;
}
