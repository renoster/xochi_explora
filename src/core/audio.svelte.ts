// Audio service (spec §4.2):
//  - every spoken line has a key; a recorded file (content/recordings.json lists
//    available "<lang>/<key>" entries under public/audio/voice/) wins over TTS,
//    otherwise the on-device iOS voice speaks the text (works offline).
//  - iOS needs a user gesture before any audio: call unlockAudio() from a click.
import recordings from '../../content/recordings.json';
import { settings, type Lang } from './settings.svelte';

export interface Line {
  key: string;
  lang: Lang;
  text: string;
}

const LOCALES: Record<Lang, string[]> = {
  de: ['de-DE', 'de-AT', 'de-CH'],
  es: ['es-MX', 'es-US', 'es-419']
};

const SFX = {
  chirp: 'audio/sfx/eisvogel-chirp.wav',
  splash: 'audio/sfx/splash.wav',
  pop: 'audio/sfx/pop.wav'
} as const;
export type Sfx = keyof typeof SFX;

const base = import.meta.env.BASE_URL;
const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;
const recorded = new Set<string>(recordings as string[]);

// ---------- voices ----------
export interface VoiceInfo {
  uri: string;
  name: string;
  lang: string;
  local: boolean;
}

export const voiceState = $state({ list: [] as VoiceInfo[] });

const norm = (l: string) => l.replace('_', '-');

export function refreshVoices() {
  if (!hasSpeech) return;
  voiceState.list = speechSynthesis.getVoices().map((v) => ({
    uri: v.voiceURI,
    name: v.name,
    lang: norm(v.lang),
    local: v.localService
  }));
}

if (hasSpeech) {
  refreshVoices();
  speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}

/** Voices for a language, best first: exact locale order (es-MX before es-US…), on-device before network. */
export function voicesFor(lang: Lang): VoiceInfo[] {
  const order = LOCALES[lang];
  const rank = (v: VoiceInfo) => {
    const i = order.findIndex((l) => l.toLowerCase() === v.lang.toLowerCase());
    return (i === -1 ? order.length : i) * 2 + (v.local ? 0 : 1);
  };
  return voiceState.list.filter((v) => v.lang.toLowerCase().startsWith(lang)).sort((a, b) => rank(a) - rank(b));
}

export function hasExactLocale(lang: Lang): boolean {
  const want = LOCALES[lang][0].toLowerCase();
  return voiceState.list.some((v) => v.lang.toLowerCase() === want);
}

function pickVoice(lang: Lang): SpeechSynthesisVoice | null {
  const all = speechSynthesis.getVoices();
  if (voiceState.list.length === 0) refreshVoices();
  const wanted = settings.voiceURI[lang];
  const chosen = wanted ? all.find((v) => v.voiceURI === wanted) : undefined;
  if (chosen) return chosen;
  const best = voicesFor(lang)[0];
  return best ? (all.find((v) => v.voiceURI === best.uri) ?? null) : null;
}

// ---------- audio files ----------
const pool = new Map<string, HTMLAudioElement>();

function audioEl(url: string): HTMLAudioElement {
  let a = pool.get(url);
  if (!a) {
    a = new Audio(url);
    a.preload = 'auto';
    pool.set(url, a);
  }
  return a;
}

function playFile(url: string): Promise<void> {
  return new Promise((resolve) => {
    const a = audioEl(url);
    const done = () => {
      a.removeEventListener('ended', done);
      a.removeEventListener('error', done);
      resolve();
    };
    a.addEventListener('ended', done);
    a.addEventListener('error', done);
    a.muted = false;
    a.currentTime = 0;
    a.play().catch(done);
  });
}

export function playSfx(name: Sfx): Promise<void> {
  return playFile(base + SFX[name]);
}

// ---------- speech ----------
let keepAlive: SpeechSynthesisUtterance | null = null; // iOS may garbage-collect utterances mid-speech

function speak(text: string, lang: Lang): Promise<void> {
  if (!hasSpeech) return Promise.resolve();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(lang);
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    } else {
      u.lang = LOCALES[lang][0];
    }
    u.rate = settings.rate;
    u.pitch = 1.05;
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      if (keepAlive === u) keepAlive = null;
      resolve();
    };
    u.onend = done;
    u.onerror = done;
    // Safety net: some iOS versions occasionally never fire onend.
    const timer = setTimeout(done, 2500 + (text.length * 110) / settings.rate);
    keepAlive = u;
    speechSynthesis.speak(u);
  });
}

// ---------- sequencing ----------
let token = 0;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function playLine(l: Line): Promise<void> {
  const id = `${l.lang}/${l.key}`;
  if (recorded.has(id)) return playFile(`${base}audio/voice/${id}.m4a`);
  return speak(l.text, l.lang);
}

/** Speak lines one after another. A newer call (or stopAll) cancels this one. Resolves true if completed. */
export async function sayAll(lines: Line[], opts: { delay?: number } = {}): Promise<boolean> {
  const my = ++token;
  if (hasSpeech) speechSynthesis.cancel();
  await sleep(opts.delay ?? 60); // iOS can swallow an utterance queued right after cancel()
  for (const l of lines) {
    if (my !== token) return false;
    await playLine(l);
  }
  return my === token;
}

export function stopAll() {
  token++;
  if (hasSpeech) speechSynthesis.cancel();
  for (const a of pool.values()) if (!a.paused) a.pause();
}

// ---------- unlock (must run inside a click/touchend handler) ----------
export function unlockAudio() {
  try {
    // Safari 17+: play even when the iPad's silent switch / mute is on.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback';
  } catch {
    /* not supported */
  }
  for (const path of Object.values(SFX)) {
    const a = audioEl(base + path);
    a.muted = true;
    a.play()
      .then(() => {
        a.pause();
        a.currentTime = 0;
        a.muted = false;
      })
      .catch(() => {
        a.muted = false;
      });
  }
  if (hasSpeech) {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
    refreshVoices();
    setTimeout(refreshVoices, 600);
  }
  navigator.storage?.persist?.().catch(() => {});
}
