"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractLogoUrl = extractLogoUrl;
async function extractLogoUrl(html, baseUrl) {
    // Priority order: og:image > apple-touch-icon > shortcut icon > header img
    // 1. Open Graph image (usually the brand logo/cover)
    const ogMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
        ?? html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    if (ogMatch)
        return resolveUrl(ogMatch[1], baseUrl);
    // 2. Apple touch icon (high-res, typically 180x180)
    const appleMatch = html.match(/<link[^>]+rel=["']apple-touch-icon["'][^>]+href=["']([^"']+)["']/i);
    if (appleMatch)
        return resolveUrl(appleMatch[1], baseUrl);
    // 3. Shopify-specific: look for /cdn/shop/files/ logo (theme file uploads, not product images)
    // Prefer "logo", "brand", or "circle" in the filename; avoid product/arrow/icon filenames
    const shopifyFileMatches = [...html.matchAll(/(?:https?:)?\/\/[^"'\s]*\/cdn\/shop\/files\/([^"'\s?]+)/gi)];
    const logoCandidate = shopifyFileMatches.find((m) => {
        const filename = m[1].toLowerCase();
        return /logo|brand|circle|mark|symbol|wordmark/.test(filename) && /\.(png|jpg|svg|webp)/.test(filename);
    }) ?? shopifyFileMatches.find((m) => /\.(png|svg)/.test(m[1]));
    if (logoCandidate)
        return resolveUrl(logoCandidate[0], baseUrl);
    // 4. Standard favicon/icon
    const iconMatch = html.match(/<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]+href=["']([^"']+)["']/i);
    if (iconMatch)
        return resolveUrl(iconMatch[1], baseUrl);
    return null;
}
function resolveUrl(href, base) {
    if (href.startsWith('http'))
        return href;
    if (href.startsWith('//'))
        return `https:${href}`;
    if (href.startsWith('/'))
        return new URL(base).origin + href;
    return `${base}/${href}`;
}
