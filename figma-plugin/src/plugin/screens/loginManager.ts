import { BrandConfig, Tokens } from '../types';
import { addRect, addText, addLine, addFrame, addImageRect, solid } from '../helpers';

export function createManagerLogin(
  tokens: Tokens,
  logoHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '01 - Manager Login', 0, 0, 1440, 838, tokens.colors.bg);

  // Background with brand-colored top strip
  addRect(frame, 0, 0, 1440, 200, tokens.colors.primary);
  // Subtle overlay for depth
  addRect(frame, 0, 0, 1440, 838, { r: 0, g: 0, b: 0 }, { opacity: 0.03 });

  // ── Centered card ──────────────────────────────────────────────────────
  const card = addFrame(frame, 'LoginCard', 540, 140, 360, 480, tokens.colors.surface);
  card.cornerRadius = 12;
  card.effects = [{
    type: 'DROP_SHADOW',
    color: { r: 0, g: 0, b: 0, a: 0.12 },
    offset: { x: 0, y: 8 },
    radius: 24,
    spread: 0,
    visible: true,
    blendMode: 'NORMAL',
  }];

  // Logo inside card — wide rectangle so rectangular logos display correctly
  if (logoHash) {
    addImageRect(card, 40, 18, 280, 72, logoHash, 'FIT', 4);
  } else {
    addText(card, config.brand.name.toUpperCase(), 20, 36, 20, tokens.fonts.bold,
      tokens.colors.primary, { width: 320, align: 'CENTER' });
  }

  // Title
  addText(card, 'Manager Login', 20, 116, 22, tokens.fonts.bold,
    tokens.colors.text, { width: 320, align: 'CENTER', name: 'login-title' });
  addText(card, 'Sign in to your POS dashboard', 20, 144, 13, tokens.fonts.regular,
    tokens.colors.textMuted, { width: 320, align: 'CENTER' });

  // Username field
  addText(card, 'Username', 20, 184, 12, tokens.fonts.medium, tokens.colors.textMuted);
  const userField = addFrame(card, 'UsernameField', 20, 202, 320, 44);
  userField.cornerRadius = 6;
  userField.strokes = [solid(tokens.colors.border)];
  userField.strokeWeight = 1;
  userField.fills = [solid(tokens.colors.surface)];
  addText(userField, 'Enter username', 14, 13, 13, tokens.fonts.regular,
    tokens.colors.textMuted);

  // Password field
  addText(card, 'Password', 20, 260, 12, tokens.fonts.medium, tokens.colors.textMuted);
  const passField = addFrame(card, 'PasswordField', 20, 278, 320, 44);
  passField.cornerRadius = 6;
  passField.strokes = [solid(tokens.colors.border)];
  passField.strokeWeight = 1;
  passField.fills = [solid(tokens.colors.surface)];
  addText(passField, '••••••••', 14, 13, 13, tokens.fonts.regular, tokens.colors.textMuted);

  // Forgot password
  addText(card, 'Forgot password?', 220, 334, 12, tokens.fonts.medium,
    tokens.colors.primary, { name: 'forgot-pwd' });

  // Login button
  const loginBtn = addFrame(card, 'LoginBtn', 20, 362, 320, 48, tokens.colors.primary);
  loginBtn.cornerRadius = 6;
  addText(loginBtn, 'LOGIN', 20, 15, 14, tokens.fonts.bold,
    tokens.colors.primaryText, { width: 280, align: 'CENTER', letterSpacing: 1.2 });

  // Divider
  addLine(card, 20, 428, 320, tokens.colors.border, 1);
  addText(card, `${config.brand.name} POS System`, 20, 444, 11, tokens.fonts.regular,
    tokens.colors.textMuted, { width: 320, align: 'CENTER' });

  // Store name chip at top of card
  const storeTag = addFrame(frame, 'StoreTag', 620, 112, 200, 28);
  storeTag.fills = [solid(tokens.colors.primaryText, 0.15)];
  storeTag.cornerRadius = 14;
  addText(storeTag, config.storeName, 12, 7, 12, tokens.fonts.medium,
    tokens.colors.primaryText, { width: 176, align: 'CENTER', name: 'store-tag' });

  return frame;
}
