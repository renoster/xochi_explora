// Session length (spec §15): count active play time; Xochi warns a minute before, then says goodbye.
import { settings } from './settings.svelte';

export const session = $state({ elapsed: 0, warned: false, ended: false });

export function restartSession() {
  session.elapsed = 0;
  session.warned = false;
  session.ended = false;
}

/** Seconds left, or null when the timer is off. */
export function secondsLeft(): number | null {
  if (!settings.sessionMinutes) return null;
  return Math.max(0, settings.sessionMinutes * 60 - session.elapsed);
}
