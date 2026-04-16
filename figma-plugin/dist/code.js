"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));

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
  function rgbToHex(c) {
    const r = Math.round(c.r * 255).toString(16).padStart(2, "0");
    const g = Math.round(c.g * 255).toString(16).padStart(2, "0");
    const b = Math.round(c.b * 255).toString(16).padStart(2, "0");
    return `#${r}${g}${b}`;
  }
  function colorsMatch(a, b, tol = 0.06) {
    return Math.abs(a.r - b.r) < tol && Math.abs(a.g - b.g) < tol && Math.abs(a.b - b.b) < tol;
  }
  function brightness(c) {
    return 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
  }
  function isGrayOrWhiteOrBlack(c) {
    return Math.max(Math.abs(c.r - c.g), Math.abs(c.g - c.b), Math.abs(c.r - c.b)) < 0.08;
  }
  function contrastText(hex) {
    return brightness(hexToRGBA(hex)) > 0.5 ? { r: 0.075, g: 0.075, b: 0.075 } : { r: 1, g: 1, b: 1 };
  }
  function progress(step, done = false, pct) {
    figma.ui.postMessage({ type: "progress", step, done, pct });
  }
  function makeSolidPaint(color, opacity) {
    return {
      type: "SOLID",
      color: { r: color.r, g: color.g, b: color.b },
      opacity: opacity !== void 0 ? opacity : 1,
      visible: true
    };
  }
  function findTemplatePage() {
    const names = ["figma-test-UI", "UI", "Base Template", "Template"];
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
  function detectUnboundColors(page) {
    var _a;
    const brandCollectionId = (_a = figma.variables.getLocalVariableCollections().find((c) => c.name === "Brand")) == null ? void 0 : _a.id;
    const counts = /* @__PURE__ */ new Map();
    const frames = page.children.slice(0, 8);
    for (const frame of frames) {
      if (!("findAll" in frame)) continue;
      for (const node of frame.findAll()) {
        if (!("fills" in node)) continue;
        const fills = node.fills;
        if (!fills || typeof fills === "symbol" || !Array.isArray(fills)) continue;
        for (const f of fills) {
          if (f.type !== "SOLID" || f.visible === false) continue;
          if (f.boundVariables && f.boundVariables.color) {
            if (brandCollectionId) {
              try {
                const v = figma.variables.getVariableById(f.boundVariables.color.id);
                if (v && v.variableCollectionId === brandCollectionId) continue;
              } catch (e) {
              }
            }
          }
          const c = f.color;
          if (isGrayOrWhiteOrBlack(c)) continue;
          if (brightness(c) > 0.97) continue;
          const hex = rgbToHex(c);
          const entry = counts.get(hex);
          if (entry) entry.count++;
          else counts.set(hex, { count: 1, color: c });
        }
      }
    }
    const sorted = [...counts.entries()].sort((a, b) => b[1].count - a[1].count);
    const top = sorted.slice(0, 8).map(([hex, e]) => `${hex}(${e.count})`).join(", ");
    progress(`Unbound colors: ${top}`);
    return sorted.slice(0, 6).map(([, e]) => e.color);
  }
  function swapColors(page, unboundOldColors, newConfig) {
    const newPrimary = hexToRGBA(newConfig.primary);
    const newAccent = hexToRGBA(newConfig.accent);
    const varMap = {
      "brand/primary": newPrimary,
      "brand/primary-text": contrastText(newConfig.primary),
      "brand/accent": newAccent,
      "brand/accent-text": contrastText(newConfig.accent),
      "brand/text": hexToRGBA(newConfig.text),
      "brand/bg": hexToRGBA(newConfig.bg)
    };
    const unboundRules = [];
    for (let i = 0; i < unboundOldColors.length; i++) {
      const old = unboundOldColors[i];
      const isWarm = old.r > 0.6 && old.g > 0.4 && old.b < 0.5;
      unboundRules.push([old, isWarm ? newPrimary : newAccent]);
    }
    progress(`Swap rules: ${unboundRules.length} unbound + variable-bound`);
    const allNodes = page.findAll();
    let swapCount = 0;
    for (const node of allNodes) {
      if ("fills" in node) {
        const fills = node.fills;
        if (!fills || typeof fills === "symbol" || !Array.isArray(fills) || fills.length === 0) {
        } else {
          let changed = false;
          const newFills = [];
          for (const f of fills) {
            if (f.type !== "SOLID") {
              newFills.push(f);
              continue;
            }
            let matched = false;
            if (f.boundVariables && f.boundVariables.color) {
              try {
                const v = figma.variables.getVariableById(f.boundVariables.color.id);
                if (v && varMap[v.name]) {
                  newFills.push(makeSolidPaint(varMap[v.name], f.opacity));
                  changed = true;
                  matched = true;
                }
              } catch (e) {
              }
            }
            if (!matched) {
              for (const [oldC, newC] of unboundRules) {
                if (colorsMatch(f.color, oldC, 0.1)) {
                  newFills.push(makeSolidPaint(newC, f.opacity));
                  changed = true;
                  matched = true;
                  break;
                }
              }
            }
            if (!matched) newFills.push(f);
          }
          if (changed) {
            try {
              node.fills = newFills;
              swapCount++;
            } catch (e) {
            }
          }
        }
      }
      if ("strokes" in node) {
        const strokes = node.strokes;
        if (strokes && typeof strokes !== "symbol" && Array.isArray(strokes) && strokes.length > 0) {
          let changed = false;
          const newStrokes = [];
          for (const s of strokes) {
            if (s.type !== "SOLID") {
              newStrokes.push(s);
              continue;
            }
            let matched = false;
            if (s.boundVariables && s.boundVariables.color) {
              try {
                const v = figma.variables.getVariableById(s.boundVariables.color.id);
                if (v && varMap[v.name]) {
                  newStrokes.push(makeSolidPaint(varMap[v.name], s.opacity));
                  changed = true;
                  matched = true;
                }
              } catch (e) {
              }
            }
            if (!matched) {
              for (const [oldC, newC] of unboundRules) {
                if (colorsMatch(s.color, oldC, 0.1)) {
                  newStrokes.push(makeSolidPaint(newC, s.opacity));
                  changed = true;
                  matched = true;
                  break;
                }
              }
            }
            if (!matched) newStrokes.push(s);
          }
          if (changed) {
            try {
              node.strokes = newStrokes;
              swapCount++;
            } catch (e) {
            }
          }
        }
      }
    }
    progress(`Swapped ${swapCount} nodes`);
    return swapCount;
  }
  function updateBrandVars(config) {
    const collection = figma.variables.getLocalVariableCollections().find((c) => c.name === "Brand");
    if (!collection) return;
    const modeId = collection.modes[0].modeId;
    for (const v of figma.variables.getLocalVariables("COLOR")) {
      if (v.variableCollectionId !== collection.id) continue;
      switch (v.name) {
        case "brand/primary":
          v.setValueForMode(modeId, hexToRGBA(config.colors.primary));
          break;
        case "brand/primary-text":
          v.setValueForMode(modeId, __spreadProps(__spreadValues({}, contrastText(config.colors.primary)), { a: 1 }));
          break;
        case "brand/accent":
          v.setValueForMode(modeId, hexToRGBA(config.colors.accent));
          break;
        case "brand/accent-text":
          v.setValueForMode(modeId, __spreadProps(__spreadValues({}, contrastText(config.colors.accent)), { a: 1 }));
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
  function findLogoNodes(page) {
    return page.findAll((n) => {
      if (n.name !== "brand-logo" && n.name !== "Layer_2") return false;
      if (n.type !== "FRAME" && n.type !== "GROUP" && n.type !== "RECTANGLE") return false;
      let cur = n.parent;
      while (cur) {
        const name = cur.name.toLowerCase();
        if (name.includes("title") || name.includes("sidebar") || name.includes("menu") || name.includes("nav") || name.includes("header") || name.includes("login") || name.includes("brand")) {
          return true;
        }
        cur = cur.parent;
      }
      return n.name === "brand-logo";
    });
  }
  async function applyBrand(config, logoData, productImages) {
    var _a, _b, _c, _d;
    const templatePage = findTemplatePage();
    if (!templatePage) throw new Error('No template page found. Need a page named "UI", "Base Template", or "Template".');
    progress(`Template: "${templatePage.name}" (${templatePage.children.length} frames)`, false, 20);
    progress("Detecting unbound colors\u2026", false, 25);
    const unboundOldColors = detectUnboundColors(templatePage);
    progress("Updating brand variables\u2026", false, 30);
    updateBrandVars(config);
    progress("Duplicating template\u2026", false, 35);
    const newPage = templatePage.clone();
    newPage.name = `${config.storeName} POS`;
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
    progress("Swapping colors\u2026", false, 45);
    swapColors(newPage, unboundOldColors, config.colors);
    if (logoData) {
      progress("Replacing logos\u2026", false, 60);
      const logoImage = figma.createImage(new Uint8Array(logoData));
      const logoFill = { type: "IMAGE", scaleMode: "FIT", imageHash: logoImage.hash };
      const logoNodes = findLogoNodes(newPage);
      progress(`Found ${logoNodes.length} logo nodes`);
      for (const node of logoNodes) {
        try {
          if ("fills" in node) {
            node.fills = [logoFill];
          }
          if ("children" in node) {
            const frame = node;
            frame.clipsContent = true;
            for (const child of [...frame.children]) {
              try {
                child.remove();
              } catch (e) {
              }
            }
          }
        } catch (e) {
        }
      }
      progress(`Replaced ${logoNodes.length} logos`);
    }
    const validImages = productImages.filter(Boolean);
    progress(`Product images: ${validImages.length} available`);
    if (validImages.length > 0) {
      progress("Replacing product images\u2026", false, 65);
      const figmaImages = validImages.map((imgData) => {
        const img = figma.createImage(new Uint8Array(imgData));
        return { type: "IMAGE", scaleMode: "FILL", imageHash: img.hash };
      });
      const allImageNodes = newPage.findAll((n) => {
        if (!("fills" in n)) return false;
        const fills = n.fills;
        if (!fills || typeof fills === "symbol" || !Array.isArray(fills)) return false;
        if (!fills.some((f) => f.type === "IMAGE")) return false;
        if (n.name === "brand-logo" || n.name === "Layer_2") return false;
        if ("width" in n && "height" in n) {
          const w = n.width;
          const h = n.height;
          if (w < 50 && h < 50) return false;
        }
        return true;
      });
      let count = 0;
      for (let i = 0; i < allImageNodes.length; i++) {
        const node = allImageNodes[i];
        const idx = i % figmaImages.length;
        try {
          node.fills = [figmaImages[idx]];
          count++;
        } catch (e) {
        }
      }
      progress(`Replaced ${count} product images across all screens`);
    }
    progress("Fixing text contrast\u2026", false, 80);
    const newPrimaryRGB = hexToRGBA(config.colors.primary);
    const primaryIsDark = brightness(newPrimaryRGB) < 0.4;
    if (primaryIsDark) {
      const allText = newPage.findAll((n) => n.type === "TEXT");
      let contrastFixed = 0;
      for (const textNode of allText) {
        let parent = textNode.parent;
        let onPrimary = false;
        let depth = 0;
        while (parent && depth < 3) {
          if ("fills" in parent) {
            const pFills = parent.fills;
            if (pFills && typeof pFills !== "symbol" && Array.isArray(pFills)) {
              for (const pf of pFills) {
                if (pf.type === "SOLID" && pf.visible !== false) {
                  if (colorsMatch(pf.color, newPrimaryRGB, 0.1)) {
                    onPrimary = true;
                    break;
                  }
                }
              }
            }
          }
          if (onPrimary) break;
          parent = parent.parent;
          depth++;
        }
        if (onPrimary) {
          const fills = textNode.fills;
          if (fills && typeof fills !== "symbol" && Array.isArray(fills) && fills.length > 0) {
            const f = fills[0];
            if (f.type === "SOLID" && brightness(f.color) < 0.3) {
              try {
                textNode.fills = [makeSolidPaint({ r: 1, g: 1, b: 1 }, f.opacity)];
                contrastFixed++;
              } catch (e) {
              }
            }
          }
        }
      }
      if (contrastFixed > 0) progress(`Fixed ${contrastFixed} text contrast issues`);
    }
    if (config.products && config.products.length > 0) {
      progress("Replacing product text\u2026", false, 85);
      const textCounts = /* @__PURE__ */ new Map();
      const UI_WORDS = /* @__PURE__ */ new Set([
        "home",
        "products",
        "sales",
        "orders",
        "inventory",
        "cms",
        "employees",
        "returns",
        "coupons",
        "sku",
        "search",
        "filter",
        "sort",
        "view",
        "add to cart",
        "cart",
        "checkout",
        "total",
        "subtotal",
        "qty",
        "category",
        "all",
        "custom orders",
        "status",
        "price",
        "name",
        "date",
        "action",
        "edit",
        "delete",
        "login",
        "logout",
        "settings",
        "vendor",
        "vendors",
        "scan barcode",
        "show more",
        "sort by",
        "bestsellers",
        "filters",
        "services",
        "appointments",
        "pickups",
        "payments",
        "store name",
        "apply",
        "cancel",
        "confirm",
        "save",
        "close",
        "back",
        "next",
        "email",
        "password",
        "phone",
        "address",
        "notes",
        "description",
        "title",
        "sku / grn",
        "return & exchange",
        "reports",
        "order report",
        "sales report"
      ]);
      const templateTexts = templatePage.findAll((n) => n.type === "TEXT");
      for (const t of templateTexts) {
        if (t.name === "store-name") continue;
        const chars = (_b = t.characters) == null ? void 0 : _b.trim();
        if (!chars || chars.length < 4 || chars.length > 80) continue;
        if (UI_WORDS.has(chars.toLowerCase())) continue;
        if (/^\d[\d\s:,./APMapm-]*$/.test(chars)) continue;
        if (/^[₹$€£]/.test(chars)) continue;
        if (/^\d+%/.test(chars) || /\+\s*Extra/.test(chars)) continue;
        if (/CHF/.test(chars)) continue;
        if (chars.split(" ").length === 1 && chars.length < 8) continue;
        textCounts.set(chars, (textCounts.get(chars) || 0) + 1);
      }
      const oldProductNames = [];
      for (const [text, count] of [...textCounts.entries()].sort((a, b) => b[1] - a[1])) {
        if (count >= 2) oldProductNames.push(text);
        if (oldProductNames.length >= 10) break;
      }
      const priceCounts = /* @__PURE__ */ new Map();
      for (const t of templateTexts) {
        const chars = (_c = t.characters) == null ? void 0 : _c.trim();
        if (!chars || !/^₹/.test(chars)) continue;
        priceCounts.set(chars, (priceCounts.get(chars) || 0) + 1);
      }
      const oldPrices = [];
      for (const [text, count] of [...priceCounts.entries()].sort((a, b) => b[1] - a[1])) {
        if (count >= 3) oldPrices.push(text);
        if (oldPrices.length >= 6) break;
      }
      progress(`Found ${oldProductNames.length} product names, ${oldPrices.length} prices to replace`);
      const nameMap = /* @__PURE__ */ new Map();
      for (let i = 0; i < oldProductNames.length; i++) {
        nameMap.set(oldProductNames[i], config.products[i % config.products.length].name);
      }
      const priceMap = /* @__PURE__ */ new Map();
      for (let i = 0; i < oldPrices.length; i++) {
        priceMap.set(oldPrices[i], config.products[i % config.products.length].price);
      }
      const allText = newPage.findAll((n) => n.type === "TEXT");
      const fontsNeeded = /* @__PURE__ */ new Set();
      const toReplace = [];
      for (const t of allText) {
        if (t.name === "store-name") continue;
        const chars = (_d = t.characters) == null ? void 0 : _d.trim();
        if (!chars) continue;
        let replacement = null;
        if (nameMap.has(chars)) {
          replacement = nameMap.get(chars);
        } else if (priceMap.has(chars)) {
          replacement = priceMap.get(chars);
        }
        if (replacement) {
          const font = t.fontName;
          if (font !== figma.mixed) fontsNeeded.add(JSON.stringify(font));
          toReplace.push({ node: t, newText: replacement });
        }
      }
      if (toReplace.length > 0) {
        await Promise.all([...fontsNeeded].map((f) => figma.loadFontAsync(JSON.parse(f))));
        let replaced = 0;
        for (const { node, newText } of toReplace) {
          try {
            node.characters = newText;
            replaced++;
          } catch (e) {
          }
        }
        progress(`Replaced ${replaced} product texts`);
      }
    }
    const storeNameNodes = newPage.findAll((n) => n.name === "store-name" && n.type === "TEXT");
    if (storeNameNodes.length > 0) {
      progress("Updating store names\u2026", false, 95);
      const fontsToLoad = /* @__PURE__ */ new Set();
      for (const node of storeNameNodes) {
        const font = node.fontName;
        if (font !== figma.mixed) fontsToLoad.add(JSON.stringify(font));
      }
      await Promise.all([...fontsToLoad].map((f) => figma.loadFontAsync(JSON.parse(f))));
      for (const node of storeNameNodes) {
        try {
          node.characters = config.storeName;
        } catch (e) {
        }
      }
      progress(`Updated ${storeNameNodes.length} store names`);
    }
    figma.currentPage = newPage;
    progress("Done!", true, 100);
    figma.ui.postMessage({ type: "done", pageName: newPage.name });
  }
  figma.ui.onmessage = async (msg) => {
    switch (msg.type) {
      case "cancel":
        figma.closePlugin();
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
