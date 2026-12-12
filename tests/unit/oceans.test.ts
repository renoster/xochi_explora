import { describe, expect, it } from 'vitest';
import cont from '../../content/lines/continents.json';
import manifest from '../../content/voice-manifest.json';
import { OCEANS, oceanAt, type OceanId } from '../../src/core/oceans';
import { RANGE } from '../../src/core/adapt';
import { CONTINENTS } from '../../src/core/continents';

// [lat, lon, ocean, where]
const SEA: [number, number, OceanId | null, string][] = [
  [30, -40, 'atlantik', 'mid-Atlantic'],
  [-25, -20, 'atlantik', 'South Atlantic'],
  [40, -65, 'atlantik', 'off New England'],
  [32, -77, 'atlantik', 'off the Carolinas'],
  [25, -90, 'atlantik', 'Gulf of Mexico'],
  [21.5, -86.3, 'atlantik', 'off Cancún'],
  [15, -75, 'atlantik', 'Caribbean'],
  [16.2, -87.5, 'atlantik', 'off Honduras'],
  [10.8, -83.2, 'atlantik', 'off Costa Rica, Caribbean side'],
  [5, 0, 'atlantik', 'Gulf of Guinea'],
  [38, 5, 'atlantik', 'western Mediterranean'],
  [34, 25, 'atlantik', 'eastern Mediterranean'],
  [43, 34, 'atlantik', 'Black Sea'],
  [58, 19, 'atlantik', 'Baltic Sea'],
  [65, 0, 'atlantik', 'Norwegian Sea'],
  [22.5, -110.5, 'pazifik', 'off Los Cabos'],
  [15, -100, 'pazifik', 'off Acapulco'],
  [12.5, -88, 'pazifik', 'off El Salvador'],
  [0, -150, 'pazifik', 'middle of the Pacific'],
  [-20, -80, 'pazifik', 'off Peru and Chile'],
  [35, -125, 'pazifik', 'off California'],
  [35, 145, 'pazifik', 'off Japan'],
  [12, 113, 'pazifik', 'South China Sea'],
  [-40, 160, 'pazifik', 'Tasman Sea'],
  [-20, 70, 'indik', 'middle of the Indian Ocean'],
  [15, 65, 'indik', 'Arabian Sea'],
  [15, 88, 'indik', 'Bay of Bengal'],
  [20, 38, 'indik', 'Red Sea'],
  [-35, 30, 'indik', 'off South Africa, east of the Cape'],
  [-38, 130, 'indik', 'south of Australia'],
  [-20, 110, 'indik', 'west of Australia'],
  [80, 0, 'arktis', 'North Pole'],
  [75, 160, 'arktis', 'Siberian coast'],
  [60, -85, 'arktis', 'Hudson Bay'],
  [-65, 0, 'suedpolar', 'Southern Ocean'],
  [-62, -60, 'suedpolar', 'south of Cape Horn'],
  [41, 51, null, 'Caspian Sea']
];

describe('Meere (am Ende des Erdteile-Puzzles)', () => {
  it('has the five oceans with a name in both languages', () => {
    expect(OCEANS.map((o) => o.id).sort()).toEqual(['arktis', 'atlantik', 'indik', 'pazifik', 'suedpolar']);
    for (const o of OCEANS) expect(o.label).toMatch(/·/);
  });

  for (const [lat, lon, id, where] of SEA)
    it(`${where} (${lat}, ${lon}) is ${id ?? 'no ocean'}`, () => {
      expect(oceanAt(lat, lon)).toBe(id);
    });

  it('also works with longitudes beyond ±180', () => {
    expect(oceanAt(30, 320)).toBe('atlantik');
  });

  it('has a line and a voice for every ocean and every puzzle step', () => {
    const keys = cont as Record<string, { de: string; es: string }>;
    const need = ['puzzleIntro', 'puzzleWrong', 'puzzleNudge', 'puzzleWhole', 'oceans', 'look'];
    for (const o of OCEANS) need.push(`ocean${o.id[0].toUpperCase()}${o.id.slice(1)}`);
    for (const c of CONTINENTS) need.push(c.id, `name${c.id[0].toUpperCase()}${c.id.slice(1)}`);
    const voices = manifest as Record<string, string>;
    for (const k of need) {
      expect(keys[k]?.de, k).toBeTruthy();
      expect(keys[k]?.es, k).toBeTruthy();
      expect(voices[`de/continents.${k}`], k).toBeTruthy();
      expect(voices[`es/continents.${k}`], k).toBeTruthy();
    }
  });

  it('has its own soft adaptivity: the Earth turns for her at first, later she turns it', () => {
    expect(RANGE.earth).toEqual({ min: 1, start: 1, max: 2 });
  });
});
