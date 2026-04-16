export interface BrandConfig {
  storeName: string;
  storeLocation?: string;
  categories?: string[];
  industry?: string;
  colors: {
    primary: string;
    accent: string;
    text: string;
    bg: string;
  };
  logoUrl: string;
  products: ProductInfo[];
  screens: Record<string, boolean>;
}

export interface ProductInfo {
  name: string;
  vendor?: string;
  price: string;
  compareAtPrice?: string;
  image: string;
  images?: string[];  // multiple images for PDP (first product)
}

/** Message from UI → Plugin */
export type UIMessage =
  | { type: 'apply'; config: BrandConfig; logoData: number[] | null; productImages: (number[] | null)[] }
  | { type: 'cancel' }
  | { type: 'save-api-key'; key: string }
  | { type: 'get-api-key' }
  | { type: 'check-template' };

/** Message from Plugin → UI */
export type PluginMessage =
  | { type: 'api-key'; key: string | null }
  | { type: 'template-status'; ready: boolean; pageName: string | null }
  | { type: 'progress'; step: string; done: boolean }
  | { type: 'done'; pageName: string }
  | { type: 'error'; message: string };

// ─── Screen mapping ─────────────────────────────────────────

export const SCREEN_GROUPS: Record<string, { label: string; frames: string[] }> = {
  login:         { label: 'Login',           frames: ['Login', 'Login - Added details'] },
  customerLogin: { label: 'Customer Login',  frames: ['Customer login', 'Customer login - clicked', 'Customer login - Added details', 'Customer login - Success'] },
  home:          { label: 'Home',            frames: ['Home'] },
  products:      { label: 'Products',        frames: ['Products', 'PDP', 'Scan barcode'] },
  cart:          { label: 'Cart',            frames: ['Cart', 'Cart - Added details'] },
  orders:        { label: 'Orders',          frames: ['Orders', 'Order details', 'Orders - Filters', 'Orders - Retail', 'Individual customer orders'] },
  customOrders:  { label: 'Custom Orders',   frames: ['Custom order', 'Create custom order', 'Create custom order - Added details', 'Custom order created - Success', 'Custom order created - add to cart'] },
  reports:       { label: 'Reports',         frames: ['Sales report', 'Order report'] },
  cms:           { label: 'CMS',             frames: ['CMS', 'CMS - Handovers', 'Add New CMS', 'Day opening balance', 'Day end balance', 'Added day opening balance', 'Added day end balance', 'CMS - Store Cash', 'CMS - Petty Cash'] },
  inventory:     { label: 'Inventory',       frames: ['Inventory - Store view', 'Inventory - SoR', 'Inventory - Global view', 'Inventory - Filter', 'Inventory - Filter - Add new filter', 'Inventory - Filter - Added', 'Inventory - Filter applied'] },
  coupons:       { label: 'Coupons',         frames: ['Coupons'] },
  employees:     { label: 'Employees',       frames: ['Employees'] },
  returns:       { label: 'Returns',         frames: ['Return & Exchange'] },
  vendors:       { label: 'Vendors',         frames: ['Vendor', 'Vendor Detail', 'Add Vendor', 'Add Vendor - Added details', 'Vendor created - Success'] },
  appointments:  { label: 'Appointments',    frames: ['Appointments', 'Book Appointment', 'Book Appointment - Added details', 'Book Appointment - Confirmation'] },
  pickups:       { label: 'Pickups',         frames: ['Pickups', 'Pickups - Added details', 'Pickups - If staff makes it marked', 'Mark - Picked up'] },
  payments:      { label: 'Payments',        frames: ['Payment details', 'Customer details'] },
  stnGrnRtv:     { label: 'STN/GRN/RTV',    frames: ['STN/GRN/RTV Management', 'STN', 'GRN', 'RTV', 'RTV Details', 'Create GRN', 'Create GRN - Confirmation', 'GRN - Dispatched'] },
  skuRequest:    { label: 'SKU Request',     frames: ['SKU Request', 'SKU Request - Added details', 'SKU - Pending Approval', 'SKU - Created'] },
};

// Default screens for a typical retail store
export const DEFAULT_SCREENS: Record<string, boolean> = {
  login: true,
  customerLogin: true,
  home: true,
  products: true,
  cart: true,
  orders: true,
  customOrders: false,
  reports: true,
  cms: true,
  inventory: true,
  coupons: true,
  employees: true,
  returns: true,
  vendors: false,
  appointments: false,
  pickups: false,
  payments: true,
  stnGrnRtv: false,
  skuRequest: false,
};
