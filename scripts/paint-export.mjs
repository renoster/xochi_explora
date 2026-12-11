// Turns the chosen paintings (made with scripts/ai-paint.mjs, see docs/ai-art.md) into app files.
// Run on the PC:  node scripts/paint-export.mjs      (reads art-src/painted.json)
//
//   art-src/painted.json  { "regions": { "<id>": { "src": "<scene PNG>", "place": { "<species>": { x, y, scale } }, "flyers": [...] } },
//                           "species": { "<id>": { "src": "<cutout PNG>", "height": <art units>, "flip"?: true,
//                                                  "center"?: true, "sink"?: <units below the ground>, "shadow"?: true } } }
//                         flyers: { "src": "<cutout PNG>", "w": <scene units>, "path": [[x, y], ...], "dur": s, "delay"?: s }
//   -> public/art/<region>.webp      scene, 2400 x 1500 (iPad retina)
//   -> public/art/<species>.webp     cut-out, longest side 768 px, transparent around it
//   -> public/art/fly-<n>.webp       flyers, 160 px
//   -> public/art/<region>-winter.webp, <region>-2-winter.webp   season scenes ("winter", "winter2")
//   -> content/painted.json          what src/species/painted.ts reads
//
// Cut-outs are cleaned first: white left over from the paper background where it touches the outside
// is made transparent (white inside the animal, like a kingfisher's neck patch, stays).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { clean } from './paint-clean.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => join(root, ...p);
const recipe = JSON.parse(await readFile(P('art-src/painted.json'), 'utf8'));
await mkdir(P('public/art'), { recursive: true });

const out = { _comment: 'Written by scripts/paint-export.mjs from art-src/painted.json. Do not edit.', regions: {}, species: {} };

for (const [id, s] of Object.entries(recipe.species ?? {})) {
  const pic = await clean(s.src, s.flip);
  const { width, height } = await sharp(pic).metadata();
  const file = `art/${id}.webp`;
  await sharp(pic).resize(768, 768, { fit: 'inside' }).webp({ quality: 84, alphaQuality: 90 }).toFile(P('public', file));
  const h = s.height;
  const w = Math.round((h * width) / height);
  const sink = s.sink ?? 0;
  const top = s.center ? -Math.round(h / 2) : -h + sink;
  out.species[id] = { src: file, box: [-Math.round(w / 2), top, w, h], ...(s.shadow ? { shadow: true } : {}) };
  console.log(`🖼  ${id}: ${width}x${height} -> box ${out.species[id].box.join(' ')}`);
}

for (const [id, r] of Object.entries(recipe.regions ?? {})) {
  const file = `art/${id}.webp`;
  await sharp(r.src).resize(2400, 1500, { fit: 'cover' }).webp({ quality: 80 }).toFile(P('public', file));
  // Season scenes (src/core/season.ts names them): the winter pictures of both screens.
  for (const [k, name] of [['winter', `${id}-winter`], ['winter2', `${id}-2-winter`]])
    if (r[k]) await sharp(r[k]).resize(2400, 1500, { fit: 'cover' }).webp({ quality: 80 }).toFile(P('public', `art/${name}.webp`));
  let bg2;
  if (r.src2) {
    bg2 = `art/${id}-2.webp`;
    await sharp(r.src2).resize(2400, 1500, { fit: 'cover' }).webp({ quality: 80 }).toFile(P('public', bg2));
  }
  const flyers = [];
  for (const [n, f] of (r.flyers ?? []).entries()) {
    const src = `art/${id}-fly-${n}.webp`;
    await sharp(await clean(f.src)).resize(160, 160, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp({ quality: 84 }).toFile(P('public', src));
    flyers.push({ ...f, src });
  }
  out.regions[id] = { bg: file, ...(bg2 ? { bg2 } : {}), place: r.place, ...(flyers.length ? { flyers } : {}) };
  console.log(`🏞  ${id}: ${Object.keys(r.place).length} places, ${flyers.length} flyers`);
}

// Species with "drawn": true have no hand-drawn SVG: the simple "Zeichnungen" look shows their painting too (src/species/art/drawn.json).
const drawnFile = P('src/species/art/drawn.json');
const drawnJson = JSON.parse(await readFile(drawnFile, 'utf8'));
for (const [id, s] of Object.entries(recipe.species ?? {})) if (s.drawn) drawnJson[id] = { src: out.species[id].src, box: out.species[id].box };
await writeFile(drawnFile, JSON.stringify(drawnJson, null, 2) + '\n');

await writeFile(P('content/painted.json'), JSON.stringify(out, null, 2) + '\n');
console.log('-> content/painted.json');
