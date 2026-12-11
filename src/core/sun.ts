// Where the Sun is right now (for the day-and-night globe). Simple formulas, good to about a degree:
// enough to say "day" or "night", not for an almanac (no equation of time, no refraction).

const RAD = Math.PI / 180;

/** The point on Earth where the Sun stands straight overhead at `date`, in degrees. */
export function subsolar(date: Date): { lat: number; lon: number } {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = (date.getTime() - start) / 86_400_000; // day of the year, with fraction
  const lat = 23.44 * Math.sin((2 * Math.PI * (day - 81)) / 365.25); // 0 at the March equinox (about day 81)
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  let lon = -15 * (hours - 12);
  if (lon < -180) lon += 360;
  if (lon > 180) lon -= 360;
  return { lat, lon };
}

/** Height of the Sun above the horizon at a place, in degrees (negative = below, night). */
export function sunElevation(lat: number, lon: number, date: Date): number {
  const s = subsolar(date);
  const v =
    Math.sin(lat * RAD) * Math.sin(s.lat * RAD) + Math.cos(lat * RAD) * Math.cos(s.lat * RAD) * Math.cos((lon - s.lon) * RAD);
  return Math.asin(Math.max(-1, Math.min(1, v))) / RAD;
}

/** Day once the Sun is above the horizon (a little twilight counts as day: it is still light). */
export const isDay = (lat: number, lon: number, date: Date) => sunElevation(lat, lon, date) > -3;

/** The family's three places on the globe (latitude, longitude). */
export const PLACES = {
  oberbayern: { lat: 47.85, lon: 12.65, line: 'Oberbayern', flag: 'DE' },
  cancun: { lat: 21.16, lon: -86.85, line: 'Cancun', flag: 'MX' },
  loscabos: { lat: 22.89, lon: -109.92, line: 'Loscabos', flag: 'MX' }
} as const;
export type PlaceId = keyof typeof PLACES;

/** Unit vector of a point on the globe (x east at lon 0, y north, z towards lon 0 on the equator). */
export function toVec(lat: number, lon: number): [number, number, number] {
  return [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
}

/**
 * Orthographic view of the globe centred on (lat0, lon0): screen position of a point in units of the radius
 * (x right, y down), and whether it faces us.
 */
export function project(lat: number, lon: number, lat0: number, lon0: number): { x: number; y: number; front: boolean } {
  const dl = (lon - lon0) * RAD;
  const p = lat * RAD;
  const p0 = lat0 * RAD;
  const x = Math.cos(p) * Math.sin(dl);
  const y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(dl);
  const front = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(dl) > 0;
  return { x, y: -y, front };
}

/** The point of the globe under a screen position (units of the radius, x right, y down), or null off the ball. */
export function unproject(x: number, y: number, lat0: number, lon0: number): { lat: number; lon: number } | null {
  const rr = x * x + y * y;
  if (rr > 1) return null;
  const z = Math.sqrt(1 - rr);
  const yv = -y;
  const sp0 = Math.sin(lat0 * RAD);
  const cp0 = Math.cos(lat0 * RAD);
  const lat = Math.asin(z * sp0 + yv * cp0) / RAD;
  let lon = lon0 + Math.atan2(x, z * cp0 - yv * sp0) / RAD;
  lon = ((((lon + 180) % 360) + 360) % 360) - 180;
  return { lat, lon };
}
