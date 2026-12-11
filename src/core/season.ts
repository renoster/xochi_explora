// Seasonal surprises (spec §9.3): the iPad's date picks the season (works offline), parents can pick one by hand.
// Everything a season changes is listed here; the spoken lines are in content/lines/season.json (audio key "season.<name>").
import seasonLines from '../../content/lines/season.json';
import type { Bi } from './i18n';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];

/** Northern hemisphere (Bavaria and Mexico both): Dec–Feb winter, Mar–May spring, Jun–Aug summer, Sep–Nov autumn. */
export function seasonOf(d: Date): Season {
  const m = d.getMonth(); // 0 = January
  if (m === 11 || m <= 1) return 'winter';
  if (m <= 4) return 'spring';
  if (m <= 7) return 'summer';
  return 'autumn';
}

/** Something extra in a scene that is not tapped: a whale calf, hatchlings, flowers. */
export type Extra =
  /** A smaller copy of a species' own picture (a calf next to its mother). */
  | { kind: 'young'; of: string; x: number; y: number; scale: number; page?: number; flip?: boolean }
  /** A painted picture (only in the painted look), in scene units: x = middle, y = bottom edge. */
  | { kind: 'pic'; src: string; x: number; y: number; w: number; h: number; page?: number };

export interface SeasonRegion {
  /** Said after the region's own welcome, the first time she comes in this season. */
  arrive?: string;
  /** Painted snow scenes instead of the usual ones (painted look). */
  bg?: string;
  bg2?: string;
  /** Snowflakes falling over the scene. */
  snow?: boolean;
  /** No butterflies flying about. */
  noFlyers?: boolean;
  /** Species asleep (winter sleep): they show Zzz, and their tap line replaces the fact on every tap. */
  sleep?: string[];
  /** Species singing (courtship): little music notes float up from them. */
  sing?: string[];
  /** Another picture for a species this season (painted look), e.g. the curled-up sleeping marmot. */
  art?: Record<string, string>;
  /** Season line a species says on every other tap, instead of its usual fact. */
  tap?: Record<string, string>;
  extras?: Extra[];
}

export interface SeasonInfo {
  regions: Record<string, SeasonRegion>;
  /** On the world map, after Xochi's greeting, once a season. */
  map?: { line: string; monarchs?: boolean };
}

export const seasons: Record<Season, SeasonInfo> = {
  winter: {
    regions: {
      oberbayern: {
        arrive: 'winterOberbayern',
        bg: 'art/oberbayern-winter.webp',
        bg2: 'art/oberbayern-2-winter.webp',
        snow: true,
        noFlyers: true,
        sleep: ['murmeltier'],
        art: { murmeltier: 'murmeltier-schlaf' },
        tap: { murmeltier: 'winterMurmeltier' }
      },
      loscabos: {
        arrive: 'winterLosCabos',
        tap: { buckelwal: 'winterBuckelwal', grauwal: 'winterGrauwal' },
        extras: [
          { kind: 'young', of: 'buckelwal', x: 1390, y: 645, scale: 0.4 },
          { kind: 'young', of: 'grauwal', x: 1050, y: 735, scale: 0.28 }
        ]
      }
    }
  },
  spring: {
    regions: {
      oberbayern: {
        arrive: 'springOberbayern',
        sing: ['auerhuhn'],
        tap: { auerhuhn: 'springAuerhuhn', frauenschuh: 'springFrauenschuh' }
      }
    }
  },
  summer: {
    regions: {
      cancun: {
        arrive: 'summerCancun',
        tap: { walhai: 'summerWalhai', karettschildkroete: 'summerKarett' },
        extras: [
          { kind: 'young', of: 'walhai', x: 715, y: 800, scale: 0.5 },
          // hatchlings: tiny copies of the hawksbill crawling over the beach towards the sea
          { kind: 'young', of: 'karettschildkroete', x: 1110, y: 815, scale: 0.32 },
          { kind: 'young', of: 'karettschildkroete', x: 1175, y: 830, scale: 0.28 },
          { kind: 'young', of: 'karettschildkroete', x: 1235, y: 812, scale: 0.3 }
        ]
      }
    }
  },
  autumn: {
    regions: {
      cancun: {
        arrive: 'autumnCancun',
        extras: [
          { kind: 'pic', src: 'art/season-cempasuchil.webp', x: 700, y: 960, w: 150, h: 149 },
          { kind: 'pic', src: 'art/season-cempasuchil.webp', x: 760, y: 820, w: 130, h: 129 }
        ]
      }
    },
    map: { line: 'autumnMonarchs', monarchs: true }
  }
};

export const seasonText = seasonLines as Record<string, Bi>;
export const seasonKey = (name: string) => `season.${name}`;
