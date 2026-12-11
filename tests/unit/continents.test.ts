import { describe, expect, it } from 'vitest';
import data from '../../content/world/continents.json';
import { CONTINENTS, continentById, viewOf, type ContinentId } from '../../src/core/continents';
import { project, unproject } from '../../src/core/sun';

type Ring = number[][];
const world = data as unknown as { continents: Record<string, Ring[]>; split: { lon: number; west: string; east: string; rings: Ring[] } };

function inRing([x, y]: number[], ring: Ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
/** The continent at a point, the same way the globe's mask decides (Russia split at the Urals). */
function continentOf(lat: number, lon: number): string | null {
  for (const [id, rings] of Object.entries(world.continents)) if (rings.some((r) => inRing([lon, lat], r))) return id;
  if (world.split.rings.some((r) => inRing([lon, lat], r))) return lon < world.split.lon ? world.split.west : world.split.east;
  return null;
}

describe('Erdteile', () => {
  it('has the seven continents with outlines', () => {
    expect(CONTINENTS.map((c) => c.id).sort()).toEqual(['afrika', 'antarktis', 'asien', 'australien', 'europa', 'nordamerika', 'suedamerika']);
    for (const c of CONTINENTS) expect(world.continents[c.id]?.length, c.id).toBeGreaterThan(0);
  });

  it.each(CONTINENTS.map((c) => [c.id, c] as const))('the animal of %s stands on its own continent', (id, c) => {
    expect(continentOf(c.at.lat, c.at.lon)).toBe(id);
  });

  it('home places lie where they should: Oberbayern in Europe, Cancún and Los Cabos in North America, Moscow in Europe, Siberia in Asia', () => {
    expect(continentOf(47.85, 12.65)).toBe('europa');
    expect(continentOf(21.0, -88.0)).toBe('nordamerika');
    expect(continentOf(24.0, -110.5)).toBe('nordamerika');
    expect(continentOf(55.75, 37.6)).toBe('europa');
    expect(continentOf(62, 100)).toBe('asien');
    expect(continentOf(4, -53)).toBe('suedamerika'); // French Guiana belongs to France, but lies in South America
  });

  it.each(CONTINENTS.map((c) => [c.id] as const))('turning to %s brings its animal to the front', (id) => {
    const v = viewOf(id as ContinentId);
    const at = continentById[id as ContinentId].at;
    const p = project(at.lat, at.lon, v.lat0, v.lon0);
    expect(p.front).toBe(true);
    expect(Math.hypot(p.x, p.y)).toBeLessThan(0.5);
  });

  it('unproject undoes project', () => {
    for (const [lat, lon, lat0, lon0] of [[10, 20, 0, 0], [-30, 140, -20, 120], [50, -100, 30, -60], [70, 170, 40, -170]]) {
      const p = project(lat, lon, lat0, lon0);
      const q = unproject(p.x, p.y, lat0, lon0)!;
      expect(q.lat).toBeCloseTo(lat, 6);
      expect(q.lon).toBeCloseTo(lon, 6);
    }
    expect(unproject(0.9, 0.9, 0, 0)).toBeNull();
  });
});
