// Family voices (spec §4.2, M2): the rules, without storage or audio, so they can be unit-tested.
//  - A person is a family member (Mama, Papa …) or a "Xochi voice" (a parent speaking as Xochi).
//  - A Xochi voice may record every Xochi line; her recording always replaces the generated voice.
//  - Family members record a few lines that fit their mouth (praise, well done, goodbye, a hello).
//    For those lines Xochi and the family take turns, so who speaks stays a little surprise.
import xochiLines from '../../content/lines/xochi.json';
import type { Bi } from './i18n';
import type { Lang } from './settings.svelte';

export interface Person {
  id: string;
  name: string;
  /** The languages this person speaks: only these lines are offered for recording and played. */
  langs: Lang[];
  /** Speaks as Xochi (with a disguised voice) instead of as themselves. */
  xochi: boolean;
}

export const defaultPersons: Person[] = [
  { id: 'mama', name: 'Mama', langs: ['de', 'es'], xochi: false },
  { id: 'papa', name: 'Papa', langs: ['de', 'es'], xochi: false },
  { id: 'xochi-de', name: 'Xochi (DE)', langs: ['de'], xochi: true },
  { id: 'xochi-mx', name: 'Xochi (MX)', langs: ['es'], xochi: true }
];

/** A hello only the family says, at the start, after Xochi's greeting. Free to phrase. */
export const HELLO_KEY = 'family.hello';
export const helloText: Bi = {
  de: 'Hallo, hier ist … ! Viel Spaß beim Entdecken mit Xochi!',
  es: '¡Hola, aquí está … ! ¡Que te diviertas explorando con Xochi!'
};

/** The lines a family member can record, in this order. */
export const FAMILY_KEYS = [
  HELLO_KEY,
  'xochi.praise',
  'xochi.yes',
  'xochi.wow',
  'xochi.findDone',
  'xochi.soundDone',
  'xochi.sortDone',
  'xochi.sortDoneDiet',
  'xochi.goodbye'
];

const xochiTexts = xochiLines as Record<string, Bi>;

/** Every line of a person in one language: key and the text to read out. */
export function linesFor(p: Person, lang: Lang): { key: string; text: string }[] {
  const keys = p.xochi ? Object.keys(xochiTexts).map((n) => `xochi.${n}`) : FAMILY_KEYS;
  return keys.map((key) => ({ key, text: key === HELLO_KEY ? helloText[lang] : xochiTexts[key.slice(6)][lang] }));
}

/** The storage key of one recording. */
export const recKey = (personId: string, lang: Lang, key: string) => `${personId}|${lang}|${key}`;

/**
 * Who speaks this line now: a person, 'default' (the generated voice / text-to-speech) or null (nobody:
 * a family-only line that nobody recorded). `turn` counts how often this line was said, for taking turns.
 */
export function pickSpeaker(key: string, lang: Lang, persons: Person[], has: (k: string) => boolean, turn: number): Person | 'default' | null {
  const speaks = (p: Person) => p.langs.includes(lang) && has(recKey(p.id, lang, key));
  const asXochi = persons.find((p) => p.xochi && speaks(p));
  if (!FAMILY_KEYS.includes(key)) return asXochi ?? 'default';
  const family = persons.filter((p) => !p.xochi && speaks(p));
  const options: (Person | 'default')[] = key === HELLO_KEY ? family : [asXochi ?? 'default', ...family];
  return options.length ? options[turn % options.length] : null;
}

// ---------- backup file ----------
export interface BackupRecording {
  key: string;
  type: string;
  /** The audio, base64-encoded. */
  data: string;
}
export interface Backup {
  app: 'xochi-explora';
  kind: 'family-voices';
  version: 1;
  persons: Person[];
  recordings: BackupRecording[];
}

export function toBase64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export function fromBase64(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

const isLang = (l: unknown): l is Lang => l === 'de' || l === 'es';

/** Reads a backup file; throws on anything that is not one of ours. */
export function parseBackup(text: string): Backup {
  const b = JSON.parse(text) as Partial<Backup>;
  if (b?.app !== 'xochi-explora' || b.kind !== 'family-voices' || b.version !== 1) throw new Error('not a Xochi voice backup');
  if (!Array.isArray(b.persons) || !Array.isArray(b.recordings)) throw new Error('backup is incomplete');
  const persons = b.persons.filter(
    (p): p is Person => typeof p?.id === 'string' && typeof p.name === 'string' && Array.isArray(p.langs) && p.langs.every(isLang) && typeof p.xochi === 'boolean'
  );
  const recordings = b.recordings.filter(
    (r): r is BackupRecording => typeof r?.key === 'string' && r.key.split('|').length === 3 && typeof r.type === 'string' && typeof r.data === 'string'
  );
  return { app: 'xochi-explora', kind: 'family-voices', version: 1, persons, recordings };
}

/** Merges imported persons into the list: same id = replaced, new ones are added at the end. */
export function mergePersons(current: Person[], incoming: Person[]): Person[] {
  const out = current.map((p) => incoming.find((q) => q.id === p.id) ?? p);
  for (const q of incoming) if (!out.some((p) => p.id === q.id)) out.push(q);
  return out;
}
