// Generates Xochi's voice lines as MP3 files with Azure AI Speech (run on the PC, never at play time).
//
//   npm run voice:list      list available de-DE / es-MX voices (+ styles)
//   npm run voice:samples   build public/voice-samples/ (comparison page, not part of the offline app)
//   npm run voice           generate every spoken line -> public/audio/voice/<lang>/<key>.mp3
//   npm run voice -- --force  regenerate everything
//
// Needs .env.local (never committed):  AZURE_SPEECH_KEY=...   AZURE_SPEECH_REGION=westeurope
// Inputs: content/lines/*.json, content/species/*.json (kid.*, facts), content/regions/*.json (lines),
//         content/voice/{config,lexicon}.json
// Outputs: public/audio/voice/**, content/voice-manifest.json (used by the app), scripts/voice-cache.json
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['de', 'es'];
const P = (...p) => join(root, ...p);

try {
  process.loadEnvFile(P('.env.local'));
} catch {
  /* handled below */
}
const KEY = process.env.AZURE_SPEECH_KEY;
const REGION = process.env.AZURE_SPEECH_REGION;
if (!KEY || !REGION) {
  console.error('Missing AZURE_SPEECH_KEY / AZURE_SPEECH_REGION. Put them in .env.local (see README).');
  process.exit(1);
}

const mode = process.argv[2] ?? 'all';
const force = process.argv.includes('--force');

const readJson = async (file, fallback) => {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (e) {
    if (fallback !== undefined) return fallback;
    throw e;
  }
};
const writeJson = (file, data) => writeFile(file, JSON.stringify(data, null, 2) + '\n');

const config = await readJson(P('content', 'voice', 'config.json'));
const lexicon = await readJson(P('content', 'voice', 'lexicon.json'));

// ---------- Azure REST ----------
const ttsBase = `https://${REGION}.tts.speech.microsoft.com/cognitiveservices`;
let lastCall = 0;
const MIN_GAP_MS = 3200; // free tier (F0) allows ~20 requests per minute

async function azure(path, init = {}) {
  for (let attempt = 1; ; attempt++) {
    const wait = lastCall + MIN_GAP_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastCall = Date.now();
    const res = await fetch(`${ttsBase}${path}`, {
      ...init,
      headers: { 'Ocp-Apim-Subscription-Key': KEY, 'User-Agent': 'xochi-explora-voicegen', ...(init.headers ?? {}) }
    });
    if (res.ok) return res;
    if (res.status === 429 && attempt < 6) {
      const s = Number(res.headers.get('retry-after')) || 10;
      console.log(`  rate limited, waiting ${s}s…`);
      await new Promise((r) => setTimeout(r, s * 1000));
      continue;
    }
    throw new Error(`Azure ${res.status} ${res.statusText}: ${(await res.text()).slice(0, 300)}`);
  }
}

const listVoices = async () => (await azure('/voices/list')).json();

async function synth(xml) {
  const res = await azure('/v1', {
    method: 'POST',
    headers: { 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': config.outputFormat },
    body: xml
  });
  return Buffer.from(await res.arrayBuffer());
}

// ---------- SSML ----------
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function applyLexicon(text, lang) {
  // Escape first, then wrap known words (entries are tried longest-first by file order).
  let out = esc(text);
  for (const e of lexicon[lang] ?? []) {
    const re = new RegExp(`(?<![\\p{L}>])${e.word}(?![\\p{L}<])`, 'gu');
    out = out.replace(re, () =>
      e.ipa ? `<phoneme alphabet="ipa" ph="${esc(e.ipa)}">${e.word}</phoneme>` : `<sub alias="${esc(e.alias)}">${e.word}</sub>`
    );
  }
  return out;
}

function ssml(v, text, lang) {
  const locale = v.voice.split('-').slice(0, 2).join('-');
  let inner = `<prosody rate="${v.rate ?? '0%'}" pitch="${v.pitch ?? '+0%'}">${applyLexicon(text, lang)}</prosody>`;
  if (v.langTag) inner = `<lang xml:lang="${v.langTag}">${inner}</lang>`;
  if (v.style) inner = `<mstts:express-as style="${v.style}">${inner}</mstts:express-as>`;
  return (
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="${locale}">` +
    `<voice name="${v.voice}">${inner}</voice></speak>`
  );
}

// ---------- collect spoken lines ----------
async function collectLines() {
  const out = [];
  const add = (key, bi) => {
    for (const lang of LANGS) if (bi?.[lang]) out.push({ id: `${lang}/${key}`, lang, key, text: bi[lang] });
  };
  for (const f of await readdir(P('content', 'lines'))) {
    if (!f.endsWith('.json')) continue;
    const prefix = basename(f, '.json');
    for (const [name, bi] of Object.entries(await readJson(P('content', 'lines', f)))) add(`${prefix}.${name}`, bi);
  }
  for (const f of await readdir(P('content', 'species'))) {
    if (!f.endsWith('.json')) continue;
    const s = await readJson(P('content', 'species', f));
    for (const [name, bi] of Object.entries(s.kid ?? {})) add(`${s.id}.${name}`, bi);
    for (const fact of s.facts ?? []) add(fact.key, fact);
  }
  for (const f of await readdir(P('content', 'regions'))) {
    if (!f.endsWith('.json')) continue;
    const r = await readJson(P('content', 'regions', f));
    for (const [name, bi] of Object.entries(r.lines ?? {})) add(`${r.id}.${name}`, bi);
  }
  return out;
}

// ---------- modes ----------
async function cmdVoices() {
  const voices = await listVoices();
  for (const v of voices.filter((v) => ['de-DE', 'es-MX'].includes(v.Locale) || /Multilingual/.test(v.ShortName))) {
    const tags = [v.Gender, v.VoiceType, ...(v.StyleList ?? []).slice(0, 6)].join(', ');
    console.log(`${v.ShortName.padEnd(44)} ${tags}`);
  }
}

async function cmdSamples() {
  const voices = new Map((await listVoices()).map((v) => [v.ShortName, v]));
  const dir = P('public', 'voice-samples');
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const cards = { de: [], es: [] };
  for (const lang of LANGS) {
    for (const c of config.samples.candidates[lang]) {
      const info = voices.get(c.voice);
      if (!info) {
        console.log(`  (skip ${c.voice}: not available in ${REGION})`);
        continue;
      }
      const variants = [null, ...((info.StyleList ?? []).includes('cheerful') ? ['cheerful'] : [])];
      for (const style of variants) {
        const v = { ...c, style, rate: config[lang].rate, pitch: config[lang].pitch };
        const file = `${lang}-${c.voice.replace(/[^A-Za-z0-9-]/g, "_")}${style ? "-" + style : ""}.mp3`;
        process.stdout.write(`  ${file} … `);
        try {
          await writeFile(join(dir, file), await synth(ssml(v, config.samples.text[lang], lang)));
          console.log('ok');
        } catch (e) {
          console.log(`FAILED (${e.message.slice(0, 120)})`);
          continue;
        }
        cards[lang].push({ file, name: info.LocalName ?? info.DisplayName, voice: c.voice, style, note: c.note ?? '' });
      }
    }
  }
  await writeFile(join(dir, 'index.html'), samplePage(cards));
  console.log(`\nSample page: public/voice-samples/index.html (${cards.de.length + cards.es.length} samples)`);
}

function samplePage(cards) {
  const section = (lang, title) =>
    `<h2>${title}</h2>` +
    cards[lang]
      .map(
        (c, i) => `<button onclick="play('${c.file}', this)"><b>${lang.toUpperCase()}-${i + 1}</b> ${esc(c.name)}${c.style ? ' · ' + c.style : ''}<small>${esc(c.voice)}${c.note ? ' — ' + esc(c.note) : ''}</small></button>`
      )
      .join('');
  return `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Xochi – Stimmen-Vergleich</title><style>
body{font-family:ui-rounded,system-ui,sans-serif;background:#2bb5b8;margin:0;padding:24px;color:#22343a}
main{max-width:900px;margin:auto;background:#fffdf7;border-radius:24px;padding:20px 24px}
h1{margin:0 0 4px}h2{color:#1d8fa3;margin:24px 0 8px}
button{display:block;width:100%;text-align:left;font:inherit;font-size:19px;padding:14px 16px;margin:8px 0;border-radius:14px;border:2px solid #cfe3e4;background:#fff}
button.on{border-color:#2bb5b8;background:#e6f7f6}small{display:block;color:#5c7378;font-size:14px;margin-top:4px}
p{color:#5c7378}</style></head><body><main>
<h1>Welche Stimme passt zu Xochi?</h1><p>Antippen zum Anhören. Merkt euch die Nummer (z. B. DE-2, ES-3) eurer Lieblingsstimme pro Sprache.</p>
${section('de', '🇩🇪 Deutsch')}${section('es', '🇲🇽 Español')}
</main><script>const a=new Audio();function play(f,b){document.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');a.src=f;a.play();}</script></body></html>`;
}

async function cmdAll() {
  for (const lang of LANGS) {
    if (!config[lang].voice) {
      console.error(`No voice chosen for "${lang}" in content/voice/config.json. Compare samples first (npm run voice:samples).`);
      process.exit(1);
    }
  }
  const lines = await collectLines();
  const manifestFile = P('content', 'voice-manifest.json');
  const cacheFile = P('scripts', 'voice-cache.json');
  const manifest = await readJson(manifestFile, {});
  const cache = await readJson(cacheFile, {});
  let made = 0;
  let kept = 0;
  const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
  const save = async () => {
    await writeJson(manifestFile, sorted(manifest));
    await writeJson(cacheFile, sorted(cache));
  };

  for (const l of lines) {
    const v = config[l.lang];
    const xml = ssml(v, l.text, l.lang);
    const hash = createHash('sha1').update(xml + config.outputFormat).digest('hex').slice(0, 16);
    const rel = `audio/voice/${l.lang}/${l.key}.mp3`;
    if (!force && cache[l.id] === hash && existsSync(P('public', rel))) {
      kept++;
      continue;
    }
    process.stdout.write(`  ${l.id} … `);
    await mkdir(dirname(P('public', rel)), { recursive: true });
    await writeFile(P('public', rel), await synth(xml));
    manifest[l.id] = rel;
    cache[l.id] = hash;
    made++;
    console.log('ok');
    if (made % 10 === 0) await save(); // keep progress if the run is interrupted
  }

  // Remove generated files whose line no longer exists (family recordings are never in the cache).
  const current = new Set(lines.map((l) => l.id));
  for (const id of Object.keys(cache)) {
    if (current.has(id)) continue;
    await rm(P('public', manifest[id] ?? ''), { force: true });
    delete manifest[id];
    delete cache[id];
    console.log(`  removed ${id}`);
  }

  await save();
  console.log(`\nVoice lines: ${made} generated, ${kept} unchanged, ${lines.length} total.`);
}

const commands = { voices: cmdVoices, samples: cmdSamples, all: cmdAll };
if (!commands[mode]) {
  console.error(`Unknown mode "${mode}". Use: voices | samples | all`);
  process.exit(1);
}
await commands[mode]();
