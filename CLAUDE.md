# POS Figma Generator — Claude Context

## Project Overview
A 2-part internal tool for the growth team to generate personalized POS Figma prototypes for new clients on day one of a sales call.

- **Part 1**: Node.js CLI scraper (`scraper/`) — scrapes a Shopify store URL and outputs `brand-config.json`
- **Part 2**: Figma Plugin (`figma-plugin/`) — reads the JSON and generates a full branded POS prototype with 13 screens

## Architecture

```
figma-generator/
├── scraper/                      # Node.js CLI scraper
│   └── src/
│       ├── cli.ts                # Commander CLI: `figma-gen scrape <url> -o brand-config.json`
│       ├── types.ts              # BrandConfig interface
│       ├── colors.ts             # CSS color extraction (--colors-button\s*: exact regex)
│       ├── logo.ts               # Logo URL extraction (prioritises logo/brand/circle keywords)
│       └── shopify.ts            # Fetches /products.json and /collections.json
├── figma-plugin/
│   ├── manifest.json             # Figma plugin manifest
│   ├── build.js                  # esbuild bundler
│   ├── dist/                     # Built output (code.js + ui.html) — loaded by Figma
│   └── src/
│       ├── ui/index.html         # Plugin UI (textarea + generate button + SVG→PNG converter)
│       └── plugin/
│           ├── main.ts           # Entry: loads fonts, creates page, calls all screens, setupPrototype
│           ├── types.ts          # BrandConfig + Tokens interfaces
│           ├── tokens.ts         # buildTokens(config): derives sidebar bg from primary brightness
│           ├── helpers.ts        # addRect/addText/addFrame/addLine/addImageRect/addBadge/setNavReaction
│           ├── prototype.ts      # setupPrototype(screens): wires all nav + cart/order flows
│           ├── components/
│           │   ├── sidebar.ts    # 195×838 sidebar; nav items named nav-${item} for prototype wiring
│           │   └── header.ts     # 1245×68 header; avatar circle, user name, logout + cart icons
│           └── screens/
│               ├── loginManager.ts   # 01 - Manager Login
│               ├── loginCustomer.ts  # 02 - Customer Login (PIN pad)
│               ├── home.ts           # 03 - Home (dashboard with KPI cards)
│               ├── products.ts       # 04 - Products (grid + cart panel)
│               ├── cart.ts           # 05 - Cart & Checkout
│               ├── orders.ts         # 06 - Orders table
│               ├── inventory.ts      # 07 - Inventory table
│               ├── discounts.ts      # 08 - Discounts / Coupons
│               ├── sales.ts          # 09 - Sales Analytics (Daily + MTD stat cards + Top Products)
│               ├── cms.ts            # 10 - Cash Management System (denominations + transactions)
│               ├── employees.ts      # 11 - Employees table (roles, status, sales today)
│               ├── returns.ts        # 12 - Returns & Refunds (approve/reject flow)
│               └── skugrn.ts         # 13 - SKU / GRN (SKU master + GRN tabs)
├── brand-config.json             # Example generated config for astrotalk.store
└── .claude/
    ├── requirements.md           # Improvement backlog
    └── implementation-plan.md    # Original architecture plan
```

## Build

```bash
cd figma-plugin
node build.js          # bundles to dist/code.js + copies dist/ui.html
```

## Scraper Usage

```bash
cd scraper
npm run build
figma-gen scrape https://astrotalk.store/ -o ../brand-config.json
```

## Screen Index (used in prototype.ts)

| Index | Screen           | Frame Name        |
|-------|-----------------|-------------------|
| 0     | Manager Login   | 01 - Manager Login |
| 1     | Customer Login  | 02 - Customer Login |
| 2     | Home            | 03 - Home |
| 3     | Products        | 04 - Products |
| 4     | Cart            | 05 - Cart |
| 5     | Orders          | 06 - Orders |
| 6     | Inventory       | 07 - Inventory |
| 7     | Discounts       | 08 - Discounts |
| 8     | Sales           | 09 - Sales |
| 9     | CMS             | 10 - CMS |
| 10    | Employees       | 11 - Employees |
| 11    | Returns         | 12 - Returns |
| 12    | SKU / GRN       | 13 - SKU GRN |

## Key Technical Facts

- **Canvas**: 1440×838px per screen, arranged horizontally with 100px gaps
- **Figma Plugin API**: only way to create/edit nodes (REST API is read-only)
- **SVG→PNG**: Figma `createImage()` does NOT support SVG. The UI iframe converts SVG logos to 256×256 PNG via canvas before sending to plugin sandbox
- **Prototype reactions**: Use `actions: [{ ... }]` (array, plural) — NOT `action:` (deprecated singular)
- **Nav wiring**: Sidebar frames named `nav-${item}` (e.g. `nav-Home`) — prototype.ts `findOne(n => n.name === 'nav-Home')` and sets reactions on the frame
- **Token system**: `buildTokens()` in tokens.ts — if primary color brightness < 0.4 (dark) → use primary as sidebar bg; otherwise → use text color as sidebar bg. This handles both dark (UGAOO green) and light (Astrotalk yellow) primaries
- **Sidebar nav items**: `['Home', 'Products', 'Sales', 'Orders', 'Inventory', 'CMS', 'Employees', 'Returns', 'Coupons', 'SKU / GRN']`
- **Coupons → discounts.ts** (screen named "Coupons" maps to discounts screen)

## Known Bugs Fixed (do not reintroduce)

1. **SVG image error** — `createImage: Image type is unsupported`: Fixed by `svgToRasterArray()` in `src/ui/index.html` converting SVG to PNG before sending
2. **Prototype reactions error** — `Please update the actions field instead of action`: Fixed by using `actions: [...]` array in both `prototype.ts` and `helpers.ts`
3. **Wrong primary color extracted** — regex `--colors-button[^:]*:` matched `--colors-button-text` first: Fixed to exact `--colors-button\s*:` in `scraper/src/colors.ts`
4. **Wrong logo extracted** — CDN pattern picked up arrow icon: Fixed in `scraper/src/logo.ts` by filtering for filenames with `logo|brand|circle|mark|symbol|wordmark` keywords

## Test Client

- URL: `https://astrotalk.store/`
- Primary color: `#f0df20` (yellow — triggers light-primary sidebar token path)
- Brand config saved at: `brand-config.json` in repo root

## Pending Improvements (from .claude/requirements.md)

- [ ] Cart drawer overlay (420px wide, triggered by header cart icon, Figma overlay navigation)
- [ ] Order Confirmed screen (screen 9, centered checkmark, #ORD-1001, two CTAs)
- [ ] Products → Cart → Order Confirmed → Orders prototype flow
- [ ] Login screen: store tag chip overlaps card — review positioning
- [ ] Cart screen: payment method cards may overflow at x=862 + 4×134 = 1398
- [ ] Support non-Shopify stores (generic scraper)
- [ ] Multiple product cards with real scraped product images
- [ ] Auto-open Figma prototype share dialog after generation
