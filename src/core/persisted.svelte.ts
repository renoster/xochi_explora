// A piece of state that is saved on the device (localStorage) after every change and read back safely at start.
import { parseStored } from './stored';

/**
 * `read` turns whatever is stored (possibly nothing, broken or from an older version) into a valid value;
 * the result is reactive state that saves itself.
 */
export function persisted<T extends object>(key: string, read: (stored: unknown) => T): T {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    /* no storage (private mode): start fresh */
  }
  const state = $state(read(parseStored(raw)));
  $effect.root(() => {
    $effect(() => {
      const json = JSON.stringify(state);
      try {
        localStorage.setItem(key, json);
      } catch {
        /* ignore quota / private mode errors */
      }
    });
  });
  return state;
}
