// Drawing the Earth as a ball (orthographic view), pixel by pixel, fast enough to turn with a finger on an iPad.
// Pure functions without the DOM, so they can be unit-tested and compared with the exact formulas.
//
// The speed comes from three things:
//  - the ball's geometry (where each pixel sits on the unit sphere, its alpha and shading) is computed once per size;
//  - turning the view is a rotation of vectors: no sin/cos per pixel, only one acos and one atan2 for the map lookup;
//  - the sunlight is a dot product with the Sun's direction turned into the view's frame once per picture.

/** The land / continent pictures are plate carrée maps of this size (longitude right, latitude up). */
export const MW = 2048;
export const MH = 1024;

export interface Geometry {
  S: number;
  /** Number of pixels inside the ball. */
  n: number;
  /** Byte offset (x 4) in the RGBA picture of each inside pixel. */
  at: Uint32Array;
  /** Position on the unit sphere: right, up, towards the viewer. */
  xv: Float32Array;
  yv: Float32Array;
  z: Float32Array;
  /** A little darker towards the rim: it looks round. */
  shade: Float32Array;
  /** Soft edge (0 … 255). */
  alpha: Uint8Array;
}

const geoCache = new Map<number, Geometry>();

/** The ball of S x S pixels (cached: a few sizes are used at most). */
export function geometry(S: number): Geometry {
  const hit = geoCache.get(S);
  if (hit) return hit;
  const R = S / 2 - 1;
  const at: number[] = [];
  const xs: number[] = [];
  const ys: number[] = [];
  for (let j = 0; j < S; j++) {
    const yv = -(j + 0.5 - S / 2) / R;
    for (let i = 0; i < S; i++) {
      const xv = (i + 0.5 - S / 2) / R;
      if (xv * xv + yv * yv > 1) continue;
      at.push((j * S + i) * 4);
      xs.push(xv);
      ys.push(yv);
    }
  }
  const n = at.length;
  const g: Geometry = {
    S,
    n,
    at: Uint32Array.from(at),
    xv: Float32Array.from(xs),
    yv: Float32Array.from(ys),
    z: new Float32Array(n),
    shade: new Float32Array(n),
    alpha: new Uint8Array(n)
  };
  for (let k = 0; k < n; k++) {
    const rr = xs[k] * xs[k] + ys[k] * ys[k];
    const z = Math.sqrt(Math.max(0, 1 - rr));
    g.z[k] = z;
    g.shade[k] = 0.72 + 0.28 * z;
    g.alpha[k] = rr > 0.985 ? Math.round(Math.max(0, (1 - rr) / 0.015) * 255) : 255;
  }
  if (geoCache.size > 6) geoCache.delete(geoCache.keys().next().value!);
  geoCache.set(S, g);
  return g;
}

const RAD = Math.PI / 180;
const TWO_PI = 2 * Math.PI;

/**
 * The map pixel (row-major index into an MW x MH mask) seen at every inside pixel of the ball, for the view
 * (lat0, lon0) in degrees. Writes into `out` (length >= g.n) and returns it.
 */
export function lookup(g: Geometry, lat0: number, lon0: number, out: Int32Array): Int32Array {
  const sp0 = Math.sin(lat0 * RAD);
  const cp0 = Math.cos(lat0 * RAD);
  const l0 = lon0 * RAD;
  const { xv, yv, z, n } = g;
  const kx = MW / TWO_PI;
  const ky = MH / Math.PI;
  for (let k = 0; k < n; k++) {
    const up = z[k] * sp0 + yv[k] * cp0; // sin(latitude)
    const fwd = z[k] * cp0 - yv[k] * sp0;
    let lon = l0 + Math.atan2(xv[k], fwd) + Math.PI; // 0 … 2π after wrapping
    lon -= TWO_PI * Math.floor(lon / TWO_PI);
    let mx = (lon * kx) | 0;
    if (mx >= MW) mx = MW - 1;
    let my = (Math.acos(up > 1 ? 1 : up < -1 ? -1 : up) * ky) | 0;
    if (my >= MH) my = MH - 1;
    out[k] = my * MW + mx;
  }
  return out;
}

export type RGB = readonly [number, number, number];

// day and night colours: sea, land, ice
export const DAY = { sea: [86, 164, 214] as RGB, land: [138, 190, 104] as RGB, ice: [240, 244, 246] as RGB };
export const NIGHT = { sea: [22, 38, 88] as RGB, land: [34, 58, 70] as RGB, ice: [70, 84, 112] as RGB };

/**
 * Day and night: `land` is a 0/1 mask, `sun` the unit vector towards the point where the Sun stands overhead
 * (toVec(lat, lon) of src/core/sun.ts). Paints into the RGBA picture `px` (outside pixels are left alone).
 */
export function paintDay(px: Uint8ClampedArray, g: Geometry, idx: Int32Array, land: Uint8Array, lat0: number, lon0: number, sun: readonly [number, number, number]) {
  const sp0 = Math.sin(lat0 * RAD);
  const cp0 = Math.cos(lat0 * RAD);
  const sl = Math.sin(lon0 * RAD);
  const cl = Math.cos(lon0 * RAD);
  const [sx, sy, sz] = sun;
  // the Sun's direction in the view's frame (turned by -lon0 around the axis)
  const ax = cl * sx - sl * sz;
  const bz = sl * sx + cl * sz;
  const iceRow1 = Math.floor(((90 - 72) / 180) * MH); // north of 72°: ice
  const iceRow2 = Math.ceil(((90 + 60) / 180) * MH); // south of -60°: ice
  const { xv, yv, z, shade, alpha, at, n } = g;
  for (let k = 0; k < n; k++) {
    const m = idx[k];
    let a: RGB = DAY.sea;
    let b: RGB = NIGHT.sea;
    if (land[m] === 1) {
      const row = (m / MW) | 0;
      if (row < iceRow1 || row > iceRow2) {
        a = DAY.ice;
        b = NIGHT.ice;
      } else {
        a = DAY.land;
        b = NIGHT.land;
      }
    }
    const up = z[k] * sp0 + yv[k] * cp0;
    const fwd = z[k] * cp0 - yv[k] * sp0;
    const dot = xv[k] * ax + up * sy + fwd * bz;
    let t = (dot + 0.06) / 0.16;
    t = t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
    const s = shade[k];
    const o = at[k];
    px[o] = (b[0] + (a[0] - b[0]) * t) * s;
    px[o + 1] = (b[1] + (a[1] - b[1]) * t) * s;
    px[o + 2] = (b[2] + (a[2] - b[2]) * t) * s;
    px[o + 3] = alpha[k];
  }
}

export interface ContinentPaint {
  /** Continent number per map pixel: 0 = sea, i = colours[i - 1]. */
  mask: Uint8Array;
  colours: readonly RGB[];
  /** This continent number shines, the others fade towards grey (0 = none). */
  lit: number;
  /** Erdteile-Puzzle: which continent numbers are placed (index i - 1); the others are pale shadows. null = all. */
  placed: readonly boolean[] | null;
  /** The shadow that glows (where the piece in her hand belongs), 0 = none. */
  glow: number;
}

/** Rim width of an empty place, in map pixels. */
export const E = 3;

/** Every colour a continent pixel can get, worked out once: normal (lit / faded), pale shadow, shadow rim (glowing or not). */
export function continentLook(colours: readonly RGB[], lit: number, placed: readonly boolean[] | null, glow: number) {
  const sea = DAY.sea;
  const tone = (c: RGB, f: number, t: RGB): RGB => [c[0] + (t[0] - c[0]) * f, c[1] + (t[1] - c[1]) * f, c[2] + (t[2] - c[2]) * f];
  const white: RGB = [255, 255, 255];
  const gold: RGB = [255, 236, 140];
  return colours.map((c, i) => {
    const v = i + 1;
    const normal: RGB = lit ? (v === lit ? tone(c, 0.25, white) : [c[0] * 0.55 + 90, c[1] * 0.55 + 90, c[2] * 0.55 + 90]) : c;
    const on = v === glow;
    return { normal, shadow: tone(sea, on ? 0.5 : 0.18, on ? gold : white), rim: tone(sea, on ? 0.85 : 0.6, on ? gold : white), empty: !!placed && !placed[i] };
  });
}

/** The Earth painted by continent (Erdteile, the puzzle, the flight). */
export function paintContinents(px: Uint8ClampedArray, g: Geometry, idx: Int32Array, p: ContinentPaint) {
  const { mask, colours, lit, placed, glow } = p;
  const sea = DAY.sea;
  const look = continentLook(colours, lit, placed, glow);
  const { shade, alpha, at, n } = g;
  for (let k = 0; k < n; k++) {
    const m = idx[k];
    const v = mask[m];
    let c: RGB = sea;
    if (v) {
      const L = look[v - 1];
      if (L.empty) {
        const row = (m / MW) | 0;
        const col = m - row * MW;
        const rim =
          mask[row * MW + Math.min(MW - 1, col + E)] !== v ||
          mask[row * MW + Math.max(0, col - E)] !== v ||
          mask[Math.min(MH - 1, row + E) * MW + col] !== v ||
          mask[Math.max(0, row - E) * MW + col] !== v;
        c = rim ? L.rim : L.shadow;
      } else c = L.normal;
    }
    const s = shade[k];
    const o = at[k];
    px[o] = c[0] * s;
    px[o + 1] = c[1] * s;
    px[o + 2] = c[2] * s;
    px[o + 3] = alpha[k];
  }
}
