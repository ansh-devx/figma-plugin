import { BrandConfig, Tokens } from './types';
import { buildTokens } from './tokens';
import { createManagerLogin } from './screens/loginManager';
import { createCustomerLogin } from './screens/loginCustomer';
import { createHome, createEmployeeDropdown } from './screens/home';
import { createProducts } from './screens/products';
import { createCart } from './screens/cart';
import { createOrders } from './screens/orders';
import { createInventory } from './screens/inventory';
import { createDiscounts, createDiscountsShopify, createNewCouponModal } from './screens/discounts';
import { createSales } from './screens/sales';
import { createCMS } from './screens/cms';
import { createEmployees } from './screens/employees';
import { createReturns } from './screens/returns';
import { createSkuGrn } from './screens/skugrn';
import { setupPrototype } from './prototype';

figma.showUI(__html__, { width: 420, height: 520, title: 'POS Brand Generator' });

figma.ui.onmessage = async (msg: {
  type: string;
  config?: BrandConfig;
  logoData?: number[];
  productImageData?: number[];
}) => {
  if (msg.type === 'generate') {
    await generate(msg.config!, msg.logoData, msg.productImageData);
  }

  if (msg.type === 'cancel') {
    figma.closePlugin();
  }
};

async function generate(
  config: BrandConfig,
  logoData?: number[],
  productImageData?: number[]
) {
  try {
    progress('Loading fonts...');
    await loadFonts();

    progress('Preparing brand tokens...');
    const tokens = buildTokens(config);

    // Upload images
    let logoHash: string | null = null;
    let productImageHash: string | null = null;

    if (logoData && logoData.length > 0) {
      progress('Uploading logo...');
      const img = figma.createImage(new Uint8Array(logoData));
      logoHash = img.hash;
    }

    if (productImageData && productImageData.length > 0) {
      progress('Uploading product image...');
      const img = figma.createImage(new Uint8Array(productImageData));
      productImageHash = img.hash;
    }

    // Create a dedicated page
    progress('Setting up Figma page...');
    const page = figma.createPage();
    page.name = `${config.brand.name} — POS`;
    figma.currentPage = page;

    // ── Build 13 main screens ────────────────────────────────────────────
    const screens: FrameNode[] = [];

    progress('Creating Login screens...');
    screens.push(createManagerLogin(tokens, logoHash, config));
    screens.push(createCustomerLogin(tokens, logoHash, config));

    progress('Creating Home screen...');
    screens.push(createHome(tokens, logoHash, config));

    progress('Creating Products screen...');
    screens.push(createProducts(tokens, logoHash, productImageHash, config));

    progress('Creating Cart & Checkout screen...');
    screens.push(createCart(tokens, logoHash, productImageHash, config));

    progress('Creating Orders screen...');
    screens.push(createOrders(tokens, logoHash, config, 'All'));

    progress('Creating Inventory screen...');
    screens.push(createInventory(tokens, logoHash, productImageHash, config));

    progress('Creating Discounts screen...');
    screens.push(createDiscounts(tokens, logoHash, config));

    progress('Creating Sales Analytics screen...');
    screens.push(createSales(tokens, logoHash, config));

    progress('Creating CMS screen...');
    screens.push(createCMS(tokens, logoHash, config));

    progress('Creating Employees screen...');
    screens.push(createEmployees(tokens, logoHash, config));

    progress('Creating Returns screen...');
    screens.push(createReturns(tokens, logoHash, config));

    progress('Creating SKU / GRN screen...');
    screens.push(createSkuGrn(tokens, logoHash, config));

    // Layout: arrange main screens horizontally
    const GAP = 100;
    const SCREEN_W = 1440;
    screens.forEach((screen, i) => {
      screen.x = i * (SCREEN_W + GAP);
      screen.y = 0;
    });

    // ── Extra screens for interactive tab states ─────────────────────────
    progress('Creating interactive tab variants...');

    const ordersPending   = createOrders(tokens, logoHash, config, 'Pending');
    const ordersCompleted = createOrders(tokens, logoHash, config, 'Completed');
    const ordersReturned  = createOrders(tokens, logoHash, config, 'Returned');
    const discountsShopify = createDiscountsShopify(tokens, logoHash, config);
    const newCouponModal   = createNewCouponModal(tokens, config);
    const employeeDropdown = createEmployeeDropdown(tokens);

    // Place extras below main row
    const extraY = 1000;
    ordersPending.x    = 0 * (SCREEN_W + GAP); ordersPending.y    = extraY;
    ordersCompleted.x  = 1 * (SCREEN_W + GAP); ordersCompleted.y  = extraY;
    ordersReturned.x   = 2 * (SCREEN_W + GAP); ordersReturned.y   = extraY;
    discountsShopify.x = 3 * (SCREEN_W + GAP); discountsShopify.y = extraY;
    newCouponModal.x   = 4 * (SCREEN_W + GAP); newCouponModal.y   = extraY;
    employeeDropdown.x = 5 * (SCREEN_W + GAP); employeeDropdown.y = extraY;

    // ── Wire prototype connections ───────────────────────────────────────
    progress('Wiring prototype connections...');
    setupPrototype(screens, {
      ordersPending,
      ordersCompleted,
      ordersReturned,
      discountsShopify,
      newCouponModal,
      employeeDropdown,
    });

    // Zoom to fit main screens
    figma.viewport.scrollAndZoomIntoView(screens);

    progress('✓ Done! 13 screens + interactive states created.');
    figma.ui.postMessage({ type: 'done', pageId: page.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    figma.ui.postMessage({ type: 'error', message });
  }
}

async function loadFonts() {
  const variants = ['Regular', 'Medium', 'Semi Bold', 'Bold'];
  await Promise.all(variants.map((style) => figma.loadFontAsync({ family: 'Inter', style })));
}

function progress(msg: string) {
  console.log(msg);
  figma.ui.postMessage({ type: 'progress', message: msg });
}
