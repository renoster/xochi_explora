// Soft adaptivity state per game (spec §10.2). Stays on the device (localStorage).
import { RANGE, reviewDue, startState, step, type AdaptGame, type AdaptState } from './adapt';
import { settings } from './settings.svelte';
import { progress } from './progress.svelte';
import { mergeTyped } from './stored';
import { persisted } from './persisted.svelte';

const KEY = 'xochi.adapt.v1';
type Store = Record<AdaptGame, AdaptState>;

const fresh = (): Store => ({ find: startState('find'), sound: startState('sound'), globe: startState('globe'), earth: startState('earth'), words: startState('words') });

/** Stored levels, each game checked on its own (numbers only; a broken game starts fresh). */
export const readAdapt = (stored: unknown): Store => {
  const f = fresh();
  const s = (typeof stored === 'object' && stored !== null ? stored : {}) as Record<string, unknown>;
  for (const g of Object.keys(f) as AdaptGame[]) f[g] = mergeTyped(f[g], s[g]);
  return f;
};

export const adapt: Store = persisted(KEY, readAdapt);

/** Pictures to show in the next round. */
export function choicesFor(g: AdaptGame): number {
  if (!settings.adaptive) return RANGE[g].start;
  const { min, max } = RANGE[g];
  return Math.min(max, Math.max(min, adapt[g].choices));
}

/** Call once per solved round. */
export function recordRound(g: AdaptGame, neededHelp: boolean) {
  if (settings.adaptive) adapt[g] = step(g, adapt[g], neededHelp);
}

export function resetAdapt() {
  Object.assign(adapt, fresh());
}

/** Discovered species that are due again today (1, 3 or 7 days after the first discovery). */
export const dueToday = () => reviewDue(progress.found, new Date());

/**
 * The next target: an animal due for repetition that was not asked yet in this game,
 * otherwise a random one from `base`.
 */
export function pickTarget<T extends { id: string }>(base: T[], asked: Set<string>, shuffle: (a: T[]) => T[]): T {
  const due = dueToday();
  const review = base.filter((s) => due.has(s.id) && !asked.has(s.id));
  return shuffle(review.length ? review : base)[0];
}
