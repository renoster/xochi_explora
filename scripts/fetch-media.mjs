// Downloads the real photos and animal recordings listed in content/media-sources.json from
// Wikimedia Commons, checks each license, and writes the files and their credits.
// Run on the PC (never at play time):  npm run media      (add --force to download again)
// npm run media also runs scripts/cut-calls.py (Python 3 with: pip install soundfile numpy).
//
//   content/media-sources.json   { "<speciesId>": { "photo": { "file": "File:…", "crop"?: [left, top, width, height] (0–1), "author"?: "…" },
//                                                   "call":  { "file": "File:…", "start": s, "end": s } } }
//   -> public/photos/<id>.webp        (square, 800 px)
//   -> .media-cache/<id>.<ext>        (original recording; scripts/cut-calls.py makes public/audio/calls/<id>.mp3)
//   -> content/media.json             { "<id>": { photo, photoCredit, call, callCredit } }, merged into
//                                     the species data by src/core/content.ts
//
// Only licenses that allow this use without "share alike" or "non-commercial" strings are accepted:
// CC0, public domain, CC BY. Anything else stops the script.
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => join(root, ...p);
const force = process.argv.includes('--force');
const UA = { 'User-Agent': 'XochiExploraBuild/0.1 (offline kids app asset script)' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, as = 'json') {
  for (let i = 0; i < 8; i++) {
    const r = await fetch(url, { headers: UA });
    if (r.ok) return as === 'json' ? r.json() : Buffer.from(await r.arrayBuffer());
    if (r.status !== 429 && r.status < 500) throw new Error(`${r.status} ${url}`);
    await sleep(4000 * (i + 1)); // Wikimedia rate limit
  }
  throw new Error(`gave up: ${url}`);
}

const api = (params) =>
  get('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ format: 'json', ...params }));

const strip = (h) =>
  (h ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

function licenseOk(name) {
  const n = (name ?? '').toLowerCase();
  if (/\b(sa|nc|nd)\b|share.?alike|non.?commercial|no.?deriv/.test(n)) return false;
  return /^cc0|public domain|^pd|^cc by \d|^cc-by-\d/.test(n);
}

async function fileInfo(title) {
  const r = await api({
    action: 'query',
    prop: 'imageinfo',
    titles: title,
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: 1280 // a standard thumbnail size: originals are rate-limited much harder
  });
  const page = Object.values(r.query.pages)[0];
  const ii = page.imageinfo?.[0];
  if (!ii) throw new Error(`not found on Commons: ${title}`);
  const m = ii.extmetadata ?? {};
  const license = m.LicenseShortName?.value ?? '';
  if (!licenseOk(license)) throw new Error(`license not allowed (${license}): ${title}`);
  return {
    ii,
    credit: {
      author: strip(m.Artist?.value) || 'unknown',
      license,
      licenseUrl: m.LicenseUrl?.value ?? null,
      source: ii.descriptionurl,
      title: page.title.replace(/^File:/, '')
    }
  };
}

// ---------- main ----------
const sources = JSON.parse(await readFile(P('content/media-sources.json'), 'utf8'));
await mkdir(P('public/photos'), { recursive: true });
await mkdir(P('.media-cache'), { recursive: true });

const media = {};
for (const [id, src] of Object.entries(sources)) {
  if (id.startsWith('_')) continue;
  if (!existsSync(P('content/species', `${id}.json`))) throw new Error(`unknown species: ${id}`);
  const sp = { media: (media[id] = {}) };

  if (src.photo) {
    const out = `photos/${id}.webp`;
    const { ii, credit } = await fileInfo(src.photo.file);
    if (force || !existsSync(P('public', out))) {
      // Images smaller than the thumbnail width come back as the original, which is rate-limited:
      // ask the thumbnail server for the same size instead.
      const orig = ii.url.split('?')[0];
      const name = orig.split('/').pop();
      const thumb =
        ii.thumburl && !ii.thumburl.includes('thumbnail_unscaled')
          ? ii.thumburl
          : orig.replace('/commons/', '/commons/thumb/') + `/${ii.width}px-${name}`;
      const img = sharp(await get(thumb, 'buffer')).rotate();
      const { width, height } = await img.metadata();
      let pipe = img;
      if (src.photo.crop) {
        const [l, t, w, h] = src.photo.crop;
        pipe = pipe.extract({
          left: Math.round(l * width),
          top: Math.round(t * height),
          width: Math.round(w * width),
          height: Math.round(h * height)
        });
      }
      await pipe
        .resize(800, 800, { fit: 'cover', position: sharp.strategy.attention })
        .webp({ quality: 78 })
        .toFile(P('public', out));
      console.log(`📷 ${id}: ${credit.title} (${credit.license})`);
    }
    sp.media.photo = out;
    if (src.photo.author) credit.author = src.photo.author;
    sp.media.photoCredit = { ...credit, changes: src.photo.crop ? 'cropped, resized' : 'cropped to a square, resized' };
  }

  if (src.call) {
    const { ii, credit } = await fileInfo(src.call.file);
    const ext = ii.url.split('.').pop().toLowerCase();
    const raw = P('.media-cache', `${id}.${ext}`);
    if (force || !existsSync(raw)) {
      await writeFile(raw, await get(ii.url, 'buffer'));
      console.log(`🔊 ${id}: ${credit.title} (${credit.license})`);
    }
    sp.media.call = `audio/calls/${id}.mp3`; // cut by scripts/cut-calls.py
    sp.media.callCredit = { ...credit, changes: 'excerpt, fade in/out, volume normalized, converted to MP3' };
  }

  await sleep(1500);
}
await writeFile(P('content/media.json'), JSON.stringify(media, null, 2) + '\n');
console.log(`done: ${Object.keys(media).length} species -> content/media.json`);
