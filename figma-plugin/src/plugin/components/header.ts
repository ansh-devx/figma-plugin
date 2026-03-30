import { Tokens } from '../types';
import { addText, addRect, addFrame, addLine, addVectorPath, solid } from '../helpers';

// Width=1245, Height=68
export function createHeader(
  parent: FrameNode,
  tokens: Tokens,
  storeName: string
): FrameNode {
  const header = addFrame(null, 'Header', 195, 0, 1245, 68, tokens.colors.surface);
  addLine(header, 0, 67, 1245, tokens.colors.border, 1);

  // Store name label + value
  addText(header, 'Store name', 20, 12, 11, tokens.fonts.regular,
    tokens.colors.textMuted, { name: 'store-label' });
  addText(header, storeName, 20, 30, 15, tokens.fonts.semibold,
    tokens.colors.text, { name: 'store-name', width: 400 });

  // ── Right side: user avatar + name + icons ──────────────────────────────

  // User avatar circle (brand primary bg + initials)
  const avatar = addFrame(header, 'user-avatar', 1040, 18, 32, 32, tokens.colors.primary);
  avatar.cornerRadius = 16;
  addText(avatar, 'SA', 0, 8, 11, tokens.fonts.bold, tokens.colors.primaryText,
    { width: 32, align: 'CENTER' });

  // User name
  addText(header, 'Store Admin', 1080, 26, 13, tokens.fonts.semibold,
    tokens.colors.text, { name: 'header-user' });

  // Divider
  addRect(header, 1170, 20, 1, 28, tokens.colors.border, { opacity: 0.8 });

  // ── Logout icon (door frame + arrow) ────────────────────────────────────
  const logout = addFrame(header, 'icon-logout', 1182, 20, 28, 28);
  logout.fills = [];
  addVectorPath(logout, 4, 4, 20, 20,
    'M 7 1 L 2 1 L 2 19 L 7 19 M 6 10 L 18 10 M 14 6 L 18 10 L 14 14',
    tokens.colors.textMuted, { opacity: 0.75, strokeWeight: 1.5 });

  // ── Cart icon (shopping bag) ─────────────────────────────────────────
  const cart = addFrame(header, 'icon-cart', 1215, 20, 28, 28);
  cart.fills = [];
  addVectorPath(cart, 4, 4, 20, 20,
    'M 4 7 L 16 7 L 14 18 L 6 18 L 4 7 M 7 7 L 7 4 L 13 4 L 13 7',
    tokens.colors.textMuted, { opacity: 0.7, strokeWeight: 1.5 });

  // Cart item count badge
  const badge = addFrame(header, 'cart-badge', 1233, 18, 16, 16, tokens.colors.primary);
  badge.cornerRadius = 8;
  addText(badge, '0', 0, 3, 9, tokens.fonts.bold, tokens.colors.primaryText,
    { width: 16, align: 'CENTER' });

  parent.appendChild(header);
  return header;
}
