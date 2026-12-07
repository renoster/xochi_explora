// Downloads the real photos and animal recordings listed in content/media-sources.json from
// Wikimedia Commons, xeno-canto and iNaturalist, checks each license, and writes the files and their credits.
// Run on the PC (never at play time):  npm run media      (add --force to download again)
// npm run media also runs scripts/cut-calls.py (Python 3 with: pip install soundfile numpy).
//
//   content/media-sources.json   { "<speciesId>": { "photo": { "file": "File:…", "crop"?: [left, top, width, height] (0–1), "author"?: "…" },
//                                                   "call":  { "file": "File:…" | "xc": <xeno-canto nr> | "inat": <sound id>, "obs": <observation id>,
//                                                              "start": s, "end": s } } }
//   -> public/photos/<id>.webp        (the photo's own shape, longest side at most 1280 px; big photo pop-up)
//   -> public/photos/thumb/<id>.webp  (square, 400 px; journal stickers and small icons)
//   -> .media-cache/<id>.<ext>        (original recording; scripts/cut-calls.py makes public/audio/calls/<id>.mp3)
//   -> content/media.json             { "<id>": { photo, photoSize, photoThumb, photoCredit, call, callCredit } }, merged into
//                                     the species data by src/core/content.ts
//
// Photos: only CC0, public domain and CC BY. Recordings (no free ones exist for several species):
// also CC BY-SA and CC BY-NC-SA, which fit this free, non-commercial app; the cut clips are shared
// under the same license (see the credits page). "No derivatives" (ND) is never accepted, since we cut.
// A photo may be CC BY-SA only with "shareAlike": true in media-sources.json (when no free photo exists,
// e.g. Velafrons); the resized photo is then shared under the same license.
// Anything else stops the script.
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

function licenseOk(name, { recording = false, shareAlike = false } = {}) {
  const n = (name ?? '').toLowerCase().replace(/-/g, ' ');
  if (/\bnd\b|no.?deriv/.test(n)) return false;
  if (/\b(sa|nc)\b|share.?alike|non.?commercial/.test(n))
    return (recording && /^cc by (nc )?(sa )?\d/.test(n)) || (shareAlike && /^cc by sa \d/.test(n));
  return /^cc0|public domain|^pd|^cc by \d/.test(n);
}

const ccUrl = (code, v) => `https://creativecommons.org/licenses/${code}/${v}/`;

/** A xeno-canto recording: its page names the recordist and the license. */
async function xenoCanto(nr) {
  const html = (await get(`https://xeno-canto.org/${nr}`, 'buffer')).toString('utf8');
  const [, code, v] = html.match(/creativecommons\.org\/licenses\/([a-z-]+)\/([\d.]+)/) ?? [];
  const license = code ? `CC ${code.toUpperCase()} ${v}` : '';
  if (!licenseOk(license, { recording: true })) throw new Error(`license not allowed (${license}): XC${nr}`);
  return {
    url: `https://xeno-canto.org/${nr}/download`,
    ext: 'mp3',
    credit: {
      author: strip(html.match(/recordist'>([^<]+)</)?.[1]) || 'unknown',
      license,
      licenseUrl: ccUrl(code, v),
      source: `https://xeno-canto.org/${nr}`,
      title: strip(html.match(/<title>([^<]+?)\s*::/)?.[1])
    }
  };
}

/** An iNaturalist sound, found through its observation. */
async function iNaturalist(soundId, obs) {
  const o = (await get(`https://api.inaturalist.org/v1/observations/${obs}`)).results[0];
  const s = o?.sounds?.find((x) => x.id === soundId);
  if (!s?.file_url) throw new Error(`iNaturalist sound ${soundId} not found in observation ${obs}`);
  const code = (s.license_code ?? '').replace(/^cc-/, '');
  const license = code === 'cc0' ? 'CC0' : code ? `CC ${code.toUpperCase()} 4.0` : 'all rights reserved';
  if (!licenseOk(license, { recording: true })) throw new Error(`license not allowed (${license}): iNat sound ${soundId}`);
  const url = s.file_url.split('?')[0];
  return {
    url,
    ext: url.split('.').pop().toLowerCase(),
    credit: {
      author: o.user?.name || o.user?.login || 'unknown',
      license,
      licenseUrl: code === 'cc0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : ccUrl(code, '4.0'),
      source: `https://www.inaturalist.org/observations/${obs}`,
      title: [o.taxon?.name, o.place_guess].filter(Boolean).join(', ')
    }
  };
}

/** Where a recording comes from: Wikimedia Commons, xeno-canto or iNaturalist. */
async function recording(c) {
  if (c.xc) return xenoCanto(c.xc);
  if (c.inat) return iNaturalist(c.inat, c.obs);
  const { ii, credit } = await fileInfo(c.file, { recording: true });
  return { url: ii.url, ext: ii.url.split('?')[0].split('.').pop().toLowerCase(), credit };
}

async function fileInfo(title, opts) {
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
  if (!licenseOk(license, opts)) throw new Error(`license not allowed (${license}): ${title}`);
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
await mkdir(P('public/photos/thumb'), { recursive: true });
await mkdir(P('.media-cache'), { recursive: true });

const media = {};
for (const [id, src] of Object.entries(sources)) {
  if (id.startsWith('_')) continue;
  if (!existsSync(P('content/species', `${id}.json`))) throw new Error(`unknown species: ${id}`);
  const sp = { media: (media[id] = {}) };

  if (src.photo) {
    const out = `photos/${id}.webp`;
    const thumbOut = `photos/thumb/${id}.webp`;
    const { ii, credit } = await fileInfo(src.photo.file, { shareAlike: src.photo.shareAlike });
    if (force || !existsSync(P('public', out)) || !existsSync(P('public', thumbOut))) {
      // Images smaller than the thumbnail width come back as the original, which is rate-limited:
      // ask the thumbnail server for the same size instead.
      const orig = ii.url.split('?')[0];
      const name = orig.split('/').pop();
      const thumb =
        ii.thumburl && !ii.thumburl.includes('thumbnail_unscaled')
          ? ii.thumburl
          : orig.replace('/commons/', '/commons/thumb/') + `/${ii.width}px-${name}`;
      // The thumbnail server sometimes refuses a thumbnail at the original's own width (400): then fetch the original.
      const bytes = await get(thumb, 'buffer').catch((e) => (thumb === ii.thumburl ? Promise.reject(e) : get(orig, 'buffer')));
      const img = sharp(bytes).rotate();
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
      const buf = await pipe.toBuffer();
      await sharp(buf)
        .resize(1280, 1280, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 78 })
        .toFile(P('public', out));
      await sharp(buf)
        .resize(400, 400, { fit: 'cover', position: sharp.strategy.attention })
        .webp({ quality: 78 })
        .toFile(P('public', thumbOut));
      console.log(`📷 ${id}: ${credit.title} (${credit.license})`);
    }
    const { width: pw, height: ph } = await sharp(P('public', out)).metadata();
    sp.media.photo = out;
    sp.media.photoSize = [pw, ph];
    sp.media.photoThumb = thumbOut;
    if (src.photo.author) credit.author = src.photo.author;
    sp.media.photoCredit = {
      ...credit,
      changes: (src.photo.crop ? 'cropped, resized' : 'resized') + '; square crop for small pictures'
    };
  }

  if (src.call) {
    const { url, ext, credit } = await recording(src.call);
    const raw = P('.media-cache', `${id}.${ext}`);
    if (force || !existsSync(raw)) {
      await writeFile(raw, await get(url, 'buffer'));
      console.log(`🔊 ${id}: ${credit.title} (${credit.license})`);
    }
    sp.media.call = `audio/calls/${id}.mp3`; // cut by scripts/cut-calls.py
    sp.media.callCredit = { ...credit, changes: 'excerpt, fade in/out, volume normalized, converted to MP3' };
  }

  await sleep(1500);
}
await writeFile(P('content/media.json'), JSON.stringify(media, null, 2) + '\n');
console.log(`done: ${Object.keys(media).length} species -> content/media.json`);
