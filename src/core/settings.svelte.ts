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
  audioSession: 'playback' | 'auto';
}

const KEY = 'xochi.settings.v1';

const defaults: Settings = {
  narration: 'de',
  primary: 'de',
  parentLang: 'de',
  voiceURI: { de: null, es: null },
  rate: 0.9,
  audioSession: 'auto'
};

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Settings>;
      return { ...defaults, ...p, voiceURI: { ...defaults.voiceURI, ...(p.voiceURI ?? {}) } };
    }
  } catch {
    /* corrupted or unavailable storage: fall back to defaults */
  }
  return structuredClone(defaults);
}

export const settings: Settings = $state(load());

// Persist every change (stays on the device only).
$effect.root(() => {
  $effect(() => {
    const json = JSON.stringify(settings);
    try {
      localStorage.setItem(KEY, json);
    } catch {
      /* ignore quota / private mode errors */
    }
  });
});

export const otherLang = (l: Lang): Lang => (l === 'de' ? 'es' : 'de');
