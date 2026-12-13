// Xochi talking in a screen: her mood follows what she says (talk while speaking, happy for praise, calm afterwards).
// Every game and scene used to carry its own copy of this.
import { sayAll, type Line } from './audio.svelte';

export type Mood = 'idle' | 'talk' | 'happy';

export interface SpeakOptions {
  /** Happy the whole time (praise). */
  happy?: boolean;
  /** Happy for a moment, then talking (a discovery in a scene). */
  happyFirst?: boolean;
  /** Wait this long before the first line (ms), e.g. until an animal has dived. */
  delay?: number;
}

export function createTalker() {
  let mood = $state<Mood>('idle');
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    get mood() {
      return mood;
    },
    set mood(m: Mood) {
      clearTimeout(timer);
      mood = m;
    },
    /** Speaks the lines; resolves true when they were said to the end (false when something stopped them). */
    async speak(ls: Line[], opts: boolean | SpeakOptions = false): Promise<boolean> {
      const o: SpeakOptions = typeof opts === 'boolean' ? { happy: opts } : opts;
      clearTimeout(timer);
      mood = o.happy || o.happyFirst ? 'happy' : 'talk';
      if (o.happyFirst)
        timer = setTimeout(() => {
          if (mood === 'happy') mood = 'talk';
        }, 1200);
      const done = await sayAll(ls, { delay: o.delay });
      if (done) {
        clearTimeout(timer);
        mood = 'idle';
      }
      return done;
    }
  };
}
