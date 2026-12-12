// Soft adaptivity (spec §10.2), pure rules: no Svelte, no storage, so they are easy to test.
// - 3 rounds in a row without help → one more picture next time.
// - 2 rounds in a row with help (a wrong tap or a repeated question) → one picture less.
// - Animals she discovered 1, 3 or 7 days ago come back first (spaced repetition).

/** globe (Erdteile): 1 = the Earth turns to the asked continent first, 2 = she finds it herself.
 *  earth (Erdteile-Puzzle): 1 = the Earth turns to the piece's place and its shadow glows, 2 = she turns it herself.
 *  words (Maya & Azteken, "Wörter von früher"): pictures to choose from for a Nahuatl word. */
export type AdaptGame = 'find' | 'sound' | 'globe' | 'earth' | 'words';

export const RANGE: Record<AdaptGame, { min: number; start: number; max: number }> = {
  find: { min: 2, start: 3, max: 4 },
  sound: { min: 2, start: 2, max: 3 },
  globe: { min: 1, start: 1, max: 2 },
  earth: { min: 1, start: 1, max: 2 },
  words: { min: 2, start: 2, max: 4 }
};

export const UP_AFTER = 3;
export const DOWN_AFTER = 2;

export interface AdaptState {
  /** Pictures to choose from. */
  choices: number;
  /** Rounds in a row solved without help. */
  streak: number;
  /** Rounds in a row that needed help. */
  helped: number;
}

export const startState = (g: AdaptGame): AdaptState => ({ choices: RANGE[g].start, streak: 0, helped: 0 });

/** The state after one solved round. */
export function step(g: AdaptGame, s: AdaptState, neededHelp: boolean): AdaptState {
  const { min, max } = RANGE[g];
  const choices = Math.min(max, Math.max(min, s.choices));
  if (neededHelp) {
    const helped = s.helped + 1;
    if (helped >= DOWN_AFTER && choices > min) return { choices: choices - 1, streak: 0, helped: 0 };
    return { choices, streak: 0, helped };
  }
  const streak = s.streak + 1;
  if (streak >= UP_AFTER && choices < max) return { choices: choices + 1, streak: 0, helped: 0 };
  return { choices, streak, helped: 0 };
}

export const REVIEW_DAYS = [1, 3, 7];

/** Whole calendar days (local time) from `from` to `to`. */
export function daysBetween(from: Date, to: Date): number {
  const a = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const b = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

/** Species ids whose first discovery was 1, 3 or 7 days before `now`. */
export function reviewDue(found: Record<string, { first: string }>, now: Date): Set<string> {
  const due = new Set<string>();
  for (const [id, f] of Object.entries(found)) {
    const d = new Date(f.first);
    if (!isNaN(d.getTime()) && REVIEW_DAYS.includes(daysBetween(d, now))) due.add(id);
  }
  return due;
}
