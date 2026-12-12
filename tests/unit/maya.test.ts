// Maya & Azteken (M5): the word game, the pyramid's Maya numbers, the story and their lines and voices.
import { describe, expect, it } from 'vitest';
import maya from '../../content/lines/maya.json';
import story from '../../content/lines/story.json';
import manifest from '../../content/voice-manifest.json';
import ui from '../../content/ui.json';
import { WORDS } from '../../src/games/words';
import { TERRACES, terrace, TEMPLE, mayaDigits, GROUND } from '../../src/games/pyramid';
import { RANGE } from '../../src/core/adapt';
import { storyIcon, storyOfRegion } from '../../src/games/stories';
import { regionById, speciesOf } from '../../src/core/content';

const voices = manifest as Record<string, string>;
const hasVoice = (key: string) => !!voices[`de/${key}`] && !!voices[`es/${key}`];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

describe('Wörter von früher', () => {
  it('has six Nahuatl words, each with a question, an answer and a voice for both', () => {
    expect(WORDS.map((w) => w.id)).toEqual(['kakao', 'tomate', 'avocado', 'kojote', 'chili', 'axolotl']);
    for (const w of WORDS) {
      for (const k of [`ask${cap(w.id)}`, `right${cap(w.id)}`]) {
        expect(maya[k as keyof typeof maya], k).toBeTruthy();
        expect(hasVoice(`maya.${k}`), k).toBe(true);
      }
    }
  });
  it('leaves out chocolate: its Nahuatl origin is disputed', () => {
    expect(WORDS.some((w) => /choc|xoco/i.test(w.nahuatl))).toBe(false);
  });
  it('every word has a painted picture, except the axolotl, who is Xochi', () => {
    const icons = (ui as unknown as { pics: Record<string, string> }).pics;
    for (const w of WORDS.filter((x) => x.id !== 'axolotl')) expect(icons[w.icon], w.id).toBeTruthy();
  });
  it('the adaptivity shows 2 to 4 pictures, at most as many as there are words', () => {
    expect(RANGE.words).toEqual({ min: 2, start: 2, max: 4 });
    expect(RANGE.words.max).toBeLessThanOrEqual(WORDS.length);
  });
});

describe('Pyramide bauen', () => {
  it('writes Maya numbers as bars of five and dots of one', () => {
    expect(mayaDigits(1)).toEqual({ bars: [], dots: 1 });
    expect(mayaDigits(5)).toEqual({ bars: [0], dots: 0 });
    expect(mayaDigits(7)).toEqual({ bars: [0], dots: 2 });
    expect(mayaDigits(9)).toEqual({ bars: [0], dots: 4 });
    expect(mayaDigits(10)).toEqual({ bars: [0, 1], dots: 0 });
    expect(mayaDigits(19)).toEqual({ bars: [0, 1, 2], dots: 4 });
    expect(() => mayaDigits(20)).toThrow();
  });
  it('has nine terraces like El Castillo, each narrower and on top of the one below, the temple on the top one', () => {
    expect(TERRACES).toBe(9);
    expect(terrace(0).y + terrace(0).h).toBe(GROUND);
    for (let i = 1; i < TERRACES; i++) {
      expect(terrace(i).w).toBeLessThan(terrace(i - 1).w);
      expect(terrace(i).y + terrace(i).h).toBe(terrace(i - 1).y);
    }
    const top = terrace(TERRACES - 1);
    expect(TEMPLE.y + TEMPLE.h).toBe(top.y);
    expect(TEMPLE.w).toBeLessThan(top.w);
  });
  it('the pyramid stays inside what the iPad shows (x 133–1467) and under the top bar', () => {
    const b = terrace(0);
    expect(b.x).toBeGreaterThan(133);
    expect(b.x + b.w).toBeLessThan(1467);
    expect(TEMPLE.y).toBeGreaterThan(150);
  });
  it('counts every terrace and says every step of the light serpent, in both languages with voices', () => {
    for (let i = 1; i <= TERRACES; i++) expect(hasVoice(`maya.py${i}`), `py${i}`).toBe(true);
    for (const k of ['pyIntro', 'pyNudge', 'pyTemple', 'pyStairs', 'pyEvening', 'pySerpent', 'pyKukulkan']) expect(hasVoice(`maya.${k}`), k).toBe(true);
  });
});

describe('Vom Kakao zum Getränk', () => {
  it('has the four steps and the pouring, with pictures and voices', () => {
    const icons = (ui as unknown as { pics: Record<string, string> }).pics;
    for (const k of ['cacaoTree', 'cacaoOpen', 'cacaoBeans', 'cacaoCup']) expect(icons[k], k).toBeTruthy();
    for (const k of ['cacaoIntro', 'cacaoTree', 'cacaoPod', 'cacaoBeans', 'cacaoDrink', 'cacaoWrong', 'cacaoPour', 'cacaoMore', 'cacaoDone'])
      expect(hasVoice(`maya.${k}`), k).toBe(true);
  });
});

describe('Xólotl und der Axolotl', () => {
  it('is the story of the Maya island, with its pictures and voices', () => {
    expect(storyOfRegion.maya).toBe('xolotl');
    expect(storyIcon.xolotl.name).toBe('xolo');
    const bg = ui.bg as Record<string, string>;
    for (const k of ['xolotl-sun', 'xolotl-mais', 'xolotl-agave', 'xolotl-lake', 'xolotl-today']) expect(bg[k], k).toBeTruthy();
    for (const k of Object.keys(story).filter((x) => x.startsWith('xo'))) expect(hasVoice(`story.${k}`), k).toBe(true);
    expect(Object.keys(story).filter((x) => x.startsWith('xo'))).toHaveLength(7);
  });
  it('tells it gently: nobody dies in it', () => {
    for (const k of Object.keys(story).filter((x) => x.startsWith('xo'))) {
      const l = story[k as keyof typeof story];
      expect(l.de, k).not.toMatch(/tot|stirb|starb|töte|opfer/i);
      expect(l.es, k).not.toMatch(/muert|mori|murió|mató|sacrific/i);
    }
  });
});

describe('the island', () => {
  it('has ten things to discover and a picture of the island and the pyramid plaza', () => {
    expect(speciesOf('maya')).toHaveLength(10);
    expect(regionById('maya')?.sort).toBe('none');
    expect((ui.isles as Record<string, unknown>).maya).toBeTruthy();
    expect((ui.bg as Record<string, string>)['pyramid-plaza']).toBeTruthy();
  });
});
