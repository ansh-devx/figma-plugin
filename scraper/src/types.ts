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
  /** @deprecated Use products[] instead */
  product: {
    name: string;
    price: number;
    image: string;
    sku: string;
  };
  products?: ProductInfo[];
  categories: string[];
  storeName: string;
  storeLocation?: string;
  industry?: string;
}

export interface ProductInfo {
  name: string;
  vendor?: string;
  price: string;
  image: string;
  images?: string[];
  sku?: string;
}
