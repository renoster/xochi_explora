// Saved state read back safely (src/core/stored.ts and the readers of settings, progress, adaptivity, family).
import { describe, expect, it } from 'vitest';
import { cleanFound, cleanStrings, mergeTyped, parseStored } from '../../src/core/stored';
import { readSettings } from '../../src/core/settings.svelte';
import { readProgress } from '../../src/core/progress.svelte';
import { readAdapt } from '../../src/core/adapt.svelte';
import { cleanPersons, defaultPersons } from '../../src/core/familyVoices';

describe('parsing', () => {
  it('nothing or broken JSON gives undefined, good JSON its value', () => {
    expect(parseStored(null)).toBeUndefined();
    expect(parseStored('')).toBeUndefined();
    expect(parseStored('{kaputt')).toBeUndefined();
    expect(parseStored('[1,2]')).toEqual([1, 2]);
  });
});

describe('mergeTyped', () => {
  const def = { a: 1, b: 'x', c: true, d: { e: null as string | null, f: 2 }, g: 'one' };
  it('keeps values of the right type, drops the rest', () => {
    expect(mergeTyped(def, { a: 5, b: 7, c: 'yes', d: { e: 'uri', f: 'no' }, zz: 1 })).toEqual({ a: 5, b: 'x', c: true, d: { e: 'uri', f: 2 }, g: 'one' });
  });
  it('numbers must be finite, choices must be allowed', () => {
    expect(mergeTyped(def, { a: Infinity, g: 'three' }, { g: ['one', 'two'] })).toMatchObject({ a: 1, g: 'one' });
    expect(mergeTyped(def, { g: 'two' }, { g: ['one', 'two'] }).g).toBe('two');
  });
  it('anything that is not an object gives the defaults, never the same object', () => {
    for (const s of [undefined, null, 3, 'x', [1]]) expect(mergeTyped(def, s)).toEqual(def);
    expect(mergeTyped(def, undefined)).not.toBe(def);
    expect(mergeTyped(def, undefined).d).not.toBe(def.d);
  });
});

describe('settings from storage', () => {
  it('an unknown language or art style falls back, good values stay', () => {
    const s = readSettings({ narration: 'fr', primary: 'es', artStyle: 'neon', sessionMinutes: 20, season: 'winter', rate: '1.2' });
    expect(s).toMatchObject({ narration: 'de', primary: 'es', artStyle: 'painted', sessionMinutes: 20, season: 'winter', rate: 0.9 });
  });
  it('voices: a chosen voice stays, broken entries are dropped', () => {
    expect(readSettings({ voiceURI: { de: 'com.apple.anna', es: 5 } }).voiceURI).toEqual({ de: 'com.apple.anna', es: null });
    expect(readSettings({ voiceURI: 'x' }).voiceURI).toEqual({ de: null, es: null });
  });
  it('nothing stored: the safe defaults', () => {
    expect(readSettings(undefined)).toMatchObject({ narration: 'de', together: false, sessionMinutes: 15, adaptive: true });
  });
});

describe('progress from storage', () => {
  it('a broken entry is dropped, never the whole journal', () => {
    const p = readProgress({ found: { biber: { first: '2026-12-07T10:00:00.000Z', taps: 3 }, bad: null, nodate: { taps: 2 }, wrongdate: { first: 'gestern' } }, lastSpecies: 7 });
    expect(Object.keys(p.found)).toEqual(['biber']);
    expect(p.found.biber.taps).toBe(3);
    expect(p.lastSpecies).toBeNull();
  });
  it('found: null or a list (seen after broken saves) gives an empty journal', () => {
    expect(readProgress({ found: null }).found).toEqual({});
    expect(readProgress({ found: [1, 2] }).found).toEqual({});
    expect(readProgress('x')).toEqual({ found: {}, lastSpecies: null, seasonHeard: {} });
  });
  it('a missing or odd tap count becomes 1', () => {
    expect(cleanFound({ a: { first: '2026-01-01', taps: -4 } }).a.taps).toBe(1);
    expect(cleanFound({ a: { first: '2026-01-01', taps: 2.7 } }).a.taps).toBe(2);
  });
  it('season news: only strings survive', () => {
    expect(cleanStrings({ map: 'winter', cancun: 3 })).toEqual({ map: 'winter' });
    expect(readProgress({ seasonHeard: [] }).seasonHeard).toEqual({});
  });
});

describe('adaptivity from storage', () => {
  it('each game checked on its own: a broken game starts fresh, the others keep their level', () => {
    const a = readAdapt({ find: { choices: 4, streak: 2, helped: 0 }, sound: 'x', globe: { choices: 'many' } });
    expect(a.find.choices).toBe(4);
    expect(a.sound).toEqual(readAdapt(undefined).sound);
    expect(a.globe.choices).toBe(readAdapt(undefined).globe.choices);
  });
});

describe('family people from storage', () => {
  it('broken people are dropped', () => {
    expect(cleanPersons([defaultPersons[0], { id: 'x' }, null, { id: 'y', name: 'Oma', langs: ['fr'], xochi: false }])).toEqual([defaultPersons[0]]);
    expect(cleanPersons('nope')).toEqual([]);
  });
});
