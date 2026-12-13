// The list of every spoken line (src/core/spoken.ts) and the generated voice files must match exactly:
// a line with a voice file can be recorded by the family, and every line on the list has a voice file.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spokenGroups, spokenTexts } from '../../src/core/spoken';
import manifest from '../../content/voice-manifest.json';

const root = join(__dirname, '..', '..');
const keysInManifest = (lang: string) =>
  Object.keys(manifest)
    .filter((k) => k.startsWith(lang + '/'))
    .map((k) => k.slice(lang.length + 1));

describe('every spoken line', () => {
  const texts = spokenTexts();
  it('has a generated voice file in both languages', () => {
    for (const lang of ['de', 'es'])
      for (const k of texts.keys()) expect(manifest, `${lang}/${k}`).toHaveProperty([`${lang}/${k}`]);
  });
  it('every voice file belongs to a line on the list (nothing spoken that the family cannot record)', () => {
    for (const lang of ['de', 'es']) for (const k of keysInManifest(lang)) expect(texts.has(k), `${lang}/${k}`).toBe(true);
  });
  it('appears in exactly one group', () => {
    const all = spokenGroups().flatMap((g) => g.lines.map((l) => l.key));
    expect(all.length).toBe(new Set(all).size);
  });
  it('has a title in both languages for every group, and no empty group', () => {
    for (const g of spokenGroups()) {
      expect(g.title.de && g.title.es, g.id).toBeTruthy();
      expect(g.lines.length, g.id).toBeGreaterThan(0);
    }
  });
  it('every lines file in content/lines has its own group', () => {
    const files = readdirSync(join(root, 'content/lines')).filter((f) => f.endsWith('.json'));
    const ids = spokenGroups().map((g) => g.id);
    for (const f of files) expect(ids, f).toContain(f.replace('.json', ''));
  });
  it('the texts are the ones in the content files', () => {
    const story = JSON.parse(readFileSync(join(root, 'content/lines/story.json'), 'utf8'));
    const [k, v] = Object.entries(story)[0] as [string, { de: string }];
    expect(texts.get(`story.${k}`)?.de).toBe(v.de);
  });
});

describe('every key spoken in the code', () => {
  // keys written literally in the source, e.g. lines('xochi.greet', …) or `continents.${k}` with a fixed prefix
  const src = join(root, 'src');
  const files: string[] = [];
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) walk(join(d, e.name));
      else if (/\.(ts|svelte)$/.test(e.name)) files.push(join(d, e.name));
    }
  };
  walk(src);
  it('is a line the family can record', () => {
    const texts = spokenTexts();
    const missing: string[] = [];
    for (const f of files) {
      const code = readFileSync(f, 'utf8');
      for (const m of code.matchAll(/(?:lines\(|key: )'([a-z]+\.[A-Za-z0-9.]+)'/g)) if (!texts.has(m[1])) missing.push(`${f.slice(src.length)}: ${m[1]}`);
    }
    expect(missing).toEqual([]);
  });
  it('a key built from a prefix uses a prefix that exists', () => {
    const prefixes = new Set([...spokenTexts().keys()].map((k) => k.split('.')[0]));
    for (const f of files) {
      const code = readFileSync(f, 'utf8');
      for (const m of code.matchAll(/lines\(`([a-z]+)\.\$\{/g)) expect(prefixes, `${f}: ${m[1]}`).toContain(m[1]);
    }
  });
});
