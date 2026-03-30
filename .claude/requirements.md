# POS Figma Generator — Improvement Requirements

Track all pending improvements here before implementing them in one go.

---

## 1. Header Fixes

**Current issue:** Top-right shows random placeholder rectangles (dots/circles) instead of real UI.

**Required:**
- [ ] Show logged-in user name (from `brand-config.json → storeName` or a default "Store Admin")
- [ ] User avatar: initials-based circle (e.g. "SA" for Store Admin), brand primary color bg
- [ ] Logout icon: proper door-with-arrow icon (or clean SVG-style rectangle placeholder that looks intentional)
- [ ] Cart icon: shopping bag/cart icon with item count badge (e.g. "0" by default)
- [ ] Remove the 3 random grey dot/circle shapes that currently appear

---

## 2. Cart Drawer (Overlay)

**Current issue:** Cart is only shown as a static right panel on the Products screen. No interactive drawer exists.

**Required:**
- [ ] Add a Cart Drawer frame (overlay) — 420px wide, full height (838px), slides in from the right
- [ ] Triggered by clicking the cart icon in the header (on any screen)
- [ ] Drawer contains: cart item list, subtotal, "Proceed to Checkout" CTA
- [ ] Wire header cart icon → Cart Drawer overlay (Figma prototype overlay navigation)
- [ ] Close button (×) on the drawer to dismiss

---

## 3. Dynamic Cart Flow (Prototype Connections)

**Current issue:** "Add to Cart" buttons, "Place Order" button, and the Orders screen are not connected with a meaningful data-driven flow.

### 3a. Add to Cart → Cart updates
- [ ] Clicking "Add to Cart" on a product card navigates to / updates the Cart screen
- [ ] The product clicked should appear as a line item in the Cart (at minimum, show the first product as pre-added)
- [ ] Cart item count badge on header icon increments (static "1" after add)

### 3b. Place Order → Order created
- [ ] Clicking "Place Order" on Cart/Checkout screen navigates to a "Order Confirmed" screen
- [ ] Order Confirmed screen: success checkmark, order ID, brand primary color, "Back to Home" button

### 3c. Orders screen shows placed order
- [ ] After placing order, navigating to Orders shows the just-placed order at the top
- [ ] This can be done with a second variant of the Orders screen — "Orders (after purchase)" — that has a pre-filled row at top showing the order just placed
- [ ] Status badge: "Processing" in brand primary color

---

## 4. Order Confirmed Screen (New — Screen 9)

**Required:**
- [ ] New screen: `09 - Order Confirmed`
- [ ] Full screen, centered content (no sidebar needed, or dimmed sidebar)
- [ ] Large checkmark circle in brand primary color
- [ ] "Order Placed Successfully!" heading
- [ ] Order ID: `#ORD-1001`
- [ ] Product summary: name + price
- [ ] Two CTAs: "View Orders" (→ Orders screen) and "Continue Shopping" (→ Products screen)

---

## 5. Visual / Design Polish

**Current issues noticed:**

- [ ] Header user section: replace placeholder rectangles with clean icon shapes (user circle + logout arrow)
- [ ] Sidebar: icon placeholders are plain squares — replace with slightly more recognisable shapes per nav item (e.g. house shape for Home, grid for Products, etc.) — even if still geometric
- [ ] Login screen: the "store tag" chip at top overlaps card — review positioning
- [ ] Products screen: card shadow looks fine; confirm product image fills correctly without distortion
- [ ] Cart screen: payment method cards (Cash/Card/UPI/EMI) — verify they sit within right panel bounds (currently may overflow at x=862 + 4×134 = 1398, close to edge)

---

## 6. Future / Post-MVP

- [ ] Support non-Shopify stores (generic scraper for any e-commerce site)
- [ ] Publish plugin to Figma community (private org plugin)
- [ ] Multiple product cards with real scraped product images (currently repeats the same product)
- [ ] Employee name in sidebar bottom section populated from config
- [ ] Auto-open Figma prototype share dialog after generation
- [ ] Support dark-mode variant of the POS design

---

## Notes

- All prototype connections use Figma Smart Animate (0.3s ease-in-out)
- Cart drawer should use Figma's **Overlay** navigation type (not Navigate), so it sits on top of the current screen
- "Orders after purchase" can be a separate frame or a Figma component variant — separate frame is simpler for now
- Dynamic data (cart state, order state) is **simulated** via multiple screen variants — Figma prototypes are static; no real runtime state
