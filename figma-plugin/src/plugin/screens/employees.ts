import { BrandConfig, Tokens } from '../types';
import { addRect, addText, addLine, addFrame, solid } from '../helpers';
import { createSidebar } from '../components/sidebar';
import { createHeader } from '../components/header';

export function createEmployees(
  tokens: Tokens,
  logoHash: string | null,
  config: BrandConfig
): FrameNode {
  const frame = addFrame(null, '11 - Employees', 0, 0, 1440, 838, tokens.colors.surface);

  createSidebar(frame, tokens, 'Employees', logoHash, config.brand.name);
  createHeader(frame, tokens, config.storeName);

  const cx = 215;
  const cy = 88;

  // Title + Add button
  addText(frame, 'Employees', cx, cy, 22, tokens.fonts.bold, tokens.colors.text, { name: 'page-title' });
  const addBtn = addFrame(frame, 'add-employee-btn', 1290, cy + 2, 135, 34, tokens.colors.primary);
  addBtn.cornerRadius = 6;
  addText(addBtn, '+ Add Employee', 0, 9, 12, tokens.fonts.semibold, tokens.colors.primaryText,
    { width: 135, align: 'CENTER' });

  // ── Stat cards ────────────────────────────────────────────────────────
  const stats = [
    { label: 'Total Staff',  value: '12', color: tokens.colors.primary },
    { label: 'Active',       value: '10', color: tokens.colors.success },
    { label: 'On Duty',      value: '6',  color: { r: 0.95, g: 0.6, b: 0.1 } as RGB },
    { label: 'Off Today',    value: '4',  color: tokens.colors.textMuted },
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

  // ── Table ─────────────────────────────────────────────────────────────
  const headerY = cy + 130;
  addRect(frame, cx, headerY, 1210, 40, tokens.colors.bg);
  const cols = [
    { label: 'Employee',  x: cx + 16,  w: 200 },
    { label: 'Role',      x: cx + 230, w: 140 },
    { label: 'Shift',     x: cx + 380, w: 140 },
    { label: 'Status',    x: cx + 530, w: 110 },
    { label: 'Sales Today', x: cx + 650, w: 120 },
    { label: 'Last Login', x: cx + 780, w: 150 },
    { label: 'Action',    x: cx + 940, w: 100 },
  ];
  cols.forEach((c) => {
    addText(frame, c.label, c.x, headerY + 12, 11, tokens.fonts.semibold,
      tokens.colors.textMuted, { width: c.w });
  });
  addLine(frame, cx, headerY + 40, 1210, tokens.colors.border, 1);

  const employees = [
    { name: 'Rahul Sharma',  role: 'Store Manager', shift: 'Morning',   status: 'On Duty',  sales: '₹8,400',  login: '09:02 AM' },
    { name: 'Priya Verma',   role: 'Cashier',       shift: 'Morning',   status: 'On Duty',  sales: '₹5,200',  login: '09:10 AM' },
    { name: 'Amit Kumar',    role: 'Sales Staff',   shift: 'Afternoon', status: 'Off Duty', sales: '₹0',      login: 'Yesterday' },
    { name: 'Sneha Gupta',   role: 'Cashier',       shift: 'Morning',   status: 'On Duty',  sales: '₹3,100',  login: '09:05 AM' },
    { name: 'Ravi Patel',    role: 'Sales Staff',   shift: 'Afternoon', status: 'Off Duty', sales: '₹0',      login: 'Yesterday' },
    { name: 'Meena Singh',   role: 'Supervisor',    shift: 'Morning',   status: 'On Duty',  sales: '₹1,750',  login: '09:00 AM' },
  ];

  const statusColors: Record<string, RGB> = {
    'On Duty':  tokens.colors.success,
    'Off Duty': tokens.colors.textMuted,
  };

  employees.forEach((emp, i) => {
    const ry = headerY + 50 + i * 56;

    // Avatar circle
    const av = addFrame(frame, `emp-av-${i}`, cx + 16, ry + 8, 32, 32, tokens.colors.primary);
    av.cornerRadius = 16;
    (av as FrameNode).fills = [solid(tokens.colors.primary, 0.15)];
    const initials = emp.name.split(' ').map(w => w[0]).join('').slice(0, 2);
    addText(av, initials, 0, 9, 11, tokens.fonts.bold, tokens.colors.primary, { width: 32, align: 'CENTER' });

    addText(frame, emp.name, cx + 54, ry + 14, 13, tokens.fonts.medium, tokens.colors.text, { width: 176 });

    // Role badge
    const roleW = emp.role.length * 7 + 16;
    const roleBadge = addFrame(frame, `role-${i}`, cx + 230, ry + 10, roleW, 24);
    roleBadge.fills = [solid(tokens.colors.primary, 0.08)];
    roleBadge.cornerRadius = 4;
    addText(roleBadge, emp.role, 0, 6, 10, tokens.fonts.medium, tokens.colors.primary,
      { width: roleW, align: 'CENTER' });

    addText(frame, emp.shift,    cx + 380, ry + 16, 12, tokens.fonts.regular, tokens.colors.text);

    const sc = statusColors[emp.status] ?? tokens.colors.textMuted;
    const stW = emp.status.length * 7 + 16;
    const stBadge = addFrame(frame, `st-${i}`, cx + 530, ry + 10, stW, 24);
    stBadge.fills = [solid(sc, 0.1)];
    stBadge.cornerRadius = 4;
    addText(stBadge, emp.status, 0, 6, 10, tokens.fonts.semibold, sc,
      { width: stW, align: 'CENTER' });

    addText(frame, emp.sales, cx + 650, ry + 16, 13, tokens.fonts.semibold, tokens.colors.text);
    addText(frame, emp.login, cx + 780, ry + 16, 12, tokens.fonts.regular,  tokens.colors.textMuted);

    const editBtn = addFrame(frame, `edit-emp-${i}`, cx + 940, ry + 10, 60, 28, tokens.colors.bg);
    editBtn.cornerRadius = 4;
    editBtn.strokes = [solid(tokens.colors.border, 0.8)];
    editBtn.strokeWeight = 1;
    addText(editBtn, 'Edit', 0, 7, 12, tokens.fonts.medium, tokens.colors.text, { width: 60, align: 'CENTER' });

    if (i < employees.length - 1)
      addLine(frame, cx, ry + 50, 1210, tokens.colors.border, 0.5);
  });

  return frame;
}
