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

// iOS ships novelty voices (Eloquence engine + effect voices) next to the natural ones.
const NOVELTY =
  /eloquence|speech\.synthesis\.voice|\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|kathy|fred)\b/i;

function quality(v: VoiceInfo): number {
  const id = `${v.uri} ${v.name}`.toLowerCase();
  if (NOVELTY.test(id)) return 3;
  if (/premium/.test(id)) return 0;
  if (/enhanced|erweitert|mejorad/.test(id)) return 1;
  return 2;
}

/** Voices for a language, best first: exact locale (es-MX before es-US…), natural quality, on-device. */
export function voicesFor(lang: Lang): VoiceInfo[] {
  const order = LOCALES[lang];
  const rank = (v: VoiceInfo) => {
    const i = order.findIndex((l) => l.toLowerCase() === v.lang.toLowerCase());
    return (i === -1 ? order.length : i) * 100 + quality(v) * 10 + (v.local ? 0 : 1);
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
    a.play().catch((e: unknown) => {
      log(`✖ Audiodatei: ${e instanceof Error ? e.name : String(e)}`);
      done();
    });
  });
}

export function playSfx(name: Sfx): Promise<void> {
  return playFile(base + SFX[name]);
}

// ---------- speech ----------
// iOS rules learned the hard way:
//  - the FIRST speechSynthesis.speak() must happen synchronously inside a tap handler,
//    with real text (no silent/whitespace "unlock" utterance that is cancelled right after);
//  - a chosen voice that is listed but not downloaded can fail silently -> retry with the default voice.

/** On-screen speech log for the parent tech check (iPad has no dev console). */
export const speechLog = $state({ lines: [] as string[] });

export function log(msg: string) {
  const t = new Date().toLocaleTimeString();
  speechLog.lines = [`${t}  ${msg}`, ...speechLog.lines].slice(0, 40);
}

let keepAlive: SpeechSynthesisUtterance[] = []; // iOS may garbage-collect utterances mid-speech

function speakOnce(text: string, lang: Lang, useVoice: boolean): Promise<'ok' | 'failed'> {
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    const v = useVoice ? pickVoice(lang) : null;
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    } else {
      u.lang = LOCALES[lang][0];
    }
    u.rate = settings.rate;
    u.pitch = 1.05;
    let started = false;
    let finished = false;
    const t0 = performance.now();
    const done = (r: 'ok' | 'failed') => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      keepAlive = keepAlive.filter((x) => x !== u);
      resolve(r);
    };
    u.onstart = () => {
      started = true;
      log(`▶ start (${u.lang}${v ? ', ' + v.name : ', Standardstimme'})`);
    };
    u.onend = () => {
      const ms = Math.round(performance.now() - t0);
      // Ended without ever starting, almost instantly: the voice didn't really speak.
      if (!started && ms < 400) {
        log(`✖ beendet ohne Start nach ${ms} ms`);
        done('failed');
      } else {
        log(`■ ende (${ms} ms)`);
        done('ok');
      }
    };
    u.onerror = (e) => {
      log(`✖ Fehler: ${e.error}`);
      done(e.error === 'interrupted' || e.error === 'canceled' ? 'ok' : 'failed');
    };
    // Safety net: some iOS versions occasionally never fire onend.
    const timer = setTimeout(() => {
      log(started ? '⏱ kein onend (Timeout)' : '⏱ nie gestartet (Timeout)');
      done(started ? 'ok' : 'failed');
    }, 2500 + (text.length * 110) / settings.rate);
    keepAlive.push(u);
    log(`speak ${lang}: „${text.slice(0, 32)}${text.length > 32 ? '…' : ''}“`);
    if (speechSynthesis.paused) speechSynthesis.resume();
    speechSynthesis.speak(u);
  });
}

async function speak(text: string, lang: Lang): Promise<void> {
  if (!hasSpeech) {
    log('✖ speechSynthesis nicht verfügbar');
    return;
  }
  const r = await speakOnce(text, lang, true);
  if (r === 'failed') {
    log('↻ neuer Versuch mit Standardstimme');
    await speakOnce(text, lang, false);
  }
}

/** Diagnostic: the simplest possible utterance, no voice, no settings. Call from a click. */
export function rawSpeechTest(lang: Lang, text: string) {
  if (!hasSpeech) {
    log('✖ speechSynthesis nicht verfügbar');
    return;
  }
  if (speechSynthesis.speaking || speechSynthesis.pending) {
    log('⏹ RAW bricht laufende Sprache ab');
    speechSynthesis.cancel();
  }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = LOCALES[lang][0];
  u.onstart = () => log('RAW ▶ start');
  u.onend = () => log('RAW ■ ende');
  u.onerror = (e) => log(`RAW ✖ ${e.error}`);
  keepAlive.push(u);
  log(`RAW speak ${u.lang}`);
  speechSynthesis.speak(u);
}

// ---------- sequencing ----------
let token = 0;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function playLine(l: Line): Promise<void> {
  const id = `${l.lang}/${l.key}`;
  if (recorded.has(id)) return playFile(`${base}audio/voice/${id}.m4a`);
  return speak(l.text, l.lang);
}

/**
 * Speak lines one after another. A newer call (or stopAll) cancels this one. Resolves true if completed.
 * If nothing is playing and no delay is given, the first line starts synchronously, so calling this
 * directly from a tap handler satisfies iOS's "user gesture" rule.
 */
export async function sayAll(lines: Line[], opts: { delay?: number } = {}): Promise<boolean> {
  const my = ++token;
  if (hasSpeech && (speechSynthesis.speaking || speechSynthesis.pending)) {
    log('⏹ App bricht laufende Sprache ab (neuer Satz)');
    speechSynthesis.cancel();
    await sleep(80); // iOS can swallow an utterance queued right after cancel()
  }
  if (opts.delay) await sleep(opts.delay);
  for (const l of lines) {
    if (my !== token) return false;
    await playLine(l);
  }
  return my === token;
}

export function stopAll() {
  token++;
  if (hasSpeech && (speechSynthesis.speaking || speechSynthesis.pending)) {
    log('⏹ App stoppt Sprache (Elternbereich)');
    speechSynthesis.cancel();
  }
  for (const a of pool.values()) if (!a.paused) a.pause();
}

// ---------- audio session ----------
/**
 * Safari 17+ navigator.audioSession. 'playback' lets audio files play even when the iPad is muted,
 * but speech synthesis may not follow it (it then stays silent while sound effects play).
 * 'auto' leaves the system default. Switchable in the parent tech check for testing.
 */
export function applyAudioSession() {
  try {
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (!session) {
      log('audioSession: nicht unterstützt');
      return;
    }
    session.type = settings.audioSession;
    log(`audioSession = ${session.type}`);
  } catch (e) {
    log(`audioSession Fehler: ${String(e)}`);
  }
}

// ---------- unlock (must run inside a click/touchend handler) ----------
/** Unlocks the audio files. Speech is unlocked by speaking the first real line in the same tap (see App). */
export function unlockAudio() {
  applyAudioSession();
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
  refreshVoices();
  setTimeout(refreshVoices, 600);
  log(`Stimmen: ${voiceState.list.length} (de ${voicesFor('de').length}, es ${voicesFor('es').length})`);
  navigator.storage?.persist?.().catch(() => {});
}
