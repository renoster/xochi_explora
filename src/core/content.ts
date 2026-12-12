// Content registry: every species / region is a JSON file in content/ (spec §14),
// so new animals need no code changes beyond their artwork.
import type { Bi } from './i18n';

export type Anim = 'dive' | 'hop' | 'wiggle' | 'flip' | 'puff' | 'sway' | 'sparkle' | 'swoop' | 'swim' | 'zip' | 'stomp';

/** Attribution for a downloaded photo or recording (CC0 / CC BY / public domain, from Wikimedia Commons). */
export interface Credit {
  author: string;
  license: string;
  licenseUrl: string | null;
  source: string;
  title: string;
  /** What we changed, e.g. "cropped, resized" (CC BY asks to say so). */
  changes: string;
}

export interface Fact extends Bi {
  stage: number;
  key: string;
}

export interface ParentFact {
  key: string;
  hook: Bi;
  deeper: Bi;
  connection: Bi | null;
}

export interface Species {
  id: string;
  region: string;
  /** 'body': the Sun, a planet or the Moon (Weltall). 'thing': something people made (Maya & Azteken: the pyramid, the hammock, the hipil). */
  kind: 'animal' | 'plant' | 'body' | 'thing';
  habitats: string[];
  /** Homes for the sorting game, when the habitat mapping alone would be wrong or missing. */
  sortHomes?: Home[];
  status: string;
  names: Bi & { sci: string };
  media: {
    illustration: string;
    /** Real photo in its own shape (public/photos/<id>.webp), shown big in the scene and journal. */
    photo: string | null;
    /** The same photo cropped to a square (public/photos/thumb/<id>.webp): stickers and small icons. */
    photoThumb?: string | null;
    /** Width and height of `photo` in pixels. */
    photoSize?: [number, number];
    photoCredit: Credit | null;
    /** Synthesized placeholder sound name (also the fallback when there is no real recording). */
    sound: string;
    /** Real recording of the animal (public/audio/calls/<id>.mp3). */
    call?: string | null;
    callCredit?: Credit | null;
  };
  anim: Anim[];
  /** Weltall: the real radius, for "Wer ist größer?". */
  attributes?: { radiusKm?: number };
  /** `eats` (dinosaurs): what it eats, said when it lands in the wrong group of the diet sorting game. */
  kid: { intro: Bi; hint: Bi; where: Bi; eats?: Bi; fossil?: Bi };
  facts: Fact[];
  parentCard: {
    profile: { size: Bi; status: Bi };
    facts: ParentFact[];
    talkPrompts: { de: string[]; es: string[] };
    realWorld: Bi;
  };
  links: string[];
  /** Where the facts come from; `supports` names the fact keys (and profile fields) each source backs. */
  factChecked: { by: string; date: string; sources: { url: string; title: string; supports?: string[] }[] };
}

export interface Placement {
  id: string;
  x: number;
  y: number;
  scale: number;
  /** 2 = on the region's second screen (reached with the arrow); default 1. */
  page?: number;
}

export interface Region {
  id: string;
  order: number;
  flag: string;
  names: Bi;
  lines: Partial<Record<'arrive' | 'allFound', Bi>>;
  species: Placement[];
  /** "diet": the sorting game asks "plants or hunter?" instead of "who lives where?" (dinosaurs); "none": no sorting game (Weltall). */
  sort?: 'diet' | 'none';
  /** No island and no scene: its animals are found on the globe of the Erdteile game (Welt). */
  onGlobe?: boolean;
}

const speciesFiles = import.meta.glob<Species>('../../content/species/*.json', { eager: true, import: 'default' });
const regionFiles = import.meta.glob<Region>('../../content/regions/*.json', { eager: true, import: 'default' });

// Real photos / recordings and their credits (written by scripts/fetch-media.mjs).
const mediaFiles = import.meta.glob<Record<string, Partial<Species['media']>>>('../../content/media.json', {
  eager: true,
  import: 'default'
});
const media = Object.values(mediaFiles)[0] ?? {};

export const species: Record<string, Species> = Object.fromEntries(
  Object.values(speciesFiles).map((s) => [s.id, { ...s, media: { ...s.media, ...media[s.id] } }])
);

export const regions: Region[] = Object.values(regionFiles).sort((a, b) => a.order - b.order);

export const regionById = (id: string) => regions.find((r) => r.id === id);

/** Species of a region, in scene order. */
export const speciesOf = (regionId: string): Species[] =>
  (regionById(regionId)?.species ?? []).map((p) => species[p.id]).filter(Boolean);

export const isPlayable = (r: Region) => r.species.length > 0;

/** Placeholder sounds that are not a real animal call (used for plants and silent animals). */
const GENERIC_SOUNDS = new Set(['sparkle', 'pop', 'splash', 'whoosh', 'bubbles', 'stomp']);

/** Species with a call of their own: the "Wer macht dieses Geräusch?" game uses only these. */
export const voicedOf = (regionId: string): Species[] =>
  speciesOf(regionId).filter((s) => !!s.media.call || !GENERIC_SOUNDS.has(s.media.sound));

/** Every species with a real photo or recording, for the credits page. */
export const credited = (): Species[] =>
  Object.values(species)
    .filter((s) => s.media.photoCredit || s.media.callCredit)
    .sort((a, b) => a.names.de.localeCompare(b.names.de));

// ---------- habitat sorting ("Wer wohnt wo?") ----------
/** The simple "homes" a 3-year-old can tell apart (spec §8: water / tree / mountain).
 *  Dinosaurs are sorted by what they eat instead: plant eaters and hunters (`sortHomes` in their JSON). */
export type Home = 'water' | 'forest' | 'jungle' | 'mountain' | 'desert' | 'beach' | 'plants' | 'hunters';
export const HOMES: Home[] = ['water', 'forest', 'jungle', 'mountain', 'desert', 'beach', 'plants', 'hunters'];

/** Detailed habitat -> home. Habitats not listed here (moor, cenote) need `sortHomes` in the JSON or are left out. */
const HOME_OF: Record<string, Home> = {
  sea: 'water', reef: 'water', river: 'water', water: 'water', lagoon: 'water',
  forest: 'forest', jungle: 'jungle', mountain: 'mountain', sky: 'mountain',
  desert: 'desert', beach: 'beach', coast: 'beach'
};

/** Every home where this species is right (an optional `sortHomes` in the JSON overrides the mapping). */
export const homesOf = (s: Species): Home[] =>
  s.sortHomes ?? [...new Set(s.habitats.map((h) => HOME_OF[h]).filter(Boolean))];

/** The sorting game of a region: its species with a home, and the homes they need (in a fixed order). */
export function sortingOf(regionId: string): { pool: Species[]; homes: Home[] } {
  const pool = speciesOf(regionId).filter((s) => homesOf(s).length > 0);
  const used = new Set(pool.flatMap(homesOf));
  return { pool, homes: HOMES.filter((h) => used.has(h)) };
}
