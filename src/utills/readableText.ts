// Text colour for a coloured fill (score pills): white or dark ink, whichever contrasts more (WCAG luminance).
// Any CSS colour is accepted (names like "Gold", hex, rgb()): the canvas normalises it to hex.

const DARK = '#1f2933';
const LIGHT = '#ffffff';
const cache = new Map<string, string>();
let ctx: CanvasRenderingContext2D | null | undefined;

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export function readableText(background: string): string {
  const hit = cache.get(background);
  if (hit) return hit;
  if (ctx === undefined) ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return LIGHT;
  ctx.fillStyle = '#000';
  ctx.fillStyle = background;
  const hex = String(ctx.fillStyle);
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return LIGHT;   // e.g. rgba() with alpha: keep the old white
  const L = luminance(hex);
  const onWhite = 1.05 / (L + 0.05), onDark = (L + 0.05) / (luminance(DARK) + 0.05);
  const text = onDark > onWhite ? DARK : LIGHT;
  cache.set(background, text);
  return text;
}
