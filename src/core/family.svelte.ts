// Family voices: the people (localStorage) and their recordings (IndexedDB). Stays on the iPad only (spec §12).
// Recordings are loaded into memory as blob URLs at start, so playing one can start right inside a tap (iOS rule).
import { SvelteMap } from 'svelte/reactivity';
import type { Lang } from './settings.svelte';
import { parseStored } from './stored';
import {
  cleanPersons,
  defaultPersons,
  fromBase64,
  mergePersons,
  parseBackup,
  pickSpeaker,
  toBase64,
  type Backup,
  type Person
} from './familyVoices';

const KEY = 'xochi.family.v1';

function load(): Person[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    /* no storage */
  }
  const stored = parseStored(raw);
  // a list (even an empty one: the parents removed everyone) is kept, minus broken entries
  return Array.isArray(stored) ? cleanPersons(stored) : structuredClone(defaultPersons);
}

export const family = $state({ persons: load() });

$effect.root(() => {
  $effect(() => {
    const json = JSON.stringify(family.persons);
    try {
      localStorage.setItem(KEY, json);
    } catch {
      /* ignore quota / private mode errors */
    }
  });
});

/** recKey → blob URL of every recording on this iPad. */
export const recordings = new SvelteMap<string, string>();

/** Name of the family member speaking right now (shown as a small badge), or null. */
export const familyNow = $state({ who: null as string | null });

// ---------- IndexedDB ----------
const DB = 'xochi-family';
const STORE = 'recordings';
interface Stored {
  type: string;
  data: ArrayBuffer;
}

let dbp: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  dbp ??= new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return dbp;
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const req = fn(d.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function setUrl(key: string, s: Stored) {
  const old = recordings.get(key);
  if (old) URL.revokeObjectURL(old);
  recordings.set(key, URL.createObjectURL(new Blob([s.data], { type: s.type })));
}

function dropUrl(key: string) {
  const old = recordings.get(key);
  if (old) URL.revokeObjectURL(old);
  recordings.delete(key);
}

/** Loads all recordings into memory. Called once when the app starts. */
export async function loadRecordings(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  try {
    const keys = (await run('readonly', (s) => s.getAllKeys())) as string[];
    const values = (await run('readonly', (s) => s.getAll())) as Stored[];
    keys.forEach((k, i) => setUrl(k, values[i]));
  } catch {
    /* no IndexedDB (private mode): the app simply has no family voices */
  }
}

export async function saveRecording(key: string, blob: Blob): Promise<void> {
  const s: Stored = { type: blob.type || 'audio/mp4', data: await blob.arrayBuffer() };
  await run('readwrite', (st) => st.put(s, key));
  setUrl(key, s);
}

export async function deleteRecording(key: string): Promise<void> {
  await run('readwrite', (st) => st.delete(key));
  dropUrl(key);
}

// ---------- people ----------
export function addPerson(name: string): Person {
  const p: Person = { id: 'p' + Date.now().toString(36), name, langs: ['de', 'es'], xochi: false };
  family.persons.push(p);
  return p;
}

/** Removes a person together with all their recordings. */
export async function removePerson(id: string): Promise<void> {
  for (const k of [...recordings.keys()]) if (k.startsWith(id + '|')) await deleteRecording(k);
  family.persons = family.persons.filter((p) => p.id !== id);
}

export const recordingCount = (id: string) => [...recordings.keys()].filter((k) => k.startsWith(id + '|')).length;

// ---------- playing ----------
const turns = new Map<string, number>();

/**
 * The recording to play for a line instead of the generated voice, or 'skip' for a family-only line
 * nobody recorded, or null (use the generated voice). Advances the turn for lines the family shares.
 */
export function familyVoiceFor(key: string, lang: Lang): { url: string; person: Person } | 'skip' | null {
  if (recordings.size === 0) return key.startsWith('family.') ? 'skip' : null;
  const t = turns.get(key) ?? 0;
  const pick = pickSpeaker(key, lang, family.persons, (k) => recordings.has(k), t);
  turns.set(key, t + 1);
  if (pick === null) return 'skip';
  if (pick === 'default') return null;
  return { url: recordings.get(`${pick.id}|${lang}|${key}`)!, person: pick };
}

// ---------- backup ----------
export async function exportBackup(): Promise<Blob> {
  const keys = (await run('readonly', (s) => s.getAllKeys())) as string[];
  const values = (await run('readonly', (s) => s.getAll())) as Stored[];
  const backup: Backup = {
    app: 'xochi-explora',
    kind: 'family-voices',
    version: 1,
    persons: $state.snapshot(family.persons),
    recordings: keys.map((key, i) => ({ key, type: values[i].type, data: toBase64(new Uint8Array(values[i].data)) }))
  };
  return new Blob([JSON.stringify(backup)], { type: 'application/json' });
}

/** Adds the people and recordings of a backup file (same person/line = replaced). Returns the number of recordings. */
export async function importBackup(text: string): Promise<number> {
  const b = parseBackup(text);
  for (const r of b.recordings) {
    const bytes = fromBase64(r.data);
    await saveRecording(r.key, new Blob([bytes.buffer as ArrayBuffer], { type: r.type }));
  }
  family.persons = mergePersons(family.persons, b.persons);
  return b.recordings.length;
}
