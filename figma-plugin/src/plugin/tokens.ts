import { BrandConfig, Tokens } from './types';

export function hexToRGB(hex: string): RGB {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16) / 255,
    g: parseInt(clean.slice(2, 4), 16) / 255,
    b: parseInt(clean.slice(4, 6), 16) / 255,
  };
}

function brightness(color: RGB): number {
  return 0.299 * color.r + 0.587 * color.g + 0.114 * color.b;
}

export function buildTokens(config: BrandConfig): Tokens {
  const primary = hexToRGB(config.colors.primary);
  const textColor = hexToRGB(config.colors.text);
  const bright = brightness(primary);

  // Sidebar bg: if primary is dark → use it; if light (like yellow) → use text color (usually dark)
  const sidebarBg: RGB = bright < 0.4 ? primary : textColor;

  // Text on primary: dark text on light bg, white on dark bg
  const primaryText: RGB = bright > 0.5
    ? hexToRGB('#131313')
    : { r: 1, g: 1, b: 1 };

  const FONT = 'Inter';

  return {
    colors: {
      primary,
      primaryText,
      secondary: hexToRGB(config.colors.secondary),
      bg: hexToRGB(config.colors.bg),
      surface: { r: 1, g: 1, b: 1 },
      border: hexToRGB('#e5e7eb'),
      text: hexToRGB(config.colors.text),
      textMuted: hexToRGB('#9ca3af'),
      danger: hexToRGB('#ef4444'),
      success: hexToRGB('#22c55e'),
    },
    sidebar: {
      bg: sidebarBg,
      activeItemBg: primary,
      activeItemText: primaryText,
      itemText: { r: 1, g: 1, b: 1 },
      itemTextMuted: { r: 1, g: 1, b: 1 },
    },
    fonts: {
      regular:  { family: FONT, style: 'Regular' },
      medium:   { family: FONT, style: 'Medium' },
      semibold: { family: FONT, style: 'Semi Bold' },
      bold:     { family: FONT, style: 'Bold' },
    },
  };
}
