// Voices: every spoken line has a generated MP3 in both languages, and no stale files are left over.
import { readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { listFiles, P, readJson } from './helpers';

type Bi = { de: string; es: string };
const LANGS = ['de', 'es'] as const;

/** The same rules as collectLines() in scripts/gen-voice.mjs. */
function expectedKeys(): { key: string; text: string }[] {
  const out: { key: string; text: string }[] = [];
  const add = (key: string, bi: Partial<Bi>) => {
    for (const l of LANGS) if (bi?.[l]) out.push({ key: `${l}/${key}`, text: bi[l]! });
  };
  for (const f of listFiles('content/lines', '.json'))
    for (const [n, bi] of Object.entries(readJson<Record<string, Bi>>('content/lines', f))) add(`${f.replace('.json', '')}.${n}`, bi);
  for (const f of listFiles('content/species', '.json')) {
    const s = readJson('content/species', f);
    for (const [n, bi] of Object.entries<Bi>(s.kid ?? {})) add(`${s.id}.${n}`, bi);
    for (const fact of s.facts ?? []) add(fact.key, fact);
  }
  for (const f of listFiles('content/regions', '.json')) {
    const r = readJson('content/regions', f);
    for (const [n, bi] of Object.entries<Bi>(r.lines ?? {})) add(`${r.id}.${n}`, bi);
  }
  return out;
}

const manifest = readJson<Record<string, string>>('content/voice-manifest.json');
const cache = readJson<Record<string, string>>('scripts/voice-cache.json');
const expected = expectedKeys();

describe('voice files', () => {
  it('there are spoken lines to check (not an empty scan)', () => {
    expect(expected.length).toBeGreaterThan(500);
  });

  it('every spoken line is in the manifest and its MP3 is a real file', () => {
    const missing: string[] = [];
    const tiny: string[] = [];
    for (const { key } of expected) {
      const rel = manifest[key];
      if (!rel) {
        missing.push(key);
        continue;
      }
      try {
        if (statSync(P('public', rel)).size < 1500) tiny.push(key);
      } catch {
        missing.push(`${key} (file gone)`);
      }
    }
    expect(missing, 'lines without a voice file – run: npm run voice').toEqual([]);
    expect(tiny, 'suspiciously small MP3 files').toEqual([]);
  });

  it('each line exists in German AND Spanish', () => {
    const keys = new Set(expected.map((e) => e.key));
    for (const k of keys) {
      const other = k.startsWith('de/') ? `es/${k.slice(3)}` : `de/${k.slice(3)}`;
      expect(keys.has(other), `${k} has no counterpart`).toBe(true);
    }
  });

  it('the manifest and the generation cache agree', () => {
    expect(Object.keys(manifest).sort()).toEqual(Object.keys(cache).sort());
  });

  it('no stale voice files: every MP3 on disk belongs to a line', () => {
    const wanted = new Set(Object.values(manifest).map((r) => r.replace(/^audio\/voice\//, '')));
    const stale: string[] = [];
    for (const l of LANGS) for (const f of readdirSync(P('public/audio/voice', l))) if (!wanted.has(`${l}/${f}`)) stale.push(`${l}/${f}`);
    expect(stale).toEqual([]);
  });

  it('no manifest entry for a line that no longer exists', () => {
    const keys = new Set(expected.map((e) => e.key));
    const orphans = Object.keys(manifest).filter((k) => !keys.has(k));
    expect(orphans, 'run npm run voice to clean up').toEqual([]);
  });

  it('spoken lines are short enough for a 3-year-old (at most 190 characters)', () => {
    const long = expected.filter((e) => e.text.length > 190).map((e) => `${e.key} (${e.text.length})`);
    expect(long).toEqual([]);
  });
});
