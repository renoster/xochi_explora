// The painted art (local Stable Diffusion, docs/ai-art.md): scene backgrounds and species cut-outs,
// used instead of the drawn SVG art when the parent area says "painted" and a painting exists.
import data from '../../content/painted.json';
import { settings } from '../core/settings.svelte';
import type { Placement } from '../core/content';

export interface PaintedSpecies {
  src: string;
  /** Where the picture sits in the species' own units [x, y, width, height]; the ground is y = 0. */
  box: [number, number, number, number];
  /** Soft shadow on the ground under it (not for flyers). */
  shadow?: boolean;
}
export interface PaintedRegion {
  bg: string;
  /** Background of the second screen (regions with many species). */
  bg2?: string;
  /** Species positions in the painted scene (they differ from the drawn one). */
  place: Record<string, Omit<Placement, 'id'>>;
  /** Little painted creatures that only fly about (butterflies), with their flight paths. */
  flyers?: { src: string; w: number; path: [number, number][]; dur: number; delay?: number }[];
}

const all = data as unknown as { regions: Record<string, PaintedRegion>; species: Record<string, PaintedSpecies> };

/** The painting of a species, if there is one and painted art is switched on. */
export const paintedSpecies = (id: string): PaintedSpecies | undefined =>
  settings.artStyle === 'painted' ? all.species[id] : undefined;

/** The painted scene of a region, if there is one and painted art is switched on. */
export const paintedRegion = (id: string): PaintedRegion | undefined =>
  settings.artStyle === 'painted' ? all.regions[id] : undefined;

/** Which region's painting shows this species (for the puzzle backdrop). */
export function paintedHome(id: string): { region: PaintedRegion; at: Omit<Placement, 'id'> } | undefined {
  if (settings.artStyle !== 'painted') return undefined;
  for (const r of Object.values(all.regions)) if (r.place[id]) return { region: r, at: r.place[id] };
  return undefined;
}

export const hasPaintings = Object.keys(all.regions).length > 0;
