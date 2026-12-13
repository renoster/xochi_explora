// Reading saved state back from localStorage, safely: whatever is stored (an old version, a half-written value,
// wrong types) the app gets something it can work with. Only values of the right type are kept, the rest falls
// back to the defaults. Pure functions, unit-tested.

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Parses JSON, or undefined when there is nothing or it is broken. */
export function parseStored(raw: string | null): unknown {
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/**
 * Keeps each field of `stored` whose type matches the default (and, with `allowed`, whose value is one of the allowed
 * ones); nested plain objects are checked the same way. Numbers must be finite.
 */
export function mergeTyped<T extends object>(defaults: T, stored: unknown, allowed: Partial<Record<keyof T, readonly unknown[]>> = {}): T {
  const out = structuredClone(defaults) as Record<string, unknown>;
  if (!isObj(stored)) return out as T;
  for (const [k, def] of Object.entries(defaults)) {
    const v = stored[k];
    if (v === undefined) continue;
    const ok = allowed[k as keyof T];
    if (ok) {
      if (ok.includes(v)) out[k] = v;
    } else if (isObj(def)) {
      if (isObj(v)) out[k] = mergeTyped(def, v);
    } else if (def === null) {
      if (v === null || typeof v === 'string') out[k] = v;
    } else if (typeof def === 'number') {
      if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    } else if (typeof v === typeof def) out[k] = v;
  }
  return out as T;
}

export interface FoundEntry {
  first: string;
  taps: number;
}

/** The discovered species: only entries with a date and a tap count survive. */
export function cleanFound(v: unknown): Record<string, FoundEntry> {
  const out: Record<string, FoundEntry> = {};
  if (!isObj(v)) return out;
  for (const [id, f] of Object.entries(v)) {
    if (!isObj(f) || typeof f.first !== 'string' || Number.isNaN(Date.parse(f.first))) continue;
    const taps = typeof f.taps === 'number' && Number.isFinite(f.taps) && f.taps >= 1 ? Math.floor(f.taps) : 1;
    out[id] = { first: f.first, taps };
  }
  return out;
}

/** A record of strings (e.g. which season's news was told where). */
export function cleanStrings(v: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (isObj(v)) for (const [k, s] of Object.entries(v)) if (typeof s === 'string') out[k] = s;
  return out;
}
