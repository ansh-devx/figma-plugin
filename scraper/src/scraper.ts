import { BrandConfig } from './types';
import { fetchShopifyData } from './shopify';
import { extractLogoUrl } from './logo';
import { extractColorsFromCSS, extractDominantColor, deriveColorPalette } from './colors';

export async function scrape(url: string): Promise<BrandConfig> {
  const domain = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const baseUrl = `https://${domain}`;

  console.log('  → Fetching homepage...');
  const htmlRes = await fetch(baseUrl);
  if (!htmlRes.ok) throw new Error(`Could not fetch ${baseUrl} (${htmlRes.status})`);
  const html = await htmlRes.text();

  // Brand name from <title> or og:site_name
  const brandName = extractBrandName(html, domain);
  console.log(`  → Brand: ${brandName}`);

  // Logo
  console.log('  → Extracting logo...');
  const logoUrl = await extractLogoUrl(html, baseUrl) ?? '';
  if (logoUrl) console.log(`  → Logo: ${logoUrl}`);

  // Colors — try CSS first, then image fallback
  console.log('  → Extracting colors...');
  let cssColors = extractColorsFromCSS(html);

  if (!cssColors.primary && logoUrl) {
    try {
      const imgRes = await fetch(logoUrl);
      if (imgRes.ok) {
        const buf = Buffer.from(await imgRes.arrayBuffer());
        cssColors.primary = await extractDominantColor(buf);
      }
    } catch {
      // non-fatal, fall through to defaults
    }
  }

  const colors = {
    primary: cssColors.primary ?? '#000000',
    secondary: cssColors.secondary ?? deriveColorPalette(cssColors.primary ?? '#000000').secondary,
    bg: cssColors.bg ?? '#f5f4f4',
    text: cssColors.text ?? '#131313',
  };

  if (!cssColors.secondary) {
    const derived = deriveColorPalette(colors.primary);
    colors.secondary = derived.secondary;
  }

  console.log(`  → Colors: primary=${colors.primary} bg=${colors.bg} text=${colors.text}`);

  // Shopify product + collections
  console.log('  → Fetching Shopify product + collections...');
  const shopifyData = await fetchShopifyData(domain);
  console.log(`  → Product: ${shopifyData.product.name} ₹${shopifyData.product.price}`);
  console.log(`  → Categories: ${shopifyData.categories.join(', ')}`);

  const config: BrandConfig = {
    brand: { name: brandName, domain },
    colors,
    logo: { url: logoUrl },
    product: shopifyData.product,
    categories: shopifyData.categories,
    storeName: `${brandName} - Main Store`,
  };

  return config;
}

function extractBrandName(html: string, domain: string): string {
  // Try og:site_name
  const siteNameMatch = html.match(
    /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i
  ) ?? html.match(
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:site_name["']/i
  );
  if (siteNameMatch) return siteNameMatch[1].trim();

  // Try <title>
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (titleMatch) {
    // Strip "| Store" suffixes
    return titleMatch[1].split(/[|\-–]/)[0].trim();
  }

  // Fall back to domain
  return domain.split('.')[0].charAt(0).toUpperCase() + domain.split('.')[0].slice(1);
}
