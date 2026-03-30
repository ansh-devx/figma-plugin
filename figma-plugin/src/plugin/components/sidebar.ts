import { Tokens } from '../types';
import { addRect, addText, addLine, addFrame, addImageRect, addVectorPath, solid } from '../helpers';

const NAV_ITEMS = [
  'Home', 'Products', 'Sales', 'Orders',
  'Inventory', 'CMS', 'Employees', 'Returns', 'Coupons', 'SKU / GRN',
];

// Width=195, Height=838
export function createSidebar(
  parent: FrameNode,
  tokens: Tokens,
  activeScreen: string,
  logoHash: string | null,
  brandName: string
): FrameNode {
  const sidebar = addFrame(null, 'Sidebar', 0, 0, 195, 838, tokens.sidebar.bg);
  sidebar.clipsContent = true;

  // ── Logo header ─────────────────────────────────────────────────────────
  const logoArea = addFrame(sidebar, 'Logo', 0, 0, 195, 68);
  logoArea.fills = [solid(tokens.sidebar.bg)];
  addLine(logoArea, 0, 67, 195, { r: 0.6, g: 0.6, b: 0.6 });

  if (logoHash) {
    // Use wide rectangle so rectangular logos render correctly (FIT mode preserves aspect ratio)
    addImageRect(logoArea, 10, 12, 175, 44, logoHash, 'FIT', 4);
  } else {
    addText(logoArea, brandName.toUpperCase(), 12, 24, 13, tokens.fonts.bold,
      tokens.sidebar.itemText, { width: 171, name: 'brand-name' });
  }

  // ── Nav items ────────────────────────────────────────────────────────────
  const navContainer = addFrame(sidebar, 'Nav', 20, 80, 155, 660);
  navContainer.fills = [];

  NAV_ITEMS.forEach((item, i) => {
    const isActive = item === activeScreen;
    // Name the frame nav-${item} so prototype.ts can find and wire it
    const itemFrame = addFrame(navContainer, `nav-${item}`, 0, i * 40, 155, 34);

    if (isActive) {
      itemFrame.fills = [solid(tokens.sidebar.activeItemBg)];
      itemFrame.cornerRadius = 4;
    } else {
      itemFrame.fills = [];
    }

    // Icon: recognisable geometric shape per nav item
    drawNavIcon(
      itemFrame,
      item,
      isActive ? tokens.sidebar.activeItemText : tokens.sidebar.itemText,
      isActive ? 1 : 0.5
    );

    // Nav label
    addText(
      itemFrame,
      item,
      34, 9,
      13,
      isActive ? tokens.fonts.semibold : tokens.fonts.medium,
      isActive ? tokens.sidebar.activeItemText : tokens.sidebar.itemText,
      { opacity: isActive ? 1 : 0.65 }
    );
  });

  // ── Bottom: logged-in user ────────────────────────────────────────────
  addLine(sidebar, 0, 776, 195, { r: 0.6, g: 0.6, b: 0.6 });
  const userRow = addFrame(sidebar, 'UserRow', 0, 778, 195, 60);
  userRow.fills = [solid({ r: 1, g: 1, b: 1 }, 0.07)];

  addText(userRow, 'Store Manager', 14, 10, 12, tokens.fonts.medium,
    tokens.sidebar.itemText, { opacity: 0.5 });
  addText(userRow, 'Admin User', 14, 28, 13, tokens.fonts.bold,
    tokens.sidebar.itemText, { width: 130 });

  // Logout icon — door frame + arrow (vector path, looks much cleaner than rectangles)
  addVectorPath(userRow, 168, 20, 20, 20,
    'M 7 1 L 2 1 L 2 19 L 7 19 M 6 10 L 18 10 M 14 6 L 18 10 L 14 14',
    tokens.sidebar.itemText, { opacity: 0.5, strokeWeight: 1.5 });

  parent.appendChild(sidebar);
  return sidebar;
}

function drawNavIcon(
  parent: FrameNode,
  item: string,
  color: RGB,
  opacity: number
): void {
  const o = { opacity };
  switch (item) {
    case 'Home':
      // House: body rect + roof line at top
      addRect(parent, 9, 12, 12, 10, color, { ...o, cornerRadius: 1 });
      addRect(parent, 8, 8, 14, 5, color, { ...o, cornerRadius: 2 });
      break;
    case 'Products':
      // 2×2 grid
      addRect(parent, 8, 8, 7, 7, color, { ...o, cornerRadius: 1 });
      addRect(parent, 17, 8, 7, 7, color, { ...o, cornerRadius: 1 });
      addRect(parent, 8, 17, 7, 7, color, { ...o, cornerRadius: 1 });
      addRect(parent, 17, 17, 7, 7, color, { ...o, cornerRadius: 1 });
      break;
    case 'Sales':
      // Bar chart: 3 bars of increasing height
      addRect(parent, 8, 16, 4, 8, color, { ...o, cornerRadius: 1 });
      addRect(parent, 14, 12, 4, 12, color, { ...o, cornerRadius: 1 });
      addRect(parent, 20, 8, 4, 16, color, { ...o, cornerRadius: 1 });
      break;
    case 'Orders':
      // Document with 2 lines
      addRect(parent, 8, 8, 16, 18, color, { ...o, cornerRadius: 2 });
      addRect(parent, 11, 13, 10, 2, parent.fills.length > 0 ? { r: 1, g: 1, b: 1 } : color === color ? { r: 1, g: 1, b: 1 } : color, { opacity: 0.3 });
      addRect(parent, 11, 18, 7, 2, { r: 1, g: 1, b: 1 }, { opacity: 0.3 });
      break;
    case 'Inventory':
      // Box (square + line across middle)
      addRect(parent, 8, 10, 16, 14, color, { ...o, cornerRadius: 2 });
      addRect(parent, 8, 16, 16, 2, { r: 1, g: 1, b: 1 }, { opacity: 0.3 });
      break;
    case 'CMS':
      // Coin / cash: circle-ish rounded square + $ mark
      addRect(parent, 8, 8, 16, 16, color, { ...o, cornerRadius: 8 });
      addRect(parent, 14, 12, 4, 8, { r: 1, g: 1, b: 1 }, { opacity: 0.5 });
      break;
    case 'Employees':
      // Person: head circle + body
      addRect(parent, 11, 8, 10, 10, color, { ...o, cornerRadius: 5 });
      addRect(parent, 8, 19, 16, 8, color, { ...o, cornerRadius: 4 });
      break;
    case 'Returns':
      // Arrow pointing left
      addRect(parent, 10, 15, 12, 4, color, { ...o, cornerRadius: 1 });
      addRect(parent, 8, 11, 4, 4, color, { ...o, cornerRadius: 1 });
      addRect(parent, 8, 19, 4, 4, color, { ...o, cornerRadius: 1 });
      break;
    case 'Coupons':
      // Tag shape: rect + small circle
      addRect(parent, 8, 10, 14, 14, color, { ...o, cornerRadius: 2 });
      addRect(parent, 19, 8, 6, 6, color, { ...o, cornerRadius: 3 });
      break;
    case 'SKU / GRN':
      // Barcode: multiple thin vertical bars
      addRect(parent, 8,  8, 2, 18, color, { ...o });
      addRect(parent, 12, 8, 1, 18, color, { ...o });
      addRect(parent, 15, 8, 3, 18, color, { ...o });
      addRect(parent, 20, 8, 1, 18, color, { ...o });
      addRect(parent, 23, 8, 2, 18, color, { ...o });
      break;
    default:
      addRect(parent, 8, 8, 18, 18, color, { ...o, cornerRadius: 3 });
  }
}
