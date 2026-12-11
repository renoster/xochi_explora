import { describe, expect, it } from 'vitest';
import weltall from '../../content/regions/weltall.json';
import painted from '../../content/painted.json';
import { MOON_ORBIT, ORBIT, ORBIT_TILT } from '../../src/scenes/bg/orbits';

// Every planet sits on its drawn path around the Sun, the Moon on its path around the Earth,
// in the drawn and in the painted scene.
const layouts: [string, Record<string, { x: number; y: number }>][] = [
  ['drawn', Object.fromEntries(weltall.species.map((p) => [p.id, p]))],
  ['painted', (painted.regions as Record<string, { place: Record<string, { x: number; y: number }> }>).weltall.place]
];

describe.each(layouts)('Weltall orbits (%s)', (_, at) => {
  it.each(Object.entries(ORBIT))('%s lies on its orbit', (id, rx) => {
    const sun = at.sonne, p = at[id];
    const d = Math.hypot((p.x - sun.x) / rx, (p.y - sun.y) / (rx * ORBIT_TILT));
    expect(Math.abs(d - 1)).toBeLessThan(0.01);
  });
  it('the Moon lies on its orbit around the Earth', () => {
    expect(Math.abs(Math.hypot(at.mond.x - at.erde.x, at.mond.y - at.erde.y) - MOON_ORBIT)).toBeLessThan(2);
  });
});
