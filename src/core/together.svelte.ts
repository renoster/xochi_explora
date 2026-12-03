// Together Mode (spec §7.2): after a discovery, a small parent card slides in with one surprising fact.
import { settings } from './settings.svelte';

export const peek = $state({ id: null as string | null, n: 0, seq: 0 });

export function showPeek(id: string, n: number) {
  if (!settings.together) return;
  peek.id = id;
  peek.n = n;
  peek.seq++;
}

export function hidePeek() {
  peek.id = null;
}
