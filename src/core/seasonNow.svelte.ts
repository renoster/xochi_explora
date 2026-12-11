// The season right now, and what it changes where: used by the map and the region scenes.
import { settings } from './settings.svelte';
import { progress } from './progress.svelte';
import { lines } from './i18n';
import type { Line } from './audio.svelte';
import { seasonKey, seasonOf, seasons, seasonText, type Season, type SeasonRegion } from './season';

export const currentSeason = (): Season => (settings.season === 'auto' ? seasonOf(new Date()) : settings.season);

/** What this season changes in a region (empty when nothing). */
export const seasonRegion = (id: string): SeasonRegion => seasons[currentSeason()].regions[id] ?? {};

export const seasonMap = () => seasons[currentSeason()].map;

export const seasonLine = (name: string): Line[] => lines(seasonKey(name), seasonText[name]);

/**
 * The season's surprise line for a place ('map' or a region id), only the first time this season;
 * marks it as told. Empty when there is nothing (new) to tell.
 */
export function seasonNews(place: string): Line[] {
  const s = currentSeason();
  const name = place === 'map' ? seasonMap()?.line : seasonRegion(place).arrive;
  if (!name || progress.seasonHeard[place] === s) return [];
  progress.seasonHeard[place] = s;
  return seasonLine(name);
}
