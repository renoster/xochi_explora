// Xochi talking in a screen: her mood follows what she says (talk while speaking, happy for praise, calm afterwards).
// Every game and scene used to carry its own copy of this.
import { sayAll, type Line } from './audio.svelte';

export type Mood = 'idle' | 'talk' | 'happy';

export function createTalker() {
  let mood = $state<Mood>('idle');
  return {
    get mood() {
      return mood;
    },
    set mood(m: Mood) {
      mood = m;
    },
    /** Speaks the lines; resolves true when they were said to the end (false when something stopped them). */
    async speak(ls: Line[], happy = false): Promise<boolean> {
      mood = happy ? 'happy' : 'talk';
      const done = await sayAll(ls);
      if (done) mood = 'idle';
      return done;
    }
  };
}
