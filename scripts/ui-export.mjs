// Turns the chosen paintings for the app's interface (docs/ai-art.md) into app files.
// Run on the PC:  node scripts/ui-export.mjs      (reads art-src/ui.json)
//
//   art-src/ui.json  { "icons": { "<name>": "<cut-out PNG>" or { "src", "crop": [x, y, w, h], "keep": true } }, "homes": {...}, "isles": {...},
//                      "bg": { "<name>": "<PNG>" } }
//                    keep: the PNG is already cut out, do not turn its paper-white edge transparent
//   -> public/art/ui/<group>-<name>.webp   icons 256 px, homes 360 px, isles 720 px, pics 512 px (transparent around),
//                                          backgrounds 2048 x 1280
//   -> content/ui.json                     what src/ui/Icon.svelte and the screens read
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { clean } from './paint-clean.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => join(root, ...p);
const recipe = JSON.parse(await readFile(P('art-src/ui.json'), 'utf8'));
await mkdir(P('public/art/ui'), { recursive: true });

// pics: bigger pictures that fill a game card (the Maya word and cacao games)
const size = { icons: 256, homes: 360, isles: 720, pics: 512 };
const out = { _comment: 'Written by scripts/ui-export.mjs from art-src/ui.json. Do not edit.', icons: {}, homes: {}, isles: {}, pics: {}, bg: {} };
const clear = { r: 0, g: 0, b: 0, alpha: 0 };

for (const [group, px] of Object.entries(size)) {
  for (const [name, v] of Object.entries(recipe[group] ?? {})) {
    const file = `art/ui/${group}-${name}.webp`;
    const { src, crop, keep } = typeof v === 'string' ? { src: v } : v;
    const input = crop ? await sharp(src).extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] }).png().toBuffer() : src;
    await sharp(keep ? await sharp(input).trim({ threshold: 0 }).png().toBuffer() : await clean(input)).resize(px, px, { fit: 'contain', background: clear }).webp({ quality: 84, alphaQuality: 90 }).toFile(P('public', file));
    out[group][name] = file;
  }
}
for (const [name, src] of Object.entries(recipe.bg ?? {})) {
  const file = `art/ui/bg-${name}.webp`;
  await sharp(src).resize(2048, 1280, { fit: 'cover' }).webp({ quality: 76 }).toFile(P('public', file));
  out.bg[name] = file;
}
await writeFile(P('content/ui.json'), JSON.stringify(out, null, 2) + '\n');
console.log(Object.entries(out).filter(([k]) => k !== '_comment').map(([k, v]) => `${k}: ${Object.keys(v).length}`).join(', '));
