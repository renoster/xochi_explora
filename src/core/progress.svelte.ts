// What the child has discovered (spec §9.1). Stays on the device (localStorage).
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

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { found: {}, lastSpecies: null, seasonHeard: {}, ...(JSON.parse(raw) as Partial<Progress>) };
  } catch {
    /* fall back to empty progress */
  }
  return { found: {}, lastSpecies: null, seasonHeard: {} };
}

export const progress: Progress = $state(load());

$effect.root(() => {
  $effect(() => {
    const json = JSON.stringify(progress);
    try {
      localStorage.setItem(KEY, json);
    } catch {
      /* ignore */
    }
  });
});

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
