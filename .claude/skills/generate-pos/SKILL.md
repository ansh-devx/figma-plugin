---
name: generate-pos
description: Scrape a website and generate a brand config JSON for the POS Figma plugin
user-invocable: true
---

# Generate POS Brand Config

When the user runs `/generate-pos`, follow these steps:

## Step 1: Ask for the website URL
Ask: "What's the website URL?"

## Step 2: Scrape the website
Use WebFetch to fetch the website HTML. Extract:

### Colors
Look for these patterns in the HTML/CSS:
- `--colors-button` CSS variable → primary color
- `--colors-text` or `--colors-foreground` → text color
- `--colors-background` → background color
- `theme-color` meta tag → primary fallback
- `--color-accent`, `--accent`, `--brand-color` → accent color
- If accent not found, use primary as accent

### Logo
Priority order:
1. CDN files with `logo|brand|mark|symbol` in the filename (`.svg`, `.png`, `.jpg`, `.webp`)
2. `og:image` meta tag
3. `apple-touch-icon` link
4. Favicon

### Store Name
1. `og:site_name` meta tag
2. `<title>` tag (cleaned of "Home", "Official Store", etc.)
3. Domain name as fallback

### Products (Shopify)
Try fetching `https://{domain}/products.json?limit=6`. If it works, extract products with name, price, and image URL.

For the **first product**, also extract up to 5 image URLs from its `images` array — these are used in the PDP (Product Detail Page) screen. Add them as an `images` field on that product entry.

## Step 3: Ask which screens to include
Show this checklist and ask the user to pick (suggest defaults based on business type):

```
Screens (default ON):
  ☑ Login          ☑ Customer Login   ☑ Home
  ☑ Products       ☑ Cart             ☑ Orders
  ☑ Reports        ☑ CMS              ☑ Inventory
  ☑ Coupons        ☑ Employees        ☑ Returns
  ☑ Payments

Screens (default OFF):
  ☐ Custom Orders  ☐ Vendors          ☐ Appointments
  ☐ Pickups        ☐ STN/GRN/RTV      ☐ SKU Request
```

## Step 4: Output the JSON config
Generate and display the config in this exact format:

```json
{
  "storeName": "Brand Name",
  "colors": {
    "primary": "#hex",
    "accent": "#hex",
    "text": "#hex",
    "bg": "#hex"
  },
  "logoUrl": "https://absolute-url-to-logo",
  "products": [
    { "name": "Product Name", "price": "₹999", "image": "https://...", "images": ["https://img1", "https://img2", "https://img3", "https://img4", "https://img5"] }
  ],
  "screens": {
    "login": true,
    "customerLogin": true,
    "home": true,
    "products": true,
    "cart": true,
    "orders": true,
    "customOrders": false,
    "reports": true,
    "cms": true,
    "inventory": true,
    "coupons": true,
    "employees": true,
    "returns": true,
    "vendors": false,
    "appointments": false,
    "pickups": false,
    "payments": true,
    "stnGrnRtv": false,
    "skuRequest": false
  }
}
```

Tell the user: "Copy this JSON and paste it into the **POS Brand Generator** plugin in Figma."
