// What the child has discovered (spec §9.1). Stays on the device (localStorage).
import { cleanFound, cleanStrings } from './stored';
import { persisted } from './persisted.svelte';
const KEY = 'xochi.progress.v1';

interface Found {
  /** first discovery, ISO date */
  first: string;
  /** number of taps, also picks the next fact */
  taps: number;
}

interface Progress {
  found: Record<string, Found>;
  lastSpecies: string | null;
  /** Region (or 'map') → the season whose surprise Xochi last told there, so she tells it once a season. */
  seasonHeard: Record<string, string>;
}

/** Stored progress, checked entry by entry (a broken entry is dropped, never the whole journal). */
export function readProgress(stored: unknown): Progress {
  const s = (typeof stored === 'object' && stored !== null ? stored : {}) as Record<string, unknown>;
  return {
    found: cleanFound(s.found),
    lastSpecies: typeof s.lastSpecies === 'string' ? s.lastSpecies : null,
    seasonHeard: cleanStrings(s.seasonHeard)
  };
}

export const progress: Progress = persisted(KEY, readProgress);

export const isFound = (id: string) => id in progress.found;

/** Records a tap on a species. Returns whether this was the first discovery and the tap index. */
export function discover(id: string): { first: boolean; tap: number } {
  const f = progress.found[id];
  progress.lastSpecies = id;
  if (!f) {
    progress.found[id] = { first: new Date().toISOString(), taps: 1 };
    return { first: true, tap: 0 };
  }
  f.taps++;
  return { first: false, tap: f.taps - 1 };
}

export function resetProgress() {
  progress.found = {};
  progress.lastSpecies = null;
  progress.seasonHeard = {};
}
