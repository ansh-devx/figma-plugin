export interface BrandConfig {
  brand: {
    name: string;
    domain: string;
  };
  colors: {
    primary: string;    // Main accent — CTAs, active states (e.g. #f0df20 for Astrotalk)
    secondary: string;  // Secondary accent or dark shade
    bg: string;         // Page / panel background
    text: string;       // Main body text color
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
