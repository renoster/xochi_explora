// Soft adaptivity (spec §10.2): more or fewer pictures, spaced repetition after 1, 3 and 7 days.
import { beforeEach, describe, expect, it } from 'vitest';
import { RANGE, daysBetween, reviewDue, startState, step, type AdaptState } from '../../src/core/adapt';
import { adapt, choicesFor, pickTarget, recordRound, resetAdapt } from '../../src/core/adapt.svelte';
import { settings } from '../../src/core/settings.svelte';
import { progress, resetProgress } from '../../src/core/progress.svelte';

const run = (g: 'find' | 'sound', s: AdaptState, rounds: boolean[]) => rounds.reduce((a, h) => step(g, a, h), s);
const ok = (n: number) => Array<boolean>(n).fill(false);
const help = (n: number) => Array<boolean>(n).fill(true);

describe('step', () => {
  it('starts at 3 pictures for find-it and 2 for the sound game', () => {
    expect(startState('find').choices).toBe(3);
    expect(startState('sound').choices).toBe(2);
  });

  it('adds a picture after 3 rounds in a row without help, not after 2', () => {
    expect(run('find', startState('find'), ok(2)).choices).toBe(3);
    expect(run('find', startState('find'), ok(3)).choices).toBe(4);
  });

  it('a round with help breaks the streak', () => {
    expect(run('find', startState('find'), [false, false, true, false, false]).choices).toBe(3);
  });

  it('removes a picture after 2 rounds in a row with help, not after 1', () => {
    expect(run('find', startState('find'), help(1)).choices).toBe(3);
    expect(run('find', startState('find'), help(2)).choices).toBe(2);
    expect(run('find', startState('find'), [true, false, true]).choices).toBe(3);
  });

  it('stays inside the range of each game', () => {
    for (const g of ['find', 'sound'] as const) {
      expect(run(g, startState(g), ok(30)).choices).toBe(RANGE[g].max);
      expect(run(g, startState(g), help(30)).choices).toBe(RANGE[g].min);
    }
    expect(RANGE.find.max).toBeLessThanOrEqual(4); // spec §11: at most 3–4 choices per screen
  });

  it('a new level needs a fresh streak', () => {
    const four = run('find', startState('find'), ok(3));
    expect(step('find', four, true).choices).toBe(4);
    expect(run('find', four, help(2)).choices).toBe(3);
  });
});

describe('spaced repetition', () => {
  const now = new Date(2026, 11, 11, 9, 0);
  const daysAgo = (d: number, h = 18) => new Date(2026, 11, 11 - d, h, 0).toISOString();

  it('counts calendar days, not 24-hour blocks', () => {
    expect(daysBetween(new Date(2026, 11, 10, 23, 30), new Date(2026, 11, 11, 0, 30))).toBe(1);
    expect(daysBetween(new Date(2026, 2, 28, 12), new Date(2026, 2, 30, 12))).toBe(2); // over the DST switch
  });

  it('animals found 1, 3 or 7 days ago are due, others not', () => {
    const found = Object.fromEntries([0, 1, 2, 3, 5, 7, 8].map((d) => [`a${d}`, { first: daysAgo(d) }]));
    expect([...reviewDue(found, now)].sort()).toEqual(['a1', 'a3', 'a7']);
  });

  it('ignores a broken date', () => {
    expect(reviewDue({ x: { first: 'kaputt' } }, now).size).toBe(0);
  });
});

describe('store', () => {
  beforeEach(() => {
    resetAdapt();
    resetProgress();
    settings.adaptive = true;
  });

  it('records rounds and reports the pictures, reset goes back to the start', () => {
    for (let i = 0; i < 3; i++) recordRound('find', false);
    expect(choicesFor('find')).toBe(4);
    expect(choicesFor('sound')).toBe(2);
    resetAdapt();
    expect(choicesFor('find')).toBe(3);
  });

  it('switched off: the start number, and nothing is recorded', () => {
    settings.adaptive = false;
    for (let i = 0; i < 3; i++) recordRound('sound', false);
    expect(choicesFor('sound')).toBe(2);
    settings.adaptive = true;
    expect(adapt.sound.choices).toBe(2);
  });

  it('a due animal is picked first, but only once per game', () => {
    const yesterday = new Date(Date.now() - 86_400_000).toISOString();
    progress.found = { b: { first: yesterday, taps: 1 } };
    const base = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    const asked = new Set<string>();
    const first = (a: { id: string }[]) => a; // no shuffle: takes the first candidate
    expect(pickTarget(base, asked, first).id).toBe('b');
    asked.add('b');
    expect(pickTarget(base, asked, first).id).toBe('a');
  });
});
