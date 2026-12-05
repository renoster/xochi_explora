// Turns the painted Xochi (docs/ai-art.md) into layers the app animates (src/ui/XochiPainted.svelte).
// Run on the PC:  node scripts/xochi-export.mjs      (reads art-src/xochi.json)
//
//   art-src/xochi.json  { "base": "<cut-out PNG>", "eyes": "<same picture, eyes closed>", "mouth": "<same picture, mouth open>",
//                         "head": [cx, cy, rx, ry],            the head, drawn over the gills' roots
//                         "eyesAt": [[x, y], ...], "eyeR": r,  where the closed eyes are taken from
//                         "mouthAt": [cx, cy, rx, ry],
//                         "gills": { "l": { "box": [x0, y0, x1, y1], "pivot": [x, y] }, "r": {...} } }
//                       all in pixels of the 1024 x 1024 paintings
//   -> public/art/xochi-{body,gill-l,gill-r,eyes,mouth}.webp   the same size, stacked on top of each other
//   -> content/xochi.json                                      size and the gills' pivots in %
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { clean } from './paint-clean.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => join(root, ...p);
const r = JSON.parse(await readFile(P('art-src/xochi.json'), 'utf8'));
const OUT_W = 640;

const base = await sharp(await clean(r.base, false, false)).raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = base.info;
const px = base.data;

// the picture's box, with a little room
let x0 = W, y0 = H, x1 = 0, y1 = 0;
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++)
    if (px[(y * W + x) * 4 + 3] > 0) {
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
const pad = 10;
x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
const box = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };

const [hx, hy, hrx, hry] = r.head;
const inHead = (x, y, k) => ((x - hx) / (hrx * k)) ** 2 + ((y - hy) / (hry * k)) ** 2 <= 1;
const inBox = (x, y, b) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];

/** A copy of the base whose alpha is multiplied by keep(x, y) (0..1). */
function layer(keep, src = px) {
  const d = Buffer.from(src);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      d[i + 3] = Math.round(px[i + 3] * keep(x, y));
    }
  return d;
}
const gl = r.gills.l.box, gr = r.gills.r.box;
const isGill = (x, y, k) => !inHead(x, y, k) && (inBox(x, y, gl) || inBox(x, y, gr));

/** Soft-edged white shapes as a 0..1 lookup. */
async function softMask(shapes, blur) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#000"/>${shapes}</svg>`;
  const m = await sharp(Buffer.from(svg)).blur(blur).extractChannel(0).raw().toBuffer();
  return (x, y) => m[y * W + x] / 255;
}
async function rgbaOf(file) {
  const d = await sharp(file).removeAlpha().ensureAlpha().raw().toBuffer();
  return d;
}

const eyeMask = await softMask(r.eyesAt.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r.eyeR}" fill="#fff"/>`).join(''), 4);
const [mx, my, mrx, mry] = r.mouthAt;
const mouthMask = await softMask(`<ellipse cx="${mx}" cy="${my}" rx="${mrx}" ry="${mry}" fill="#fff"/>`, 5);

const layers = {
  body: layer((x, y) => (isGill(x, y, 1) ? 0 : 1)),
  'gill-l': layer((x, y) => (!inHead(x, y, 0.93) && inBox(x, y, gl) ? 1 : 0)),
  'gill-r': layer((x, y) => (!inHead(x, y, 0.93) && inBox(x, y, gr) ? 1 : 0)),
  eyes: layer(eyeMask, await rgbaOf(r.eyes)),
  mouth: layer(mouthMask, await rgbaOf(r.mouth))
};
const outH = Math.round((OUT_W * box.height) / box.width);
for (const [name, d] of Object.entries(layers)) {
  await sharp(d, { raw: { width: W, height: H, channels: 4 } })
    .extract(box)
    .resize(OUT_W, outH)
    .webp({ quality: 86, alphaQuality: 90 })
    .toFile(P('public/art', `xochi-${name}.webp`));
}
const pct = ([x, y]) => [+(((x - box.left) / box.width) * 100).toFixed(1), +(((y - box.top) / box.height) * 100).toFixed(1)];
const meta = {
  _comment: 'Written by scripts/xochi-export.mjs from art-src/xochi.json. Do not edit.',
  w: OUT_W,
  h: outH,
  pivotL: pct(r.gills.l.pivot),
  pivotR: pct(r.gills.r.pivot)
};
await writeFile(P('content/xochi.json'), JSON.stringify(meta, null, 2) + '\n');
console.log(`Xochi: ${OUT_W} x ${outH}, pivots ${meta.pivotL} / ${meta.pivotR}`);
