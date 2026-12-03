// Content registry: every species / region is a JSON file in content/ (spec §14),
// so new animals need no code changes beyond their artwork.
import type { Bi } from './i18n';

export type Anim = 'dive' | 'hop' | 'wiggle' | 'flip' | 'puff' | 'sway' | 'sparkle' | 'swoop' | 'swim' | 'zip';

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
  kind: 'animal' | 'plant';
  habitats: string[];
  status: string;
  names: Bi & { sci: string };
  media: { illustration: string; photo: string | null; photoCredit: string | null; sound: string };
  anim: Anim[];
  kid: { intro: Bi; hint: Bi; where: Bi };
  facts: Fact[];
  parentCard: {
    profile: { size: Bi; status: Bi };
    facts: ParentFact[];
    talkPrompts: { de: string[]; es: string[] };
    realWorld: Bi;
  };
  links: string[];
  factChecked: { by: string; date: string; sources: string[] };
}

export interface Placement {
  id: string;
  x: number;
  y: number;
  scale: number;
}

export interface Region {
  id: string;
  order: number;
  flag: string;
  names: Bi;
  lines: Partial<Record<'arrive' | 'allFound', Bi>>;
  species: Placement[];
}

const speciesFiles = import.meta.glob<Species>('../../content/species/*.json', { eager: true, import: 'default' });
const regionFiles = import.meta.glob<Region>('../../content/regions/*.json', { eager: true, import: 'default' });

export const species: Record<string, Species> = Object.fromEntries(
  Object.values(speciesFiles).map((s) => [s.id, s])
);

export const regions: Region[] = Object.values(regionFiles).sort((a, b) => a.order - b.order);

export const regionById = (id: string) => regions.find((r) => r.id === id);

/** Species of a region, in scene order. */
export const speciesOf = (regionId: string): Species[] =>
  (regionById(regionId)?.species ?? []).map((p) => species[p.id]).filter(Boolean);

export const isPlayable = (r: Region) => r.species.length > 0;

/** Placeholder sounds that are not a real animal call (used for plants and silent animals). */
const GENERIC_SOUNDS = new Set(['sparkle', 'pop', 'splash', 'whoosh', 'bubbles']);

/** Species with a call of their own: the "Wer macht dieses Geräusch?" game uses only these. */
export const voicedOf = (regionId: string): Species[] =>
  speciesOf(regionId).filter((s) => !GENERIC_SOUNDS.has(s.media.sound));
