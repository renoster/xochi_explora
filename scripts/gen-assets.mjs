// Generates the M0 placeholder assets into public/:
//  - app icons (PNG) rendered from scripts/icon.svg via sharp
//  - small synthesized sound effects (WAV) so the spike can test offline
//    audio-file playback without third-party recordings.
// Run: npm run assets   (outputs are committed, so builds don't need this)
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');

// ---------- icons ----------
const iconSvg = await readFile(join(root, 'scripts', 'icon.svg'));
await mkdir(join(pub, 'icons'), { recursive: true });
const sizes = [
  ['apple-touch-icon-180.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['icon-512-maskable.png', 512]
];
for (const [name, size] of sizes) {
  await sharp(iconSvg, { density: 300 }).resize(size, size).png().toFile(join(pub, 'icons', name));
}
await copyFile(join(root, 'scripts', 'icon.svg'), join(pub, 'favicon.svg'));

// ---------- sounds ----------
const RATE = 44100;

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVE', 8);
  h.write('fmt ', 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); // PCM
  h.writeUInt16LE(1, 22); // mono
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

/** Frequency-swept tone with a soft attack/decay envelope. */
function sweep(out, start, dur, f0, f1, gain) {
  let phase = 0;
  const n = Math.floor(dur * RATE);
  const s0 = Math.floor(start * RATE);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const f = f0 + (f1 - f0) * t;
    phase += (2 * Math.PI * f) / RATE;
    const env = Math.min(1, i / (0.006 * RATE)) * Math.pow(1 - t, 1.5);
    out[s0 + i] += gain * env * (Math.sin(phase) + 0.25 * Math.sin(2 * phase));
  }
}

// Kingfisher-like call: sharp, high "tsiii-tsiii-tsiii" whistles.
const chirp = new Float32Array(Math.floor(0.75 * RATE));
for (let k = 0; k < 3; k++) sweep(chirp, 0.02 + k * 0.24, 0.15, 6400, 5500, 0.45);

// Splash: a low "plop" followed by decaying, softened noise.
const splash = new Float32Array(Math.floor(0.6 * RATE));
sweep(splash, 0, 0.09, 320, 110, 0.6);
let lp = 0;
for (let i = 0; i < splash.length; i++) {
  const t = i / splash.length;
  lp += 0.18 * ((Math.random() * 2 - 1) - lp);
  splash[i] += 0.55 * lp * Math.exp(-6 * t) * Math.min(1, i / (0.01 * RATE));
}

// Pop: friendly UI feedback (Xochi tap).
const pop = new Float32Array(Math.floor(0.14 * RATE));
sweep(pop, 0, 0.12, 520, 980, 0.5);

await mkdir(join(pub, 'audio', 'sfx'), { recursive: true });
await writeFile(join(pub, 'audio', 'sfx', 'eisvogel-chirp.wav'), wav(chirp));
await writeFile(join(pub, 'audio', 'sfx', 'splash.wav'), wav(splash));
await writeFile(join(pub, 'audio', 'sfx', 'pop.wav'), wav(pop));

console.log('Assets generated in public/');
