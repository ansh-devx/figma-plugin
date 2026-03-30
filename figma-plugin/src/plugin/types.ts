export interface BrandConfig {
  brand: {
    name: string;
    domain: string;
  };
  colors: {
    primary: string;
    secondary: string;
    bg: string;
    text: string;
  };
  logo: {
    url: string;
  };
  product: {
    name: string;
    price: number;
    image: string;
    sku: string;
  };
  categories: string[];
  storeName: string;
}

export interface Tokens {
  colors: {
    primary: RGB;
    primaryText: RGB;   // text colour that sits ON the primary colour
    secondary: RGB;
    bg: RGB;
    surface: RGB;       // white card / panel
    border: RGB;
    text: RGB;
    textMuted: RGB;
    danger: RGB;
    success: RGB;
  };
  sidebar: {
    bg: RGB;
    activeItemBg: RGB;
    activeItemText: RGB;
    itemText: RGB;
    itemTextMuted: RGB;
  };
  fonts: {
    regular: FontName;
    medium: FontName;
    semibold: FontName;
    bold: FontName;
  };
}
