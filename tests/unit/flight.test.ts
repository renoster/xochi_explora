import { describe, expect, it } from 'vitest';
import data from '../../content/world/continents.json';
import fl from '../../content/lines/flight.json';
import manifest from '../../content/voice-manifest.json';
import { AIRPORTS, ROUTES, SIGHT_FROM, SIGHT_TO, WHALE, along, arc, destinationsFrom, distanceKm, ease, path, routeOf } from '../../src/core/flight';
import { PLACES, project } from '../../src/core/sun';

type Ring = number[][];
const world = data as unknown as { continents: Record<string, Ring[]>; split: { rings: Ring[] } };
function inRing([x, y]: number[], ring: Ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const onLand = (lat: number, lon: number) =>
  Object.values(world.continents).some((rs) => rs.some((r) => inRing([lon, lat], r))) || world.split.rings.some((r) => inRing([lon, lat], r));

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

describe('Familienflug', () => {
  it('has the four flights the family takes: Munich–Cancún and Cancún–Los Cabos, both ways', () => {
    expect(ROUTES.map((r) => `${r.from}-${r.to}`).sort()).toEqual(['cancun-loscabos', 'cancun-oberbayern', 'loscabos-cancun', 'oberbayern-cancun']);
    expect(destinationsFrom('oberbayern')).toEqual(['cancun']);
    expect(destinationsFrom('cancun').sort()).toEqual(['loscabos', 'oberbayern']);
    expect(destinationsFrom('loscabos')).toEqual(['cancun']);
    expect(routeOf('oberbayern', 'loscabos')).toBeUndefined();
  });

  it('puts the airports next to the family places on the globe', () => {
    for (const id of ['oberbayern', 'cancun', 'loscabos'] as const) expect(distanceKm(AIRPORTS[id], PLACES[id]), id).toBeLessThan(120);
  });

  it('knows the real distances (about 8900 km over the Atlantic, about 2400 km across Mexico)', () => {
    expect(distanceKm(AIRPORTS.oberbayern, AIRPORTS.cancun)).toBeGreaterThan(8700);
    expect(distanceKm(AIRPORTS.oberbayern, AIRPORTS.cancun)).toBeLessThan(9100);
    expect(distanceKm(AIRPORTS.cancun, AIRPORTS.loscabos)).toBeGreaterThan(2200);
    expect(distanceKm(AIRPORTS.cancun, AIRPORTS.loscabos)).toBeLessThan(2500);
  });

  it('says the right flight time: the long flight is longer westwards (jet stream), and shown longer', () => {
    expect(routeOf('oberbayern', 'cancun')!.hours).toBeGreaterThan(routeOf('cancun', 'oberbayern')!.hours);
    expect(routeOf('cancun', 'loscabos')!.hours).toBe(3);
    expect(routeOf('oberbayern', 'cancun')!.ms).toBeGreaterThan(routeOf('cancun', 'loscabos')!.ms);
  });

  it('flies the great circle: it starts and ends at the airports and every point is on the shortest arc', () => {
    for (const r of ROUTES) {
      const a = AIRPORTS[r.from];
      const b = AIRPORTS[r.to];
      expect(arc(along(a, b, 0), a)).toBeLessThan(1e-6);
      expect(arc(along(a, b, 1), b)).toBeLessThan(1e-6);
      const m = along(a, b, 0.3);
      expect(arc(a, m) + arc(m, b)).toBeCloseTo(arc(a, b), 6);
      expect(path(r, 40)).toHaveLength(41);
    }
  });

  it('swings north over the Atlantic from Munich to Cancún (higher than both ends)', () => {
    const m = along(AIRPORTS.oberbayern, AIRPORTS.cancun, 0.3);
    expect(m.lat).toBeGreaterThan(AIRPORTS.oberbayern.lat);
  });

  it('shows the whale in the open sea, near the Munich–Cancún path, while the plane is over the Atlantic', () => {
    expect(onLand(WHALE.lat, WHALE.lon)).toBe(false);
    for (const r of ROUTES.filter((x) => x.sight === 'whale')) {
      for (const t of [SIGHT_FROM, (SIGHT_FROM + SIGHT_TO) / 2, SIGHT_TO]) {
        const p = along(AIRPORTS[r.from], AIRPORTS[r.to], t);
        expect(onLand(p.lat, p.lon), `${r.from}-${r.to} ${t}`).toBe(false);
        // the whale faces us when the view follows the plane
        expect(project(WHALE.lat, WHALE.lon, Math.min(50, p.lat), p.lon).front).toBe(true);
      }
    }
  });

  it('crosses Mexico between Cancún and Los Cabos (land in the middle of the flight)', () => {
    const m = along(AIRPORTS.cancun, AIRPORTS.loscabos, 0.6);
    expect(onLand(m.lat, m.lon)).toBe(true);
  });

  it('starts and lands softly', () => {
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    expect(ease(0.05)).toBeLessThan(0.05);
    expect(ease(0.5)).toBeCloseTo(0.5);
  });

  it('has every line it speaks, in both languages, with a voice', () => {
    const keys = fl as Record<string, { de: string; es: string }>;
    const need = ['pick', 'whale', 'mexico', 'plane'];
    for (const r of ROUTES) need.push(`go${cap(r.to)}From${cap(r.from)}`, `hours${r.hours}`, `land${cap(r.to)}`);
    const voices = manifest as Record<string, string>;
    for (const k of need) {
      expect(keys[k]?.de, k).toBeTruthy();
      expect(keys[k]?.es, k).toBeTruthy();
      expect(voices[`de/flight.${k}`], k).toBeTruthy();
      expect(voices[`es/flight.${k}`], k).toBeTruthy();
    }
  });
});
