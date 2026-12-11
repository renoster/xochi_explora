// Family voices: who speaks a line, which lines a person records, and the backup file.
import { describe, expect, it } from 'vitest';
import {
  defaultPersons,
  FAMILY_KEYS,
  fromBase64,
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
  it('a Xochi voice gets every Xochi line, with the text in her language', () => {
    const ls = linesFor(xde, 'de');
    expect(ls).toHaveLength(Object.keys(xochi).length);
    expect(ls.find((l) => l.key === 'xochi.greet')?.text).toBe(xochi.greet.de);
  });
  it('a family member gets the hello, the praise, the well-done lines and the goodbye, not "I am Xochi"', () => {
    const ls = linesFor(mama, 'es');
    expect(ls.map((l) => l.key)).toEqual(FAMILY_KEYS);
    expect(ls.map((l) => l.key)).not.toContain('xochi.greet');
    expect(ls[0].text).toMatch(/Hola/);
  });
  it('every family line except the hello exists as a Xochi line', () => {
    for (const k of FAMILY_KEYS) if (k !== HELLO_KEY) expect(xochi, k).toHaveProperty(k.slice(6));
  });
});

describe('who speaks a line', () => {
  it('nobody recorded anything: the generated voice speaks, the family hello is skipped', () => {
    expect(pickSpeaker('xochi.wow', 'de', persons, hasOnly(), 0)).toBe('default');
    expect(pickSpeaker('xochi.greet', 'de', persons, hasOnly(), 0)).toBe('default');
    expect(pickSpeaker(HELLO_KEY, 'de', persons, hasOnly(), 0)).toBeNull();
  });
  it('a Xochi voice replaces the generated voice every time, in her language only', () => {
    const has = hasOnly(recKey('xochi-de', 'de', 'xochi.greet'));
    for (const turn of [0, 1, 2]) expect(name(pickSpeaker('xochi.greet', 'de', persons, has, turn))).toBe('Xochi (DE)');
    expect(pickSpeaker('xochi.greet', 'es', persons, has, 0)).toBe('default');
  });
  it('family praise takes turns with Xochi', () => {
    const has = hasOnly(recKey('mama', 'de', 'xochi.wow'), recKey('papa', 'de', 'xochi.wow'));
    const order = [0, 1, 2, 3].map((t) => name(pickSpeaker('xochi.wow', 'de', persons, has, t)));
    expect(order).toEqual(['default', 'Mama', 'Papa', 'default']);
  });
  it('in the turns, Xochi is the recorded Xochi voice if there is one', () => {
    const has = hasOnly(recKey('xochi-de', 'de', 'xochi.wow'), recKey('mama', 'de', 'xochi.wow'));
    expect([0, 1].map((t) => name(pickSpeaker('xochi.wow', 'de', persons, has, t)))).toEqual(['Xochi (DE)', 'Mama']);
  });
  it('the hello is family only: recorded hellos take turns, Xochi does not join', () => {
    const has = hasOnly(recKey('mama', 'es', HELLO_KEY), recKey('papa', 'de', HELLO_KEY));
    expect([0, 1].map((t) => name(pickSpeaker(HELLO_KEY, 'es', persons, has, t)))).toEqual(['Mama', 'Mama']);
    expect(name(pickSpeaker(HELLO_KEY, 'de', persons, has, 0))).toBe('Papa');
  });
  it('a person no longer marked for a language is not played in it', () => {
    const has = hasOnly(recKey('papa', 'es', 'xochi.wow'));
    expect(pickSpeaker('xochi.wow', 'es', persons, has, 1)).toBe('default');
  });
  it('a line only family members may say is not taken over by Xochi lines that are not on the family list', () => {
    const has = hasOnly(recKey('mama', 'de', 'xochi.greet'));
    expect(pickSpeaker('xochi.greet', 'de', persons, has, 1)).toBe('default');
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
