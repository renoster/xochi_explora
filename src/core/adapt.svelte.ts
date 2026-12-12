// Soft adaptivity state per game (spec §10.2). Stays on the device (localStorage).
import { RANGE, reviewDue, startState, step, type AdaptGame, type AdaptState } from './adapt';
import { settings } from './settings.svelte';
import { progress } from './progress.svelte';

const KEY = 'xochi.adapt.v1';
type Store = Record<AdaptGame, AdaptState>;

const fresh = (): Store => ({ find: startState('find'), sound: startState('sound'), globe: startState('globe'), earth: startState('earth'), words: startState('words') });

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...(JSON.parse(raw) as Partial<Store>) };
  } catch {
    /* fall back to the start */
  }
  return fresh();
}

export const adapt: Store = $state(load());

$effect.root(() => {
  $effect(() => {
    const json = JSON.stringify(adapt);
    try {
      localStorage.setItem(KEY, json);
    } catch {
      /* ignore */
    }
  });
});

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
