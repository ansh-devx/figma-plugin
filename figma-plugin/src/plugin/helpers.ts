// Low-level helpers for building Figma nodes.
// All append nodes to a parent and return the created node.

export function solid(color: RGB, opacity = 1): SolidPaint {
  return { type: 'SOLID', color, opacity, blendMode: 'NORMAL', visible: true };
}

export function addRect(
  parent: FrameNode | GroupNode | ComponentNode,
  x: number, y: number, w: number, h: number,
  color: RGB,
  opts?: { opacity?: number; cornerRadius?: number; name?: string }
): RectangleNode {
  const node = figma.createRectangle();
  node.x = x; node.y = y;
  node.resize(w, h);
  node.fills = [solid(color, opts?.opacity ?? 1)];
  if (opts?.cornerRadius) node.cornerRadius = opts.cornerRadius;
  if (opts?.name) node.name = opts.name;
  parent.appendChild(node);
  return node;
}

export function addLine(
  parent: FrameNode | GroupNode | ComponentNode,
  x: number, y: number, w: number,
  color: RGB,
  opacity = 0.15
): RectangleNode {
  return addRect(parent, x, y, w, 1, color, { opacity });
}

export function addText(
  parent: FrameNode | GroupNode | ComponentNode,
  content: string,
  x: number, y: number,
  size: number,
  font: FontName,
  color: RGB,
  opts?: {
    opacity?: number;
    width?: number;
    align?: 'LEFT' | 'CENTER' | 'RIGHT';
    letterSpacing?: number;
    lineHeight?: number;
    name?: string;
  }
): TextNode {
  const node = figma.createText();
  node.fontName = font;
  node.fontSize = size;
  node.fills = [solid(color, opts?.opacity ?? 1)];
  node.characters = content;
  node.x = x; node.y = y;

  if (opts?.width) {
    node.textAutoResize = 'HEIGHT';
    node.resize(opts.width, node.height);
  }
  if (opts?.align) node.textAlignHorizontal = opts.align;
  if (opts?.letterSpacing != null) node.letterSpacing = { value: opts.letterSpacing, unit: 'PIXELS' };
  if (opts?.lineHeight != null) node.lineHeight = { value: opts.lineHeight, unit: 'PIXELS' };
  if (opts?.name) node.name = opts.name;

  parent.appendChild(node);
  return node;
}

export function addFrame(
  parent: FrameNode | GroupNode | ComponentNode | null,
  name: string,
  x: number, y: number, w: number, h: number,
  color?: RGB
): FrameNode {
  const node = figma.createFrame();
  node.name = name;
  node.x = x; node.y = y;
  node.resize(w, h);
  node.fills = color ? [solid(color)] : [];
  node.clipsContent = true;
  if (parent) parent.appendChild(node);
  return node;
}

export function addImageRect(
  parent: FrameNode | GroupNode | ComponentNode,
  x: number, y: number, w: number, h: number,
  imageHash: string,
  scaleMode: 'FIT' | 'FILL' | 'CROP' = 'FIT',
  cornerRadius = 0
): RectangleNode {
  const node = figma.createRectangle();
  node.x = x; node.y = y;
  node.resize(w, h);
  node.fills = [{
    type: 'IMAGE',
    imageHash,
    scaleMode,
    blendMode: 'NORMAL',
    visible: true,
    opacity: 1,
  }];
  if (cornerRadius) node.cornerRadius = cornerRadius;
  parent.appendChild(node);
  return node;
}

export function addBadge(
  parent: FrameNode | GroupNode | ComponentNode,
  label: string,
  x: number, y: number,
  font: FontName,
  bgColor: RGB,
  textColor: RGB
): FrameNode {
  const padding = { h: 10, v: 4 };
  const badge = addFrame(null, label, x, y, 60, 24, bgColor);
  badge.cornerRadius = 4;
  badge.layoutMode = 'HORIZONTAL';
  badge.primaryAxisSizingMode = 'AUTO';
  badge.counterAxisSizingMode = 'AUTO';
  badge.paddingLeft = padding.h;
  badge.paddingRight = padding.h;
  badge.paddingTop = padding.v;
  badge.paddingBottom = padding.v;
  badge.primaryAxisAlignItems = 'CENTER';
  badge.counterAxisAlignItems = 'CENTER';

  const t = figma.createText();
  t.fontName = font;
  t.fontSize = 11;
  t.characters = label;
  t.fills = [solid(textColor)];
  badge.appendChild(t);

  parent.appendChild(badge);
  return badge;
}

export function addVectorPath(
  parent: FrameNode | GroupNode | ComponentNode | null,
  x: number, y: number, w: number, h: number,
  pathData: string,
  color: RGB,
  opts: { opacity?: number; strokeWeight?: number; filled?: boolean } = {}
): VectorNode {
  const v = figma.createVector();
  v.x = x; v.y = y;
  v.resize(w, h);
  v.vectorPaths = [{ windingRule: 'NONZERO', data: pathData }];
  if (opts.filled) {
    v.fills = [solid(color, opts.opacity ?? 1)];
    v.strokes = [];
  } else {
    v.fills = [];
    v.strokes = [solid(color, opts.opacity ?? 1)];
    v.strokeWeight = opts.strokeWeight ?? 1.5;
    v.strokeJoin = 'ROUND';
    v.strokeCap = 'ROUND';
  }
  if (parent) parent.appendChild(v);
  return v;
}

export function setNavReaction(triggerNode: SceneNode, destinationId: string): void {
  (triggerNode as FrameNode).reactions = [{
    actions: [{
      type: 'NODE',
      destinationId,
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
