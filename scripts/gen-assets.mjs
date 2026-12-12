// Generates the M0 placeholder assets into public/:
//  - app icons (PNG) rendered from scripts/icon.svg via sharp
//  - small synthesized sound effects (WAV) so the spike can test offline
//    audio-file playback without third-party recordings.
// Run: npm run assets   (outputs are committed, so builds don't need this)
//      node scripts/gen-assets.mjs stomp   writes only the named sounds (the others use random noise and would change)
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');

const only = process.argv.slice(2);

// ---------- icons ----------
const iconSvg = await readFile(join(root, 'scripts', 'icon.svg'));
await mkdir(join(pub, 'icons'), { recursive: true });
const sizes = [
  ['apple-touch-icon-180.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['icon-512-maskable.png', 512]
];
for (const [name, size] of only.length ? [] : sizes) {
  await sharp(iconSvg, { density: 300 }).resize(size, size).png().toFile(join(pub, 'icons', name));
}
if (!only.length) await copyFile(join(root, 'scripts', 'icon.svg'), join(pub, 'favicon.svg'));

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

/** Soft bell tone (sine + 2nd partial, exponential decay). */
function bell(out, start, dur, f, gain) {
  const n = Math.floor(dur * RATE);
  const s0 = Math.floor(start * RATE);
  for (let i = 0; i < n && s0 + i < out.length; i++) {
    const t = i / RATE;
    const env = Math.min(1, i / (0.004 * RATE)) * Math.exp(-t * 7);
    out[s0 + i] += gain * env * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t));
  }
}

/** Filtered noise burst with a smooth envelope (attack fraction a). */
function noise(out, start, dur, gain, smooth, a = 0.5) {
  const n = Math.floor(dur * RATE);
  const s0 = Math.floor(start * RATE);
  let v = 0;
  for (let i = 0; i < n && s0 + i < out.length; i++) {
    const t = i / n;
    v += smooth * ((Math.random() * 2 - 1) - v);
    const env = t < a ? t / a : (1 - t) / (1 - a);
    out[s0 + i] += gain * v * Math.sin((env * Math.PI) / 2);
  }
}

// Sparkle: discovery chime (plants, quiet animals).
const sparkle = new Float32Array(Math.floor(0.9 * RATE));
[1047, 1319, 1568, 2093].forEach((f, k) => bell(sparkle, k * 0.07, 0.8, f, 0.22));

// Success: happy arpeggio for the find game.
const success = new Float32Array(Math.floor(1.1 * RATE));
[523, 659, 784, 1047, 1319].forEach((f, k) => bell(success, k * 0.09, 0.9, f, 0.22));

// Gelbbauchunke: soft, melancholic "uh ... uh ... uh".
const unke = new Float32Array(Math.floor(1.5 * RATE));
for (let k = 0; k < 3; k++) {
  const n = Math.floor(0.22 * RATE);
  const s0 = Math.floor((0.05 + k * 0.48) * RATE);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const env = Math.sin(Math.PI * t) ** 1.5;
    const f = 520 - 40 * t;
    unke[s0 + i] += 0.5 * env * (Math.sin((2 * Math.PI * f * i) / RATE) + 0.15 * Math.sin((4 * Math.PI * f * i) / RATE));
  }
}

// Auerhahn: accelerating clicks, the cork-like "plop", then a short whetting hiss.
const auer = new Float32Array(Math.floor(1.8 * RATE));
let tClick = 0.05;
for (let k = 0, gap = 0.22; k < 7; k++, gap *= 0.78) {
  sweep(auer, tClick, 0.02, 2600, 1400, 0.55);
  tClick += gap;
}
sweep(auer, tClick + 0.08, 0.06, 900, 260, 0.8);
noise(auer, tClick + 0.25, 0.7, 0.35, 0.5, 0.2);

// Whoosh: wind for the bearded vulture and Xochi's bubble flight.
const whoosh = new Float32Array(Math.floor(0.9 * RATE));
noise(whoosh, 0, 0.9, 0.7, 0.06, 0.45);

// Bubbles: rising "blub" pops (whale shark, turtle).
const bubbles = new Float32Array(Math.floor(1.0 * RATE));
[0.02, 0.16, 0.27, 0.42, 0.5, 0.66].forEach((t, k) => sweep(bubbles, t, 0.07, 300 + k * 60, 900 + k * 80, 0.45));

// Ocellated turkey: low drumming that speeds up, then a gurgling call.
const gobble = new Float32Array(Math.floor(1.6 * RATE));
let tg = 0.02;
for (let k = 0, gap = 0.2; k < 6; k++, gap *= 0.8) {
  sweep(gobble, tg, 0.08, 140, 110, 0.7);
  tg += gap;
}
for (let k = 0; k < 6; k++) sweep(gobble, tg + 0.1 + k * 0.06, 0.05, 700 - k * 40, 500 - k * 40, 0.4);

// Motmot: deep, owl-like "toh ... toh".
const toh = new Float32Array(Math.floor(1.2 * RATE));
for (let k = 0; k < 2; k++) {
  const n = Math.floor(0.3 * RATE);
  const s0 = Math.floor((0.05 + k * 0.6) * RATE);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const f = 380 - 60 * t;
    toh[s0 + i] += 0.55 * Math.sin(Math.PI * t) * Math.sin((2 * Math.PI * f * i) / RATE);
  }
}

// Flamingo: nasal goose-like honks (square-ish wave).
const honk = new Float32Array(Math.floor(0.9 * RATE));
for (let k = 0; k < 2; k++) {
  const n = Math.floor(0.22 * RATE);
  const s0 = Math.floor((0.03 + k * 0.35) * RATE);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const ph = (2 * Math.PI * (420 - 50 * t) * i) / RATE;
    const v = Math.sin(ph) + 0.45 * Math.sin(3 * ph) + 0.25 * Math.sin(5 * ph);
    honk[s0 + i] += 0.28 * Math.sin(Math.PI * t) * v;
  }
}

// Hummingbird: fast wing hum (amplitude-modulated buzz) plus two tiny chips.
const hum = new Float32Array(Math.floor(1.0 * RATE));
for (let i = 0; i < hum.length; i++) {
  const t = i / hum.length;
  const env = Math.sin(Math.PI * t);
  hum[i] += 0.35 * env * Math.sin((2 * Math.PI * 180 * i) / RATE) * (0.6 + 0.4 * Math.sin((2 * Math.PI * 45 * i) / RATE));
}
sweep(hum, 0.35, 0.04, 7000, 6000, 0.3);
sweep(hum, 0.5, 0.04, 7000, 6000, 0.3);

// Humpback whale: slow, wavering moan rising then falling.
const song = new Float32Array(Math.floor(2.2 * RATE));
{
  let ph = 0;
  for (let i = 0; i < song.length; i++) {
    const t = i / song.length;
    const f = 180 + 260 * Math.sin(Math.PI * t) + 12 * Math.sin(2 * Math.PI * 5 * t);
    ph += (2 * Math.PI * f) / RATE;
    const env = Math.sin(Math.PI * t) ** 0.7;
    song[i] = 0.4 * env * (Math.sin(ph) + 0.3 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph));
  }
}

// Sea lion: two hoarse "ort" barks (harmonic-rich low tone + a little noise).
const bark = new Float32Array(Math.floor(0.9 * RATE));
for (let k = 0; k < 2; k++) {
  const n = Math.floor(0.2 * RATE);
  const s0 = Math.floor((0.03 + k * 0.38) * RATE);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    ph += (2 * Math.PI * (300 - 90 * t)) / RATE;
    const v = Math.sin(ph) + 0.6 * Math.sin(2 * ph) + 0.4 * Math.sin(3 * ph) + 0.25 * Math.sin(5 * ph);
    bark[s0 + i] += 0.24 * Math.sin(Math.PI * Math.min(1, t * 1.4)) * v;
  }
  noise(bark, 0.03 + k * 0.38, 0.18, 0.12, 0.3, 0.2);
}

// Orca: echolocation click train speeding up, then a rising whistle.
const clicks = new Float32Array(Math.floor(1.4 * RATE));
for (let k = 0, t = 0.02, gap = 0.09; k < 10; k++, t += gap, gap *= 0.85) bell(clicks, t, 0.02, 3200, 0.5);
sweep(clicks, 0.75, 0.55, 1800, 3400, 0.3);

// Dinosaur steps (nobody knows their voices): two heavy thuds with a little rumble of dust.
const stomp = new Float32Array(Math.floor(1.3 * RATE));
for (let k = 0; k < 2; k++) {
  sweep(stomp, 0.02 + k * 0.55, 0.32, 190, 70, 0.9); // iPad speakers lose everything below ~100 Hz
  noise(stomp, 0.02 + k * 0.55, 0.45, 0.35, 0.08, 0.1);
}

// Brush: a soft swish of sand (fossil dig).
const brush = new Float32Array(Math.floor(0.32 * RATE));
noise(brush, 0, 0.3, 0.3, 0.55, 0.35);

// Plane: a jet engine humming up and fading away (family flight): a rising low buzz with soft rushing air.
const plane = new Float32Array(Math.floor(1.8 * RATE));
{
  let ph = 0;
  for (let i = 0; i < plane.length; i++) {
    const t = i / plane.length;
    ph += (2 * Math.PI * (150 + 90 * t)) / RATE; // iPad speakers lose everything below ~100 Hz
    const env = Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.8;
    plane[i] = 0.16 * env * (Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph) + 0.15 * Math.sin(5 * ph));
  }
  noise(plane, 0, 1.8, 0.4, 0.12, 0.55);
}

await mkdir(join(pub, 'audio', 'sfx'), { recursive: true });
const sounds = { sparkle, success, unke, auerhuhn: auer, whoosh, bubbles, gobble, toh, honk, hum, song, bark, clicks, stomp, brush, plane, 'eisvogel-chirp': chirp, splash, pop };
for (const [name, data] of Object.entries(sounds)) {
  if (!only.length || only.includes(name)) await writeFile(join(pub, 'audio', 'sfx', `${name}.wav`), wav(data));
}

console.log('Assets generated in public/');
