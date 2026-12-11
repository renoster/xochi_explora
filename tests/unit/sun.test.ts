// The day-and-night globe: where the Sun stands, and whether it is day at Xochi's three places.
import { describe, expect, it } from 'vitest';
import { PLACES, isDay, project, subsolar, sunElevation } from '../../src/core/sun';

const at = (iso: string) => new Date(iso);
const day = (id: keyof typeof PLACES, iso: string) => isDay(PLACES[id].lat, PLACES[id].lon, at(iso));

describe('the Sun', () => {
  it('stands over the equator at the equinoxes and over the tropics at the solstices', () => {
    expect(Math.abs(subsolar(at('2026-03-20T12:00:00Z')).lat)).toBeLessThan(1.5);
    expect(subsolar(at('2026-06-21T12:00:00Z')).lat).toBeGreaterThan(22.5);
    expect(subsolar(at('2026-12-21T12:00:00Z')).lat).toBeLessThan(-22.5);
  });
  it('stands over Greenwich at noon UTC and over Mexico in the evening of Europe', () => {
    expect(Math.abs(subsolar(at('2026-12-11T12:00:00Z')).lon)).toBeLessThan(0.1);
    expect(subsolar(at('2026-12-11T18:00:00Z')).lon).toBeCloseTo(-90, 5);
  });
  it('is high at noon and below the horizon at midnight', () => {
    expect(sunElevation(48, 12, at('2026-06-21T11:10:00Z'))).toBeGreaterThan(60);
    expect(sunElevation(48, 12, at('2026-06-21T23:10:00Z'))).toBeLessThan(-10);
  });
});

describe('day and night at the family places', () => {
  it('a winter evening in Bavaria (20:00) is lunchtime in Mexico', () => {
    const t = '2026-12-11T19:00:00Z'; // 20:00 in Oberbayern, 14:00 in Cancún, 12:00 in Los Cabos
    expect(day('oberbayern', t)).toBe(false);
    expect(day('cancun', t)).toBe(true);
    expect(day('loscabos', t)).toBe(true);
  });
  it('a summer morning in Bavaria (8:00) is still night in Mexico', () => {
    const t = '2026-07-01T06:00:00Z'; // 8:00 in Oberbayern, 1:00 in Cancún, 23:00 in Los Cabos
    expect(day('oberbayern', t)).toBe(true);
    expect(day('cancun', t)).toBe(false);
    expect(day('loscabos', t)).toBe(false);
  });
});

describe('the globe view', () => {
  it('shows all three places on the front from the app view (24° N, 48° W)', () => {
    for (const p of Object.values(PLACES)) expect(project(p.lat, p.lon, 24, -48).front).toBe(true);
  });
  it('puts the centre in the middle and the east to the right', () => {
    const c = project(24, -48, 24, -48);
    expect(Math.hypot(c.x, c.y)).toBeLessThan(1e-9);
    expect(project(PLACES.oberbayern.lat, PLACES.oberbayern.lon, 24, -48).x).toBeGreaterThan(0.5);
    expect(project(PLACES.loscabos.lat, PLACES.loscabos.lon, 24, -48).x).toBeLessThan(-0.5);
    expect(project(PLACES.oberbayern.lat, PLACES.oberbayern.lon, 24, -48).y).toBeLessThan(0); // north is up
  });
});
