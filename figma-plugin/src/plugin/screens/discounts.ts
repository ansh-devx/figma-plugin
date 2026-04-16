import { BrandConfig, Tokens } from '../types';
import { addRect, addText, addLine, addFrame, solid } from '../helpers';
import { createSidebar } from '../components/sidebar';
import { createHeader } from '../components/header';

const STORE_COUPON_DATA = [
  {
    code: '',  // filled with brand code at runtime
    title: '10% Off All Orders',
    desc: 'Applies 10% discount on entire cart value',
    type: 'Percentage', value: '10%', used: 142, active: true,
  },
  {
    code: 'WELCOME5',
    title: '5% First Order',
    desc: 'One-time discount for new customers',
    type: 'Percentage', value: '5%', used: 87, active: true,
  },
  {
    code: 'FLAT40',
    title: 'Flat ₹40 Off',
    desc: 'Fixed discount of ₹40 on orders above ₹500',
    type: 'Fixed', value: '₹40', used: 204, active: true,
  },
  {
    code: 'FLAT500',
    title: 'Flat ₹500 Off',
    desc: 'Fixed discount of ₹500 on orders above ₹3000',
    type: 'Fixed', value: '₹500', used: 56, active: false,
  },
];

interface AutoDiscount {
  id: string;
  title: string;
  desc: string;
  type: 'Volume' | 'BOGO' | 'Bundle';
  condition: string;
  tiers?: { range: string; value: string }[];
  reward?: string;
  used: number;
  active: boolean;
}

const AUTO_DISCOUNT_DATA: AutoDiscount[] = [
  {
    id: 'VOL_TIER',
    title: 'Volume Pricing — Tiered',
    desc: 'Automatically applied based on cart quantity — no code needed',
    type: 'Volume',
    condition: 'Min 2 items in cart',
    tiers: [
      { range: '2 – 4 units', value: '10% off' },
      { range: '5 – 9 units', value: '15% off' },
      { range: '10 + units',  value: '20% off' },
    ],
    used: 312,
    active: true,
  },
  {
    id: 'BOGO_FREE',
    title: 'Buy 1 Get 1 Free',
    desc: 'Second item of equal or lesser value is added for free automatically',
    type: 'BOGO',
    condition: 'Equal or lesser value',
    reward: 'Get 1 FREE',
    used: 189,
    active: true,
  },
  {
    id: 'BUNDLE_2',
    title: 'Bundle & Save ₹200',
    desc: 'Pick any 2 products from the same category and save ₹200 instantly',
    type: 'Bundle',
    condition: 'Min 2 · Same category',
    reward: 'Save ₹200',
    used: 64,
    active: false,
  },
];

const SHOPIFY_COUPON_DATA = [
  {
    code: 'WELCOME10',
    title: '10% Off First Order',
    desc: 'Shopify automatic discount for new customers',
    type: 'Percentage', value: '10%', used: 324, active: true,
  },
  {
    code: 'SUMMER2024',
    title: '₹200 Off Summer Sale',
    desc: 'Summer sale discount from Shopify campaign',
    type: 'Fixed', value: '₹200', used: 156, active: true,
  },
  {
    code: 'FREESHIP',
    title: 'Free Shipping',
    desc: 'Free shipping on all orders above ₹999',
    type: 'Shipping', value: 'FREE', used: 892, active: true,
  },
];

function drawCouponCard(
  frame: FrameNode,
  coupon: { code: string; title: string; desc: string; type: string; value: string; used: number; active: boolean },
  index: number,
  tokens: Tokens
): void {
  const cardY = 172 + index * 112;
  const card = addFrame(frame, `coupon-${coupon.code}`, 215, cardY, 1210, 100,
    tokens.colors.surface);
  card.cornerRadius = 8;
  card.strokes = [solid(tokens.colors.border, 0.7)];
  card.strokeWeight = 1;
  card.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: 0.04 },
    offset: { x: 0, y: 2 },
    radius: 6, spread: 0, visible: true, blendMode: 'NORMAL',
  }];

  addRect(card, 0, 0, 4, 100, coupon.active ? tokens.colors.primary : tokens.colors.border,
    { cornerRadius: 4 });

  const codeW = coupon.code.length * 9 + 20;
  const codePill = addFrame(card, 'codePill', 16, 16, codeW, 28);
  codePill.fills = [solid(tokens.colors.primary, 0.1)];
  codePill.cornerRadius = 4;
  addText(codePill, coupon.code, 0, 7, 12, tokens.fonts.bold, tokens.colors.primary,
    { width: codeW, align: 'CENTER' });

  addText(card, coupon.title, 16 + codeW + 16, 20, 14, tokens.fonts.semibold,
    tokens.colors.text, { width: 400 });
  addText(card, coupon.desc, 16, 56, 12, tokens.fonts.regular,
    tokens.colors.textMuted, { width: 600 });

  const typeW = coupon.type.length * 7 + 16;
  const typeBadge = addFrame(card, 'typeBadge', 660, 16, typeW, 24);
  typeBadge.fills = [solid(tokens.colors.bg)];
  typeBadge.cornerRadius = 4;
  addText(typeBadge, coupon.type, 0, 6, 10, tokens.fonts.medium,
    tokens.colors.textMuted, { width: typeW, align: 'CENTER' });

  addText(card, coupon.value, 760, 22, 18, tokens.fonts.bold, tokens.colors.primary);
  addText(card, `${coupon.used} uses`, 860, 26, 12, tokens.fonts.regular,
    tokens.colors.textMuted);

  const toggleBg = addFrame(card, 'toggle', 1140, 38, 44, 22);
  toggleBg.cornerRadius = 11;
  toggleBg.fills = [solid(coupon.active ? tokens.colors.primary : tokens.colors.border)];
  addRect(toggleBg, coupon.active ? 24 : 2, 2, 18, 18, { r: 1, g: 1, b: 1 }, { cornerRadius: 9 });
  addText(card, coupon.active ? 'Active' : 'Inactive', 1010, 38, 11, tokens.fonts.medium,
    coupon.active ? tokens.colors.success : tokens.colors.textMuted);

  const editBtn = addFrame(card, 'editBtn', 1080, 34, 50, 28, tokens.colors.bg);
  editBtn.cornerRadius = 4;
  editBtn.strokes = [solid(tokens.colors.border, 0.8)];
  editBtn.strokeWeight = 1;
  addText(editBtn, 'Edit', 0, 8, 11, tokens.fonts.medium, tokens.colors.text,
    { width: 50, align: 'CENTER' });
}

type DiscountTab = 'Store Coupons' | 'Auto Discounts' | 'Shopify Coupons';

// Amber accent for auto/rule-based discounts — distinct from brand primary
const AMBER = { r: 0.93, g: 0.58, b: 0.08 };

function drawAutoDiscountCard(
  frame: FrameNode,
  discount: AutoDiscount,
  index: number,
  startY: number,
  tokens: Tokens
): void {
  const cardH = 120;
  const cardY = startY + index * (cardH + 12);
  const card = addFrame(frame, `auto-${discount.id}`, 215, cardY, 1210, cardH,
    tokens.colors.surface);
  card.cornerRadius = 8;
  card.strokes = [solid(tokens.colors.border, 0.7)];
  card.strokeWeight = 1;
  card.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: 0.04 },
    offset: { x: 0, y: 2 },
    radius: 6, spread: 0, visible: true, blendMode: 'NORMAL',
  }];

  // Left stripe — amber for active, muted for inactive
  addRect(card, 0, 0, 4, cardH, discount.active ? AMBER : tokens.colors.border,
    { cornerRadius: 4 });

  // "AUTO" pill — replaces the code pill used on regular coupons
  const autoPill = addFrame(card, 'autoPill', 16, 14, 48, 22);
  autoPill.fills = [solid(AMBER, 0.12)];
  autoPill.cornerRadius = 4;
  addText(autoPill, 'AUTO', 0, 6, 9, tokens.fonts.bold, AMBER,
    { width: 48, align: 'CENTER' });

  // Title + description + condition chip
  addText(card, discount.title, 76, 16, 14, tokens.fonts.semibold,
    tokens.colors.text, { width: 460 });
  addText(card, discount.desc, 16, 46, 11, tokens.fonts.regular,
    tokens.colors.textMuted, { width: 580 });

  const condW = discount.condition.length * 6.5 + 20;
  const condChip = addFrame(card, 'condChip', 16, 76, condW, 22);
  condChip.fills = [solid(tokens.colors.bg)];
  condChip.cornerRadius = 4;
  condChip.strokes = [solid(tokens.colors.border, 0.8)];
  condChip.strokeWeight = 1;
  addText(condChip, discount.condition, 0, 6, 9, tokens.fonts.medium,
    tokens.colors.textMuted, { width: condW, align: 'CENTER' });

  // Type badge (Volume / BOGO / Bundle)
  const typeW = discount.type.length * 7 + 16;
  const typeBadge = addFrame(card, 'typeBadge', 660, 14, typeW, 24);
  typeBadge.fills = [solid(AMBER, 0.1)];
  typeBadge.cornerRadius = 4;
  addText(typeBadge, discount.type, 0, 6, 10, tokens.fonts.semibold, AMBER,
    { width: typeW, align: 'CENTER' });

  addText(card, `${discount.used} uses`, 660, 52, 12, tokens.fonts.regular,
    tokens.colors.textMuted);

  // Value area — tier table for Volume, reward label for BOGO/Bundle
  if (discount.type === 'Volume' && discount.tiers) {
    discount.tiers.forEach((tier, ti) => {
      const ty = 16 + ti * 28;
      addText(card, tier.range, 790, ty, 10, tokens.fonts.regular,
        tokens.colors.textMuted, { width: 80 });
      addText(card, tier.value, 890, ty, 11, tokens.fonts.semibold, AMBER,
        { width: 70 });
    });
  } else if (discount.reward) {
    addText(card, discount.reward, 790, 42, 17, tokens.fonts.bold, AMBER);
  }

  // Active/Inactive status + toggle (vertically centered in 120px card)
  const toggleBg = addFrame(card, 'toggle', 1140, 49, 44, 22);
  toggleBg.cornerRadius = 11;
  toggleBg.fills = [solid(discount.active ? tokens.colors.primary : tokens.colors.border)];
  addRect(toggleBg, discount.active ? 24 : 2, 2, 18, 18, { r: 1, g: 1, b: 1 }, { cornerRadius: 9 });
  addText(card, discount.active ? 'Active' : 'Inactive', 1010, 49, 11, tokens.fonts.medium,
    discount.active ? tokens.colors.success : tokens.colors.textMuted);

  const editBtn = addFrame(card, 'editBtn', 1080, 46, 50, 28, tokens.colors.bg);
  editBtn.cornerRadius = 4;
  editBtn.strokes = [solid(tokens.colors.border, 0.8)];
  editBtn.strokeWeight = 1;
  addText(editBtn, 'Edit', 0, 8, 11, tokens.fonts.medium, tokens.colors.text,
    { width: 50, align: 'CENTER' });
}

function drawTabs(
  frame: FrameNode,
  activeTab: DiscountTab,
  tokens: Tokens
): void {
  const tabs: DiscountTab[] = ['Store Coupons', 'Auto Discounts', 'Shopify Coupons'];
  tabs.forEach((tab, i) => {
    const isActive = tab === activeTab;
    // Use FrameNode as clickable hit-area — reactions on TextNodes are rejected at runtime
    const tabFrame = addFrame(frame, `tab-${tab}`, 215 + i * 160, 118, 136, 36);
    tabFrame.fills = [];
    addText(tabFrame, tab, 0, 8, 13,
      isActive ? tokens.fonts.semibold : tokens.fonts.regular,
      isActive ? tokens.colors.primary : tokens.colors.textMuted);
    if (isActive) {
      addRect(frame, 215 + i * 160, 152, Math.min(tab.length * 7 + 4, 132), 2,
        tokens.colors.primary);
    }
  });
  addLine(frame, 215, 155, 1210, tokens.colors.border, 1);
}

// ── Store Coupons tab (with + New Coupon button) ─────────────────────────
export function createDiscounts(
  tokens: Tokens,
  logoHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '08 - Discounts', 0, 0, 1440, 838, tokens.colors.surface);
  createSidebar(frame, tokens, 'Coupons', logoHash, config.brand.name);
  createHeader(frame, tokens, config.storeName);

  addText(frame, 'Discounts & Coupons', 215, 88, 22, tokens.fonts.bold, tokens.colors.text);

  // + New Coupon button (only on Store Coupons tab)
  const createBtn = addFrame(frame, 'CreateCouponBtn', 1300, 84, 125, 36, tokens.colors.primary);
  createBtn.cornerRadius = 6;
  addText(createBtn, '+ New Coupon', 12, 10, 12, tokens.fonts.semibold,
    tokens.colors.primaryText);

  drawTabs(frame, 'Store Coupons', tokens);

  const brandCode = config.brand.name.replace(/\s/g, '').toUpperCase().slice(0, 6);
  const coupons = STORE_COUPON_DATA.map((c, i) => ({
    ...c,
    code: i === 0 ? `${brandCode}10` : c.code,
  }));
  coupons.forEach((coupon, i) => drawCouponCard(frame, coupon, i, tokens));

  return frame;
}

// ── Shopify Coupons tab (no + New Coupon button) ─────────────────────────
export function createDiscountsShopify(
  tokens: Tokens,
  logoHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '08 - Discounts (Shopify)', 0, 0, 1440, 838,
    tokens.colors.surface);
  createSidebar(frame, tokens, 'Coupons', logoHash, config.brand.name);
  createHeader(frame, tokens, config.storeName);

  addText(frame, 'Discounts & Coupons', 215, 88, 22, tokens.fonts.bold, tokens.colors.text);
  // Note: No "+ New Coupon" button for Shopify-managed coupons

  drawTabs(frame, 'Shopify Coupons', tokens);

  // Shopify badge info
  const infoBanner = addFrame(frame, 'ShopifyBanner', 215, 162, 1210, 36, tokens.colors.bg);
  infoBanner.cornerRadius = 6;
  infoBanner.strokes = [solid(tokens.colors.border, 0.5)];
  infoBanner.strokeWeight = 1;
  addText(infoBanner,
    'These coupons are synced from your Shopify Admin. Manage them at admin.shopify.com',
    12, 10, 12, tokens.fonts.regular, tokens.colors.textMuted, { width: 1180 });

  SHOPIFY_COUPON_DATA.forEach((coupon, i) => {
    // Adjust cardY to account for the banner (starts at 172 + 46 = 218)
    const cardY = 218 + i * 112;
    const card = addFrame(frame, `coupon-${coupon.code}`, 215, cardY, 1210, 100,
      tokens.colors.surface);
    card.cornerRadius = 8;
    card.strokes = [solid(tokens.colors.border, 0.7)];
    card.strokeWeight = 1;
    card.effects = [{
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: 0.04 },
      offset: { x: 0, y: 2 },
      radius: 6, spread: 0, visible: true, blendMode: 'NORMAL',
    }];

    addRect(card, 0, 0, 4, 100, coupon.active ? tokens.colors.primary : tokens.colors.border,
      { cornerRadius: 4 });

    const codeW = coupon.code.length * 9 + 20;
    const codePill = addFrame(card, 'codePill', 16, 16, codeW, 28);
    codePill.fills = [solid(tokens.colors.primary, 0.1)];
    codePill.cornerRadius = 4;
    addText(codePill, coupon.code, 0, 7, 12, tokens.fonts.bold, tokens.colors.primary,
      { width: codeW, align: 'CENTER' });

    addText(card, coupon.title, 16 + codeW + 16, 20, 14, tokens.fonts.semibold,
      tokens.colors.text, { width: 400 });
    addText(card, coupon.desc, 16, 56, 12, tokens.fonts.regular,
      tokens.colors.textMuted, { width: 600 });

    const typeW = coupon.type.length * 7 + 16;
    const typeBadge = addFrame(card, 'typeBadge', 660, 16, typeW, 24);
    typeBadge.fills = [solid(tokens.colors.bg)];
    typeBadge.cornerRadius = 4;
    addText(typeBadge, coupon.type, 0, 6, 10, tokens.fonts.medium,
      tokens.colors.textMuted, { width: typeW, align: 'CENTER' });

    addText(card, coupon.value, 760, 22, 18, tokens.fonts.bold, tokens.colors.primary);
    addText(card, `${coupon.used} uses`, 860, 26, 12, tokens.fonts.regular,
      tokens.colors.textMuted);

    // Shopify badge (read-only indicator)
    const sfBadge = addFrame(card, 'sfBadge', 1120, 34, 80, 28);
    sfBadge.fills = [solid({ r: 0.31, g: 0.71, b: 0.47 }, 0.12)];
    sfBadge.cornerRadius = 4;
    addText(sfBadge, 'Shopify', 0, 8, 11, tokens.fonts.semibold,
      { r: 0.11, g: 0.51, b: 0.27 }, { width: 80, align: 'CENTER' });
  });

  return frame;
}

// ── Auto Discounts tab (Volume / BOGO / Bundle — no code needed) ─────────
export function createDiscountsAuto(
  tokens: Tokens,
  logoHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '08 - Discounts (Auto)', 0, 0, 1440, 838,
    tokens.colors.surface);
  createSidebar(frame, tokens, 'Coupons', logoHash, config.brand.name);
  createHeader(frame, tokens, config.storeName);

  addText(frame, 'Discounts & Coupons', 215, 88, 22, tokens.fonts.bold, tokens.colors.text);

  // "+ Auto Discount" button
  const createBtn = addFrame(frame, 'CreateAutoBtn', 1270, 84, 155, 36, AMBER);
  createBtn.cornerRadius = 6;
  addText(createBtn, '+ Auto Discount', 12, 10, 12, tokens.fonts.semibold,
    { r: 1, g: 1, b: 1 });

  drawTabs(frame, 'Auto Discounts', tokens);

  // Info banner explaining auto discounts
  const banner = addFrame(frame, 'AutoBanner', 215, 162, 1210, 36, tokens.colors.bg);
  banner.cornerRadius = 6;
  banner.strokes = [solid(AMBER, 0.35)];
  banner.strokeWeight = 1;
  addText(banner,
    '⚡  Auto discounts apply automatically at checkout — no coupon code needed. Conditions are checked against cart items in real time.',
    12, 10, 12, tokens.fonts.regular, tokens.colors.textMuted, { width: 1180 });

  AUTO_DISCOUNT_DATA.forEach((discount, i) =>
    drawAutoDiscountCard(frame, discount, i, 210, tokens)
  );

  return frame;
}

// ── New Coupon Modal overlay ─────────────────────────────────────────────
export function createNewCouponModal(tokens: Tokens, config: BrandConfig): FrameNode {
  // Full-screen backdrop
  const backdrop = addFrame(null, 'NewCouponModalOverlay', 0, 0, 1440, 838);
  backdrop.fills = [solid({ r: 0, g: 0, b: 0 }, 0.45)];

  // Centered modal card (520×490)
  const mw = 520; const mh = 490;
  const mx = (1440 - mw) / 2;
  const my = (838 - mh) / 2;
  const modal = addFrame(backdrop, 'ModalCard', mx, my, mw, mh,
    { r: 1, g: 1, b: 1 });
  modal.cornerRadius = 12;
  modal.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: 0.2 },
    offset: { x: 0, y: 16 },
    radius: 40, spread: 0, visible: true, blendMode: 'NORMAL',
  }];

  // Header row
  addText(modal, 'Create New Coupon', 24, 20, 17, tokens.fonts.bold, tokens.colors.text);

  // Close button (X)
  const closeBtn = addFrame(modal, 'ModalCloseBtn', mw - 44, 14, 28, 28);
  closeBtn.fills = [solid(tokens.colors.bg)];
  closeBtn.cornerRadius = 6;
  addText(closeBtn, '✕', 0, 6, 13, tokens.fonts.medium, tokens.colors.textMuted,
    { width: 28, align: 'CENTER' });

  addLine(modal, 0, 56, mw, tokens.colors.border, 1);

  // Form helper
  function field(label: string, placeholder: string, x: number, y: number, w: number): void {
    addText(modal, label, x, y, 11, tokens.fonts.semibold, tokens.colors.textMuted);
    const f = addFrame(modal, `field-${label}`, x, y + 18, w, 40, tokens.colors.surface);
    f.cornerRadius = 6;
    f.strokes = [solid(tokens.colors.border)];
    f.strokeWeight = 1;
    addText(f, placeholder, 12, 11, 12, tokens.fonts.regular, tokens.colors.textMuted,
      { width: w - 24 });
  }

  field('Coupon Code', 'e.g. SUMMER25', 24, 72, mw - 48);
  field('Discount Type', 'Percentage  ▾', 24, 148, 228);
  field('Discount Value', 'e.g. 25', 268, 148, mw - 48 - 228 + 20);
  field('Minimum Order Amount (₹)', 'e.g. 500', 24, 224, 228);
  field('Expiry Date', 'DD / MM / YYYY', 268, 224, mw - 48 - 228 + 20);

  // Description / Notes
  addText(modal, 'Description (optional)', 24, 302, 11, tokens.fonts.semibold,
    tokens.colors.textMuted);
  const notesField = addFrame(modal, 'field-notes', 24, 320, mw - 48, 68,
    tokens.colors.surface);
  notesField.cornerRadius = 6;
  notesField.strokes = [solid(tokens.colors.border)];
  notesField.strokeWeight = 1;
  addText(notesField, 'Add a short description for this coupon...', 12, 12, 12,
    tokens.fonts.regular, tokens.colors.textMuted, { width: mw - 72 });

  addLine(modal, 0, 404, mw, tokens.colors.border, 1);

  // Buttons
  const cancelBtn = addFrame(modal, 'ModalCancelBtn', 24, 418, 220, 40, tokens.colors.bg);
  cancelBtn.cornerRadius = 6;
  cancelBtn.strokes = [solid(tokens.colors.border)];
  cancelBtn.strokeWeight = 1;
  addText(cancelBtn, 'Cancel', 0, 11, 13, tokens.fonts.medium, tokens.colors.text,
    { width: 220, align: 'CENTER' });

  const createBtn = addFrame(modal, 'ModalCreateBtn', 268, 418, mw - 48 - 220 + 20, 40,
    tokens.colors.primary);
  createBtn.cornerRadius = 6;
  addText(createBtn, 'Create Coupon', 0, 11, 13, tokens.fonts.semibold,
    tokens.colors.primaryText, { width: mw - 48 - 220 + 20, align: 'CENTER' });

  return backdrop;
}
