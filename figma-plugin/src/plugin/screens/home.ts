import { BrandConfig, Tokens } from '../types';
import { addRect, addText, addLine, addFrame, solid } from '../helpers';
import { createSidebar } from '../components/sidebar';
import { createHeader } from '../components/header';

const SHOPIFY_COUPONS = [
  { code: 'FLAT40',  desc: 'Save ₹40 on this order!' },
  { code: 'FLAT500', desc: 'Save ₹500 on this order!' },
];

const EMPLOYEES = [
  { name: 'Priya Sharma',  role: 'Store Manager'   },
  { name: 'Rahul Gupta',   role: 'Senior Cashier'  },
  { name: 'Anita Singh',   role: 'Cashier'         },
  { name: 'Vikram Nair',   role: 'Floor Staff'     },
  { name: 'Deepak Joshi',  role: 'Floor Staff'     },
];

function couponCode(brand: string) {
  return brand.replace(/\s/g, '').toUpperCase().slice(0, 6) + '10';
}

export function createHome(
  tokens: Tokens,
  logoHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '03 - Home', 0, 0, 1440, 838, tokens.colors.surface);

  createSidebar(frame, tokens, 'Home', logoHash, config.brand.name);
  createHeader(frame, tokens, config.storeName);

  // ── Right panel ────────────────────────────────────────────────────────
  addRect(frame, 842, 68, 598, 770, tokens.colors.bg, { name: 'RightPanelBg' });

  // Scan barcode section
  addText(frame, 'Scan barcode', 862, 92, 14, tokens.fonts.semibold, tokens.colors.text);
  const scanInput = addFrame(frame, 'ScanInput', 862, 114, 460, 44, tokens.colors.surface);
  scanInput.cornerRadius = 6;
  scanInput.strokes = [solid(tokens.colors.border)];
  scanInput.strokeWeight = 1;
  addText(scanInput, 'Scan or enter barcode...', 14, 13, 13,
    tokens.fonts.regular, tokens.colors.textMuted);
  const scanBtn = addFrame(frame, 'ScanBtn', 862 + 390, 114, 70, 44, tokens.colors.primary);
  scanBtn.cornerRadius = 6;
  addText(scanBtn, 'SCAN', 8, 14, 12, tokens.fonts.bold,
    tokens.colors.primaryText, { letterSpacing: 0.8 });

  // Employee dropdown — shows "Select an employee" as default
  addText(frame, 'Employee  *', 862, 172, 14, tokens.fonts.semibold, tokens.colors.text);
  const empSelect = addFrame(frame, 'EmployeeSelect', 862, 192, 460, 44, tokens.colors.surface);
  empSelect.cornerRadius = 6;
  empSelect.strokes = [solid(tokens.colors.border)];
  empSelect.strokeWeight = 1;
  addText(empSelect, 'Select an employee', 14, 13, 13,
    tokens.fonts.regular, tokens.colors.textMuted);
  // Chevron down arrow
  addRect(empSelect, 432, 19, 10, 2, tokens.colors.textMuted, { cornerRadius: 1, opacity: 0.6 });
  addRect(empSelect, 434, 21, 6, 2, tokens.colors.textMuted, { cornerRadius: 1, opacity: 0.6 });

  // ── Main content ────────────────────────────────────────────────────────
  addText(frame, 'Home', 240, 92, 24, tokens.fonts.bold,
    tokens.colors.text, { name: 'page-title' });

  // Store coupons
  const storeCode = couponCode(config.brand.name);
  const coupons = [
    { code: storeCode, desc: `Save 10% off on the order` },
    { code: 'WELCOME5', desc: 'Save 5% off on 1st order' },
  ];

  addText(frame, 'STORE COUPONS', 240, 140, 16, tokens.fonts.semibold,
    tokens.colors.text, { letterSpacing: 0.5, name: 'store-coupons-title' });

  coupons.forEach((c, i) => {
    const y = 174 + i * 64;
    addText(frame, c.code, 240, y, 15, tokens.fonts.semibold, tokens.colors.text,
      { name: `coupon-${c.code}` });
    addText(frame, c.desc, 240, y + 22, 13, tokens.fonts.regular, tokens.colors.textMuted,
      { width: 500 });
    addLine(frame, 240, y + 50, 570, tokens.colors.border, 1);
  });

  // Shopify coupons
  addText(frame, 'SHOPIFY COUPONS', 240, 322, 16, tokens.fonts.semibold,
    tokens.colors.text, { letterSpacing: 0.5 });

  SHOPIFY_COUPONS.forEach((c, i) => {
    const y = 352 + i * 64;
    addText(frame, c.code, 240, y, 15, tokens.fonts.semibold, tokens.colors.text,
      { name: `shopify-${c.code}` });
    addText(frame, c.desc, 240, y + 22, 13, tokens.fonts.regular, tokens.colors.textMuted,
      { width: 500 });
    addLine(frame, 240, y + 50, 570, tokens.colors.border, 1);
  });

  return frame;
}

// ── Employee dropdown — full 1440×838 frame navigated to from Home ──────
// Dark backdrop + dropdown card positioned at the select box location.
// Each employee option navigates back to the Home screen.
export function createEmployeeDropdown(tokens: Tokens): FrameNode {
  const overlay = addFrame(null, 'EmployeeDropdownOverlay', 0, 0, 1440, 838);
  overlay.fills = [solid({ r: 0, g: 0, b: 0 }, 0.3)]; // dim backdrop

  const itemH = 54;
  const w = 460;
  const h = EMPLOYEES.length * itemH + 8;

  // Position dropdown card just below the empSelect (empSelect: x=862, y=192, h=44)
  const dropdown = addFrame(overlay, 'DropdownCard', 862, 236, w, h);
  dropdown.fills = [solid({ r: 1, g: 1, b: 1 })];
  dropdown.cornerRadius = 8;
  dropdown.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: 0.15 },
    offset: { x: 0, y: 8 },
    radius: 24, spread: 0, visible: true, blendMode: 'NORMAL',
  }];

  EMPLOYEES.forEach((emp, i) => {
    const item = addFrame(dropdown, `emp-option-${i}`, 0, 4 + i * itemH, w, itemH);
    item.fills = [solid({ r: 1, g: 1, b: 1 })];

    const avatarBg = addFrame(item, `emp-avatar-${i}`, 12, 11, 32, 32, tokens.colors.bg);
    avatarBg.cornerRadius = 16;
    addText(avatarBg, emp.name.charAt(0), 0, 8, 13, tokens.fonts.bold,
      tokens.colors.textMuted, { width: 32, align: 'CENTER' });

    addText(item, emp.name, 54, 8, 13, tokens.fonts.semibold, tokens.colors.text,
      { width: 320 });
    addText(item, emp.role, 54, 27, 11, tokens.fonts.regular, tokens.colors.textMuted,
      { width: 320 });

    if (i < EMPLOYEES.length - 1) {
      addLine(item, 12, itemH - 1, w - 24, tokens.colors.border, 0.4);
    }
  });

  return overlay;
}
