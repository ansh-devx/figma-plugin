"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractColorsFromCSS = extractColorsFromCSS;
exports.extractDominantColor = extractDominantColor;
exports.deriveColorPalette = deriveColorPalette;
const sharp_1 = __importDefault(require("sharp"));
// Shopify Dawn theme and common theme CSS variable patterns
const CSS_PATTERNS = [
    {
        key: 'primary',
        regexes: [
            // Exact match: --colors-button: (no suffix like -text, -hover, etc.)
            /--colors-button\s*:\s*(\d+),\s*(\d+),\s*(\d+)/,
            /--color-button\s*:\s*(\d+),\s*(\d+),\s*(\d+)/,
            /--colors-accent-1\s*:\s*(\d+),\s*(\d+),\s*(\d+)/,
            /--color-primary\s*:\s*(#[0-9A-Fa-f]{6})/,
        ],
    },
    {
        key: 'text',
        regexes: [
            /--colors-text\s*:\s*(\d+),\s*(\d+),\s*(\d+)/,
            /--colors-foreground\s*:\s*(\d+),\s*(\d+),\s*(\d+)/,
            /--color-foreground\s*:\s*(\d+),\s*(\d+),\s*(\d+)/,
            /--color-text\s*:\s*(#[0-9A-Fa-f]{6})/,
        ],
    },
    {
        key: 'bg',
        regexes: [
            /--colors-background\s*:\s*(\d+),\s*(\d+),\s*(\d+)/,
            /--colors-background-1\s*:\s*(\d+),\s*(\d+),\s*(\d+)/,
            /--color-background\s*:\s*(\d+),\s*(\d+),\s*(\d+)/,
        ],
    },
];
function rgbToHex(r, g, b) {
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
function extractColorsFromCSS(html) {
    const result = {};
    for (const { key, regexes } of CSS_PATTERNS) {
        for (const regex of regexes) {
            const m = html.match(regex);
            if (!m)
                continue;
            if (m[1].startsWith('#')) {
                result[key] = m[1];
            }
            else {
                result[key] = rgbToHex(parseInt(m[1]), parseInt(m[2]), parseInt(m[3]));
            }
            break;
        }
    }
    return result;
}
async function extractDominantColor(imageBuffer) {
    const { data } = await (0, sharp_1.default)(imageBuffer)
        .resize(64, 64, { fit: 'cover' })
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
    const colorMap = new Map();
    for (let i = 0; i < data.length; i += 3) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        // Skip near-white, near-black, and near-gray
        if (r > 230 && g > 230 && b > 230)
            continue;
        if (r < 25 && g < 25 && b < 25)
            continue;
        const spread = Math.max(r, g, b) - Math.min(r, g, b);
        if (spread < 30)
            continue; // too gray/neutral
        // Quantize to reduce unique colors
        const qr = Math.round(r / 20) * 20;
        const qg = Math.round(g / 20) * 20;
        const qb = Math.round(b / 20) * 20;
        const key = `${qr},${qg},${qb}`;
        colorMap.set(key, (colorMap.get(key) ?? 0) + 1);
    }
    if (colorMap.size === 0)
        return '#000000';
    let maxCount = 0;
    let dominantKey = '0,0,0';
    for (const [k, count] of colorMap) {
        if (count > maxCount) {
            maxCount = count;
            dominantKey = k;
        }
    }
    const [r, g, b] = dominantKey.split(',').map(Number);
    return rgbToHex(r, g, b);
}
function deriveColorPalette(primary) {
    // Given a primary color, derive a full palette
    const r = parseInt(primary.slice(1, 3), 16);
    const g = parseInt(primary.slice(3, 5), 16);
    const b = parseInt(primary.slice(5, 7), 16);
    // Brightness (0-1)
    const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return {
        primary,
        // secondary: darken primary by ~30% for dark brands, or use a dark complement
        secondary: brightness > 0.5
            ? rgbToHex(Math.round(r * 0.4), Math.round(g * 0.4), Math.round(b * 0.4))
            : rgbToHex(Math.min(255, r + 40), Math.min(255, g + 40), Math.min(255, b + 40)),
        bg: '#f5f4f4',
        text: brightness > 0.5 ? '#131313' : '#ffffff',
    };
}
