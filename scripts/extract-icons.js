// Extracts only the icons the MadWin storefront uses from the installed
// `lucide` package and writes a self-contained TS registry.
//
// Run after adding a new icon to the app:
//   node scripts/extract-icons.js
const fs = require('fs');
const path = require('path');

const project = path.resolve(__dirname, '..');
const iconsDir = path.join(project, 'node_modules', 'lucide', 'dist', 'esm', 'icons');

// Logical name -> lucide icon file (kebab-case, as shipped by the package).
// Lucide 1.91 dropped brand glyphs (Instagram) and "trash-2", so the
// registry substitutes the closest available artwork.
const needed = {
  cart: 'shopping-bag',
  search: 'search',
  user: 'user',
  menu: 'menu',
  close: 'x',
  eye: 'eye',
  'eye-off': 'eye-off',
  'chevron-left': 'chevron-left',
  'chevron-right': 'chevron-right',
  'chevron-down': 'chevron-down',
  plus: 'plus',
  minus: 'minus',
  trash: 'trash',
  phone: 'phone',
  pin: 'map-pin',
  clock: 'clock',
  instagram: 'camera',
  telegram: 'send',
  mail: 'mail',
  shield: 'shield-check',
  truck: 'truck',
  support: 'headphones',
  card: 'credit-card',
  login: 'log-in',
  register: 'user-plus',
  back: 'arrow-left',
  check: 'check',
  star: 'star',
};

/** Scans a balanced array literal starting at the given open bracket. */
function scanArray(src, open) {
  let depth = 0;
  let inStr = false;
  let quote = '';
  for (let i = open; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (ch === '\\') { i++; continue; }
      if (ch === quote) inStr = false;
      continue;
    }
    if (ch === '"' || ch === "'") { inStr = true; quote = ch; continue; }
    if (ch === '[') depth++;
    if (ch === ']') {
      depth--;
      if (depth === 0) return src.slice(open, i + 1);
    }
  }
  throw new Error('unbalanced array');
}

// Turns the icon node array into the inner SVG markup Angular will inject.
function toInnerSvg(nodeLiteral) {
  const nodes = eval('(' + nodeLiteral + ')');
  return nodes
    .map(([tag, attrs]) => {
      const entries = Object.entries(attrs)
        .map(([k, v]) => `${k}="${v}"`)
        .join(' ');
      return `<${tag} ${entries}/>`;
    })
    .join('');
}

const lines = [];
const missing = [];
for (const [alias, file] of Object.entries(needed)) {
  const p = path.join(iconsDir, `${file}.mjs`);
  if (!fs.existsSync(p)) { missing.push(file); continue; }
  const src = fs.readFileSync(p, 'utf8');
  const marker = src.indexOf('=');
  const open = src.indexOf('[', marker);
  try {
    const literal = scanArray(src, open);
    lines.push(`  '${alias}': '${toInnerSvg(literal)}',`);
  } catch (e) {
    missing.push(file + '(parse)');
  }
}

if (missing.length) {
  console.log('MISSING:', missing.join(', '));
  process.exit(1);
}

const banner = `/**
 * Icon registry — the only Lucide glyphs the storefront uses.
 *
 * Artwork is (c) Lucide Contributors, licensed ISC. Extracted from the
 * \`lucide\` npm package (v1.91.0) by \`scripts/extract-icons.js\`, so the app
 * carries a few dozen icons instead of resolving the full package.
 * Lucide 1.91 no longer ships brand glyphs; \`instagram\` uses the camera
 * glyph as a stand-in.
 */
`;

const out = `${banner}/** Inner SVG markup per icon, keyed by logical name. */
export const ICON_PATHS: Record<string, string> = {
${lines.join('\n')}
};
`;

const target = path.join(
  project,
  'src', 'app', 'shared', 'components', 'icon', 'icon-paths.ts',
);
fs.writeFileSync(target, out, 'utf8');
console.log('WROTE', path.relative(project, target), 'bytes=', out.length);
