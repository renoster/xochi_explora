// The games a region screen opens, and what Xochi says when one starts. One list instead of a function per game.
import type { Line } from './audio.svelte';
import { lines, xochi } from './i18n';
import type { Region } from './content';
import story from '../../content/lines/story.json';
import space from '../../content/lines/space.json';
import continents from '../../content/lines/continents.json';
import maya from '../../content/lines/maya.json';

export const GAMES = ['find', 'puzzle', 'sound', 'sort', 'dig', 'story', 'size', 'daynight', 'continents', 'words', 'cacao', 'pyramid'] as const;
export type GameName = (typeof GAMES)[number];

export const isGame = (name: string): name is GameName => (GAMES as readonly string[]).includes(name);

/** Xochi's first words when a game opens (spoken inside the tap, then handed to the game). */
export function gameIntro(name: GameName, region: Region): Line[] {
  switch (name) {
    case 'find':
      return lines('xochi.findIntro', xochi.findIntro);
    case 'puzzle':
      return lines('xochi.puzzleIntro', xochi.puzzleIntro);
    case 'sound':
      return lines('xochi.soundIntro', xochi.soundIntro);
    case 'sort':
      return region.sort === 'diet' ? lines('xochi.sortIntroDiet', xochi.sortIntroDiet) : lines('xochi.sortIntro', xochi.sortIntro);
    case 'dig':
      return lines('xochi.digIntro', xochi.digIntro);
    case 'story':
      return lines('story.intro', story.intro);
    case 'size':
      return lines('space.sizeIntro', space.sizeIntro);
    case 'daynight':
      return lines('space.dnIntro', space.dnIntro);
    case 'continents':
      return lines('continents.intro', continents.intro);
    case 'words':
      return lines('maya.wordIntro', maya.wordIntro);
    case 'cacao':
      return lines('maya.cacaoIntro', maya.cacaoIntro);
    case 'pyramid':
      return lines('maya.pyIntro', maya.pyIntro);
  }
}
