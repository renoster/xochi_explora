// Family voices: who speaks a line, which lines a person records, and the backup file.
import { describe, expect, it } from 'vitest';
import {
  defaultPersons,
  fromBase64,
  groupsFor,
  HELLO_KEY,
  linesFor,
  mergePersons,
  parseBackup,
  pickSpeaker,
  recKey,
  toBase64,
  type Person
} from '../../src/core/familyVoices';
import xochi from '../../content/lines/xochi.json';
import { spokenTexts } from '../../src/core/spoken';

const mama: Person = { id: 'mama', name: 'Mama', langs: ['de', 'es'], xochi: false };
const papa: Person = { id: 'papa', name: 'Papa', langs: ['de'], xochi: false };
const xde: Person = { id: 'xochi-de', name: 'Xochi (DE)', langs: ['de'], xochi: true };
const persons = [mama, papa, xde];
const hasOnly = (...keys: string[]) => (k: string) => keys.includes(k);
const name = (p: Person | 'default' | null) => (p && p !== 'default' ? p.name : p);

describe('the people at the start', () => {
  it('are Mama, Papa, Xochi (DE) and Xochi (MX), the Xochi voices each in their language', () => {
    expect(defaultPersons.map((p) => p.name)).toEqual(['Mama', 'Papa', 'Xochi (DE)', 'Xochi (MX)']);
    expect(defaultPersons.find((p) => p.id === 'xochi-de')).toMatchObject({ langs: ['de'], xochi: true });
    expect(defaultPersons.find((p) => p.id === 'xochi-mx')).toMatchObject({ langs: ['es'], xochi: true });
  });
});

describe('which lines a person records', () => {
  const allKeys = [...spokenTexts().keys()];
  it('everyone can record every line the game speaks (several hundred per language)', () => {
    expect(allKeys.length).toBeGreaterThan(500);
    for (const p of [mama, xde]) {
      const keys = linesFor(p, 'de').map((l) => l.key);
      for (const k of allKeys) expect(keys, k).toContain(k);
    }
  });
  it('the texts are in the asked language and never empty', () => {
    const de = linesFor(xde, 'de');
    const es = linesFor(xde, 'es');
    expect(de.find((l) => l.key === 'xochi.greet')?.text).toBe(xochi.greet.de);
    expect(es.find((l) => l.key === 'xochi.greet')?.text).toBe(xochi.greet.es);
    for (const l of [...de, ...es]) expect(l.text.trim().length, l.key).toBeGreaterThan(0);
  });
  it('family members get their own hello first; someone speaking as Xochi does not', () => {
    expect(groupsFor(mama, 'es')[0]).toMatchObject({ id: 'hello', lines: [{ key: HELLO_KEY }] });
    expect(linesFor(mama, 'es')[0].text).toMatch(/Hola/);
    expect(linesFor(xde, 'de').map((l) => l.key)).not.toContain(HELLO_KEY);
  });
  it('the groups: Xochi first, then every region with its animals, then games and stories', () => {
    const ids = groupsFor(xde, 'de').map((g) => g.id);
    expect(ids[0]).toBe('xochi');
    expect(ids).toEqual(expect.arrayContaining(['region.oberbayern', 'region.cancun', 'region.maya', 'region.welt', 'story', 'continents', 'flight']));
    expect(ids.indexOf('region.oberbayern')).toBeLessThan(ids.indexOf('story'));
    const ob = groupsFor(xde, 'de').find((g) => g.id === 'region.oberbayern')!;
    expect(ob.lines.map((l) => l.key)).toEqual(expect.arrayContaining(['oberbayern.arrive', 'eisvogel.intro', 'eisvogel.where']));
    expect(ob.lines.find((l) => l.key === 'eisvogel.intro')?.about).toBe('Eisvogel');
  });
  it('every key is offered exactly once', () => {
    const keys = linesFor(mama, 'de').map((l) => l.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe('who speaks a line', () => {
  it('nobody recorded anything: the generated voice speaks, the family hello is skipped', () => {
    expect(pickSpeaker('xochi.wow', 'de', persons, hasOnly(), 0)).toBe('default');
    expect(pickSpeaker('eisvogel.intro', 'de', persons, hasOnly(), 0)).toBe('default');
    expect(pickSpeaker(HELLO_KEY, 'de', persons, hasOnly(), 0)).toBeNull();
  });
  it('a recording always replaces the generated voice, in its language only', () => {
    const has = hasOnly(recKey('xochi-de', 'de', 'xochi.greet'));
    for (const turn of [0, 1, 2]) expect(name(pickSpeaker('xochi.greet', 'de', persons, has, turn))).toBe('Xochi (DE)');
    expect(pickSpeaker('xochi.greet', 'es', persons, has, 0)).toBe('default');
  });
  it('a family member may record any line, also animal facts and stories', () => {
    const has = hasOnly(recKey('mama', 'de', 'eisvogel.fact.1'), recKey('papa', 'de', 'story.intro'));
    for (const turn of [0, 1, 2]) expect(name(pickSpeaker('eisvogel.fact.1', 'de', persons, has, turn))).toBe('Mama');
    expect(name(pickSpeaker('story.intro', 'de', persons, has, 0))).toBe('Papa');
  });
  it('several people recorded the same line: they take turns, the generated voice does not join', () => {
    const has = hasOnly(recKey('mama', 'de', 'xochi.wow'), recKey('papa', 'de', 'xochi.wow'), recKey('xochi-de', 'de', 'xochi.wow'));
    const order = [0, 1, 2, 3].map((t) => name(pickSpeaker('xochi.wow', 'de', persons, has, t)));
    expect(order).toEqual(['Mama', 'Papa', 'Xochi (DE)', 'Mama']);
  });
  it('the hello is family only: recorded hellos take turns, a Xochi voice does not join', () => {
    const has = hasOnly(recKey('mama', 'es', HELLO_KEY), recKey('papa', 'de', HELLO_KEY), recKey('xochi-de', 'de', HELLO_KEY));
    expect([0, 1].map((t) => name(pickSpeaker(HELLO_KEY, 'es', persons, has, t)))).toEqual(['Mama', 'Mama']);
    expect([0, 1].map((t) => name(pickSpeaker(HELLO_KEY, 'de', persons, has, t)))).toEqual(['Papa', 'Papa']);
  });
  it('a person no longer marked for a language is not played in it', () => {
    const has = hasOnly(recKey('papa', 'es', 'xochi.wow'));
    expect(pickSpeaker('xochi.wow', 'es', persons, has, 1)).toBe('default');
  });
});

describe('the backup file', () => {
  it('base64 round trip keeps every byte', () => {
    const bytes = new Uint8Array(100000).map((_, i) => (i * 37) % 256);
    expect(fromBase64(toBase64(bytes))).toEqual(bytes);
  });
  it('reads a backup and drops broken entries', () => {
    const text = JSON.stringify({
      app: 'xochi-explora',
      kind: 'family-voices',
      version: 1,
      persons: [mama, { id: 'x', name: 3 }],
      recordings: [{ key: 'mama|de|xochi.wow', type: 'audio/mp4', data: 'AAAA' }, { key: 'bad', type: 'audio/mp4', data: 'AA' }]
    });
    const b = parseBackup(text);
    expect(b.persons).toEqual([mama]);
    expect(b.recordings.map((r) => r.key)).toEqual(['mama|de|xochi.wow']);
  });
  it('refuses files that are not a Xochi voice backup', () => {
    expect(() => parseBackup('{"hello":1}')).toThrow();
    expect(() => parseBackup('not json')).toThrow();
  });
  it('merging people: same id replaced, new ones added', () => {
    const renamed = { ...mama, name: 'Mami' };
    const oma: Person = { id: 'oma', name: 'Oma', langs: ['de'], xochi: false };
    expect(mergePersons([mama, papa], [renamed, oma]).map((p) => p.name)).toEqual(['Mami', 'Papa', 'Oma']);
  });
});
