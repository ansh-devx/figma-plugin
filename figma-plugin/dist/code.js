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

  // src/plugin/tokens.ts
  function hexToRGB(hex) {
    const clean = hex.replace("#", "");
    return {
      r: parseInt(clean.slice(0, 2), 16) / 255,
      g: parseInt(clean.slice(2, 4), 16) / 255,
      b: parseInt(clean.slice(4, 6), 16) / 255
    };
  }
  function brightness(color) {
    return 0.299 * color.r + 0.587 * color.g + 0.114 * color.b;
  }
  function buildTokens(config) {
    const primary = hexToRGB(config.colors.primary);
    const textColor = hexToRGB(config.colors.text);
    const bright = brightness(primary);
    const sidebarBg = bright < 0.4 ? primary : textColor;
    const primaryText = bright > 0.5 ? hexToRGB("#131313") : { r: 1, g: 1, b: 1 };
    const FONT = "Inter";
    return {
      colors: {
        primary,
        primaryText,
        secondary: hexToRGB(config.colors.secondary),
        bg: hexToRGB(config.colors.bg),
        surface: { r: 1, g: 1, b: 1 },
        border: hexToRGB("#e5e7eb"),
        text: hexToRGB(config.colors.text),
        textMuted: hexToRGB("#9ca3af"),
        danger: hexToRGB("#ef4444"),
        success: hexToRGB("#22c55e")
      },
      sidebar: {
        bg: sidebarBg,
        activeItemBg: primary,
        activeItemText: primaryText,
        itemText: { r: 1, g: 1, b: 1 },
        itemTextMuted: { r: 1, g: 1, b: 1 }
      },
      fonts: {
        regular: { family: FONT, style: "Regular" },
        medium: { family: FONT, style: "Medium" },
        semibold: { family: FONT, style: "Semi Bold" },
        bold: { family: FONT, style: "Bold" }
      }
    };
  }

  // src/plugin/helpers.ts
  function solid(color, opacity = 1) {
    return { type: "SOLID", color, opacity, blendMode: "NORMAL", visible: true };
  }
  function addRect(parent, x, y, w, h, color, opts) {
    var _a;
    const node = figma.createRectangle();
    node.x = x;
    node.y = y;
    node.resize(w, h);
    node.fills = [solid(color, (_a = opts == null ? void 0 : opts.opacity) != null ? _a : 1)];
    if (opts == null ? void 0 : opts.cornerRadius) node.cornerRadius = opts.cornerRadius;
    if (opts == null ? void 0 : opts.name) node.name = opts.name;
    parent.appendChild(node);
    return node;
  }
  function addLine(parent, x, y, w, color, opacity = 0.15) {
    return addRect(parent, x, y, w, 1, color, { opacity });
  }
  function addText(parent, content, x, y, size, font, color, opts) {
    var _a;
    const node = figma.createText();
    node.fontName = font;
    node.fontSize = size;
    node.fills = [solid(color, (_a = opts == null ? void 0 : opts.opacity) != null ? _a : 1)];
    node.characters = content;
    node.x = x;
    node.y = y;
    if (opts == null ? void 0 : opts.width) {
      node.textAutoResize = "HEIGHT";
      node.resize(opts.width, node.height);
    }
    if (opts == null ? void 0 : opts.align) node.textAlignHorizontal = opts.align;
    if ((opts == null ? void 0 : opts.letterSpacing) != null) node.letterSpacing = { value: opts.letterSpacing, unit: "PIXELS" };
    if ((opts == null ? void 0 : opts.lineHeight) != null) node.lineHeight = { value: opts.lineHeight, unit: "PIXELS" };
    if (opts == null ? void 0 : opts.name) node.name = opts.name;
    parent.appendChild(node);
    return node;
  }
  function addFrame(parent, name, x, y, w, h, color) {
    const node = figma.createFrame();
    node.name = name;
    node.x = x;
    node.y = y;
    node.resize(w, h);
    node.fills = color ? [solid(color)] : [];
    node.clipsContent = true;
    if (parent) parent.appendChild(node);
    return node;
  }
  function addImageRect(parent, x, y, w, h, imageHash, scaleMode = "FIT", cornerRadius = 0) {
    const node = figma.createRectangle();
    node.x = x;
    node.y = y;
    node.resize(w, h);
    node.fills = [{
      type: "IMAGE",
      imageHash,
      scaleMode,
      blendMode: "NORMAL",
      visible: true,
      opacity: 1
    }];
    if (cornerRadius) node.cornerRadius = cornerRadius;
    parent.appendChild(node);
    return node;
  }
  function addVectorPath(parent, x, y, w, h, pathData, color, opts = {}) {
    var _a, _b, _c;
    const v = figma.createVector();
    v.x = x;
    v.y = y;
    v.resize(w, h);
    v.vectorPaths = [{ windingRule: "NONZERO", data: pathData }];
    if (opts.filled) {
      v.fills = [solid(color, (_a = opts.opacity) != null ? _a : 1)];
      v.strokes = [];
    } else {
      v.fills = [];
      v.strokes = [solid(color, (_b = opts.opacity) != null ? _b : 1)];
      v.strokeWeight = (_c = opts.strokeWeight) != null ? _c : 1.5;
      v.strokeJoin = "ROUND";
      v.strokeCap = "ROUND";
    }
    if (parent) parent.appendChild(v);
    return v;
  }

  // src/plugin/screens/loginManager.ts
  function createManagerLogin(tokens, logoHash, config) {
    const frame = addFrame(null, "01 - Manager Login", 0, 0, 1440, 838, tokens.colors.bg);
    addRect(frame, 0, 0, 1440, 200, tokens.colors.primary);
    addRect(frame, 0, 0, 1440, 838, { r: 0, g: 0, b: 0 }, { opacity: 0.03 });
    const card = addFrame(frame, "LoginCard", 540, 140, 360, 480, tokens.colors.surface);
    card.cornerRadius = 12;
    card.effects = [{
      type: "DROP_SHADOW",
      color: { r: 0, g: 0, b: 0, a: 0.12 },
      offset: { x: 0, y: 8 },
      radius: 24,
      spread: 0,
      visible: true,
      blendMode: "NORMAL"
    }];
    if (logoHash) {
      addImageRect(card, 40, 18, 280, 72, logoHash, "FIT", 4);
    } else {
      addText(
        card,
        config.brand.name.toUpperCase(),
        20,
        36,
        20,
        tokens.fonts.bold,
        tokens.colors.primary,
        { width: 320, align: "CENTER" }
      );
    }
    addText(
      card,
      "Manager Login",
      20,
      116,
      22,
      tokens.fonts.bold,
      tokens.colors.text,
      { width: 320, align: "CENTER", name: "login-title" }
    );
    addText(
      card,
      "Sign in to your POS dashboard",
      20,
      144,
      13,
      tokens.fonts.regular,
      tokens.colors.textMuted,
      { width: 320, align: "CENTER" }
    );
    addText(card, "Username", 20, 184, 12, tokens.fonts.medium, tokens.colors.textMuted);
    const userField = addFrame(card, "UsernameField", 20, 202, 320, 44);
    userField.cornerRadius = 6;
    userField.strokes = [solid(tokens.colors.border)];
    userField.strokeWeight = 1;
    userField.fills = [solid(tokens.colors.surface)];
    addText(
      userField,
      "Enter username",
      14,
      13,
      13,
      tokens.fonts.regular,
      tokens.colors.textMuted
    );
    addText(card, "Password", 20, 260, 12, tokens.fonts.medium, tokens.colors.textMuted);
    const passField = addFrame(card, "PasswordField", 20, 278, 320, 44);
    passField.cornerRadius = 6;
    passField.strokes = [solid(tokens.colors.border)];
    passField.strokeWeight = 1;
    passField.fills = [solid(tokens.colors.surface)];
    addText(passField, "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", 14, 13, 13, tokens.fonts.regular, tokens.colors.textMuted);
    addText(
      card,
      "Forgot password?",
      220,
      334,
      12,
      tokens.fonts.medium,
      tokens.colors.primary,
      { name: "forgot-pwd" }
    );
    const loginBtn = addFrame(card, "LoginBtn", 20, 362, 320, 48, tokens.colors.primary);
    loginBtn.cornerRadius = 6;
    addText(
      loginBtn,
      "LOGIN",
      20,
      15,
      14,
      tokens.fonts.bold,
      tokens.colors.primaryText,
      { width: 280, align: "CENTER", letterSpacing: 1.2 }
    );
    addLine(card, 20, 428, 320, tokens.colors.border, 1);
    addText(
      card,
      `${config.brand.name} POS System`,
      20,
      444,
      11,
      tokens.fonts.regular,
      tokens.colors.textMuted,
      { width: 320, align: "CENTER" }
    );
    const storeTag = addFrame(frame, "StoreTag", 620, 112, 200, 28);
    storeTag.fills = [solid(tokens.colors.primaryText, 0.15)];
    storeTag.cornerRadius = 14;
    addText(
      storeTag,
      config.storeName,
      12,
      7,
      12,
      tokens.fonts.medium,
      tokens.colors.primaryText,
      { width: 176, align: "CENTER", name: "store-tag" }
    );
    return frame;
  }

  // src/plugin/screens/loginCustomer.ts
  var PIN_LABELS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "\u232B"];
  function createCustomerLogin(tokens, logoHash, config) {
    const frame = addFrame(null, "02 - Staff / Customer Login", 0, 0, 1440, 838, tokens.colors.bg);
    addRect(frame, 0, 0, 1440, 180, tokens.colors.primary);
    const card = addFrame(frame, "PinCard", 520, 120, 400, 590, tokens.colors.surface);
    card.cornerRadius = 12;
    card.effects = [{
      type: "DROP_SHADOW",
      color: { r: 0, g: 0, b: 0, a: 0.1 },
      offset: { x: 0, y: 8 },
      radius: 20,
      spread: 0,
      visible: true,
      blendMode: "NORMAL"
    }];
    if (logoHash) {
      addImageRect(card, 150, 24, 100, 56, logoHash, "FIT", 4);
    } else {
      addText(
        card,
        config.brand.name.toUpperCase(),
        20,
        32,
        18,
        tokens.fonts.bold,
        tokens.colors.primary,
        { width: 360, align: "CENTER" }
      );
    }
    addText(
      card,
      "Staff Login",
      20,
      96,
      20,
      tokens.fonts.bold,
      tokens.colors.text,
      { width: 360, align: "CENTER", name: "pin-title" }
    );
    addText(
      card,
      "Enter your 4-digit PIN to continue",
      20,
      122,
      12,
      tokens.fonts.regular,
      tokens.colors.textMuted,
      { width: 360, align: "CENTER" }
    );
    const roleRow = addFrame(card, "RoleRow", 20, 158, 360, 40);
    roleRow.fills = [solid(tokens.colors.bg)];
    roleRow.cornerRadius = 6;
    const roles = ["Manager", "Sales Staff", "Cashier"];
    roles.forEach((role, i) => {
      const isActive = i === 1;
      const roleBtn = addFrame(roleRow, role, 4 + i * 118, 4, 112, 32);
      roleBtn.fills = isActive ? [solid(tokens.colors.primary)] : [];
      roleBtn.cornerRadius = 4;
      addText(
        roleBtn,
        role,
        8,
        9,
        12,
        isActive ? tokens.fonts.semibold : tokens.fonts.medium,
        isActive ? tokens.colors.primaryText : tokens.colors.textMuted,
        { width: 96, align: "CENTER" }
      );
    });
    const pinDisplay = addFrame(card, "PinDisplay", 100, 214, 200, 52);
    pinDisplay.fills = [solid(tokens.colors.bg)];
    pinDisplay.cornerRadius = 8;
    [0, 1, 2, 3].forEach((i) => {
      addRect(
        pinDisplay,
        36 + i * 34,
        16,
        20,
        20,
        i < 2 ? tokens.colors.primary : tokens.colors.border,
        { cornerRadius: 10 }
      );
    });
    PIN_LABELS.forEach((label, idx) => {
      if (!label) return;
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const btn = addFrame(card, `pin-${label}`, 20 + col * 122, 286 + row * 64, 108, 52);
      btn.fills = [solid(tokens.colors.bg)];
      btn.cornerRadius = 8;
      btn.strokes = [solid(tokens.colors.border, 0.5)];
      btn.strokeWeight = 1;
      addText(
        btn,
        label,
        0,
        14,
        20,
        tokens.fonts.semibold,
        tokens.colors.text,
        { width: 108, align: "CENTER" }
      );
    });
    const loginBtn = addFrame(card, "LoginBtn", 20, 546, 360, 24);
    loginBtn.fills = [];
    addText(
      loginBtn,
      "Cancel",
      0,
      4,
      13,
      tokens.fonts.medium,
      tokens.colors.textMuted,
      { width: 360, align: "CENTER" }
    );
    return frame;
  }

  // src/plugin/components/sidebar.ts
  var NAV_ITEMS = [
    "Home",
    "Products",
    "Sales",
    "Orders",
    "Inventory",
    "CMS",
    "Employees",
    "Returns",
    "Coupons",
    "SKU / GRN"
  ];
  function createSidebar(parent, tokens, activeScreen, logoHash, brandName) {
    const sidebar = addFrame(null, "Sidebar", 0, 0, 195, 838, tokens.sidebar.bg);
    sidebar.clipsContent = true;
    const logoArea = addFrame(sidebar, "Logo", 0, 0, 195, 68);
    logoArea.fills = [solid(tokens.sidebar.bg)];
    addLine(logoArea, 0, 67, 195, { r: 0.6, g: 0.6, b: 0.6 });
    if (logoHash) {
      addImageRect(logoArea, 10, 12, 175, 44, logoHash, "FIT", 4);
    } else {
      addText(
        logoArea,
        brandName.toUpperCase(),
        12,
        24,
        13,
        tokens.fonts.bold,
        tokens.sidebar.itemText,
        { width: 171, name: "brand-name" }
      );
    }
    const navContainer = addFrame(sidebar, "Nav", 20, 80, 155, 660);
    navContainer.fills = [];
    NAV_ITEMS.forEach((item, i) => {
      const isActive = item === activeScreen;
      const itemFrame = addFrame(navContainer, `nav-${item}`, 0, i * 40, 155, 34);
      if (isActive) {
        itemFrame.fills = [solid(tokens.sidebar.activeItemBg)];
        itemFrame.cornerRadius = 4;
      } else {
        itemFrame.fills = [];
      }
      drawNavIcon(
        itemFrame,
        item,
        isActive ? tokens.sidebar.activeItemText : tokens.sidebar.itemText,
        isActive ? 1 : 0.5
      );
      addText(
        itemFrame,
        item,
        34,
        9,
        13,
        isActive ? tokens.fonts.semibold : tokens.fonts.medium,
        isActive ? tokens.sidebar.activeItemText : tokens.sidebar.itemText,
        { opacity: isActive ? 1 : 0.65 }
      );
    });
    addLine(sidebar, 0, 776, 195, { r: 0.6, g: 0.6, b: 0.6 });
    const userRow = addFrame(sidebar, "UserRow", 0, 778, 195, 60);
    userRow.fills = [solid({ r: 1, g: 1, b: 1 }, 0.07)];
    addText(
      userRow,
      "Store Manager",
      14,
      10,
      12,
      tokens.fonts.medium,
      tokens.sidebar.itemText,
      { opacity: 0.5 }
    );
    addText(
      userRow,
      "Admin User",
      14,
      28,
      13,
      tokens.fonts.bold,
      tokens.sidebar.itemText,
      { width: 130 }
    );
    addVectorPath(
      userRow,
      168,
      20,
      20,
      20,
      "M 7 1 L 2 1 L 2 19 L 7 19 M 6 10 L 18 10 M 14 6 L 18 10 L 14 14",
      tokens.sidebar.itemText,
      { opacity: 0.5, strokeWeight: 1.5 }
    );
    parent.appendChild(sidebar);
    return sidebar;
  }
  function drawNavIcon(parent, item, color, opacity) {
    const o = { opacity };
    switch (item) {
      case "Home":
        addRect(parent, 9, 12, 12, 10, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 1 }));
        addRect(parent, 8, 8, 14, 5, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 2 }));
        break;
      case "Products":
        addRect(parent, 8, 8, 7, 7, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 1 }));
        addRect(parent, 17, 8, 7, 7, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 1 }));
        addRect(parent, 8, 17, 7, 7, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 1 }));
        addRect(parent, 17, 17, 7, 7, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 1 }));
        break;
      case "Sales":
        addRect(parent, 8, 16, 4, 8, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 1 }));
        addRect(parent, 14, 12, 4, 12, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 1 }));
        addRect(parent, 20, 8, 4, 16, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 1 }));
        break;
      case "Orders":
        addRect(parent, 8, 8, 16, 18, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 2 }));
        addRect(parent, 11, 13, 10, 2, parent.fills.length > 0 ? { r: 1, g: 1, b: 1 } : color === color ? { r: 1, g: 1, b: 1 } : color, { opacity: 0.3 });
        addRect(parent, 11, 18, 7, 2, { r: 1, g: 1, b: 1 }, { opacity: 0.3 });
        break;
      case "Inventory":
        addRect(parent, 8, 10, 16, 14, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 2 }));
        addRect(parent, 8, 16, 16, 2, { r: 1, g: 1, b: 1 }, { opacity: 0.3 });
        break;
      case "CMS":
        addRect(parent, 8, 8, 16, 16, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 8 }));
        addRect(parent, 14, 12, 4, 8, { r: 1, g: 1, b: 1 }, { opacity: 0.5 });
        break;
      case "Employees":
        addRect(parent, 11, 8, 10, 10, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 5 }));
        addRect(parent, 8, 19, 16, 8, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 4 }));
        break;
      case "Returns":
        addRect(parent, 10, 15, 12, 4, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 1 }));
        addRect(parent, 8, 11, 4, 4, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 1 }));
        addRect(parent, 8, 19, 4, 4, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 1 }));
        break;
      case "Coupons":
        addRect(parent, 8, 10, 14, 14, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 2 }));
        addRect(parent, 19, 8, 6, 6, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 3 }));
        break;
      case "SKU / GRN":
        addRect(parent, 8, 8, 2, 18, color, __spreadValues({}, o));
        addRect(parent, 12, 8, 1, 18, color, __spreadValues({}, o));
        addRect(parent, 15, 8, 3, 18, color, __spreadValues({}, o));
        addRect(parent, 20, 8, 1, 18, color, __spreadValues({}, o));
        addRect(parent, 23, 8, 2, 18, color, __spreadValues({}, o));
        break;
      default:
        addRect(parent, 8, 8, 18, 18, color, __spreadProps(__spreadValues({}, o), { cornerRadius: 3 }));
    }
  }

  // src/plugin/components/header.ts
  function createHeader(parent, tokens, storeName) {
    const header = addFrame(null, "Header", 195, 0, 1245, 68, tokens.colors.surface);
    addLine(header, 0, 67, 1245, tokens.colors.border, 1);
    addText(
      header,
      "Store name",
      20,
      12,
      11,
      tokens.fonts.regular,
      tokens.colors.textMuted,
      { name: "store-label" }
    );
    addText(
      header,
      storeName,
      20,
      30,
      15,
      tokens.fonts.semibold,
      tokens.colors.text,
      { name: "store-name", width: 400 }
    );
    const avatar = addFrame(header, "user-avatar", 1040, 18, 32, 32, tokens.colors.primary);
    avatar.cornerRadius = 16;
    addText(
      avatar,
      "SA",
      0,
      8,
      11,
      tokens.fonts.bold,
      tokens.colors.primaryText,
      { width: 32, align: "CENTER" }
    );
    addText(
      header,
      "Store Admin",
      1080,
      26,
      13,
      tokens.fonts.semibold,
      tokens.colors.text,
      { name: "header-user" }
    );
    addRect(header, 1170, 20, 1, 28, tokens.colors.border, { opacity: 0.8 });
    const logout = addFrame(header, "icon-logout", 1182, 20, 28, 28);
    logout.fills = [];
    addVectorPath(
      logout,
      4,
      4,
      20,
      20,
      "M 7 1 L 2 1 L 2 19 L 7 19 M 6 10 L 18 10 M 14 6 L 18 10 L 14 14",
      tokens.colors.textMuted,
      { opacity: 0.75, strokeWeight: 1.5 }
    );
    const cart = addFrame(header, "icon-cart", 1215, 20, 28, 28);
    cart.fills = [];
    addVectorPath(
      cart,
      4,
      4,
      20,
      20,
      "M 4 7 L 16 7 L 14 18 L 6 18 L 4 7 M 7 7 L 7 4 L 13 4 L 13 7",
      tokens.colors.textMuted,
      { opacity: 0.7, strokeWeight: 1.5 }
    );
    const badge = addFrame(header, "cart-badge", 1233, 18, 16, 16, tokens.colors.primary);
    badge.cornerRadius = 8;
    addText(
      badge,
      "0",
      0,
      3,
      9,
      tokens.fonts.bold,
      tokens.colors.primaryText,
      { width: 16, align: "CENTER" }
    );
    parent.appendChild(header);
    return header;
  }

  // src/plugin/screens/home.ts
  var SHOPIFY_COUPONS = [
    { code: "FLAT40", desc: "Save \u20B940 on this order!" },
    { code: "FLAT500", desc: "Save \u20B9500 on this order!" }
  ];
  var EMPLOYEES = [
    { name: "Priya Sharma", role: "Store Manager" },
    { name: "Rahul Gupta", role: "Senior Cashier" },
    { name: "Anita Singh", role: "Cashier" },
    { name: "Vikram Nair", role: "Floor Staff" },
    { name: "Deepak Joshi", role: "Floor Staff" }
  ];
  function couponCode(brand) {
    return brand.replace(/\s/g, "").toUpperCase().slice(0, 6) + "10";
  }
  function createHome(tokens, logoHash, config) {
    const frame = addFrame(null, "03 - Home", 0, 0, 1440, 838, tokens.colors.surface);
    createSidebar(frame, tokens, "Home", logoHash, config.brand.name);
    createHeader(frame, tokens, config.storeName);
    addRect(frame, 842, 68, 598, 770, tokens.colors.bg, { name: "RightPanelBg" });
    addText(frame, "Scan barcode", 862, 92, 14, tokens.fonts.semibold, tokens.colors.text);
    const scanInput = addFrame(frame, "ScanInput", 862, 114, 460, 44, tokens.colors.surface);
    scanInput.cornerRadius = 6;
    scanInput.strokes = [solid(tokens.colors.border)];
    scanInput.strokeWeight = 1;
    addText(
      scanInput,
      "Scan or enter barcode...",
      14,
      13,
      13,
      tokens.fonts.regular,
      tokens.colors.textMuted
    );
    const scanBtn = addFrame(frame, "ScanBtn", 862 + 390, 114, 70, 44, tokens.colors.primary);
    scanBtn.cornerRadius = 6;
    addText(
      scanBtn,
      "SCAN",
      8,
      14,
      12,
      tokens.fonts.bold,
      tokens.colors.primaryText,
      { letterSpacing: 0.8 }
    );
    addText(frame, "Employee  *", 862, 172, 14, tokens.fonts.semibold, tokens.colors.text);
    const empSelect = addFrame(frame, "EmployeeSelect", 862, 192, 460, 44, tokens.colors.surface);
    empSelect.cornerRadius = 6;
    empSelect.strokes = [solid(tokens.colors.border)];
    empSelect.strokeWeight = 1;
    addText(
      empSelect,
      "Select an employee",
      14,
      13,
      13,
      tokens.fonts.regular,
      tokens.colors.textMuted
    );
    addRect(empSelect, 432, 19, 10, 2, tokens.colors.textMuted, { cornerRadius: 1, opacity: 0.6 });
    addRect(empSelect, 434, 21, 6, 2, tokens.colors.textMuted, { cornerRadius: 1, opacity: 0.6 });
    addText(
      frame,
      "Home",
      240,
      92,
      24,
      tokens.fonts.bold,
      tokens.colors.text,
      { name: "page-title" }
    );
    const storeCode = couponCode(config.brand.name);
    const coupons = [
      { code: storeCode, desc: `Save 10% off on the order` },
      { code: "WELCOME5", desc: "Save 5% off on 1st order" }
    ];
    addText(
      frame,
      "STORE COUPONS",
      240,
      140,
      16,
      tokens.fonts.semibold,
      tokens.colors.text,
      { letterSpacing: 0.5, name: "store-coupons-title" }
    );
    coupons.forEach((c, i) => {
      const y = 174 + i * 64;
      addText(
        frame,
        c.code,
        240,
        y,
        15,
        tokens.fonts.semibold,
        tokens.colors.text,
        { name: `coupon-${c.code}` }
      );
      addText(
        frame,
        c.desc,
        240,
        y + 22,
        13,
        tokens.fonts.regular,
        tokens.colors.textMuted,
        { width: 500 }
      );
      addLine(frame, 240, y + 50, 570, tokens.colors.border, 1);
    });
    addText(
      frame,
      "SHOPIFY COUPONS",
      240,
      322,
      16,
      tokens.fonts.semibold,
      tokens.colors.text,
      { letterSpacing: 0.5 }
    );
    SHOPIFY_COUPONS.forEach((c, i) => {
      const y = 352 + i * 64;
      addText(
        frame,
        c.code,
        240,
        y,
        15,
        tokens.fonts.semibold,
        tokens.colors.text,
        { name: `shopify-${c.code}` }
      );
      addText(
        frame,
        c.desc,
        240,
        y + 22,
        13,
        tokens.fonts.regular,
        tokens.colors.textMuted,
        { width: 500 }
      );
      addLine(frame, 240, y + 50, 570, tokens.colors.border, 1);
    });
    return frame;
  }
  function createEmployeeDropdown(tokens) {
    const overlay = addFrame(null, "EmployeeDropdownOverlay", 0, 0, 1440, 838);
    overlay.fills = [solid({ r: 0, g: 0, b: 0 }, 0.3)];
    const itemH = 54;
    const w = 460;
    const h = EMPLOYEES.length * itemH + 8;
    const dropdown = addFrame(overlay, "DropdownCard", 862, 236, w, h);
    dropdown.fills = [solid({ r: 1, g: 1, b: 1 })];
    dropdown.cornerRadius = 8;
    dropdown.effects = [{
      type: "DROP_SHADOW",
      color: { r: 0, g: 0, b: 0, a: 0.15 },
      offset: { x: 0, y: 8 },
      radius: 24,
      spread: 0,
      visible: true,
      blendMode: "NORMAL"
    }];
    EMPLOYEES.forEach((emp, i) => {
      const item = addFrame(dropdown, `emp-option-${i}`, 0, 4 + i * itemH, w, itemH);
      item.fills = [solid({ r: 1, g: 1, b: 1 })];
      const avatarBg = addFrame(item, `emp-avatar-${i}`, 12, 11, 32, 32, tokens.colors.bg);
      avatarBg.cornerRadius = 16;
      addText(
        avatarBg,
        emp.name.charAt(0),
        0,
        8,
        13,
        tokens.fonts.bold,
        tokens.colors.textMuted,
        { width: 32, align: "CENTER" }
      );
      addText(
        item,
        emp.name,
        54,
        8,
        13,
        tokens.fonts.semibold,
        tokens.colors.text,
        { width: 320 }
      );
      addText(
        item,
        emp.role,
        54,
        27,
        11,
        tokens.fonts.regular,
        tokens.colors.textMuted,
        { width: 320 }
      );
      if (i < EMPLOYEES.length - 1) {
        addLine(item, 12, itemH - 1, w - 24, tokens.colors.border, 0.4);
      }
    });
    return overlay;
  }

  // src/plugin/screens/products.ts
  function createProducts(tokens, logoHash, productImageHash, config) {
    var _a;
    const frame = addFrame(null, "04 - Products", 0, 0, 1440, 838, tokens.colors.surface);
    createSidebar(frame, tokens, "Products", logoHash, config.brand.name);
    createHeader(frame, tokens, config.storeName);
    addText(
      frame,
      "Products",
      215,
      88,
      22,
      tokens.fonts.bold,
      tokens.colors.text,
      { name: "page-title" }
    );
    const searchBar = addFrame(frame, "Search", 215, 120, 500, 40, tokens.colors.surface);
    searchBar.cornerRadius = 6;
    searchBar.strokes = [solid(tokens.colors.border)];
    searchBar.strokeWeight = 1;
    addText(
      searchBar,
      "\u{1F50D}  Search products...",
      14,
      11,
      13,
      tokens.fonts.regular,
      tokens.colors.textMuted
    );
    const allCats = ["All", ...config.categories.slice(0, 6)];
    allCats.forEach((cat, i) => {
      const isActive = i === 0;
      const tabW = Math.max(60, cat.length * 8 + 24);
      const tabX = 215 + allCats.slice(0, i).reduce((acc, c) => acc + Math.max(60, c.length * 8 + 24) + 8, 0);
      const tab = addFrame(frame, `cat-${cat}`, tabX, 174, tabW, 32);
      tab.fills = isActive ? [solid(tokens.colors.primary)] : [solid(tokens.colors.bg)];
      tab.cornerRadius = 16;
      addText(
        tab,
        cat,
        0,
        8,
        12,
        isActive ? tokens.fonts.semibold : tokens.fonts.regular,
        isActive ? tokens.colors.primaryText : tokens.colors.textMuted,
        { width: tabW, align: "CENTER" }
      );
    });
    const gridStartX = 215;
    const gridStartY = 218;
    const cardW = 285;
    const cardH = 188;
    const gapX = 14;
    const gapY = 12;
    const cols = 4;
    const rows = 3;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const idx = row * cols + col;
        const cx = gridStartX + col * (cardW + gapX);
        const cy = gridStartY + row * (cardH + gapY);
        const card = addFrame(
          frame,
          `ProductCard-${idx}`,
          cx,
          cy,
          cardW,
          cardH,
          tokens.colors.surface
        );
        card.cornerRadius = 8;
        card.effects = [{
          type: "DROP_SHADOW",
          color: { r: 0, g: 0, b: 0, a: 0.06 },
          offset: { x: 0, y: 2 },
          radius: 8,
          spread: 0,
          visible: true,
          blendMode: "NORMAL"
        }];
        if (productImageHash) {
          addImageRect(card, 0, 0, cardW, 104, productImageHash, "FILL", 8);
        } else {
          addRect(card, 0, 0, cardW, 104, tokens.colors.bg, { cornerRadius: 8 });
          addText(
            card,
            "\u{1F4E6}",
            0,
            38,
            22,
            tokens.fonts.regular,
            tokens.colors.textMuted,
            { width: cardW, align: "CENTER" }
          );
        }
        const productLabel = idx === 0 ? config.product.name : `${(_a = config.categories[idx % config.categories.length]) != null ? _a : "Product"} Item ${idx + 1}`;
        addText(
          card,
          productLabel,
          10,
          112,
          11,
          tokens.fonts.medium,
          tokens.colors.text,
          { width: cardW - 20, name: "product-name" }
        );
        addText(
          card,
          `\u20B9${config.product.price}`,
          10,
          130,
          13,
          tokens.fonts.bold,
          tokens.colors.primary,
          { name: "product-price" }
        );
        const addBtn = addFrame(card, "AddBtn", 10, 154, cardW - 20, 26, tokens.colors.primary);
        addBtn.cornerRadius = 4;
        addText(
          addBtn,
          "+ Add to Cart",
          0,
          7,
          11,
          tokens.fonts.semibold,
          tokens.colors.primaryText,
          { width: cardW - 20, align: "CENTER" }
        );
      }
    }
    return frame;
  }

  // src/plugin/screens/cart.ts
  function createCart(tokens, logoHash, productImageHash, config) {
    var _a, _b;
    const frame = addFrame(null, "05 - Cart & Checkout", 0, 0, 1440, 838, tokens.colors.surface);
    createSidebar(frame, tokens, "Sales", logoHash, config.brand.name);
    createHeader(frame, tokens, config.storeName);
    addText(frame, "Cart", 215, 88, 22, tokens.fonts.bold, tokens.colors.text, { name: "page-title" });
    addText(frame, "3 items", 215, 118, 12, tokens.fonts.regular, tokens.colors.textMuted);
    const cartItems = [
      { name: config.product.name, price: config.product.price, qty: 2 },
      { name: `${(_a = config.categories[1]) != null ? _a : "Item"} Special`, price: Math.round(config.product.price * 0.6), qty: 1 },
      { name: `${(_b = config.categories[0]) != null ? _b : "Product"} Premium`, price: Math.round(config.product.price * 1.2), qty: 1 }
    ];
    cartItems.forEach((item, i) => {
      const y = 148 + i * 80;
      addLine(frame, 215, y, 600, tokens.colors.border, 0.8);
      if (productImageHash) {
        addImageRect(frame, 215, y + 10, 56, 56, productImageHash, "FILL", 4);
      } else {
        addRect(frame, 215, y + 10, 56, 56, tokens.colors.bg, { cornerRadius: 4 });
      }
      addText(
        frame,
        item.name,
        282,
        y + 14,
        13,
        tokens.fonts.medium,
        tokens.colors.text,
        { width: 350, name: `cart-item-${i}` }
      );
      addText(
        frame,
        `SKU: ${config.product.sku}`,
        282,
        y + 36,
        11,
        tokens.fonts.regular,
        tokens.colors.textMuted,
        { width: 200 }
      );
      addText(
        frame,
        `\u20B9${item.price * item.qty}`,
        740,
        y + 20,
        15,
        tokens.fonts.bold,
        tokens.colors.text,
        { align: "RIGHT" }
      );
      const qtyFrame = addFrame(frame, `qty-${i}`, 640, y + 14, 80, 28, tokens.colors.bg);
      qtyFrame.cornerRadius = 4;
      addText(qtyFrame, "\u2212", 8, 6, 14, tokens.fonts.bold, tokens.colors.text);
      addText(
        qtyFrame,
        String(item.qty),
        0,
        6,
        14,
        tokens.fonts.semibold,
        tokens.colors.text,
        { width: 80, align: "CENTER" }
      );
      addText(qtyFrame, "+", 58, 6, 14, tokens.fonts.bold, tokens.colors.primary);
    });
    addRect(frame, 842, 68, 598, 770, tokens.colors.bg, { name: "PaymentBg" });
    addText(frame, "Order Summary", 862, 92, 16, tokens.fonts.bold, tokens.colors.text);
    const subtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
    const discount = Math.round(subtotal * 0.1);
    const total = subtotal - discount;
    const rows = [
      { label: "Subtotal", value: `\u20B9${subtotal}` },
      { label: "Discount (10%)", value: `-\u20B9${discount}`, highlight: true },
      { label: "Delivery", value: "Free" }
    ];
    rows.forEach((r, i) => {
      addText(
        frame,
        r.label,
        862,
        140 + i * 36,
        13,
        tokens.fonts.regular,
        r.highlight ? tokens.colors.success : tokens.colors.textMuted
      );
      addText(
        frame,
        r.value,
        862,
        140 + i * 36,
        13,
        tokens.fonts.semibold,
        r.highlight ? tokens.colors.success : tokens.colors.text,
        { width: 558, align: "RIGHT" }
      );
    });
    addLine(frame, 862, 256, 558, tokens.colors.border, 1);
    addText(frame, "Total", 862, 270, 16, tokens.fonts.bold, tokens.colors.text);
    addText(
      frame,
      `\u20B9${total}`,
      862,
      270,
      18,
      tokens.fonts.bold,
      tokens.colors.primary,
      { width: 558, align: "RIGHT" }
    );
    addText(frame, "Apply Coupon", 862, 312, 12, tokens.fonts.medium, tokens.colors.textMuted);
    const couponInput = addFrame(frame, "CouponInput", 862, 330, 460, 40, tokens.colors.surface);
    couponInput.cornerRadius = 6;
    couponInput.strokes = [solid(tokens.colors.border)];
    couponInput.strokeWeight = 1;
    addText(couponInput, "Enter coupon code", 14, 12, 12, tokens.fonts.regular, tokens.colors.textMuted);
    const applyBtn = addFrame(frame, "ApplyBtn", 862 + 470, 330, 80, 40, tokens.colors.primary);
    applyBtn.cornerRadius = 6;
    addText(applyBtn, "Apply", 10, 12, 12, tokens.fonts.semibold, tokens.colors.primaryText);
    addText(frame, "Payment Method", 862, 390, 13, tokens.fonts.semibold, tokens.colors.text);
    const methods = ["Cash", "Card", "UPI", "EMI"];
    methods.forEach((m, i) => {
      const isActive = i === 0;
      const mBtn = addFrame(frame, `pay-${m}`, 862 + i * 134, 412, 120, 52);
      mBtn.cornerRadius = 8;
      mBtn.fills = isActive ? [solid(tokens.colors.primary)] : [solid(tokens.colors.surface)];
      mBtn.strokes = isActive ? [] : [solid(tokens.colors.border)];
      mBtn.strokeWeight = 1;
      addRect(
        mBtn,
        48,
        10,
        24,
        20,
        isActive ? tokens.colors.primaryText : tokens.colors.border,
        { cornerRadius: 3 }
      );
      addText(
        mBtn,
        m,
        0,
        36,
        12,
        tokens.fonts.semibold,
        isActive ? tokens.colors.primaryText : tokens.colors.textMuted,
        { width: 120, align: "CENTER" }
      );
    });
    const orderBtn = addFrame(frame, "PlaceOrderBtn", 862, 740, 558, 52, tokens.colors.primary);
    orderBtn.cornerRadius = 8;
    addText(
      orderBtn,
      `PLACE ORDER  \u2022  \u20B9${total}`,
      0,
      16,
      14,
      tokens.fonts.bold,
      tokens.colors.primaryText,
      { width: 558, align: "CENTER", letterSpacing: 0.6 }
    );
    return frame;
  }

  // src/plugin/screens/orders.ts
  var ALL_ORDER_DATA = [
    { id: "#ORD-1000", customer: "Priya Sharma", items: 3, payment: "UPI", status: "Completed" },
    { id: "#ORD-1001", customer: "Rahul Gupta", items: 1, payment: "Cash", status: "Pending" },
    { id: "#ORD-1002", customer: "Anita Singh", items: 2, payment: "Card", status: "Completed" },
    { id: "#ORD-1003", customer: "Vikram Nair", items: 4, payment: "UPI", status: "Returned" },
    { id: "#ORD-1004", customer: "Sunita Rao", items: 1, payment: "Cash", status: "Pending" },
    { id: "#ORD-1005", customer: "Deepak Joshi", items: 2, payment: "Card", status: "Completed" }
  ];
  function createOrders(tokens, logoHash, config, filter = "All") {
    const frameName = filter === "All" ? "06 - Orders" : `06 - Orders (${filter})`;
    const frame = addFrame(null, frameName, 0, 0, 1440, 838, tokens.colors.surface);
    createSidebar(frame, tokens, "Orders", logoHash, config.brand.name);
    createHeader(frame, tokens, config.storeName);
    addText(
      frame,
      "Orders",
      215,
      88,
      22,
      tokens.fonts.bold,
      tokens.colors.text,
      { name: "page-title" }
    );
    const filterBtns = ["All", "Pending", "Completed", "Returned"];
    filterBtns.forEach((label, i) => {
      const isActive = label === filter;
      const btn = addFrame(frame, `filter-${label}`, 215 + i * 130, 122, 118, 32);
      btn.fills = isActive ? [solid(tokens.colors.primary)] : [solid(tokens.colors.bg)];
      btn.cornerRadius = 16;
      addText(
        btn,
        label === "All" ? "All Orders" : label,
        0,
        8,
        12,
        isActive ? tokens.fonts.semibold : tokens.fonts.regular,
        isActive ? tokens.colors.primaryText : tokens.colors.textMuted,
        { width: 118, align: "CENTER" }
      );
    });
    const headerY = 170;
    addRect(frame, 215, headerY, 1210, 40, tokens.colors.bg);
    const cols = [
      { label: "Order ID", x: 230, w: 140 },
      { label: "Customer", x: 380, w: 180 },
      { label: "Items", x: 570, w: 80 },
      { label: "Total", x: 660, w: 110 },
      { label: "Payment", x: 780, w: 100 },
      { label: "Status", x: 890, w: 120 },
      { label: "Date", x: 1020, w: 140 },
      { label: "Action", x: 1170, w: 100 }
    ];
    cols.forEach((col) => {
      addText(
        frame,
        col.label,
        col.x,
        headerY + 12,
        11,
        tokens.fonts.semibold,
        tokens.colors.textMuted,
        { width: col.w, name: `th-${col.label}` }
      );
    });
    addLine(frame, 215, headerY + 40, 1210, tokens.colors.border, 1);
    const visibleOrders = filter === "All" ? ALL_ORDER_DATA : ALL_ORDER_DATA.filter((o) => o.status === filter);
    const statusColors = {
      Completed: tokens.colors.success,
      Pending: { r: 0.95, g: 0.6, b: 0.1 },
      Processing: tokens.colors.primary,
      Returned: tokens.colors.danger
    };
    if (visibleOrders.length === 0) {
      addText(
        frame,
        `No ${filter.toLowerCase()} orders`,
        215,
        320,
        14,
        tokens.fonts.regular,
        tokens.colors.textMuted,
        { width: 1210, align: "CENTER" }
      );
    }
    const today = /* @__PURE__ */ new Date();
    visibleOrders.forEach((order, i) => {
      var _a;
      const rowY = headerY + 50 + i * 56;
      const sc = (_a = statusColors[order.status]) != null ? _a : tokens.colors.textMuted;
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
      addText(
        frame,
        order.id,
        230,
        rowY + 16,
        13,
        tokens.fonts.medium,
        tokens.colors.primary,
        { name: `order-id-${i}` }
      );
      addText(
        frame,
        order.customer,
        380,
        rowY + 16,
        13,
        tokens.fonts.regular,
        tokens.colors.text,
        { width: 170 }
      );
      addText(
        frame,
        String(order.items),
        570,
        rowY + 16,
        13,
        tokens.fonts.regular,
        tokens.colors.text
      );
      addText(
        frame,
        `\u20B9${config.product.price * order.items}`,
        660,
        rowY + 16,
        13,
        tokens.fonts.semibold,
        tokens.colors.text
      );
      addText(
        frame,
        order.payment,
        780,
        rowY + 16,
        13,
        tokens.fonts.regular,
        tokens.colors.text
      );
      const badgeW = order.status.length * 8 + 16;
      const badge = addFrame(frame, `badge-${i}`, 890, rowY + 10, badgeW, 24);
      badge.fills = [solid(sc, 0.12)];
      badge.cornerRadius = 4;
      addText(
        badge,
        order.status,
        0,
        6,
        11,
        tokens.fonts.semibold,
        sc,
        { width: badgeW, align: "CENTER" }
      );
      addText(
        frame,
        dateStr,
        1020,
        rowY + 16,
        12,
        tokens.fonts.regular,
        tokens.colors.textMuted
      );
      const viewBtn = addFrame(frame, `view-${i}`, 1170, rowY + 8, 72, 28, tokens.colors.bg);
      viewBtn.cornerRadius = 4;
      viewBtn.strokes = [solid(tokens.colors.border, 0.8)];
      viewBtn.strokeWeight = 1;
      addText(
        viewBtn,
        "View",
        0,
        7,
        12,
        tokens.fonts.medium,
        tokens.colors.text,
        { width: 72, align: "CENTER" }
      );
      if (i < visibleOrders.length - 1) {
        addLine(frame, 215, rowY + 50, 1210, tokens.colors.border, 0.6);
      }
    });
    return frame;
  }

  // src/plugin/screens/inventory.ts
  function createInventory(tokens, logoHash, productImageHash, config) {
    const frame = addFrame(null, "07 - Inventory", 0, 0, 1440, 838, tokens.colors.surface);
    createSidebar(frame, tokens, "Inventory", logoHash, config.brand.name);
    createHeader(frame, tokens, config.storeName);
    addText(frame, "Inventory", 215, 88, 22, tokens.fonts.bold, tokens.colors.text);
    const stats = [
      { label: "Total Products", value: "248", sub: "In catalog" },
      { label: "In Stock", value: "186", sub: "75% available" },
      { label: "Low Stock", value: "34", sub: "Needs reorder" },
      { label: "Out of Stock", value: "28", sub: "Unavailable" }
    ];
    stats.forEach((s, i) => {
      const card = addFrame(frame, `stat-${s.label}`, 215 + i * 250, 122, 230, 80, tokens.colors.bg);
      card.cornerRadius = 8;
      card.strokes = [solid(tokens.colors.border, 0.6)];
      card.strokeWeight = 1;
      addText(
        card,
        s.value,
        16,
        12,
        26,
        tokens.fonts.bold,
        i === 0 ? tokens.colors.primary : tokens.colors.text
      );
      addText(card, s.label, 16, 46, 11, tokens.fonts.medium, tokens.colors.textMuted, { width: 198 });
      addText(card, s.sub, 16, 62, 10, tokens.fonts.regular, tokens.colors.textMuted);
    });
    const headerY = 224;
    addRect(frame, 215, headerY, 1210, 40, tokens.colors.bg);
    const cols = [
      { label: "Product", x: 230, w: 240 },
      { label: "SKU", x: 480, w: 140 },
      { label: "Category", x: 630, w: 140 },
      { label: "In Stock", x: 780, w: 90 },
      { label: "Threshold", x: 880, w: 90 },
      { label: "Status", x: 980, w: 120 },
      { label: "Last Updated", x: 1110, w: 140 }
    ];
    cols.forEach((c) => {
      addText(
        frame,
        c.label,
        c.x,
        headerY + 12,
        11,
        tokens.fonts.semibold,
        tokens.colors.textMuted,
        { width: c.w }
      );
    });
    addLine(frame, 215, headerY + 40, 1210, tokens.colors.border, 1);
    const stockLevels = [120, 45, 8, 0, 200, 33];
    const stockStatus = (n) => n === 0 ? "Out of Stock" : n < 10 ? "Low Stock" : "In Stock";
    const stockColor = (n) => n === 0 ? tokens.colors.danger : n < 10 ? { r: 0.95, g: 0.6, b: 0.1 } : tokens.colors.success;
    Array.from({ length: 6 }).forEach((_, i) => {
      var _a;
      const rowY = headerY + 50 + i * 56;
      const stock = stockLevels[i];
      const cat = (_a = config.categories[i % config.categories.length]) != null ? _a : "General";
      const productName = i === 0 ? config.product.name : `${cat} Product ${i + 1}`;
      const sku = i === 0 ? config.product.sku : `SKU-${1e3 + i}`;
      const thumb = addFrame(frame, `thumb-${i}`, 230, rowY + 8, 40, 40, tokens.colors.bg);
      thumb.cornerRadius = 4;
      const initials = productName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
      addText(
        thumb,
        initials,
        0,
        12,
        11,
        tokens.fonts.bold,
        tokens.colors.textMuted,
        { width: 40, align: "CENTER" }
      );
      addText(
        frame,
        productName,
        280,
        rowY + 16,
        12,
        tokens.fonts.medium,
        tokens.colors.text,
        { width: 190 }
      );
      addText(
        frame,
        sku,
        480,
        rowY + 16,
        12,
        tokens.fonts.regular,
        tokens.colors.textMuted,
        { width: 130 }
      );
      addText(
        frame,
        cat,
        630,
        rowY + 16,
        12,
        tokens.fonts.regular,
        tokens.colors.text,
        { width: 130 }
      );
      addText(
        frame,
        String(stock),
        780,
        rowY + 16,
        13,
        tokens.fonts.semibold,
        stockColor(stock)
      );
      addText(frame, "10", 880, rowY + 16, 12, tokens.fonts.regular, tokens.colors.textMuted);
      const status = stockStatus(stock);
      const badgeW = status.length * 7 + 16;
      const badge = addFrame(frame, `inv-badge-${i}`, 980, rowY + 8, badgeW, 26);
      const sc = stockColor(stock);
      badge.fills = [solid(sc, 0.1)];
      badge.cornerRadius = 4;
      addText(
        badge,
        status,
        0,
        7,
        10,
        tokens.fonts.semibold,
        sc,
        { width: badgeW, align: "CENTER" }
      );
      const d = /* @__PURE__ */ new Date();
      d.setDate(d.getDate() - i);
      addText(
        frame,
        `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`,
        1110,
        rowY + 16,
        11,
        tokens.fonts.regular,
        tokens.colors.textMuted
      );
      if (i < 5) addLine(frame, 215, rowY + 52, 1210, tokens.colors.border, 0.5);
    });
    return frame;
  }

  // src/plugin/screens/discounts.ts
  var STORE_COUPON_DATA = [
    {
      code: "",
      // filled with brand code at runtime
      title: "10% Off All Orders",
      desc: "Applies 10% discount on entire cart value",
      type: "Percentage",
      value: "10%",
      used: 142,
      active: true
    },
    {
      code: "WELCOME5",
      title: "5% First Order",
      desc: "One-time discount for new customers",
      type: "Percentage",
      value: "5%",
      used: 87,
      active: true
    },
    {
      code: "FLAT40",
      title: "Flat \u20B940 Off",
      desc: "Fixed discount of \u20B940 on orders above \u20B9500",
      type: "Fixed",
      value: "\u20B940",
      used: 204,
      active: true
    },
    {
      code: "FLAT500",
      title: "Flat \u20B9500 Off",
      desc: "Fixed discount of \u20B9500 on orders above \u20B93000",
      type: "Fixed",
      value: "\u20B9500",
      used: 56,
      active: false
    }
  ];
  var SHOPIFY_COUPON_DATA = [
    {
      code: "WELCOME10",
      title: "10% Off First Order",
      desc: "Shopify automatic discount for new customers",
      type: "Percentage",
      value: "10%",
      used: 324,
      active: true
    },
    {
      code: "SUMMER2024",
      title: "\u20B9200 Off Summer Sale",
      desc: "Summer sale discount from Shopify campaign",
      type: "Fixed",
      value: "\u20B9200",
      used: 156,
      active: true
    },
    {
      code: "FREESHIP",
      title: "Free Shipping",
      desc: "Free shipping on all orders above \u20B9999",
      type: "Shipping",
      value: "FREE",
      used: 892,
      active: true
    }
  ];
  function drawCouponCard(frame, coupon, index, tokens) {
    const cardY = 172 + index * 112;
    const card = addFrame(
      frame,
      `coupon-${coupon.code}`,
      215,
      cardY,
      1210,
      100,
      tokens.colors.surface
    );
    card.cornerRadius = 8;
    card.strokes = [solid(tokens.colors.border, 0.7)];
    card.strokeWeight = 1;
    card.effects = [{
      type: "DROP_SHADOW",
      color: { r: 0, g: 0, b: 0, a: 0.04 },
      offset: { x: 0, y: 2 },
      radius: 6,
      spread: 0,
      visible: true,
      blendMode: "NORMAL"
    }];
    addRect(
      card,
      0,
      0,
      4,
      100,
      coupon.active ? tokens.colors.primary : tokens.colors.border,
      { cornerRadius: 4 }
    );
    const codeW = coupon.code.length * 9 + 20;
    const codePill = addFrame(card, "codePill", 16, 16, codeW, 28);
    codePill.fills = [solid(tokens.colors.primary, 0.1)];
    codePill.cornerRadius = 4;
    addText(
      codePill,
      coupon.code,
      0,
      7,
      12,
      tokens.fonts.bold,
      tokens.colors.primary,
      { width: codeW, align: "CENTER" }
    );
    addText(
      card,
      coupon.title,
      16 + codeW + 16,
      20,
      14,
      tokens.fonts.semibold,
      tokens.colors.text,
      { width: 400 }
    );
    addText(
      card,
      coupon.desc,
      16,
      56,
      12,
      tokens.fonts.regular,
      tokens.colors.textMuted,
      { width: 600 }
    );
    const typeW = coupon.type.length * 7 + 16;
    const typeBadge = addFrame(card, "typeBadge", 660, 16, typeW, 24);
    typeBadge.fills = [solid(tokens.colors.bg)];
    typeBadge.cornerRadius = 4;
    addText(
      typeBadge,
      coupon.type,
      0,
      6,
      10,
      tokens.fonts.medium,
      tokens.colors.textMuted,
      { width: typeW, align: "CENTER" }
    );
    addText(card, coupon.value, 760, 22, 18, tokens.fonts.bold, tokens.colors.primary);
    addText(
      card,
      `${coupon.used} uses`,
      860,
      26,
      12,
      tokens.fonts.regular,
      tokens.colors.textMuted
    );
    const toggleBg = addFrame(card, "toggle", 1140, 38, 44, 22);
    toggleBg.cornerRadius = 11;
    toggleBg.fills = [solid(coupon.active ? tokens.colors.primary : tokens.colors.border)];
    addRect(toggleBg, coupon.active ? 24 : 2, 2, 18, 18, { r: 1, g: 1, b: 1 }, { cornerRadius: 9 });
    addText(
      card,
      coupon.active ? "Active" : "Inactive",
      1010,
      38,
      11,
      tokens.fonts.medium,
      coupon.active ? tokens.colors.success : tokens.colors.textMuted
    );
    const editBtn = addFrame(card, "editBtn", 1080, 34, 50, 28, tokens.colors.bg);
    editBtn.cornerRadius = 4;
    editBtn.strokes = [solid(tokens.colors.border, 0.8)];
    editBtn.strokeWeight = 1;
    addText(
      editBtn,
      "Edit",
      0,
      8,
      11,
      tokens.fonts.medium,
      tokens.colors.text,
      { width: 50, align: "CENTER" }
    );
  }
  function drawTabs(frame, activeTab, tokens) {
    const tabs = ["Store Coupons", "Shopify Coupons"];
    tabs.forEach((tab, i) => {
      const isActive = tab === activeTab;
      const tabFrame = addFrame(frame, `tab-${tab}`, 215 + i * 160, 118, 136, 36);
      tabFrame.fills = [];
      addText(
        tabFrame,
        tab,
        0,
        8,
        14,
        isActive ? tokens.fonts.semibold : tokens.fonts.regular,
        isActive ? tokens.colors.primary : tokens.colors.textMuted
      );
      if (isActive) {
        addRect(
          frame,
          215 + i * 160,
          152,
          Math.min(tab.length * 8 + 4, 132),
          2,
          tokens.colors.primary
        );
      }
    });
    addLine(frame, 215, 155, 1210, tokens.colors.border, 1);
  }
  function createDiscounts(tokens, logoHash, config) {
    const frame = addFrame(null, "08 - Discounts", 0, 0, 1440, 838, tokens.colors.surface);
    createSidebar(frame, tokens, "Coupons", logoHash, config.brand.name);
    createHeader(frame, tokens, config.storeName);
    addText(frame, "Discounts & Coupons", 215, 88, 22, tokens.fonts.bold, tokens.colors.text);
    const createBtn = addFrame(frame, "CreateCouponBtn", 1300, 84, 125, 36, tokens.colors.primary);
    createBtn.cornerRadius = 6;
    addText(
      createBtn,
      "+ New Coupon",
      12,
      10,
      12,
      tokens.fonts.semibold,
      tokens.colors.primaryText
    );
    drawTabs(frame, "Store Coupons", tokens);
    const brandCode = config.brand.name.replace(/\s/g, "").toUpperCase().slice(0, 6);
    const coupons = STORE_COUPON_DATA.map((c, i) => __spreadProps(__spreadValues({}, c), {
      code: i === 0 ? `${brandCode}10` : c.code
    }));
    coupons.forEach((coupon, i) => drawCouponCard(frame, coupon, i, tokens));
    return frame;
  }
  function createDiscountsShopify(tokens, logoHash, config) {
    const frame = addFrame(
      null,
      "08 - Discounts (Shopify)",
      0,
      0,
      1440,
      838,
      tokens.colors.surface
    );
    createSidebar(frame, tokens, "Coupons", logoHash, config.brand.name);
    createHeader(frame, tokens, config.storeName);
    addText(frame, "Discounts & Coupons", 215, 88, 22, tokens.fonts.bold, tokens.colors.text);
    drawTabs(frame, "Shopify Coupons", tokens);
    const infoBanner = addFrame(frame, "ShopifyBanner", 215, 162, 1210, 36, tokens.colors.bg);
    infoBanner.cornerRadius = 6;
    infoBanner.strokes = [solid(tokens.colors.border, 0.5)];
    infoBanner.strokeWeight = 1;
    addText(
      infoBanner,
      "These coupons are synced from your Shopify Admin. Manage them at admin.shopify.com",
      12,
      10,
      12,
      tokens.fonts.regular,
      tokens.colors.textMuted,
      { width: 1180 }
    );
    SHOPIFY_COUPON_DATA.forEach((coupon, i) => {
      const cardY = 218 + i * 112;
      const card = addFrame(
        frame,
        `coupon-${coupon.code}`,
        215,
        cardY,
        1210,
        100,
        tokens.colors.surface
      );
      card.cornerRadius = 8;
      card.strokes = [solid(tokens.colors.border, 0.7)];
      card.strokeWeight = 1;
      card.effects = [{
        type: "DROP_SHADOW",
        color: { r: 0, g: 0, b: 0, a: 0.04 },
        offset: { x: 0, y: 2 },
        radius: 6,
        spread: 0,
        visible: true,
        blendMode: "NORMAL"
      }];
      addRect(
        card,
        0,
        0,
        4,
        100,
        coupon.active ? tokens.colors.primary : tokens.colors.border,
        { cornerRadius: 4 }
      );
      const codeW = coupon.code.length * 9 + 20;
      const codePill = addFrame(card, "codePill", 16, 16, codeW, 28);
      codePill.fills = [solid(tokens.colors.primary, 0.1)];
      codePill.cornerRadius = 4;
      addText(
        codePill,
        coupon.code,
        0,
        7,
        12,
        tokens.fonts.bold,
        tokens.colors.primary,
        { width: codeW, align: "CENTER" }
      );
      addText(
        card,
        coupon.title,
        16 + codeW + 16,
        20,
        14,
        tokens.fonts.semibold,
        tokens.colors.text,
        { width: 400 }
      );
      addText(
        card,
        coupon.desc,
        16,
        56,
        12,
        tokens.fonts.regular,
        tokens.colors.textMuted,
        { width: 600 }
      );
      const typeW = coupon.type.length * 7 + 16;
      const typeBadge = addFrame(card, "typeBadge", 660, 16, typeW, 24);
      typeBadge.fills = [solid(tokens.colors.bg)];
      typeBadge.cornerRadius = 4;
      addText(
        typeBadge,
        coupon.type,
        0,
        6,
        10,
        tokens.fonts.medium,
        tokens.colors.textMuted,
        { width: typeW, align: "CENTER" }
      );
      addText(card, coupon.value, 760, 22, 18, tokens.fonts.bold, tokens.colors.primary);
      addText(
        card,
        `${coupon.used} uses`,
        860,
        26,
        12,
        tokens.fonts.regular,
        tokens.colors.textMuted
      );
      const sfBadge = addFrame(card, "sfBadge", 1120, 34, 80, 28);
      sfBadge.fills = [solid({ r: 0.31, g: 0.71, b: 0.47 }, 0.12)];
      sfBadge.cornerRadius = 4;
      addText(
        sfBadge,
        "Shopify",
        0,
        8,
        11,
        tokens.fonts.semibold,
        { r: 0.11, g: 0.51, b: 0.27 },
        { width: 80, align: "CENTER" }
      );
    });
    return frame;
  }
  function createNewCouponModal(tokens, config) {
    const backdrop = addFrame(null, "NewCouponModalOverlay", 0, 0, 1440, 838);
    backdrop.fills = [solid({ r: 0, g: 0, b: 0 }, 0.45)];
    const mw = 520;
    const mh = 490;
    const mx = (1440 - mw) / 2;
    const my = (838 - mh) / 2;
    const modal = addFrame(
      backdrop,
      "ModalCard",
      mx,
      my,
      mw,
      mh,
      { r: 1, g: 1, b: 1 }
    );
    modal.cornerRadius = 12;
    modal.effects = [{
      type: "DROP_SHADOW",
      color: { r: 0, g: 0, b: 0, a: 0.2 },
      offset: { x: 0, y: 16 },
      radius: 40,
      spread: 0,
      visible: true,
      blendMode: "NORMAL"
    }];
    addText(modal, "Create New Coupon", 24, 20, 17, tokens.fonts.bold, tokens.colors.text);
    const closeBtn = addFrame(modal, "ModalCloseBtn", mw - 44, 14, 28, 28);
    closeBtn.fills = [solid(tokens.colors.bg)];
    closeBtn.cornerRadius = 6;
    addText(
      closeBtn,
      "\u2715",
      0,
      6,
      13,
      tokens.fonts.medium,
      tokens.colors.textMuted,
      { width: 28, align: "CENTER" }
    );
    addLine(modal, 0, 56, mw, tokens.colors.border, 1);
    function field(label, placeholder, x, y, w) {
      addText(modal, label, x, y, 11, tokens.fonts.semibold, tokens.colors.textMuted);
      const f = addFrame(modal, `field-${label}`, x, y + 18, w, 40, tokens.colors.surface);
      f.cornerRadius = 6;
      f.strokes = [solid(tokens.colors.border)];
      f.strokeWeight = 1;
      addText(
        f,
        placeholder,
        12,
        11,
        12,
        tokens.fonts.regular,
        tokens.colors.textMuted,
        { width: w - 24 }
      );
    }
    field("Coupon Code", "e.g. SUMMER25", 24, 72, mw - 48);
    field("Discount Type", "Percentage  \u25BE", 24, 148, 228);
    field("Discount Value", "e.g. 25", 268, 148, mw - 48 - 228 + 20);
    field("Minimum Order Amount (\u20B9)", "e.g. 500", 24, 224, 228);
    field("Expiry Date", "DD / MM / YYYY", 268, 224, mw - 48 - 228 + 20);
    addText(
      modal,
      "Description (optional)",
      24,
      302,
      11,
      tokens.fonts.semibold,
      tokens.colors.textMuted
    );
    const notesField = addFrame(
      modal,
      "field-notes",
      24,
      320,
      mw - 48,
      68,
      tokens.colors.surface
    );
    notesField.cornerRadius = 6;
    notesField.strokes = [solid(tokens.colors.border)];
    notesField.strokeWeight = 1;
    addText(
      notesField,
      "Add a short description for this coupon...",
      12,
      12,
      12,
      tokens.fonts.regular,
      tokens.colors.textMuted,
      { width: mw - 72 }
    );
    addLine(modal, 0, 404, mw, tokens.colors.border, 1);
    const cancelBtn = addFrame(modal, "ModalCancelBtn", 24, 418, 220, 40, tokens.colors.bg);
    cancelBtn.cornerRadius = 6;
    cancelBtn.strokes = [solid(tokens.colors.border)];
    cancelBtn.strokeWeight = 1;
    addText(
      cancelBtn,
      "Cancel",
      0,
      11,
      13,
      tokens.fonts.medium,
      tokens.colors.text,
      { width: 220, align: "CENTER" }
    );
    const createBtn = addFrame(
      modal,
      "ModalCreateBtn",
      268,
      418,
      mw - 48 - 220 + 20,
      40,
      tokens.colors.primary
    );
    createBtn.cornerRadius = 6;
    addText(
      createBtn,
      "Create Coupon",
      0,
      11,
      13,
      tokens.fonts.semibold,
      tokens.colors.primaryText,
      { width: mw - 48 - 220 + 20, align: "CENTER" }
    );
    return backdrop;
  }

  // src/plugin/screens/sales.ts
  function statCard(parent, x, y, w, h, label, value, change, changeUp, tokens) {
    const card = addFrame(parent, `stat-${label}`, x, y, w, h, { r: 0.973, g: 0.976, b: 0.976 });
    addText(card, label, 20, 16, 13, tokens.fonts.medium, tokens.colors.textMuted, { width: w - 40 });
    addText(card, value, 20, 40, 22, tokens.fonts.bold, tokens.colors.text, { width: w - 80 });
    if (change) {
      const cx = 20 + value.length * 13 + 10;
      addText(
        card,
        change,
        cx,
        46,
        13,
        tokens.fonts.medium,
        changeUp ? tokens.colors.success : tokens.colors.danger
      );
    }
    return card;
  }
  function createSales(tokens, logoHash, config) {
    const frame = addFrame(null, "09 - Sales", 0, 0, 1440, 838, tokens.colors.surface);
    createSidebar(frame, tokens, "Sales", logoHash, config.brand.name);
    createHeader(frame, tokens, config.storeName);
    const scrollArea = addFrame(
      frame,
      "ContentScrollArea",
      215,
      68,
      1225,
      770,
      tokens.colors.surface
    );
    scrollArea.clipsContent = true;
    scrollArea.overflowDirection = "VERTICAL";
    const content = addFrame(scrollArea, "Content", 0, 0, 1225, 900);
    content.fills = [];
    const cx = 0;
    const cy = 20;
    addText(
      content,
      "Sales Report",
      cx,
      cy,
      24,
      tokens.fonts.bold,
      tokens.colors.text,
      { name: "page-title" }
    );
    const filterBtns = ["Yesterday", "Today"];
    filterBtns.forEach((label, i) => {
      const btn = addFrame(
        content,
        `filter-${label}`,
        865 + i * 90,
        cy + 2,
        82,
        32,
        tokens.colors.surface
      );
      btn.cornerRadius = 4;
      btn.strokes = [solid(tokens.colors.border)];
      btn.strokeWeight = 1;
      addText(
        btn,
        label,
        0,
        8,
        12,
        tokens.fonts.medium,
        tokens.colors.textMuted,
        { width: 82, align: "CENTER" }
      );
    });
    const dateChip = addFrame(content, "dateChip", 1050, cy + 2, 172, 32, tokens.colors.surface);
    dateChip.strokes = [solid(tokens.colors.border)];
    dateChip.strokeWeight = 1;
    addText(
      dateChip,
      "Feb 9 \u2013 Feb 10, 2026",
      10,
      8,
      11,
      tokens.fonts.medium,
      tokens.colors.text,
      { width: 152 }
    );
    addText(
      content,
      "Daily Performance",
      cx,
      cy + 50,
      17,
      tokens.fonts.bold,
      tokens.colors.text,
      { name: "daily-title" }
    );
    const daily = [
      { label: "Sales", value: "\u20B915,000", change: "\u219330%", up: false },
      { label: "Target", value: "\u20B950,000" },
      { label: "Orders", value: "76" },
      { label: "Units Sold", value: "90" }
    ];
    const cardW = (1225 - 60) / 4;
    daily.forEach((d, i) => {
      statCard(
        content,
        cx + i * (cardW + 20),
        cy + 78,
        cardW,
        90,
        d.label,
        d.value,
        d.change,
        d.up,
        tokens
      );
    });
    addText(
      content,
      "MTD Performance",
      cx,
      cy + 188,
      17,
      tokens.fonts.bold,
      tokens.colors.text
    );
    const mtdRow1 = [
      { label: "Sales", value: "\u20B998,146", change: "\u21910.0%", up: true },
      { label: "Target", value: "\u20B90" },
      { label: "Average/Day", value: "\u20B93,635" },
      { label: "Orders", value: "7" }
    ];
    const mtdRow2 = [
      { label: "Units Sold", value: "9" },
      { label: "YTD Average", value: "\u20B93,240" },
      { label: "Monthly Target", value: "\u20B90" }
    ];
    mtdRow1.forEach((d, i) => {
      statCard(
        content,
        cx + i * (cardW + 20),
        cy + 218,
        cardW,
        88,
        d.label,
        d.value,
        d.change,
        d.up,
        tokens
      );
    });
    mtdRow2.forEach((d, i) => {
      statCard(
        content,
        cx + i * (cardW + 20),
        cy + 320,
        cardW,
        88,
        d.label,
        d.value,
        void 0,
        void 0,
        tokens
      );
    });
    addText(content, "Daily Sales", cx, cy + 428, 17, tokens.fonts.bold, tokens.colors.text);
    const grossSaleCards = [
      { label: "Gross Sales", value: "\u20B950,000", change: "\u219330%", up: false },
      { label: "Returned Sales", value: "\u20B910,000" },
      { label: "Net Sales", value: "\u20B980,000" }
    ];
    const wideCardW = (1225 - 40) / 3;
    grossSaleCards.forEach((d, i) => {
      statCard(
        content,
        cx + i * (wideCardW + 20),
        cy + 458,
        wideCardW,
        88,
        d.label,
        d.value,
        d.change,
        d.up,
        tokens
      );
    });
    addText(
      content,
      "Top Products Today",
      cx,
      cy + 566,
      15,
      tokens.fonts.semibold,
      tokens.colors.text
    );
    addLine(content, cx, cy + 590, 1200, tokens.colors.border, 1);
    const tpCols = ["Product", "SKU", "Units Sold", "Revenue"];
    const tpWidths = [380, 200, 120, 140];
    let tpX = cx;
    tpCols.forEach((col, i) => {
      addText(
        content,
        col,
        tpX + 8,
        cy + 596,
        11,
        tokens.fonts.semibold,
        tokens.colors.textMuted,
        { width: tpWidths[i] }
      );
      tpX += tpWidths[i];
    });
    Array.from({ length: 3 }).forEach((_, i) => {
      var _a;
      const ry = cy + 620 + i * 44;
      addLine(content, cx, ry - 6, 1200, tokens.colors.border, 0.5);
      addText(
        content,
        i === 0 ? config.product.name : `${(_a = config.categories[i]) != null ? _a : "Product"} Item ${i + 1}`,
        cx + 8,
        ry,
        12,
        tokens.fonts.medium,
        tokens.colors.text,
        { width: 372 }
      );
      addText(
        content,
        i === 0 ? config.product.sku : `SKU-${2e3 + i}`,
        cx + 388,
        ry,
        12,
        tokens.fonts.regular,
        tokens.colors.textMuted
      );
      addText(
        content,
        String(30 - i * 8),
        cx + 588,
        ry,
        13,
        tokens.fonts.semibold,
        tokens.colors.text
      );
      addText(
        content,
        `\u20B9${(config.product.price * (30 - i * 8)).toLocaleString()}`,
        cx + 708,
        ry,
        13,
        tokens.fonts.semibold,
        tokens.colors.primary
      );
    });
    return frame;
  }

  // src/plugin/screens/cms.ts
  function createCMS(tokens, logoHash, config) {
    const frame = addFrame(null, "10 - CMS", 0, 0, 1440, 838, tokens.colors.surface);
    createSidebar(frame, tokens, "CMS", logoHash, config.brand.name);
    createHeader(frame, tokens, config.storeName);
    const cx = 215;
    const cy = 88;
    addText(frame, "Cash Management", cx, cy, 22, tokens.fonts.bold, tokens.colors.text, { name: "page-title" });
    const banner = addFrame(frame, "day-status", cx, cy + 38, 1210, 48, tokens.colors.bg);
    banner.cornerRadius = 8;
    banner.strokes = [solid(tokens.colors.border, 0.6)];
    banner.strokeWeight = 1;
    addText(banner, "Day Status:", 16, 14, 13, tokens.fonts.medium, tokens.colors.textMuted);
    const openBadge = addFrame(banner, "status-badge", 100, 12, 64, 24, tokens.colors.success);
    openBadge.cornerRadius = 4;
    openBadge.fills = [solid(tokens.colors.success, 0.12)];
    addText(openBadge, "OPEN", 0, 6, 11, tokens.fonts.bold, tokens.colors.success, { width: 64, align: "CENTER" });
    addText(banner, "Opened at 09:00 AM  |  Cashier: Store Admin  |  Session #001", 180, 14, 12, tokens.fonts.regular, tokens.colors.textMuted);
    const closeBtn = addFrame(banner, "close-day-btn", 1090, 10, 100, 28, tokens.colors.danger);
    closeBtn.cornerRadius = 4;
    closeBtn.fills = [solid(tokens.colors.danger, 0.1)];
    closeBtn.strokes = [solid(tokens.colors.danger, 0.6)];
    closeBtn.strokeWeight = 1;
    addText(closeBtn, "Close Day", 0, 7, 12, tokens.fonts.semibold, tokens.colors.danger, { width: 100, align: "CENTER" });
    const paymentStats = [
      { label: "Opening Balance", value: "\u20B95,000", sub: "Cash in drawer" },
      { label: "Total Cash", value: "\u20B912,450", sub: "+\u20B97,450 today" },
      { label: "Card / UPI", value: "\u20B928,600", sub: "18 transactions" },
      { label: "Expected Drawer", value: "\u20B912,450", sub: "End of day" }
    ];
    const cardW = (1210 - 60) / 4;
    paymentStats.forEach((s, i) => {
      const card = addFrame(frame, `cms-stat-${i}`, cx + i * (cardW + 20), cy + 106, cardW, 90, tokens.colors.bg);
      card.cornerRadius = 8;
      card.strokes = [solid(tokens.colors.border, 0.6)];
      card.strokeWeight = 1;
      addText(card, s.label, 16, 12, 11, tokens.fonts.medium, tokens.colors.textMuted, { width: cardW - 32 });
      addText(
        card,
        s.value,
        16,
        30,
        24,
        tokens.fonts.bold,
        i === 0 ? tokens.colors.text : tokens.colors.primary
      );
      addText(card, s.sub, 16, 62, 10, tokens.fonts.regular, tokens.colors.textMuted);
    });
    addText(frame, "Denomination Breakdown", cx, cy + 218, 16, tokens.fonts.semibold, tokens.colors.text);
    const denoms = [
      { note: "\u20B92000", qty: 1, total: "\u20B92,000" },
      { note: "\u20B9500", qty: 8, total: "\u20B94,000" },
      { note: "\u20B9200", qty: 5, total: "\u20B91,000" },
      { note: "\u20B9100", qty: 10, total: "\u20B91,000" },
      { note: "\u20B950", qty: 4, total: "\u20B9200" },
      { note: "\u20B920", qty: 12, total: "\u20B9240" }
    ];
    const denomHeaderY = cy + 248;
    addRect(frame, cx, denomHeaderY, 580, 36, tokens.colors.bg);
    const dCols = [
      { label: "Denomination", x: cx + 16, w: 140 },
      { label: "Quantity", x: cx + 180, w: 100 },
      { label: "Total", x: cx + 300, w: 120 }
    ];
    dCols.forEach((c) => {
      addText(
        frame,
        c.label,
        c.x,
        denomHeaderY + 11,
        11,
        tokens.fonts.semibold,
        tokens.colors.textMuted,
        { width: c.w }
      );
    });
    addLine(frame, cx, denomHeaderY + 36, 580, tokens.colors.border, 1);
    denoms.forEach((d, i) => {
      const ry = denomHeaderY + 46 + i * 40;
      addText(frame, d.note, cx + 16, ry + 12, 13, tokens.fonts.semibold, tokens.colors.text);
      addText(frame, String(d.qty), cx + 180, ry + 12, 13, tokens.fonts.regular, tokens.colors.text);
      addText(frame, d.total, cx + 300, ry + 12, 13, tokens.fonts.semibold, tokens.colors.primary);
      if (i < denoms.length - 1)
        addLine(frame, cx, ry + 38, 580, tokens.colors.border, 0.5);
    });
    const txX = cx + 620;
    addText(frame, "Recent Transactions", txX, cy + 218, 16, tokens.fonts.semibold, tokens.colors.text);
    const txHeaderY = cy + 248;
    addRect(frame, txX, txHeaderY, 590, 36, tokens.colors.bg);
    const txCols = [
      { label: "Time", x: txX + 12, w: 80 },
      { label: "Type", x: txX + 100, w: 80 },
      { label: "Amount", x: txX + 190, w: 110 },
      { label: "Mode", x: txX + 310, w: 80 },
      { label: "By", x: txX + 400, w: 100 }
    ];
    txCols.forEach((c) => {
      addText(
        frame,
        c.label,
        c.x,
        txHeaderY + 11,
        11,
        tokens.fonts.semibold,
        tokens.colors.textMuted,
        { width: c.w }
      );
    });
    addLine(frame, txX, txHeaderY + 36, 590, tokens.colors.border, 1);
    const txData = [
      { time: "10:14 AM", type: "Sale", amount: "\u20B9799", mode: "Cash", by: "Admin" },
      { time: "10:32 AM", type: "Sale", amount: "\u20B91,598", mode: "UPI", by: "Admin" },
      { time: "11:05 AM", type: "Refund", amount: "-\u20B9799", mode: "Cash", by: "Admin" },
      { time: "11:48 AM", type: "Sale", amount: "\u20B92,397", mode: "Card", by: "Admin" },
      { time: "12:20 PM", type: "Sale", amount: "\u20B9799", mode: "UPI", by: "Admin" },
      { time: "01:10 PM", type: "Expense", amount: "-\u20B9200", mode: "Cash", by: "Admin" }
    ];
    txData.forEach((tx, i) => {
      const ry = txHeaderY + 46 + i * 40;
      const isRefund = tx.type === "Refund" || tx.type === "Expense";
      addText(frame, tx.time, txX + 12, ry + 12, 12, tokens.fonts.regular, tokens.colors.textMuted);
      addText(frame, tx.type, txX + 100, ry + 12, 12, tokens.fonts.medium, tokens.colors.text);
      addText(
        frame,
        tx.amount,
        txX + 190,
        ry + 12,
        13,
        tokens.fonts.semibold,
        isRefund ? tokens.colors.danger : tokens.colors.success
      );
      addText(frame, tx.mode, txX + 310, ry + 12, 12, tokens.fonts.regular, tokens.colors.text);
      addText(frame, tx.by, txX + 400, ry + 12, 12, tokens.fonts.regular, tokens.colors.textMuted);
      if (i < txData.length - 1)
        addLine(frame, txX, ry + 38, 590, tokens.colors.border, 0.5);
    });
    return frame;
  }

  // src/plugin/screens/employees.ts
  function createEmployees(tokens, logoHash, config) {
    const frame = addFrame(null, "11 - Employees", 0, 0, 1440, 838, tokens.colors.surface);
    createSidebar(frame, tokens, "Employees", logoHash, config.brand.name);
    createHeader(frame, tokens, config.storeName);
    const cx = 215;
    const cy = 88;
    addText(frame, "Employees", cx, cy, 22, tokens.fonts.bold, tokens.colors.text, { name: "page-title" });
    const addBtn = addFrame(frame, "add-employee-btn", 1290, cy + 2, 135, 34, tokens.colors.primary);
    addBtn.cornerRadius = 6;
    addText(
      addBtn,
      "+ Add Employee",
      0,
      9,
      12,
      tokens.fonts.semibold,
      tokens.colors.primaryText,
      { width: 135, align: "CENTER" }
    );
    const stats = [
      { label: "Total Staff", value: "12", color: tokens.colors.primary },
      { label: "Active", value: "10", color: tokens.colors.success },
      { label: "On Duty", value: "6", color: { r: 0.95, g: 0.6, b: 0.1 } },
      { label: "Off Today", value: "4", color: tokens.colors.textMuted }
    ];
    const cardW = (1210 - 60) / 4;
    stats.forEach((s, i) => {
      const card = addFrame(frame, `emp-stat-${i}`, cx + i * (cardW + 20), cy + 36, cardW, 72, tokens.colors.bg);
      card.cornerRadius = 8;
      card.strokes = [solid(tokens.colors.border, 0.6)];
      card.strokeWeight = 1;
      addText(card, s.value, 16, 10, 28, tokens.fonts.bold, s.color);
      addText(card, s.label, 16, 46, 11, tokens.fonts.medium, tokens.colors.textMuted, { width: cardW - 32 });
    });
    const headerY = cy + 130;
    addRect(frame, cx, headerY, 1210, 40, tokens.colors.bg);
    const cols = [
      { label: "Employee", x: cx + 16, w: 200 },
      { label: "Role", x: cx + 230, w: 140 },
      { label: "Shift", x: cx + 380, w: 140 },
      { label: "Status", x: cx + 530, w: 110 },
      { label: "Sales Today", x: cx + 650, w: 120 },
      { label: "Last Login", x: cx + 780, w: 150 },
      { label: "Action", x: cx + 940, w: 100 }
    ];
    cols.forEach((c) => {
      addText(
        frame,
        c.label,
        c.x,
        headerY + 12,
        11,
        tokens.fonts.semibold,
        tokens.colors.textMuted,
        { width: c.w }
      );
    });
    addLine(frame, cx, headerY + 40, 1210, tokens.colors.border, 1);
    const employees = [
      { name: "Rahul Sharma", role: "Store Manager", shift: "Morning", status: "On Duty", sales: "\u20B98,400", login: "09:02 AM" },
      { name: "Priya Verma", role: "Cashier", shift: "Morning", status: "On Duty", sales: "\u20B95,200", login: "09:10 AM" },
      { name: "Amit Kumar", role: "Sales Staff", shift: "Afternoon", status: "Off Duty", sales: "\u20B90", login: "Yesterday" },
      { name: "Sneha Gupta", role: "Cashier", shift: "Morning", status: "On Duty", sales: "\u20B93,100", login: "09:05 AM" },
      { name: "Ravi Patel", role: "Sales Staff", shift: "Afternoon", status: "Off Duty", sales: "\u20B90", login: "Yesterday" },
      { name: "Meena Singh", role: "Supervisor", shift: "Morning", status: "On Duty", sales: "\u20B91,750", login: "09:00 AM" }
    ];
    const statusColors = {
      "On Duty": tokens.colors.success,
      "Off Duty": tokens.colors.textMuted
    };
    employees.forEach((emp, i) => {
      var _a;
      const ry = headerY + 50 + i * 56;
      const av = addFrame(frame, `emp-av-${i}`, cx + 16, ry + 8, 32, 32, tokens.colors.primary);
      av.cornerRadius = 16;
      av.fills = [solid(tokens.colors.primary, 0.15)];
      const initials = emp.name.split(" ").map((w) => w[0]).join("").slice(0, 2);
      addText(av, initials, 0, 9, 11, tokens.fonts.bold, tokens.colors.primary, { width: 32, align: "CENTER" });
      addText(frame, emp.name, cx + 54, ry + 14, 13, tokens.fonts.medium, tokens.colors.text, { width: 176 });
      const roleW = emp.role.length * 7 + 16;
      const roleBadge = addFrame(frame, `role-${i}`, cx + 230, ry + 10, roleW, 24);
      roleBadge.fills = [solid(tokens.colors.primary, 0.08)];
      roleBadge.cornerRadius = 4;
      addText(
        roleBadge,
        emp.role,
        0,
        6,
        10,
        tokens.fonts.medium,
        tokens.colors.primary,
        { width: roleW, align: "CENTER" }
      );
      addText(frame, emp.shift, cx + 380, ry + 16, 12, tokens.fonts.regular, tokens.colors.text);
      const sc = (_a = statusColors[emp.status]) != null ? _a : tokens.colors.textMuted;
      const stW = emp.status.length * 7 + 16;
      const stBadge = addFrame(frame, `st-${i}`, cx + 530, ry + 10, stW, 24);
      stBadge.fills = [solid(sc, 0.1)];
      stBadge.cornerRadius = 4;
      addText(
        stBadge,
        emp.status,
        0,
        6,
        10,
        tokens.fonts.semibold,
        sc,
        { width: stW, align: "CENTER" }
      );
      addText(frame, emp.sales, cx + 650, ry + 16, 13, tokens.fonts.semibold, tokens.colors.text);
      addText(frame, emp.login, cx + 780, ry + 16, 12, tokens.fonts.regular, tokens.colors.textMuted);
      const editBtn = addFrame(frame, `edit-emp-${i}`, cx + 940, ry + 10, 60, 28, tokens.colors.bg);
      editBtn.cornerRadius = 4;
      editBtn.strokes = [solid(tokens.colors.border, 0.8)];
      editBtn.strokeWeight = 1;
      addText(editBtn, "Edit", 0, 7, 12, tokens.fonts.medium, tokens.colors.text, { width: 60, align: "CENTER" });
      if (i < employees.length - 1)
        addLine(frame, cx, ry + 50, 1210, tokens.colors.border, 0.5);
    });
    return frame;
  }

  // src/plugin/screens/returns.ts
  function createReturns(tokens, logoHash, config) {
    const frame = addFrame(null, "12 - Returns", 0, 0, 1440, 838, tokens.colors.surface);
    createSidebar(frame, tokens, "Returns", logoHash, config.brand.name);
    createHeader(frame, tokens, config.storeName);
    const cx = 215;
    const cy = 88;
    addText(frame, "Returns & Refunds", cx, cy, 22, tokens.fonts.bold, tokens.colors.text, { name: "page-title" });
    const filters = ["All Returns", "Pending", "Approved", "Rejected"];
    filters.forEach((label, i) => {
      const isActive = i === 0;
      const btn = addFrame(frame, `filter-${label}`, cx + i * 130, cy + 38, 118, 32);
      btn.fills = isActive ? [solid(tokens.colors.primary)] : [solid(tokens.colors.bg)];
      btn.cornerRadius = 16;
      addText(
        btn,
        label,
        0,
        8,
        12,
        isActive ? tokens.fonts.semibold : tokens.fonts.regular,
        isActive ? tokens.colors.primaryText : tokens.colors.textMuted,
        { width: 118, align: "CENTER" }
      );
    });
    const stats = [
      { label: "Total Returns", value: "18", color: tokens.colors.text },
      { label: "Pending", value: "5", color: { r: 0.95, g: 0.6, b: 0.1 } },
      { label: "Approved", value: "11", color: tokens.colors.success },
      { label: "Refund Amount", value: "\u20B98,790", color: tokens.colors.danger }
    ];
    const cardW = (1210 - 60) / 4;
    stats.forEach((s, i) => {
      const card = addFrame(frame, `ret-stat-${i}`, cx + i * (cardW + 20), cy + 86, cardW, 72, tokens.colors.bg);
      card.cornerRadius = 8;
      card.strokes = [solid(tokens.colors.border, 0.6)];
      card.strokeWeight = 1;
      addText(card, s.value, 16, 10, 26, tokens.fonts.bold, s.color);
      addText(card, s.label, 16, 46, 11, tokens.fonts.medium, tokens.colors.textMuted, { width: cardW - 32 });
    });
    const headerY = cy + 180;
    addRect(frame, cx, headerY, 1210, 40, tokens.colors.bg);
    const cols = [
      { label: "Return ID", x: cx + 16, w: 110 },
      { label: "Order ID", x: cx + 140, w: 100 },
      { label: "Customer", x: cx + 250, w: 160 },
      { label: "Product", x: cx + 420, w: 220 },
      { label: "Reason", x: cx + 650, w: 140 },
      { label: "Amount", x: cx + 800, w: 100 },
      { label: "Status", x: cx + 910, w: 100 },
      { label: "Action", x: cx + 1020, w: 80 }
    ];
    cols.forEach((c) => {
      addText(
        frame,
        c.label,
        c.x,
        headerY + 12,
        11,
        tokens.fonts.semibold,
        tokens.colors.textMuted,
        { width: c.w }
      );
    });
    addLine(frame, cx, headerY + 40, 1210, tokens.colors.border, 1);
    const reasons = ["Defective", "Wrong item", "Not as described", "Damaged in transit", "Changed mind", "Duplicate order"];
    const statuses = ["Approved", "Pending", "Approved", "Rejected", "Pending", "Approved"];
    const statusColors = {
      Approved: tokens.colors.success,
      Pending: { r: 0.95, g: 0.6, b: 0.1 },
      Rejected: tokens.colors.danger
    };
    Array.from({ length: 6 }).forEach((_, i) => {
      var _a;
      const ry = headerY + 50 + i * 56;
      const status = statuses[i];
      const sc = (_a = statusColors[status]) != null ? _a : tokens.colors.textMuted;
      addText(frame, `#RET-${2001 + i}`, cx + 16, ry + 16, 13, tokens.fonts.medium, tokens.colors.primary);
      addText(frame, `#ORD-${1e3 + i}`, cx + 140, ry + 16, 12, tokens.fonts.regular, tokens.colors.text);
      addText(frame, `Customer ${i + 1}`, cx + 250, ry + 16, 12, tokens.fonts.regular, tokens.colors.text, { width: 150 });
      addText(
        frame,
        i === 0 ? config.product.name : `Product ${i + 1}`,
        cx + 420,
        ry + 16,
        12,
        tokens.fonts.medium,
        tokens.colors.text,
        { width: 210 }
      );
      addText(frame, reasons[i], cx + 650, ry + 16, 12, tokens.fonts.regular, tokens.colors.textMuted, { width: 130 });
      addText(frame, `\u20B9${config.product.price}`, cx + 800, ry + 16, 13, tokens.fonts.semibold, tokens.colors.text);
      const stW = status.length * 8 + 16;
      const stBadge = addFrame(frame, `ret-st-${i}`, cx + 910, ry + 10, stW, 24);
      stBadge.fills = [solid(sc, 0.1)];
      stBadge.cornerRadius = 4;
      addText(
        stBadge,
        status,
        0,
        6,
        10,
        tokens.fonts.semibold,
        sc,
        { width: stW, align: "CENTER" }
      );
      if (status === "Pending") {
        const approveBtn = addFrame(frame, `approve-${i}`, cx + 1020, ry + 8, 68, 28, tokens.colors.success);
        approveBtn.fills = [solid(tokens.colors.success, 0.1)];
        approveBtn.cornerRadius = 4;
        approveBtn.strokes = [solid(tokens.colors.success, 0.6)];
        approveBtn.strokeWeight = 1;
        addText(
          approveBtn,
          "Approve",
          0,
          7,
          11,
          tokens.fonts.medium,
          tokens.colors.success,
          { width: 68, align: "CENTER" }
        );
      } else {
        const viewBtn = addFrame(frame, `ret-view-${i}`, cx + 1020, ry + 8, 64, 28, tokens.colors.bg);
        viewBtn.cornerRadius = 4;
        viewBtn.strokes = [solid(tokens.colors.border, 0.8)];
        viewBtn.strokeWeight = 1;
        addText(
          viewBtn,
          "View",
          0,
          7,
          12,
          tokens.fonts.medium,
          tokens.colors.text,
          { width: 64, align: "CENTER" }
        );
      }
      if (i < 5) addLine(frame, cx, ry + 50, 1210, tokens.colors.border, 0.5);
    });
    return frame;
  }

  // src/plugin/screens/skugrn.ts
  function createSkuGrn(tokens, logoHash, config) {
    const frame = addFrame(null, "13 - SKU GRN", 0, 0, 1440, 838, tokens.colors.surface);
    createSidebar(frame, tokens, "SKU / GRN", logoHash, config.brand.name);
    createHeader(frame, tokens, config.storeName);
    const cx = 215;
    const cy = 88;
    addText(frame, "SKU / GRN", cx, cy, 22, tokens.fonts.bold, tokens.colors.text, { name: "page-title" });
    const tabs = ["SKU Master", "Goods Receipt Note (GRN)"];
    tabs.forEach((tab, i) => {
      const isActive = i === 0;
      const tabFrame = addFrame(frame, `tab-${tab}`, cx + i * 200, cy + 36, 186, 36);
      tabFrame.fills = [];
      addText(
        tabFrame,
        tab,
        12,
        10,
        13,
        isActive ? tokens.fonts.semibold : tokens.fonts.medium,
        isActive ? tokens.colors.primary : tokens.colors.textMuted
      );
      if (isActive) {
        addRect(tabFrame, 12, 34, tab.length * 7.5, 2, tokens.colors.primary);
      }
    });
    addLine(frame, cx, cy + 72, 1210, tokens.colors.border, 1);
    const addBtn = addFrame(frame, "add-sku-btn", 1290, cy + 38, 135, 34, tokens.colors.primary);
    addBtn.cornerRadius = 6;
    addText(
      addBtn,
      "+ Add SKU",
      0,
      9,
      12,
      tokens.fonts.semibold,
      tokens.colors.primaryText,
      { width: 135, align: "CENTER" }
    );
    const searchBar = addFrame(frame, "sku-search", cx, cy + 90, 360, 38, tokens.colors.bg);
    searchBar.cornerRadius = 6;
    searchBar.strokes = [solid(tokens.colors.border)];
    searchBar.strokeWeight = 1;
    addText(
      searchBar,
      "\u{1F50D}  Search SKU, barcode, product name...",
      12,
      10,
      12,
      tokens.fonts.regular,
      tokens.colors.textMuted,
      { width: 336 }
    );
    const stats = [
      { label: "Total SKUs", value: "248" },
      { label: "Active SKUs", value: "220" },
      { label: "GRNs This Month", value: "12" },
      { label: "Pending GRNs", value: "3" }
    ];
    const cardW = (1210 - 60) / 4;
    stats.forEach((s, i) => {
      const card = addFrame(frame, `sku-stat-${i}`, cx + i * (cardW + 20), cy + 148, cardW, 64, tokens.colors.bg);
      card.cornerRadius = 8;
      card.strokes = [solid(tokens.colors.border, 0.6)];
      card.strokeWeight = 1;
      addText(card, s.value, 16, 8, 22, tokens.fonts.bold, tokens.colors.primary);
      addText(card, s.label, 16, 38, 10, tokens.fonts.medium, tokens.colors.textMuted, { width: cardW - 32 });
    });
    const headerY = cy + 234;
    addRect(frame, cx, headerY, 1210, 40, tokens.colors.bg);
    const cols = [
      { label: "SKU Code", x: cx + 16, w: 140 },
      { label: "Product Name", x: cx + 170, w: 240 },
      { label: "Category", x: cx + 420, w: 140 },
      { label: "Barcode", x: cx + 570, w: 140 },
      { label: "In Stock", x: cx + 720, w: 80 },
      { label: "Unit", x: cx + 810, w: 70 },
      { label: "MRP", x: cx + 890, w: 90 },
      { label: "Action", x: cx + 990, w: 100 }
    ];
    cols.forEach((c) => {
      addText(
        frame,
        c.label,
        c.x,
        headerY + 12,
        11,
        tokens.fonts.semibold,
        tokens.colors.textMuted,
        { width: c.w }
      );
    });
    addLine(frame, cx, headerY + 40, 1210, tokens.colors.border, 1);
    const skuData = Array.from({ length: 6 }).map((_, i) => {
      var _a;
      const cat = (_a = config.categories[i % config.categories.length]) != null ? _a : "General";
      return {
        sku: i === 0 ? config.product.sku : `SKU-${1001 + i}`,
        name: i === 0 ? config.product.name : `${cat} Item ${i + 1}`,
        cat,
        barcode: `893${String(i).padStart(10, "0")}`,
        stock: [120, 45, 8, 0, 200, 33][i],
        unit: "Pcs",
        mrp: `\u20B9${config.product.price}`
      };
    });
    skuData.forEach((row, i) => {
      const ry = headerY + 50 + i * 52;
      addText(frame, row.sku, cx + 16, ry + 14, 12, tokens.fonts.medium, tokens.colors.primary);
      addText(frame, row.name, cx + 170, ry + 14, 12, tokens.fonts.medium, tokens.colors.text, { width: 230 });
      addText(frame, row.cat, cx + 420, ry + 14, 12, tokens.fonts.regular, tokens.colors.text, { width: 130 });
      addText(frame, row.barcode, cx + 570, ry + 14, 11, tokens.fonts.regular, tokens.colors.textMuted, { width: 130 });
      addText(
        frame,
        String(row.stock),
        cx + 720,
        ry + 14,
        13,
        tokens.fonts.semibold,
        row.stock === 0 ? tokens.colors.danger : row.stock < 10 ? { r: 0.95, g: 0.6, b: 0.1 } : tokens.colors.text
      );
      addText(frame, row.unit, cx + 810, ry + 14, 12, tokens.fonts.regular, tokens.colors.textMuted);
      addText(frame, row.mrp, cx + 890, ry + 14, 13, tokens.fonts.semibold, tokens.colors.text);
      const editBtn = addFrame(frame, `sku-edit-${i}`, cx + 990, ry + 8, 56, 28, tokens.colors.bg);
      editBtn.cornerRadius = 4;
      editBtn.strokes = [solid(tokens.colors.border, 0.8)];
      editBtn.strokeWeight = 1;
      addText(editBtn, "Edit", 0, 7, 12, tokens.fonts.medium, tokens.colors.text, { width: 56, align: "CENTER" });
      if (i < skuData.length - 1)
        addLine(frame, cx, ry + 48, 1210, tokens.colors.border, 0.5);
    });
    return frame;
  }

  // src/plugin/prototype.ts
  function navigate(from, toId) {
    from.reactions = [{
      actions: [{
        type: "NODE",
        destinationId: toId,
        navigation: "NAVIGATE",
        transition: {
          type: "SMART_ANIMATE",
          easing: { type: "EASE_IN_AND_OUT" },
          duration: 0.3
        },
        preserveScrollPosition: false
      }],
      trigger: { type: "ON_CLICK" }
    }];
  }
  function setupPrototype(screens, extras = {}) {
    const [
      managerLogin,
      customerLogin,
      home,
      products,
      cart,
      orders,
      inventory,
      discounts,
      sales,
      cms,
      employees,
      returns,
      skuGrn
    ] = screens;
    const {
      ordersPending,
      ordersCompleted,
      ordersReturned,
      discountsShopify,
      newCouponModal,
      employeeDropdown
    } = extras;
    if (!managerLogin || !home) return;
    const loginBtn = managerLogin.findOne((n) => n.name === "LoginBtn");
    if (loginBtn) navigate(loginBtn, home.id);
    const pinCard = customerLogin == null ? void 0 : customerLogin.findOne((n) => n.name === "PinCard");
    if (pinCard && home) navigate(pinCard, home.id);
    const navMap = {
      "Home": home,
      "Products": products,
      "Sales": sales,
      "Orders": orders,
      "Inventory": inventory,
      "CMS": cms,
      "Employees": employees,
      "Returns": returns,
      "Coupons": discounts,
      "SKU / GRN": skuGrn
    };
    const postLoginScreens = [
      home,
      products,
      cart,
      orders,
      inventory,
      discounts,
      sales,
      cms,
      employees,
      returns,
      skuGrn,
      ...ordersPending ? [ordersPending] : [],
      ...ordersCompleted ? [ordersCompleted] : [],
      ...ordersReturned ? [ordersReturned] : [],
      ...discountsShopify ? [discountsShopify] : []
    ];
    for (const screen of postLoginScreens) {
      if (!screen) continue;
      for (const [navLabel, destination] of Object.entries(navMap)) {
        if (!destination || destination.id === screen.id) continue;
        const navNode = screen.findOne((n) => n.name === `nav-${navLabel}`);
        if (navNode) navigate(navNode, destination.id);
      }
      const logoutIcon = screen.findOne((n) => n.name === "icon-logout");
      if (logoutIcon) navigate(logoutIcon, managerLogin.id);
      if (screen !== cart && cart) {
        const cartIcon = screen.findOne((n) => n.name === "icon-cart");
        if (cartIcon) navigate(cartIcon, cart.id);
      }
      if (screen === products && cart) {
        screen.findAll((n) => n.name === "AddBtn").forEach((btn) => navigate(btn, cart.id));
      }
      if (screen === cart && orders) {
        const orderBtn = screen.findOne((n) => n.name === "PlaceOrderBtn");
        if (orderBtn) navigate(orderBtn, orders.id);
      }
    }
    const ordersFrames = [
      ...orders ? [orders] : [],
      ...ordersPending ? [ordersPending] : [],
      ...ordersCompleted ? [ordersCompleted] : [],
      ...ordersReturned ? [ordersReturned] : []
    ];
    for (const sourceFrame of ordersFrames) {
      if (orders && sourceFrame !== orders) {
        const btn = sourceFrame.findOne((n) => n.name === "filter-All");
        if (btn) navigate(btn, orders.id);
      }
      if (ordersPending && sourceFrame !== ordersPending) {
        const btn = sourceFrame.findOne((n) => n.name === "filter-Pending");
        if (btn) navigate(btn, ordersPending.id);
      }
      if (ordersCompleted && sourceFrame !== ordersCompleted) {
        const btn = sourceFrame.findOne((n) => n.name === "filter-Completed");
        if (btn) navigate(btn, ordersCompleted.id);
      }
      if (ordersReturned && sourceFrame !== ordersReturned) {
        const btn = sourceFrame.findOne((n) => n.name === "filter-Returned");
        if (btn) navigate(btn, ordersReturned.id);
      }
    }
    if (discounts && discountsShopify) {
      const shopifyTabOnStore = discounts.findOne((n) => n.name === "tab-Shopify Coupons");
      if (shopifyTabOnStore) navigate(shopifyTabOnStore, discountsShopify.id);
      const storeTabOnShopify = discountsShopify.findOne((n) => n.name === "tab-Store Coupons");
      if (storeTabOnShopify) navigate(storeTabOnShopify, discounts.id);
    }
    if (discounts && newCouponModal) {
      const createBtn = discounts.findOne((n) => n.name === "CreateCouponBtn");
      if (createBtn) navigate(createBtn, newCouponModal.id);
      ["ModalCloseBtn", "ModalCancelBtn", "ModalCreateBtn"].forEach((name) => {
        const btn = newCouponModal.findOne((n) => n.name === name);
        if (btn) navigate(btn, discounts.id);
      });
    }
    if (home && employeeDropdown) {
      const empSelect = home.findOne((n) => n.name === "EmployeeSelect");
      if (empSelect) navigate(empSelect, employeeDropdown.id);
      for (let i = 0; i < 5; i++) {
        const option = employeeDropdown.findOne((n) => n.name === `emp-option-${i}`);
        if (option) navigate(option, home.id);
      }
    }
  }

  // src/plugin/main.ts
  figma.showUI(__html__, { width: 420, height: 520, title: "POS Brand Generator" });
  figma.ui.onmessage = async (msg) => {
    if (msg.type === "generate") {
      await generate(msg.config, msg.logoData, msg.productImageData);
    }
    if (msg.type === "cancel") {
      figma.closePlugin();
    }
  };
  async function generate(config, logoData, productImageData) {
    try {
      progress("Loading fonts...");
      await loadFonts();
      progress("Preparing brand tokens...");
      const tokens = buildTokens(config);
      let logoHash = null;
      let productImageHash = null;
      if (logoData && logoData.length > 0) {
        progress("Uploading logo...");
        const img = figma.createImage(new Uint8Array(logoData));
        logoHash = img.hash;
      }
      if (productImageData && productImageData.length > 0) {
        progress("Uploading product image...");
        const img = figma.createImage(new Uint8Array(productImageData));
        productImageHash = img.hash;
      }
      progress("Setting up Figma page...");
      const page = figma.createPage();
      page.name = `${config.brand.name} \u2014 POS`;
      figma.currentPage = page;
      const screens = [];
      progress("Creating Login screens...");
      screens.push(createManagerLogin(tokens, logoHash, config));
      screens.push(createCustomerLogin(tokens, logoHash, config));
      progress("Creating Home screen...");
      screens.push(createHome(tokens, logoHash, config));
      progress("Creating Products screen...");
      screens.push(createProducts(tokens, logoHash, productImageHash, config));
      progress("Creating Cart & Checkout screen...");
      screens.push(createCart(tokens, logoHash, productImageHash, config));
      progress("Creating Orders screen...");
      screens.push(createOrders(tokens, logoHash, config, "All"));
      progress("Creating Inventory screen...");
      screens.push(createInventory(tokens, logoHash, productImageHash, config));
      progress("Creating Discounts screen...");
      screens.push(createDiscounts(tokens, logoHash, config));
      progress("Creating Sales Analytics screen...");
      screens.push(createSales(tokens, logoHash, config));
      progress("Creating CMS screen...");
      screens.push(createCMS(tokens, logoHash, config));
      progress("Creating Employees screen...");
      screens.push(createEmployees(tokens, logoHash, config));
      progress("Creating Returns screen...");
      screens.push(createReturns(tokens, logoHash, config));
      progress("Creating SKU / GRN screen...");
      screens.push(createSkuGrn(tokens, logoHash, config));
      const GAP = 100;
      const SCREEN_W = 1440;
      screens.forEach((screen, i) => {
        screen.x = i * (SCREEN_W + GAP);
        screen.y = 0;
      });
      progress("Creating interactive tab variants...");
      const ordersPending = createOrders(tokens, logoHash, config, "Pending");
      const ordersCompleted = createOrders(tokens, logoHash, config, "Completed");
      const ordersReturned = createOrders(tokens, logoHash, config, "Returned");
      const discountsShopify = createDiscountsShopify(tokens, logoHash, config);
      const newCouponModal = createNewCouponModal(tokens, config);
      const employeeDropdown = createEmployeeDropdown(tokens);
      const extraY = 1e3;
      ordersPending.x = 0 * (SCREEN_W + GAP);
      ordersPending.y = extraY;
      ordersCompleted.x = 1 * (SCREEN_W + GAP);
      ordersCompleted.y = extraY;
      ordersReturned.x = 2 * (SCREEN_W + GAP);
      ordersReturned.y = extraY;
      discountsShopify.x = 3 * (SCREEN_W + GAP);
      discountsShopify.y = extraY;
      newCouponModal.x = 4 * (SCREEN_W + GAP);
      newCouponModal.y = extraY;
      employeeDropdown.x = 5 * (SCREEN_W + GAP);
      employeeDropdown.y = extraY;
      progress("Wiring prototype connections...");
      setupPrototype(screens, {
        ordersPending,
        ordersCompleted,
        ordersReturned,
        discountsShopify,
        newCouponModal,
        employeeDropdown
      });
      figma.viewport.scrollAndZoomIntoView(screens);
      progress("\u2713 Done! 13 screens + interactive states created.");
      figma.ui.postMessage({ type: "done", pageId: page.id });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      figma.ui.postMessage({ type: "error", message });
    }
  }
  async function loadFonts() {
    const variants = ["Regular", "Medium", "Semi Bold", "Bold"];
    await Promise.all(variants.map((style) => figma.loadFontAsync({ family: "Inter", style })));
  }
  function progress(msg) {
    console.log(msg);
    figma.ui.postMessage({ type: "progress", message: msg });
  }
})();
