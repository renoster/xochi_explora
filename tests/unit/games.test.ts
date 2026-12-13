// The list of games and what Xochi says when one opens (src/core/games.ts).
import { beforeEach, describe, expect, it } from 'vitest';
import { GAMES, gameIntro, isGame } from '../../src/core/games';
import { regionById, regions } from '../../src/core/content';
import { settings } from '../../src/core/settings.svelte';
import { spokenTexts } from '../../src/core/spoken';

describe('the games', () => {
  beforeEach(() => Object.assign(settings, { narration: 'de', primary: 'de' }));
  it('isGame knows exactly the games, not the other screens', () => {
    for (const g of GAMES) expect(isGame(g)).toBe(true);
    for (const s of ['map', 'region', 'journal', 'goodbye', '']) expect(isGame(s)).toBe(false);
  });
  it('every game has an intro line in every region, with a recordable key and a text', () => {
    const known = spokenTexts();
    for (const r of regions)
      for (const g of GAMES) {
        const ls = gameIntro(g, r);
        expect(ls.length, `${g} in ${r.id}`).toBeGreaterThan(0);
        for (const l of ls) {
          expect(known.has(l.key), l.key).toBe(true);
          expect(l.text, l.key).toBeTruthy();
        }
      }
  });
  it('the sorting game asks about food in Dino-Zeit and about homes elsewhere', () => {
    expect(gameIntro('sort', regionById('dinos')!)[0].key).toBe('xochi.sortIntroDiet');
    expect(gameIntro('sort', regionById('oberbayern')!)[0].key).toBe('xochi.sortIntro');
  });
  it('each game opens with its own sentence', () => {
    const want: Record<string, string> = {
      find: 'xochi.findIntro', puzzle: 'xochi.puzzleIntro', sound: 'xochi.soundIntro', sort: 'xochi.sortIntro', dig: 'xochi.digIntro',
      story: 'story.intro', size: 'space.sizeIntro', daynight: 'space.dnIntro', continents: 'continents.intro',
      words: 'maya.wordIntro', cacao: 'maya.cacaoIntro', pyramid: 'maya.pyIntro'
    };
    const r = regionById('maya')!;
    for (const g of GAMES) expect(gameIntro(g, r)[0].key, g).toBe(want[g]);
    expect(Object.keys(want).sort()).toEqual([...GAMES].sort());
  });
  it('the intros follow the language setting', () => {
    settings.narration = 'es';
    expect(gameIntro('find', regionById('cancun')!)[0].lang).toBe('es');
  });
});
