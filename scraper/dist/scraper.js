"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scrape = scrape;
const shopify_1 = require("./shopify");
const logo_1 = require("./logo");
const colors_1 = require("./colors");
async function scrape(url) {
    const domain = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    const baseUrl = `https://${domain}`;
    console.log('  → Fetching homepage...');
    const htmlRes = await fetch(baseUrl);
    if (!htmlRes.ok)
        throw new Error(`Could not fetch ${baseUrl} (${htmlRes.status})`);
    const html = await htmlRes.text();
    // Brand name from <title> or og:site_name
    const brandName = extractBrandName(html, domain);
    console.log(`  → Brand: ${brandName}`);
    // Logo
    console.log('  → Extracting logo...');
    const logoUrl = await (0, logo_1.extractLogoUrl)(html, baseUrl) ?? '';
    if (logoUrl)
        console.log(`  → Logo: ${logoUrl}`);
    // Colors — try CSS first, then image fallback
    console.log('  → Extracting colors...');
    let cssColors = (0, colors_1.extractColorsFromCSS)(html);
    if (!cssColors.primary && logoUrl) {
        try {
            const imgRes = await fetch(logoUrl);
            if (imgRes.ok) {
                const buf = Buffer.from(await imgRes.arrayBuffer());
                cssColors.primary = await (0, colors_1.extractDominantColor)(buf);
            }
        }
        catch {
            // non-fatal, fall through to defaults
        }
    }
    const colors = {
        primary: cssColors.primary ?? '#000000',
        secondary: cssColors.secondary ?? (0, colors_1.deriveColorPalette)(cssColors.primary ?? '#000000').secondary,
        bg: cssColors.bg ?? '#f5f4f4',
        text: cssColors.text ?? '#131313',
    };
    if (!cssColors.secondary) {
        const derived = (0, colors_1.deriveColorPalette)(colors.primary);
        colors.secondary = derived.secondary;
    }
    console.log(`  → Colors: primary=${colors.primary} bg=${colors.bg} text=${colors.text}`);
    // Shopify products + collections
    console.log('  → Fetching Shopify products + collections...');
    const shopifyData = await (0, shopify_1.fetchShopifyData)(domain);
    console.log(`  → Products: ${shopifyData.products.length} found (${shopifyData.products[0]?.name})`);
    console.log(`  → Categories: ${shopifyData.categories.join(', ')}`);
    const config = {
        brand: { name: brandName, domain },
        colors,
        logo: { url: logoUrl },
        product: shopifyData.products[0] ? {
            name: shopifyData.products[0].name,
            price: parseFloat(shopifyData.products[0].price.replace(/[^0-9.]/g, '')) || 0,
            image: shopifyData.products[0].image,
            sku: shopifyData.products[0].sku,
        } : { name: 'Product', price: 0, image: '', sku: '' },
        products: shopifyData.products,
        categories: shopifyData.categories,
        storeName: `${brandName} - Main Store`,
    };
    return config;
}
function extractBrandName(html, domain) {
    // Try og:site_name
    const siteNameMatch = html.match(/<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i) ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:site_name["']/i);
    if (siteNameMatch)
        return siteNameMatch[1].trim();
    // Try <title>
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    if (titleMatch) {
        // Strip "| Store" suffixes
        return titleMatch[1].split(/[|\-–]/)[0].trim();
    }
    // Fall back to domain
    return domain.split('.')[0].charAt(0).toUpperCase() + domain.split('.')[0].slice(1);
}
