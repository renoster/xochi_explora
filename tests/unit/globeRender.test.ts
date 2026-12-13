// The fast globe drawing (src/core/globeRender.ts) against the exact formulas it replaced (the old per-pixel code
// with asin/atan2/sin/cos in degrees): same map pixel, same colours, for many views.
import { describe, expect, it } from 'vitest';
import { DAY, MH, MW, NIGHT, geometry, lookup, paintContinents, paintDay, type RGB } from '../../src/core/globeRender';
import { toVec } from '../../src/core/sun';

const RAD = Math.PI / 180;

/** The old code: map pixel of a ball pixel (i, j) of S, or -1 outside the ball. */
function exactLookup(S: number, i: number, j: number, lat0: number, lon0: number) {
  const R = S / 2 - 1;
  const yv = -(j + 0.5 - S / 2) / R;
  const xv = (i + 0.5 - S / 2) / R;
  const rr = xv * xv + yv * yv;
  if (rr > 1) return { m: -1, xv, yv, z: 0, lat: 0, lon: 0, rr };
  const z = Math.sqrt(1 - rr);
  const sp0 = Math.sin(lat0 * RAD);
  const cp0 = Math.cos(lat0 * RAD);
  const lat = Math.asin(z * sp0 + yv * cp0);
  const lon = lon0 * RAD + Math.atan2(xv, z * cp0 - yv * sp0);
  let lonDeg = lon / RAD;
  lonDeg = ((((lonDeg + 180) % 360) + 360) % 360) - 180;
  const latDeg = lat / RAD;
  const mx = Math.min(MW - 1, Math.floor(((lonDeg + 180) / 360) * MW));
  const my = Math.min(MH - 1, Math.floor(((90 - latDeg) / 180) * MH));
  return { m: my * MW + mx, xv, yv, z, lat, lon, rr };
}

const views: [number, number][] = [
  [0, 0],
  [18, -30],
  [24, -48],
  [-62, 170],
  [62, -179.5],
  [45, 359],
  [-30, -720]
];

describe('the ball', () => {
  it('has exactly the pixels inside the circle, with the soft rim and shading of before', () => {
    const S = 101;
    const g = geometry(S);
    let inside = 0;
    for (let j = 0; j < S; j++)
      for (let i = 0; i < S; i++) {
        const e = exactLookup(S, i, j, 0, 0);
        if (e.m >= 0) inside++;
      }
    expect(g.n).toBe(inside);
    for (let k = 0; k < g.n; k += 17) {
      const rr = g.xv[k] ** 2 + g.yv[k] ** 2;
      expect(g.shade[k]).toBeCloseTo(0.72 + 0.28 * Math.sqrt(1 - rr), 5);
      expect(g.alpha[k]).toBe(rr > 0.985 ? Math.round(Math.max(0, (1 - rr) / 0.015) * 255) : 255);
    }
  });
  it('is cached per size', () => {
    expect(geometry(64)).toBe(geometry(64));
    expect(geometry(64)).not.toBe(geometry(65));
  });
});

describe('looking up the map', () => {
  for (const [lat0, lon0] of views) {
    it(`gives the same map pixel as the exact formulas (view ${lat0}°, ${lon0}°)`, () => {
      const S = 120;
      const g = geometry(S);
      const idx = lookup(g, lat0, lon0, new Int32Array(g.n));
      let off = 0;
      for (let k = 0; k < g.n; k++) {
        const p = g.at[k] / 4;
        const e = exactLookup(S, p % S, Math.floor(p / S), lat0, lon0);
        if (e.m !== idx[k]) {
          // float rounding may land on the neighbouring map pixel, never further
          const dr = Math.abs(Math.floor(e.m / MW) - Math.floor(idx[k] / MW));
          const dc = Math.abs((e.m % MW) - (idx[k] % MW));
          expect(dr <= 1 && (dc <= 1 || dc >= MW - 1), `pixel ${k}`).toBe(true);
          off++;
        }
      }
      expect(off / g.n).toBeLessThan(0.01);
    });
  }
  it('every index lies inside the map', () => {
    const g = geometry(90);
    for (const [lat0, lon0] of views) {
      const idx = lookup(g, lat0, lon0, new Int32Array(g.n));
      for (let k = 0; k < g.n; k++) expect(idx[k] >= 0 && idx[k] < MW * MH).toBe(true);
    }
  });
});

/** A test map: land wherever (lon + lat) mod 40 < 20, so coasts are everywhere. */
const land = new Uint8Array(MW * MH);
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) land[y * MW + x] = ((x >> 4) + (y >> 4)) % 2;

describe('day and night', () => {
  it('match the old per-pixel sunlight (dot product of the two directions) within one colour step', () => {
    const S = 80;
    const g = geometry(S);
    const sun = toVec(23.4, -3); // midsummer around noon in Europe
    for (const [lat0, lon0] of views.slice(0, 4)) {
      const idx = lookup(g, lat0, lon0, new Int32Array(g.n));
      const px = new Uint8ClampedArray(S * S * 4);
      paintDay(px, g, idx, land, lat0, lon0, sun);
      for (let k = 0; k < g.n; k += 7) {
        const p = g.at[k] / 4;
        const e = exactLookup(S, p % S, Math.floor(p / S), lat0, lon0);
        const latDeg = e.lat / RAD;
        const isLand = land[idx[k]] === 1;
        const kind = isLand ? (latDeg < -60 || latDeg > 72 ? 'ice' : 'land') : 'sea';
        const cl = Math.cos(e.lat);
        const dot = cl * Math.sin(e.lon) * sun[0] + Math.sin(e.lat) * sun[1] + cl * Math.cos(e.lon) * sun[2];
        let t = (dot + 0.06) / 0.16;
        t = t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
        const shade = 0.72 + 0.28 * e.z;
        const a = DAY[kind];
        const b = NIGHT[kind];
        for (let c = 0; c < 3; c++) {
          const want = (b[c] + (a[c] - b[c]) * t) * shade;
          // ice starts at a map row instead of an exact latitude: allow that one row
          const near = Math.abs(latDeg - 72) < 0.3 || Math.abs(latDeg + 60) < 0.3;
          if (!near) expect(Math.abs(px[g.at[k] + c] - want), `pixel ${k} channel ${c}`).toBeLessThanOrEqual(1.01);
        }
        expect(px[g.at[k] + 3]).toBe(g.alpha[k]);
      }
    }
  });
  it('the side facing the Sun is bright, the other side dark', () => {
    const S = 60;
    const g = geometry(S);
    const idx = lookup(g, 0, 0, new Int32Array(g.n));
    const sea = new Uint8Array(MW * MH);
    const px = new Uint8ClampedArray(S * S * 4);
    paintDay(px, g, idx, sea, 0, 0, toVec(0, 0)); // Sun right in front
    const centre = ((S / 2) * S + S / 2) * 4;
    expect(px[centre + 2]).toBeGreaterThan(180);
    paintDay(px, g, idx, sea, 0, 180, toVec(0, 0)); // looking at the night side
    expect(px[centre + 2]).toBeLessThan(100);
  });
});

describe('continents', () => {
  const colours: RGB[] = [
    [200, 0, 0],
    [0, 200, 0]
  ];
  const mask = new Uint8Array(MW * MH);
  // continent 1 in the west half, 2 in the east half (around the equator)
  for (let y = MH / 2 - 100; y < MH / 2 + 100; y++) for (let x = 0; x < MW; x++) mask[y * MW + x] = x < MW / 2 ? 1 : 2;
  const S = 64;
  const g = geometry(S);
  const centre = ((S / 2) * S + S / 2) * 4;
  const paint = (lon0: number, opts: Partial<{ lit: number; placed: boolean[] | null; glow: number }> = {}) => {
    const px = new Uint8ClampedArray(S * S * 4);
    paintContinents(px, g, lookup(g, 0, lon0, new Int32Array(g.n)), { mask, colours, lit: 0, placed: null, glow: 0, ...opts });
    return [px[centre], px[centre + 1], px[centre + 2]];
  };
  it('each continent has its colour, the sea is blue', () => {
    expect(paint(-90)[0]).toBeGreaterThan(150);
    expect(paint(90)[1]).toBeGreaterThan(150);
    const seaOnly = new Uint8ClampedArray(S * S * 4);
    paintContinents(seaOnly, g, lookup(g, 80, 0, new Int32Array(g.n)), { mask, colours, lit: 0, placed: null, glow: 0 });
    expect(seaOnly[centre + 2]).toBeGreaterThan(seaOnly[centre]);
  });
  it('the lit continent gets brighter, the others fade to grey', () => {
    const plain = paint(-90);
    const lit = paint(-90, { lit: 1 });
    const faded = paint(-90, { lit: 2 });
    expect(lit[1]).toBeGreaterThan(plain[1]);
    expect(Math.abs(faded[0] - faded[1])).toBeLessThan(Math.abs(plain[0] - plain[1]));
  });
  it('an empty place is a pale shadow in the sea, the glowing one is golden', () => {
    const shadow = paint(-90, { placed: [false, true] });
    expect(shadow[2]).toBeGreaterThan(shadow[0]); // blue-ish, not red
    const glow = paint(-90, { placed: [false, true], glow: 1 });
    expect(glow[0]).toBeGreaterThan(shadow[0]);
    expect(paint(90, { placed: [false, true] })[1]).toBeGreaterThan(150); // the placed one keeps its colour
  });
});
