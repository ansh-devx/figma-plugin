// Wire prototype connections between screens.
// screens index:
//   0=ManagerLogin  1=CustomerLogin  2=Home      3=Products  4=Cart
//   5=Orders        6=Inventory      7=Discounts  8=Sales     9=CMS
//   10=Employees    11=Returns       12=SkuGrn

interface Extras {
  ordersPending?:    FrameNode;
  ordersCompleted?:  FrameNode;
  ordersReturned?:   FrameNode;
  discountsShopify?: FrameNode;
  discountsAuto?:    FrameNode;
  newCouponModal?:   FrameNode;
  employeeDropdown?: FrameNode;
}

function navigate(from: SceneNode, toId: string): void {
  (from as FrameNode).reactions = [{
    actions: [{
      type: 'NODE',
      destinationId: toId,
      navigation: 'NAVIGATE',
      transition: {
        type: 'SMART_ANIMATE',
        easing: { type: 'EASE_IN_AND_OUT' },
        duration: 0.3,
      },
      preserveScrollPosition: false,
    }],
    trigger: { type: 'ON_CLICK' },
  }];
}

export function setupPrototype(screens: FrameNode[], extras: Extras = {}): void {
  const [
    managerLogin, customerLogin, home, products, cart,
    orders, inventory, discounts, sales, cms,
    employees, returns, skuGrn,
  ] = screens;

  const {
    ordersPending, ordersCompleted, ordersReturned,
    discountsShopify, discountsAuto, newCouponModal, employeeDropdown,
  } = extras;

  if (!managerLogin || !home) return;

  // ── Login → Home ────────────────────────────────────────────────────────
  const loginBtn = managerLogin.findOne((n) => n.name === 'LoginBtn');
  if (loginBtn) navigate(loginBtn, home.id);

  const pinCard = customerLogin?.findOne((n) => n.name === 'PinCard');
  if (pinCard && home) navigate(pinCard, home.id);

  // ── Sidebar nav map ─────────────────────────────────────────────────────
  const navMap: Record<string, FrameNode | undefined> = {
    'Home':      home,
    'Products':  products,
    'Sales':     sales,
    'Orders':    orders,
    'Inventory': inventory,
    'CMS':       cms,
    'Employees': employees,
    'Returns':   returns,
    'Coupons':   discounts,
    'SKU / GRN': skuGrn,
  };

  // All post-login screens including tab variant frames
  const postLoginScreens = [
    home, products, cart, orders, inventory, discounts,
    sales, cms, employees, returns, skuGrn,
    ...(ordersPending    ? [ordersPending]    : []),
    ...(ordersCompleted  ? [ordersCompleted]  : []),
    ...(ordersReturned   ? [ordersReturned]   : []),
    ...(discountsShopify ? [discountsShopify] : []),
    ...(discountsAuto    ? [discountsAuto]    : []),
  ];

  for (const screen of postLoginScreens) {
    if (!screen) continue;

    // Sidebar nav
    for (const [navLabel, destination] of Object.entries(navMap)) {
      if (!destination || destination.id === screen.id) continue;
      const navNode = screen.findOne((n) => n.name === `nav-${navLabel}`);
      if (navNode) navigate(navNode, destination.id);
    }

    // Header logout → manager login
    const logoutIcon = screen.findOne((n) => n.name === 'icon-logout');
    if (logoutIcon) navigate(logoutIcon, managerLogin.id);

    // Header cart → cart screen
    if (screen !== cart && cart) {
      const cartIcon = screen.findOne((n) => n.name === 'icon-cart');
      if (cartIcon) navigate(cartIcon, cart.id);
    }

    // Products: Add to Cart → cart
    if (screen === products && cart) {
      screen.findAll((n) => n.name === 'AddBtn').forEach((btn) => navigate(btn, cart.id));
    }

    // Cart: Place Order → orders
    if (screen === cart && orders) {
      const orderBtn = screen.findOne((n) => n.name === 'PlaceOrderBtn');
      if (orderBtn) navigate(orderBtn, orders.id);
    }
  }

  // ── Orders tab wiring ───────────────────────────────────────────────────
  const ordersFrames = [
    ...(orders          ? [orders]          : []),
    ...(ordersPending   ? [ordersPending]   : []),
    ...(ordersCompleted ? [ordersCompleted] : []),
    ...(ordersReturned  ? [ordersReturned]  : []),
  ];

  for (const sourceFrame of ordersFrames) {
    // Skip self-referential: don't wire a tab on a frame to navigate back to itself
    if (orders && sourceFrame !== orders) {
      const btn = sourceFrame.findOne(n => n.name === 'filter-All');
      if (btn) navigate(btn, orders.id);
    }
    if (ordersPending && sourceFrame !== ordersPending) {
      const btn = sourceFrame.findOne(n => n.name === 'filter-Pending');
      if (btn) navigate(btn, ordersPending.id);
    }
    if (ordersCompleted && sourceFrame !== ordersCompleted) {
      const btn = sourceFrame.findOne(n => n.name === 'filter-Completed');
      if (btn) navigate(btn, ordersCompleted.id);
    }
    if (ordersReturned && sourceFrame !== ordersReturned) {
      const btn = sourceFrame.findOne(n => n.name === 'filter-Returned');
      if (btn) navigate(btn, ordersReturned.id);
    }
  }

  // ── Discounts tab wiring (3 tabs: Store ↔ Auto ↔ Shopify) ──────────────
  const discountFrames: Array<{ frame: FrameNode; name: string }> = [
    ...(discounts        ? [{ frame: discounts,        name: 'Store Coupons'  }] : []),
    ...(discountsAuto    ? [{ frame: discountsAuto,    name: 'Auto Discounts' }] : []),
    ...(discountsShopify ? [{ frame: discountsShopify, name: 'Shopify Coupons'}] : []),
  ];

  for (const { frame: src, name: srcName } of discountFrames) {
    for (const { frame: dst, name: dstName } of discountFrames) {
      if (srcName === dstName) continue;
      const tabNode = src.findOne(n => n.name === `tab-${dstName}`);
      if (tabNode) navigate(tabNode, dst.id);
    }
  }

  // ── New Coupon modal — navigate to full-screen backdrop frame ───────────
  if (discounts && newCouponModal) {
    const createBtn = discounts.findOne(n => n.name === 'CreateCouponBtn');
    if (createBtn) navigate(createBtn, newCouponModal.id);

    // Close / cancel / create all navigate back to discounts
    ['ModalCloseBtn', 'ModalCancelBtn', 'ModalCreateBtn'].forEach(name => {
      const btn = newCouponModal.findOne(n => n.name === name);
      if (btn) navigate(btn, discounts.id);
    });
  }

  // ── Employee dropdown — navigate to full-screen dropdown frame ──────────
  if (home && employeeDropdown) {
    const empSelect = home.findOne(n => n.name === 'EmployeeSelect');
    if (empSelect) navigate(empSelect, employeeDropdown.id);

    // Each employee option navigates back to home
    for (let i = 0; i < 5; i++) {
      const option = employeeDropdown.findOne(n => n.name === `emp-option-${i}`);
      if (option) navigate(option, home.id);
    }
  }
}
