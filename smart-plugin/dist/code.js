"use strict";
(() => {
  // src/plugin/types.ts
  var SCREEN_GROUPS = {
    login: { label: "Login", frames: ["Login", "Login - Added details"] },
    customerLogin: { label: "Customer Login", frames: ["Customer login", "Customer login - clicked", "Customer login - Added details", "Customer login - Success"] },
    home: { label: "Home", frames: ["Home"] },
    products: { label: "Products", frames: ["Products", "PDP", "Scan barcode"] },
    cart: { label: "Cart", frames: ["Cart", "Cart - Added details"] },
    orders: { label: "Orders", frames: ["Orders", "Order details", "Orders - Filters", "Orders - Retail", "Individual customer orders"] },
    customOrders: { label: "Custom Orders", frames: ["Custom order", "Create custom order", "Create custom order - Added details", "Custom order created - Success", "Custom order created - add to cart"] },
    reports: { label: "Reports", frames: ["Sales report", "Order report"] },
    cms: { label: "CMS", frames: ["CMS", "CMS - Handovers", "Add New CMS", "Day opening balance", "Day end balance", "Added day opening balance", "Added day end balance", "CMS - Store Cash", "CMS - Petty Cash"] },
    inventory: { label: "Inventory", frames: ["Inventory - Store view", "Inventory - SoR", "Inventory - Global view", "Inventory - Filter", "Inventory - Filter - Add new filter", "Inventory - Filter - Added", "Inventory - Filter applied"] },
    coupons: { label: "Coupons", frames: ["Coupons"] },
    employees: { label: "Employees", frames: ["Employees"] },
    returns: { label: "Returns", frames: ["Return & Exchange"] },
    vendors: { label: "Vendors", frames: ["Vendor", "Vendor Detail", "Add Vendor", "Add Vendor - Added details", "Vendor created - Success"] },
    appointments: { label: "Appointments", frames: ["Appointments", "Book Appointment", "Book Appointment - Added details", "Book Appointment - Confirmation"] },
    pickups: { label: "Pickups", frames: ["Pickups", "Pickups - Added details", "Pickups - If staff makes it marked", "Mark - Picked up"] },
    payments: { label: "Payments", frames: ["Payment details", "Customer details"] },
    stnGrnRtv: { label: "STN/GRN/RTV", frames: ["STN/GRN/RTV Management", "STN", "GRN", "RTV", "RTV Details", "Create GRN", "Create GRN - Confirmation", "GRN - Dispatched"] },
    skuRequest: { label: "SKU Request", frames: ["SKU Request", "SKU Request - Added details", "SKU - Pending Approval", "SKU - Created"] }
  };

  // src/plugin/main.ts
  figma.showUI(__html__, { width: 420, height: 640, themeColors: true });
  function hexToRGBA(hex) {
    const c = hex.replace("#", "");
    return {
      r: parseInt(c.slice(0, 2), 16) / 255,
      g: parseInt(c.slice(2, 4), 16) / 255,
      b: parseInt(c.slice(4, 6), 16) / 255,
      a: 1
    };
  }
  function brightness(c) {
    return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
  }
  function contrastColor(hex) {
    return brightness(hexToRGBA(hex)) > 0.5 ? { r: 0.075, g: 0.075, b: 0.075, a: 1 } : { r: 1, g: 1, b: 1, a: 1 };
  }
  function progress(step, done = false) {
    figma.ui.postMessage({ type: "progress", step, done });
  }
  function parsePrice(priceStr) {
    return parseFloat(priceStr.replace(/[^0-9.]/g, "")) || 0;
  }
  function formatPrice(amount) {
    if (amount === 0) return "\u20B90.00";
    const isInt = Number.isInteger(amount);
    const [intPart, decPart] = (isInt ? amount.toString() : amount.toFixed(2)).split(".");
    const formatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return "\u20B9" + formatted + (decPart ? "." + decPart : "");
  }
  async function loadFontsForNode(node) {
    const font = node.fontName;
    if (font !== figma.mixed) {
      await figma.loadFontAsync(font);
      return;
    }
    const fonts = /* @__PURE__ */ new Set();
    const len = node.characters.length;
    for (let i = 0; i < len; i++) {
      const f = node.getRangeFontName(i, i + 1);
      if (f !== figma.mixed) fonts.add(JSON.stringify(f));
    }
    await Promise.all([...fonts].map((f) => figma.loadFontAsync(JSON.parse(f))));
  }
  async function safeSetText(node, text) {
    try {
      await loadFontsForNode(node);
      node.characters = text;
      return true;
    } catch (e) {
      return false;
    }
  }
  function findTemplatePage() {
    const names = ["figma-test-UI", "New", "UI", "Base Template", "Template"];
    for (const name of names) {
      const page = figma.root.children.find((p) => p.name === name);
      if (page) return page;
    }
    let best = null;
    let bestCount = 0;
    for (const page of figma.root.children) {
      if (page.children.length > bestCount) {
        bestCount = page.children.length;
        best = page;
      }
    }
    return best;
  }
  function lightTint(hex, amount = 0.08) {
    const c = hexToRGBA(hex);
    return {
      r: c.r * amount + 1 * (1 - amount),
      g: c.g * amount + 1 * (1 - amount),
      b: c.b * amount + 1 * (1 - amount)
    };
  }
  function hexToRGB(hex) {
    const c = hex.replace("#", "");
    return {
      r: parseInt(c.slice(0, 2), 16) / 255,
      g: parseInt(c.slice(2, 4), 16) / 255,
      b: parseInt(c.slice(4, 6), 16) / 255
    };
  }
  async function applyBrand(config, logoData, productImages) {
    var _a;
    const templatePage = findTemplatePage();
    if (!templatePage) throw new Error("No template page found.");
    progress("Updating brand colors\u2026");
    let stylesUpdated = 0;
    const styleMap = {
      "Brand/Primary": hexToRGB(config.colors.primary),
      "Brand/Secondary": hexToRGB(config.colors.accent),
      "Brand/Yellow BG": lightTint(config.colors.primary, 0.08),
      "Neutral/Text": hexToRGB(config.colors.text),
      "Neutral/Text Light": hexToRGB(config.colors.text),
      "Neutral/White": hexToRGB(config.colors.bg)
    };
    for (const style of figma.getLocalPaintStyles()) {
      const target = styleMap[style.name];
      if (target) {
        style.paints = [{ type: "SOLID", color: target, opacity: 1 }];
        stylesUpdated++;
      }
    }
    const collection = figma.variables.getLocalVariableCollections().find((c) => c.name === "Brand") || null;
    if (collection) {
      const modeId = collection.modes[0].modeId;
      for (const v of figma.variables.getLocalVariables("COLOR")) {
        if (v.variableCollectionId !== collection.id) continue;
        switch (v.name) {
          case "brand/primary":
            v.setValueForMode(modeId, hexToRGBA(config.colors.primary));
            break;
          case "brand/primary-text":
            v.setValueForMode(modeId, contrastColor(config.colors.primary));
            break;
          case "brand/accent":
            v.setValueForMode(modeId, hexToRGBA(config.colors.accent));
            break;
          case "brand/accent-text":
            v.setValueForMode(modeId, contrastColor(config.colors.accent));
            break;
          case "brand/text":
            v.setValueForMode(modeId, hexToRGBA(config.colors.text));
            break;
          case "brand/bg":
            v.setValueForMode(modeId, hexToRGBA(config.colors.bg));
            break;
        }
      }
      for (const v of figma.variables.getLocalVariables("STRING")) {
        if (v.variableCollectionId !== collection.id) continue;
        if (v.name === "brand/store-name") v.setValueForMode(modeId, config.storeName);
      }
    }
    progress(`Updated ${stylesUpdated} paint styles${collection ? " + variables" : ""}`);
    progress("Duplicating template page\u2026");
    const newPage = templatePage.clone();
    newPage.name = `${config.storeName} POS`;
    progress("Removing hidden screens\u2026");
    let removed = 0;
    const hiddenLabels = /* @__PURE__ */ new Set();
    for (const [key, enabled] of Object.entries(config.screens)) {
      if (enabled) continue;
      const group = SCREEN_GROUPS[key];
      if (!group) continue;
      hiddenLabels.add(group.label.toLowerCase());
      for (const frameName of group.frames) {
        for (const child of [...newPage.children]) {
          if (child.name.startsWith(frameName)) {
            child.remove();
            removed++;
          }
        }
      }
    }
    for (const child of [...newPage.children]) {
      if (child.type !== "FRAME") continue;
      const frame = child;
      if (frame.children.length === 1 && frame.children[0].type === "TEXT") {
        const text = (_a = frame.children[0].characters) == null ? void 0 : _a.toLowerCase();
        if (text && hiddenLabels.has(text)) {
          frame.remove();
          removed++;
        }
      }
    }
    if (removed > 0) progress(`Removed ${removed} hidden frames`);
    if (logoData) {
      const logoImage = figma.createImage(new Uint8Array(logoData));
      const logoFill = { type: "IMAGE", scaleMode: "FIT", imageHash: logoImage.hash };
      const logoNodes = newPage.findAll((n) => n.name === "Brand Logo");
      for (const node of logoNodes) {
        if ("fills" in node) node.fills = [logoFill];
      }
      progress(`Replaced ${logoNodes.length} logos`);
    } else {
      progress("Logo download failed \u2014 skipped");
    }
    const products = config.products || [];
    if (productImages.some(Boolean)) {
      progress("Replacing product images\u2026");
      let count = 0;
      const IMAGES_PER_CARD = 3;
      const numProducts = Math.min(products.length, 8);
      const productImgObjects = productImages.slice(0, numProducts).map(
        (data) => data ? figma.createImage(new Uint8Array(data)) : null
      );
      const pdpImgObjects = productImages.slice(numProducts).map(
        (data) => data ? figma.createImage(new Uint8Array(data)) : null
      );
      const allGridNodes = newPage.findAll((n) => /^product-image-\d+$/.test(n.name));
      const validProductImgs = productImgObjects.filter(Boolean);
      if (validProductImgs.length > 0) {
        for (const node of allGridNodes) {
          const match = node.name.match(/^product-image-(\d+)$/);
          if (!match || !("fills" in node)) continue;
          const num = parseInt(match[1]);
          const cardIdx = Math.floor((num - 1) / IMAGES_PER_CARD);
          const productIdx = cardIdx % validProductImgs.length;
          const img = validProductImgs[productIdx];
          node.fills = [{ type: "IMAGE", scaleMode: "FILL", imageHash: img.hash }];
          count++;
        }
      }
      const genericImgNodes = newPage.findAll((n) => n.name === "Product Image");
      const pdpValidImgs = pdpImgObjects.filter(Boolean);
      const pdpImages = pdpValidImgs.length > 0 ? pdpValidImgs : validProductImgs.slice(0, 1);
      if (pdpImages.length > 0) {
        for (let i = 0; i < genericImgNodes.length; i++) {
          const node = genericImgNodes[i];
          if (!("fills" in node)) continue;
          const img = pdpImages[i % pdpImages.length];
          node.fills = [{ type: "IMAGE", scaleMode: "FILL", imageHash: img.hash }];
          count++;
        }
      }
      progress(`Replaced ${count} images (${allGridNodes.length} grid, ${genericImgNodes.length} PDP)`);
    }
    if (products.length > 0) {
      progress("Updating product text\u2026");
      let updated = 0;
      let failed = 0;
      const productNameNodes = newPage.findAll((n) => n.name === "Product Name" && n.type === "TEXT");
      const vendorNameNodes = newPage.findAll((n) => n.name === "Vendor Name" && n.type === "TEXT");
      const productPriceNodes = newPage.findAll((n) => n.name === "Product Price" && n.type === "TEXT");
      for (let i = 0; i < productNameNodes.length; i++) {
        const p = products[i % products.length];
        if (await safeSetText(productNameNodes[i], p.name)) updated++;
        else failed++;
      }
      for (let i = 0; i < vendorNameNodes.length; i++) {
        const p = products[i % products.length];
        if (await safeSetText(vendorNameNodes[i], p.vendor || config.storeName)) updated++;
        else failed++;
      }
      for (let i = 0; i < productPriceNodes.length; i++) {
        const p = products[i % products.length];
        if (await safeSetText(productPriceNodes[i], p.price)) updated++;
        else failed++;
      }
      const cartNameNodes = newPage.findAll((n) => n.name === "Product name" && n.type === "TEXT");
      for (const node of cartNameNodes) {
        if (await safeSetText(node, products[0].name)) updated++;
        else failed++;
      }
      const cartPriceNodes = newPage.findAll((n) => n.name === "Price" && n.type === "TEXT");
      for (const node of cartPriceNodes) {
        if (await safeSetText(node, products[0].price)) updated++;
        else failed++;
      }
      const firstPrice = products[0].price;
      const priceNum = parsePrice(firstPrice);
      for (const node of newPage.findAll((n) => n.name === "Single Item Price" && n.type === "TEXT")) {
        if (await safeSetText(node, firstPrice)) updated++;
        else failed++;
      }
      for (const node of newPage.findAll((n) => n.name === "Product price" && n.type === "TEXT")) {
        if (await safeSetText(node, formatPrice(priceNum))) updated++;
        else failed++;
      }
      for (const node of newPage.findAll((n) => n.name === "Total price" && n.type === "TEXT")) {
        if (await safeSetText(node, formatPrice(priceNum))) updated++;
        else failed++;
      }
      for (const node of newPage.findAll((n) => n.name === "Tax price" && n.type === "TEXT")) {
        if (await safeSetText(node, formatPrice(0))) updated++;
        else failed++;
      }
      for (const node of newPage.findAll((n) => n.name === "Shopify coupon price" && n.type === "TEXT")) {
        if (await safeSetText(node, formatPrice(0))) updated++;
        else failed++;
      }
      for (const node of newPage.findAll((n) => n.name === "Store coupon price" && n.type === "TEXT")) {
        if (await safeSetText(node, formatPrice(0))) updated++;
        else failed++;
      }
      for (const node of newPage.findAll((n) => n.name === "Amount payable value" && n.type === "TEXT")) {
        if (await safeSetText(node, formatPrice(priceNum))) updated++;
        else failed++;
      }
      progress(`Text: ${updated} updated, ${failed} failed | Names: ${productNameNodes.length}, Vendors: ${vendorNameNodes.length}, Prices: ${productPriceNodes.length}`);
    }
    const storeNameNodes = newPage.findAll((n) => n.name === "store-name" && n.type === "TEXT");
    if (storeNameNodes.length > 0) {
      let count = 0;
      for (const node of storeNameNodes) {
        if (await safeSetText(node, config.storeName)) count++;
      }
      progress(`Updated ${count}/${storeNameNodes.length} store names`);
    }
    figma.currentPage = newPage;
    progress("Done!", true);
    figma.ui.postMessage({ type: "done", pageName: newPage.name });
  }
  figma.ui.onmessage = async (msg) => {
    switch (msg.type) {
      case "cancel":
        figma.closePlugin();
        break;
      case "save-api-key":
        await figma.clientStorage.setAsync("ai-api-key", msg.key);
        await figma.clientStorage.setAsync("ai-provider", msg.provider || "anthropic");
        figma.ui.postMessage({ type: "api-key", key: msg.key, provider: msg.provider || "anthropic" });
        break;
      case "get-api-key":
        const key = await figma.clientStorage.getAsync("ai-api-key");
        const provider = await figma.clientStorage.getAsync("ai-provider");
        figma.ui.postMessage({ type: "api-key", key: key || null, provider: provider || "anthropic" });
        break;
      case "check-template":
        const page = findTemplatePage();
        const coll = findBrandCollection();
        figma.ui.postMessage({
          type: "template-status",
          ready: !!(page && coll),
          pageName: (page == null ? void 0 : page.name) || null
        });
        break;
      case "apply":
        try {
          await applyBrand(msg.config, msg.logoData, msg.productImages);
        } catch (e) {
          figma.ui.postMessage({ type: "error", message: e.message || String(e) });
        }
        break;
    }
  };
})();
