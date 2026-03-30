import { BrandConfig, Tokens } from '../types';
import { addRect, addText, addLine, addFrame, addImageRect, solid } from '../helpers';

const PIN_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];

export function createCustomerLogin(
  tokens: Tokens,
  logoHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '02 - Staff / Customer Login', 0, 0, 1440, 838, tokens.colors.bg);
  addRect(frame, 0, 0, 1440, 180, tokens.colors.primary);

  // ── Card ──────────────────────────────────────────────────────────────
  const card = addFrame(frame, 'PinCard', 520, 120, 400, 590, tokens.colors.surface);
  card.cornerRadius = 12;
  card.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: 0.1 },
    offset: { x: 0, y: 8 },
    radius: 20,
    spread: 0,
    visible: true,
    blendMode: 'NORMAL',
  }];

  // Logo
  if (logoHash) {
    addImageRect(card, 150, 24, 100, 56, logoHash, 'FIT', 4);
  } else {
    addText(card, config.brand.name.toUpperCase(), 20, 32, 18, tokens.fonts.bold,
      tokens.colors.primary, { width: 360, align: 'CENTER' });
  }

  addText(card, 'Staff Login', 20, 96, 20, tokens.fonts.bold,
    tokens.colors.text, { width: 360, align: 'CENTER', name: 'pin-title' });
  addText(card, 'Enter your 4-digit PIN to continue', 20, 122, 12, tokens.fonts.regular,
    tokens.colors.textMuted, { width: 360, align: 'CENTER' });

  // Role selector
  const roleRow = addFrame(card, 'RoleRow', 20, 158, 360, 40);
  roleRow.fills = [solid(tokens.colors.bg)];
  roleRow.cornerRadius = 6;

  const roles = ['Manager', 'Sales Staff', 'Cashier'];
  roles.forEach((role, i) => {
    const isActive = i === 1;
    const roleBtn = addFrame(roleRow, role, 4 + i * 118, 4, 112, 32);
    roleBtn.fills = isActive ? [solid(tokens.colors.primary)] : [];
    roleBtn.cornerRadius = 4;
    addText(roleBtn, role, 8, 9, 12,
      isActive ? tokens.fonts.semibold : tokens.fonts.medium,
      isActive ? tokens.colors.primaryText : tokens.colors.textMuted,
      { width: 96, align: 'CENTER' }
    );
  });

  // PIN dots display
  const pinDisplay = addFrame(card, 'PinDisplay', 100, 214, 200, 52);
  pinDisplay.fills = [solid(tokens.colors.bg)];
  pinDisplay.cornerRadius = 8;
  [0, 1, 2, 3].forEach((i) => {
    addRect(pinDisplay, 36 + i * 34, 16, 20, 20,
      i < 2 ? tokens.colors.primary : tokens.colors.border,
      { cornerRadius: 10 }
    );
  });

  // PIN pad (4 rows × 3 cols)
  PIN_LABELS.forEach((label, idx) => {
    if (!label) return;
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const btn = addFrame(card, `pin-${label}`, 20 + col * 122, 286 + row * 64, 108, 52);
    btn.fills = [solid(tokens.colors.bg)];
    btn.cornerRadius = 8;
    btn.strokes = [solid(tokens.colors.border, 0.5)];
    btn.strokeWeight = 1;
    addText(btn, label, 0, 14, 20, tokens.fonts.semibold,
      tokens.colors.text, { width: 108, align: 'CENTER' });
  });

  // Login button
  const loginBtn = addFrame(card, 'LoginBtn', 20, 546, 360, 24);
  loginBtn.fills = [];
  addText(loginBtn, 'Cancel', 0, 4, 13, tokens.fonts.medium,
    tokens.colors.textMuted, { width: 360, align: 'CENTER' });

  return frame;
}
