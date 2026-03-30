# Figma POS Generator — Implementation Plan

## Goal
A 2-part internal tool for the growth team:
given a Shopify store URL, automatically generate a branded POS Figma prototype
that can be shared with a new client on day one of the sales call.

---

## Architecture

```
Part 1: CLI (Node.js/TypeScript)     Part 2: Figma Plugin (TypeScript)
────────────────────────────────     ─────────────────────────────────
figma-gen scrape <url>          →    Growth team opens Figma
        ↓                            runs "POS Generator" plugin
  brand-config.json             →    plugin reads config JSON
                                     builds 8 screens at 1440×838
                                     wires prototype connections
                                             ↓
                                     copy prototype link → share with client
```

**Growth team daily workflow:**
```bash
figma-gen scrape https://clientstore.myshopify.com
# ~30s → outputs brand-config.json

# Open Figma → run plugin → paste config → click Generate
# ~2 min → 8 screens ready → copy share link
```

---

## Project Structure

```
figma-generator/
├── .claude/
│   └── implementation-plan.md     ← this file
│
├── scraper/                        # Part 1: CLI tool
│   ├── src/
│   │   ├── cli.ts                  # Entry: `figma-gen scrape <url>`
│   │   ├── shopify.ts              # Shopify JSON API (/products, /collections)
│   │   ├── colors.ts               # Extract dominant colors from logo + CSS
│   │   ├── logo.ts                 # Detect logo URL from HTML
│   │   └── types.ts                # BrandConfig interface
│   ├── package.json
│   └── tsconfig.json
│
└── figma-plugin/                   # Part 2: Figma Plugin
    ├── src/
    │   ├── ui/
    │   │   ├── App.tsx             # UI: paste config JSON + Generate button
    │   │   └── index.html
    │   └── plugin/
    │       ├── main.ts             # Plugin entry point
    │       ├── tokens.ts           # Brand color + font design token system
    │       ├── components/
    │       │   ├── sidebar.ts      # Left nav: logo slot + menu items + active state
    │       │   └── header.ts       # Top bar: store name, user, cart icon
    │       ├── screens/
    │       │   ├── loginManager.ts # Screen 1: Store Manager Login
    │       │   ├── loginCustomer.ts# Screen 2: Customer / Staff Login
    │       │   ├── home.ts         # Screen 3: Dashboard + coupons + scan barcode
    │       │   ├── products.ts     # Screen 4: Product catalog + categories
    │       │   ├── cart.ts         # Screen 5: Cart + Checkout
    │       │   ├── orders.ts       # Screen 6: Orders list
    │       │   ├── inventory.ts    # Screen 7: Inventory + stock table
    │       │   └── discounts.ts    # Screen 8: Discounts + coupon codes
    │       └── prototype.ts        # Wire all screens with prototype connections
    ├── manifest.json
    └── package.json
```

---

## BrandConfig Schema

The bridge between the CLI scraper and the Figma plugin.

```typescript
interface BrandConfig {
  brand: {
    name: string;       // e.g. "Ugaoo"
    domain: string;     // e.g. "ugaoo.com"
  };
  colors: {
    primary: string;    // e.g. "#0a4c36" — sidebar bg, CTAs, active states
    secondary: string;  // e.g. "#514633" — label text, accents
    bg: string;         // e.g. "#f8f9f9" — right panel / page background
    text: string;       // e.g. "#22282c" — body text
  };
  logo: {
    url: string;        // direct image URL
  };
  product: {
    name: string;
    price: number;
    image: string;
    sku: string;
  };
  categories: string[]; // e.g. ["Plants", "Seeds", "Planters"]
  storeName: string;    // e.g. "Athwa, Surat"
}
```

---

## Screen Specifications (all at 1440×838)

| # | Screen            | Personalized content                          |
|---|-------------------|-----------------------------------------------|
| 1 | Manager Login     | Logo, brand primary color, store name         |
| 2 | Customer/Staff Login | Logo, PIN pad, brand color                 |
| 3 | Home              | Store name, coupon list, scan barcode panel   |
| 4 | Products          | Product image, name, price, categories filter |
| 5 | Cart / Checkout   | Product line item, brand colors               |
| 6 | Orders            | Order list rows, brand accent colors          |
| 7 | Inventory         | Stock table, category column from scraped data|
| 8 | Discounts         | Coupon codes and descriptions                 |

**Sidebar nav items (all screens):** Home, Products, Sales, Orders, Inventory, CMS, Employees, Returns, Coupons, SKU/GRN

---

## Design Reference

- Source Figma: UGAOO POS (node 10:4107, file 93mmLr01cpKezuLkZnnRhp)
- Font: Nunito Sans (Regular 400, Medium 500, SemiBold 600, Bold 700)
- Sidebar width: 195px
- Right panel width: 598px
- Header height: 68px
- Primary green (UGAOO): #0a4c36 / #08814c

---

## Build Phases

### Phase 1 — CLI Scraper (2 days)
- [ ] Init Node.js + TypeScript project in `scraper/`
- [ ] `logo.ts` — parse HTML `<head>` for logo: og:image, link[rel=icon], header img
- [ ] `colors.ts` — download logo, extract dominant color using `sharp` + color clustering
- [ ] `shopify.ts` — hit `{domain}/products.json` + `/collections.json` (no auth needed for public stores)
- [ ] `cli.ts` — `figma-gen scrape <url>` → writes `brand-config.json`
- [ ] Test with first client URL

### Phase 2 — Plugin: Setup + Shared Components (1 day)
- [ ] Init Figma plugin project in `figma-plugin/`
- [ ] `manifest.json` — local dev plugin setup
- [ ] `tokens.ts` — color/font/spacing token system driven by BrandConfig
- [ ] `sidebar.ts` — reusable sidebar component function
- [ ] `header.ts` — reusable header component function
- [ ] Plugin UI: textarea for JSON input + Generate button + progress log

### Phase 3 — Plugin: All 8 Screens (3 days)
- [ ] Screen 1 & 2: Login screens (manager + customer)
- [ ] Screen 3: Home dashboard
- [ ] Screen 4: Products catalog
- [ ] Screen 5: Cart / Checkout
- [ ] Screen 6: Orders list
- [ ] Screen 7: Inventory
- [ ] Screen 8: Discounts

### Phase 4 — Prototype Wiring (1 day)
- [ ] `prototype.ts` — connect screens:
  - Manager Login → Home
  - Customer Login → Home
  - Sidebar: Home ↔ Products ↔ Orders ↔ Inventory ↔ Discounts
  - Products → Cart → Orders confirmation

### Phase 5 — Test + Polish (1 day)
- [ ] End-to-end test with real client Shopify URL
- [ ] Verify prototype flow works in Figma viewer
- [ ] Adjust color extraction accuracy
- [ ] Document usage for growth team

---

## Tech Stack

| Part       | Tech                                      |
|------------|-------------------------------------------|
| CLI        | Node.js, TypeScript, Playwright, sharp    |
| Figma Plugin | TypeScript, Figma Plugin API            |
| Color extraction | sharp + custom k-means clustering   |
| Shopify data | Public JSON endpoints (no API key needed)|

---

## Decisions Made

- **Plugin over REST API**: Figma REST API is read-only for design content. Only the Plugin API supports creating/editing nodes.
- **Local plugin first**: No publishing to Figma community. Growth team loads via manifest.json in Figma desktop.
- **Canvas size**: 1440×838 (matches existing UGAOO POS design)
- **Scope for v1**: Build for one specific client first, generalize later.
- **No auth required**: Shopify public store JSON endpoints work without API keys.

---

## Open Questions / Future Scope

- [ ] Generalize to any e-commerce platform (not just Shopify)
- [ ] Publish as private Figma org plugin
- [ ] Auto-open Figma and trigger plugin via deep link
- [ ] Add more screens: Employees, Returns, SKU/GRN
- [ ] Multi-language support
