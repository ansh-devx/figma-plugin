interface ShopifyProduct {
  title: string;
  variants: Array<{ price: string; sku: string }>;
  images: Array<{ src: string }>;
}

interface ShopifyCollection {
  title: string;
  handle: string;
}

export interface ShopifyData {
  product: {
    name: string;
    price: number;
    image: string;
    sku: string;
  };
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
  // Skip number-prefixed titles like "4 product collection", "6 Best Sellers"
  if (/^\d/.test(title)) return false;
  return !SKIP_COLLECTION_KEYWORDS.some((kw) => lower.includes(kw));
}

export async function fetchShopifyData(domain: string): Promise<ShopifyData> {
  const base = domain.startsWith('http') ? domain : `https://${domain}`;

  const [productRes, collectionRes] = await Promise.all([
    fetch(`${base}/products.json?limit=1`),
    fetch(`${base}/collections.json?limit=50`),
  ]);

  if (!productRes.ok) throw new Error(`Could not fetch products from ${domain}`);

  const productJson = (await productRes.json()) as { products: ShopifyProduct[] };
  const collectionJson = collectionRes.ok
    ? ((await collectionRes.json()) as { collections: ShopifyCollection[] })
    : { collections: [] };

  const p = productJson.products[0];
  if (!p) throw new Error('No products found on this store');

  const product = {
    name: p.title,
    price: parseFloat(p.variants[0]?.price ?? '0'),
    image: p.images[0]?.src ?? '',
    sku: p.variants[0]?.sku ?? '',
  };

  const categories = collectionJson.collections
    .filter((c) => isUsefulCollection(c.title))
    .slice(0, 6)
    .map((c) => c.title);

  return { product, categories };
}
