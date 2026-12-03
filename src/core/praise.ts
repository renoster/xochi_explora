import { lines, xochi } from './i18n';
import type { Line } from './audio.svelte';

const variants = ['praise', 'wow', 'yes'] as const;
let n = 0;

/** Rotating praise (effort/attention, never "smart" – spec §3). */
export function praise(): Line[] {
  const k = variants[n++ % variants.length];
  return lines(`xochi.${k}`, xochi[k]);
}
