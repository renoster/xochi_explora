import { SEASONS, type Season } from './season';
import { mergeTyped } from './stored';
import { persisted } from './persisted.svelte';

export type Lang = 'de' | 'es';
export type Narration = Lang | 'both';

export interface Settings {
  /** Language Xochi speaks in. 'both' = names in both languages, facts in `primary`. */
  narration: Narration;
  primary: Lang;
  /** Language of the parent card and parent area. */
  parentLang: Lang;
  /** Chosen speech voice per language (null = pick the best automatically). */
  voiceURI: Record<Lang, string | null>;
  rate: number;
  /** iOS audio session type (see audio.svelte.ts applyAudioSession). */
  audioMode: 'playback' | 'auto';
  /** Together Mode (spec §7.2): a small parent card slides in after each discovery. */
  together: boolean;
  /** Puzzle size the parent chose (6–25 pieces). */
  puzzlePieces: number;
  /** Session length in minutes before Xochi's goodbye ritual (0 = off). */
  sessionMinutes: number;
  /** Painted pictures (where there are some) or the simple drawn ones. */
  artStyle: 'painted' | 'drawn';
  /** Season of the seasonal surprises: from the iPad's date, or one the parents picked. */
  season: 'auto' | Season;
  /** Soft adaptivity (spec §10.2): more or fewer pictures, depending on how she does. */
  adaptive: boolean;
}

const KEY = 'xochi.settings.v1';

const defaults: Settings = {
  narration: 'de',
  primary: 'de',
  parentLang: 'de',
  voiceURI: { de: null, es: null },
  rate: 0.9,
  audioMode: 'playback',
  together: false,
  puzzlePieces: 6,
  sessionMinutes: 15,
  artStyle: 'painted',
  season: 'auto',
  adaptive: true
};

/** The values a choice may take; anything else stored (an old or broken value) falls back to the default. */
const ALLOWED = {
  narration: ['de', 'es', 'both'],
  primary: ['de', 'es'],
  parentLang: ['de', 'es'],
  audioMode: ['playback', 'auto'],
  artStyle: ['painted', 'drawn'],
  season: ['auto', ...SEASONS]
} as const;

/** Stored settings, each value checked (wrong types and unknown choices fall back to the defaults). */
export const readSettings = (stored: unknown): Settings => mergeTyped(defaults, stored, ALLOWED);

// Saved after every change (stays on the device only).
export const settings: Settings = persisted(KEY, readSettings);

export const otherLang = (l: Lang): Lang => (l === 'de' ? 'es' : 'de');
