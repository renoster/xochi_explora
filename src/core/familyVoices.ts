// Family voices (spec §4.2, M2): the rules, without storage or audio, so they can be unit-tested.
//  - A person is a family member (Mama, Papa …) or a "Xochi voice" (a parent speaking as Xochi).
//  - Everyone may record every line the game speaks (src/core/spoken.ts). A recording always replaces the
//    generated voice; when several people recorded the same line, they take turns.
//  - Only family members say the hello at the start ("Hallo, hier ist Mama!"); nobody recorded it = it is skipped.
import { HELLO_KEY, helloText, spokenGroups } from './spoken';
import type { Lang } from './settings.svelte';

export { HELLO_KEY, helloText };

export interface Person {
  id: string;
  name: string;
  /** The languages this person speaks: only these lines are offered for recording and played. */
  langs: Lang[];
  /** Speaks as Xochi (with a disguised voice) instead of as themselves: no name badge, no hello. */
  xochi: boolean;
}

export const defaultPersons: Person[] = [
  { id: 'mama', name: 'Mama', langs: ['de', 'es'], xochi: false },
  { id: 'papa', name: 'Papa', langs: ['de', 'es'], xochi: false },
  { id: 'xochi-de', name: 'Xochi (DE)', langs: ['de'], xochi: true },
  { id: 'xochi-mx', name: 'Xochi (MX)', langs: ['es'], xochi: true }
];

export interface RecLine {
  key: string;
  text: string;
  about?: string;
}
export interface RecGroup {
  id: string;
  title: { de: string; es: string };
  lines: RecLine[];
}

/** The lines a person can record in one language, grouped (the hello first, for family members). */
export function groupsFor(p: Person, lang: Lang): RecGroup[] {
  const groups: RecGroup[] = spokenGroups().map((g) => ({
    id: g.id,
    title: g.title,
    lines: g.lines.map((l) => ({ key: l.key, text: l.text[lang], about: l.about }))
  }));
  if (p.xochi) return groups;
  const hello: RecGroup = { id: 'hello', title: { de: 'Euer Hallo', es: 'Su saludo' }, lines: [{ key: HELLO_KEY, text: helloText[lang] }] };
  return [hello, ...groups];
}

/** Every line of a person in one language: key and the text to read out. */
export function linesFor(p: Person, lang: Lang): RecLine[] {
  return groupsFor(p, lang).flatMap((g) => g.lines);
}

/** The storage key of one recording. */
export const recKey = (personId: string, lang: Lang, key: string) => `${personId}|${lang}|${key}`;

/**
 * Who speaks this line now: a person, 'default' (the generated voice / text-to-speech) or null (nobody:
 * the family hello that nobody recorded). `turn` counts how often this line was said, for taking turns.
 */
export function pickSpeaker(key: string, lang: Lang, persons: Person[], has: (k: string) => boolean, turn: number): Person | 'default' | null {
  const hello = key === HELLO_KEY;
  const who = persons.filter((p) => p.langs.includes(lang) && (!hello || !p.xochi) && has(recKey(p.id, lang, key)));
  if (who.length) return who[turn % who.length];
  return hello ? null : 'default';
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

/** The well-formed people of a list (from storage or a backup file); anything else is dropped. */
export function cleanPersons(v: unknown): Person[] {
  if (!Array.isArray(v)) return [];
  return v.filter(
    (p): p is Person => typeof p?.id === 'string' && typeof p.name === 'string' && Array.isArray(p.langs) && p.langs.every(isLang) && typeof p.xochi === 'boolean'
  );
}

/** Reads a backup file; throws on anything that is not one of ours. */
export function parseBackup(text: string): Backup {
  const b = JSON.parse(text) as Partial<Backup>;
  if (b?.app !== 'xochi-explora' || b.kind !== 'family-voices' || b.version !== 1) throw new Error('not a Xochi voice backup');
  if (!Array.isArray(b.persons) || !Array.isArray(b.recordings)) throw new Error('backup is incomplete');
  const persons = cleanPersons(b.persons);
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
