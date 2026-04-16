interface ShopifyProduct {
  title: string;
  vendor: string;
  variants: Array<{ price: string; sku: string }>;
  images: Array<{ src: string }>;
}

interface ShopifyCollection {
  title: string;
  handle: string;
}

export interface ShopifyProductInfo {
  name: string;
  vendor: string;
  price: string;
  image: string;
  images?: string[];
  sku: string;
}

export interface ShopifyData {
  products: ShopifyProductInfo[];
  categories: string[];
}

// Filter out internal/utility collections Shopify stores tend to have
const SKIP_COLLECTION_KEYWORDS = [
  'all products', 'frontend', 'backend', 'atc', 'bharatpe',
  'hidden', 'test', 'draft', 'above', 'below', 'buy ', 'combo',
  '100%', 'cashback', 'click', 'ht-', 'byob', 'sale', 'special',
  'deal', 'offer', 'purnima', 'tritiya', 'festival',
];

function isUsefulCollection(title: string): boolean {
  const lower = title.toLowerCase();
  if (/^\d/.test(title)) return false;
  return !SKIP_COLLECTION_KEYWORDS.some((kw) => lower.includes(kw));
}

function formatIndianPrice(price: number): string {
  if (price === 0) return '₹0';
  const isInt = Number.isInteger(price);
  const str = isInt ? price.toString() : price.toFixed(2);
  const [intPart, decPart] = str.split('.');
  const formatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return '₹' + formatted + (decPart ? '.' + decPart : '');
}

export async function fetchShopifyData(domain: string): Promise<ShopifyData> {
  const base = domain.startsWith('http') ? domain : `https://${domain}`;

  const [productRes, collectionRes] = await Promise.all([
    fetch(`${base}/products.json?limit=12`),
    fetch(`${base}/collections.json?limit=50`),
  ]);

  if (!productRes.ok) throw new Error(`Could not fetch products from ${domain}`);

  const productJson = (await productRes.json()) as { products: ShopifyProduct[] };
  const collectionJson = collectionRes.ok
    ? ((await collectionRes.json()) as { collections: ShopifyCollection[] })
    : { collections: [] };

  if (!productJson.products || productJson.products.length === 0) {
    throw new Error('No products found on this store');
  }

  // Map all products (up to 12)
  const products: ShopifyProductInfo[] = productJson.products.slice(0, 12).map((p, idx) => {
    const price = parseFloat(p.variants[0]?.price ?? '0');
    const result: ShopifyProductInfo = {
      name: p.title,
      vendor: p.vendor || '',
      price: formatIndianPrice(price),
      image: p.images[0]?.src ?? '',
      sku: p.variants[0]?.sku ?? '',
    };

    // First product gets multiple images for PDP
    if (idx === 0 && p.images.length > 1) {
      result.images = p.images.slice(0, 5).map(img => img.src);
    }

    return result;
  });

  const categories = collectionJson.collections
    .filter((c) => isUsefulCollection(c.title))
    .slice(0, 6)
    .map((c) => c.title);

  return { products, categories };
}
