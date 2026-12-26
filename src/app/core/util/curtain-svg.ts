/**
 * SVG illustration generator for the mock-data phase.
 *
 * Real product photography is not yet available, so every visual is a
 * hand-composed SVG: crisp at any resolution, tiny in size, and consistent
 * with the brand palette. Components consume plain `image` strings and are
 * completely unaware of this, so swapping in real photos later is a data
 * change only.
 */

const BRAND = {
  teal: '#1a5957',
  tealLight: '#b3ded9',
  tealSoft: '#eff8f7',
  cream: '#f5efe6',
  sand: '#e8dcc8',
  white: '#ffffff',
  gold: '#d99f3a',
  charcoal: '#2a2825',
};

/** A drawn curtain illustration variant. */
export type CurtainKind = 'panel-light' | 'panel-dark' | 'mesh-light' | 'mesh-double';

type Format = 'card' | 'wide' | 'square';

const SIZES: Record<Format, { w: number; h: number }> = {
  card: { w: 640, h: 640 },
  wide: { w: 1200, h: 560 },
  square: { w: 600, h: 600 },
};

const BACKGROUNDS: Record<CurtainKind, string> = {
  'panel-light': BRAND.tealSoft,
  'panel-dark': BRAND.cream,
  'mesh-light': '#f0f5f2',
  'mesh-double': BRAND.tealSoft,
};

/** Builds an SVG data-URI. Public IDs are unique per SVG to avoid collisions. */
function svg(id: string, viewBox: string, body: string, background: string): string {
  const markup =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img">` +
    `<rect width="100%" height="100%" fill="${background}"/>${body}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(markup)}`;
}

/** Draws a set of vertical curtain folds hanging from a rod. */
function folds(
  x: number,
  y: number,
  w: number,
  h: number,
  count: number,
  base: string,
  shade: string,
  rod = true,
): string {
  const part = w / count;
  let body = '';
  for (let i = 0; i < count; i++) {
    const fx = x + i * part;
    const lw = part * 0.72;
    const offset = (part - lw) / 2;
    body += `<rect x="${(fx + offset).toFixed(1)}" y="${y + 18}" width="${lw.toFixed(1)}" height="${h - 18}" rx="10" fill="${base}"/>`;
    body += `<rect x="${(fx + offset + lw * 0.62).toFixed(1)}" y="${y + 18}" width="${(lw * 0.38).toFixed(1)}" height="${h - 18}" rx="8" fill="${shade}" opacity="0.55"/>`;
  }
  if (rod) {
    body += `<rect x="${x - 10}" y="${y}" width="${w + 20}" height="12" rx="6" fill="${BRAND.charcoal}"/>`;
    body += `<circle cx="${x - 4}" cy="${y + 6}" r="9" fill="${BRAND.gold}"/>`;
    body += `<circle cx="${x + w + 4}" cy="${y + 6}" r="9" fill="${BRAND.gold}"/>`;
  }
  return body;
}

/** Draws a fine mesh/net texture (fibreglass curtain weave). */
function mesh(x: number, y: number, w: number, h: number, color: string): string {
  const step = 22;
  let body = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${color}" opacity="0.30"/>`;
  for (let gx = x; gx <= x + w; gx += step) {
    body += `<line x1="${gx}" y1="${y}" x2="${gx}" y2="${y + h}" stroke="${color}" stroke-width="1.6" opacity="0.55"/>`;
  }
  for (let gy = y; gy <= y + h; gy += step) {
    body += `<line x1="${x}" y1="${gy}" x2="${x + w}" y2="${gy}" stroke="${color}" stroke-width="1.6" opacity="0.55"/>`;
  }
  return body;
}

/** Window frame with soft daylight behind. */
function windowFrame(x: number, y: number, w: number, h: number): string {
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#fdfbf6"/>` +
    `<rect x="${x + 8}" y="${y + 8}" width="${w / 2 - 12}" height="${h - 16}" rx="6" fill="#f4efe4"/>` +
    `<rect x="${x + w / 2 + 4}" y="${y + 8}" width="${w / 2 - 12}" height="${h - 16}" rx="6" fill="#f4efe4"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="none" stroke="${BRAND.charcoal}" stroke-width="8"/>`
  );
}

function kindBody(kind: CurtainKind, w: number, h: number): string {
  const cx = w / 2;
  switch (kind) {
    case 'panel-light':
      return (
        windowFrame(cx - 210, h * 0.16, 420, h * 0.62) +
        folds(cx - 230, h * 0.12, 460, h * 0.74, 7, BRAND.white, BRAND.tealLight)
      );
    case 'panel-dark':
      return (
        windowFrame(cx - 210, h * 0.16, 420, h * 0.62) +
        folds(cx - 230, h * 0.12, 460, h * 0.74, 7, BRAND.teal, BRAND.charcoal)
      );
    case 'mesh-light':
      return (
        `<rect x="${cx - 280}" y="${h * 0.14}" width="560" height="${h * 0.7}" rx="14" fill="${BRAND.tealSoft}"/>` +
        mesh(cx - 280, h * 0.14, 560, h * 0.7, BRAND.teal) +
        folds(cx - 300, h * 0.1, 600, h * 0.78, 5, 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0.2)')
      );
    case 'mesh-double':
      return (
        `<rect x="${cx - 280}" y="${h * 0.14}" width="560" height="${h * 0.7}" rx="14" fill="#eef3ee"/>` +
        mesh(cx - 280, h * 0.14, 560, h * 0.7, '#2e6b52') +
        folds(cx - 130, h * 0.1, 250, h * 0.78, 4, BRAND.cream, BRAND.sand) +
        folds(cx + 50, h * 0.1, 250, h * 0.78, 4, BRAND.white, BRAND.tealLight)
      );
  }
}

/** Generates an SVG data-URI illustration of the given kind and format. */
export function curtainSvg(kind: CurtainKind, format: Format = 'card'): string {
  const { w, h } = SIZES[format];
  return svg(kind, `0 0 ${w} ${h}`, kindBody(kind, w, h), BACKGROUNDS[kind]);
}

/** Generates a soft abstract backdrop for hero slides / promo banners. */
export function backdropSvg(
  format: Format,
  theme: 'teal' | 'cream' | 'gold' | 'sky',
): string {
  const { w, h } = SIZES[format];
  const themes: Record<string, [string, string]> = {
    teal: ['#1a5957', '#2b8b85'],
    cream: ['#f5efe6', '#e8dcc8'],
    gold: ['#bd8627', '#e5b458'],
    sky: ['#dceee9', '#f4efe4'],
  };
  const [c1, c2] = themes[theme];
  const body =
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>` +
    `</linearGradient></defs>` +
    `<rect width="100%" height="100%" fill="url(#g)"/>` +
    `<circle cx="85%" cy="20%" r="180" fill="rgba(255,255,255,0.10)"/>` +
    `<circle cx="12%" cy="82%" r="220" fill="rgba(255,255,255,0.07)"/>`;
  return svg(`backdrop-${theme}`, `0 0 ${w} ${h}`, body, c1);
}
