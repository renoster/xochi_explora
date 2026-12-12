// The family flight (Erdteile, M4): a plane flies between the family's places on the great circle, the way big
// planes really go (on a flat map that path looks bent: from Munich to Cancún it swings north over the Atlantic).
import { toVec } from './sun';

const RAD = Math.PI / 180;

export type Airport = 'oberbayern' | 'cancun' | 'loscabos';

/** The airports (Munich for Oberbayern, Cancún, San José del Cabo for Los Cabos), latitude and longitude. */
export const AIRPORTS: Record<Airport, { lat: number; lon: number }> = {
  oberbayern: { lat: 48.354, lon: 11.786 },
  cancun: { lat: 21.037, lon: -86.877 },
  loscabos: { lat: 23.152, lon: -109.721 }
};

export interface Route {
  from: Airport;
  to: Airport;
  /** About how long the real flight takes, in hours (eastbound is faster with the jet stream). */
  hours: number;
  /** How long the plane takes on the screen, in ms. */
  ms: number;
  /** What happens on the way: the whale over the Atlantic, or the mountains of Mexico. */
  sight: 'whale' | 'mexico';
}

/** The four flights: Munich and Cancún both ways, Cancún and Los Cabos both ways. */
export const ROUTES: Route[] = [
  { from: 'oberbayern', to: 'cancun', hours: 11, ms: 26000, sight: 'whale' },
  { from: 'cancun', to: 'oberbayern', hours: 10, ms: 26000, sight: 'whale' },
  { from: 'cancun', to: 'loscabos', hours: 3, ms: 15000, sight: 'mexico' },
  { from: 'loscabos', to: 'cancun', hours: 3, ms: 15000, sight: 'mexico' }
];

export const routeOf = (from: Airport, to: Airport) => ROUTES.find((r) => r.from === from && r.to === to);
/** Where she can fly from here. */
export const destinationsFrom = (from: Airport) => ROUTES.filter((r) => r.from === from).map((r) => r.to);

function fromVec(v: [number, number, number]): { lat: number; lon: number } {
  const [x, y, z] = v;
  return { lat: Math.asin(Math.max(-1, Math.min(1, y))) / RAD, lon: Math.atan2(x, z) / RAD };
}

/** Angle between two places, in radians. */
export function arc(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const p = toVec(a.lat, a.lon);
  const q = toVec(b.lat, b.lon);
  return Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])));
}

/** Distance along the Earth's surface in km. */
export const distanceKm = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => arc(a, b) * 6371;

/** The point a fraction t (0 … 1) of the way along the great circle from a to b. */
export function along(a: { lat: number; lon: number }, b: { lat: number; lon: number }, t: number): { lat: number; lon: number } {
  const w = arc(a, b);
  if (w < 1e-9) return { ...a };
  const p = toVec(a.lat, a.lon);
  const q = toVec(b.lat, b.lon);
  const s = Math.sin(w);
  const fa = Math.sin((1 - t) * w) / s;
  const fb = Math.sin(t * w) / s;
  return fromVec([fa * p[0] + fb * q[0], fa * p[1] + fb * q[1], fa * p[2] + fb * q[2]]);
}

/** The flight path as points (for the dashed line behind the plane). */
export function path(route: Route, n = 64): { lat: number; lon: number }[] {
  const a = AIRPORTS[route.from];
  const b = AIRPORTS[route.to];
  return Array.from({ length: n + 1 }, (_, i) => along(a, b, i / n));
}

/** Soft start and landing: slow at both ends. */
export const ease = (f: number) => (f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2);

/** Where the humpback whale comes up: in the open Atlantic, well south of the middle of the Munich–Cancún path (not under the plane). */
export const WHALE = { lat: 27, lon: -52 };
/** The part of a flight (fraction of the way) when the whale is shown and talked about. */
export const SIGHT_FROM = 0.35;
export const SIGHT_TO = 0.85;
