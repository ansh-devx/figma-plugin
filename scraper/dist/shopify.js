"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchShopifyData = fetchShopifyData;
// Filter out internal/utility collections Shopify stores tend to have
const SKIP_COLLECTION_KEYWORDS = [
    'all products', 'frontend', 'backend', 'atc', 'bharatpe',
    'hidden', 'test', 'draft', 'above', 'below', 'buy ', 'combo',
    '100%', 'cashback', 'click', 'ht-', 'byob', 'sale', 'special',
    'deal', 'offer', 'purnima', 'tritiya', 'festival',
];
function isUsefulCollection(title) {
    const lower = title.toLowerCase();
    // Skip number-prefixed titles like "4 product collection", "6 Best Sellers"
    if (/^\d/.test(title))
        return false;
    return !SKIP_COLLECTION_KEYWORDS.some((kw) => lower.includes(kw));
}
async function fetchShopifyData(domain) {
    const base = domain.startsWith('http') ? domain : `https://${domain}`;
    const [productRes, collectionRes] = await Promise.all([
        fetch(`${base}/products.json?limit=1`),
        fetch(`${base}/collections.json?limit=50`),
    ]);
    if (!productRes.ok)
        throw new Error(`Could not fetch products from ${domain}`);
    const productJson = (await productRes.json());
    const collectionJson = collectionRes.ok
        ? (await collectionRes.json())
        : { collections: [] };
    const p = productJson.products[0];
    if (!p)
        throw new Error('No products found on this store');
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
