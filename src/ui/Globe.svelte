<script lang="ts" module>
  import { CONTINENTS, type ContinentId } from '../core/continents';
  import { MW, MH, geometry, lookup } from '../core/globeRender';
  import { continentMask, landMask, lx, ly } from '../core/globeMasks';

  /** The continent at a point; with `tol` (degrees) a tap just beside the coast still counts. */
  export function continentAt(lat: number, lon: number, tol = 0): ContinentId | null {
    const m = continentMask();
    const at = (la: number, lo: number) => {
      lo = ((((lo + 180) % 360) + 360) % 360) - 180;
      la = Math.max(-89.9, Math.min(89.9, la));
      return m[Math.min(MH - 1, Math.floor(ly(la))) * MW + Math.min(MW - 1, Math.floor(lx(lo)))];
    };
    let v = at(lat, lon);
    for (let r = 1; !v && r <= tol; r++) {
      for (let a = 0; a < 16 && !v; a++) v = at(lat + r * Math.sin((a * Math.PI) / 8), lon + (r * Math.cos((a * Math.PI) / 8)) / Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
    }
    return v ? CONTINENTS[v - 1].id : null;
  }

  /**
   * One continent alone as a puzzle piece: drawn exactly as it looks on a globe of S pixels seen from (lat0, lon0),
   * cut to its box. x, y = the box's corner from the globe's top-left corner; ax, ay = where its animal point is
   * inside the box (in S pixels). Seen from its own view it fits its place on the globe exactly.
   */
  export function continentPiece(
    id: ContinentId,
    lat0: number,
    lon0: number,
    S: number
  ): { url: string; x: number; y: number; w: number; h: number; ax: number; ay: number } {
    const m = continentMask();
    const want = CONTINENTS.findIndex((c) => c.id === id) + 1;
    const col = CONTINENTS[want - 1].color;
    const RD = Math.PI / 180;
    const sp0 = Math.sin(lat0 * RD);
    const cp0 = Math.cos(lat0 * RD);
    const R = S / 2 - 1;
    const geo = geometry(S);
    const idx = lookup(geo, lat0, lon0, new Int32Array(geo.n));
    const hit = new Uint8Array(S * S);
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let k = 0; k < geo.n; k++) {
      if (m[idx[k]] !== want) continue;
      const p = geo.at[k] / 4;
      const j = Math.floor(p / S);
      const i = p - j * S;
      hit[p] = Math.round(geo.shade[k] * 255);
      if (i < x0) x0 = i;
      if (i > x1) x1 = i;
      if (j < y0) y0 = j;
      if (j > y1) y1 = j;
    }
    const c = CONTINENTS[want - 1].at;
    const dl = (c.lon - lon0) * RD;
    const ax = S / 2 + R * Math.cos(c.lat * RD) * Math.sin(dl);
    const ay = S / 2 - R * (cp0 * Math.sin(c.lat * RD) - sp0 * Math.cos(c.lat * RD) * Math.cos(dl));
    if (x1 < 0) return { url: '', x: 0, y: 0, w: 0, h: 0, ax: 0, ay: 0 };
    const w = x1 - x0 + 1;
    const h = y1 - y0 + 1;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const g = cv.getContext('2d')!;
    const img = g.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const v = hit[(j + y0) * S + i + x0];
        if (!v) continue;
        const k = (j * w + i) * 4;
        img.data[k] = (col[0] * v) / 255;
        img.data[k + 1] = (col[1] * v) / 255;
        img.data[k + 2] = (col[2] * v) / 255;
        img.data[k + 3] = 255;
      }
    g.putImageData(img, 0, 0);
    return { url: cv.toDataURL('image/png'), x: x0, y: y0, w, h, ax: ax - x0, ay: ay - y0 };
  }
</script>

<script lang="ts">
  // The Earth as a ball (orthographic view), lit by the Sun from where it really stands at `date`:
  // day side bright, night side dark blue, a soft band of dusk between. Drawn pixel by pixel on a canvas
  // (the fast drawing itself is in src/core/globeRender.ts).
  import { subsolar, toVec } from '../core/sun';
  import { paintContinents, paintDay, type RGB } from '../core/globeRender';
  import { createGlobeGL, type GlobeGL } from '../core/globeGL';
  import { onDestroy } from 'svelte';

  // With `continents` the globe is painted by continent instead (no day and night): each one its own colour,
  // `lit` brighter and the others paler. `rough` draws at a lower resolution (while it is being turned).
  // With `placed` (the Erdteile-Puzzle) only those continents are painted; the others are pale shadows with a light
  // rim in the sea, and the shadow `glow` shines (the place where the piece in her hand belongs).
  let {
    date = new Date(),
    lat0,
    lon0,
    size,
    continents = false,
    lit = null,
    rough = false,
    placed = null,
    glow = null
  }: {
    date?: Date;
    lat0: number;
    lon0: number;
    size: number;
    continents?: boolean;
    lit?: ContinentId | null;
    rough?: boolean;
    placed?: ContinentId[] | null;
    glow?: ContinentId | null;
  } = $props();

  let canvas: HTMLCanvasElement | undefined = $state();
  /** Canvas pixels per screen point: sharp at rest (up to 2), lighter while turning. */
  const ROUGH = 0.75;
  const colours: RGB[] = CONTINENTS.map((c) => c.color as unknown as RGB);
  // reused between pictures: no new 2–8 MB buffer for every frame
  let img: ImageData | null = null;
  let idx = new Int32Array(0);

  // The graphics chip paints the ball (src/core/globeGL.ts); without WebGL the CPU does it, as before.
  let gl: GlobeGL | null | undefined; // undefined = not tried yet
  let lost = $state(0);
  onDestroy(() => gl?.dispose());

  function draw() {
    if (!canvas || size <= 0) return;
    void lost;
    if (gl === undefined) gl = createGlobeGL(canvas, () => { gl = undefined; lost++; });
    // the graphics chip stays sharp while turning; only the CPU fallback draws coarser then
    const dpr = rough && !gl ? ROUGH : Math.min(2, window.devicePixelRatio || 1);
    const S = Math.max(8, Math.round(size * dpr));
    if (gl) {
      if (canvas.width !== S) {
        canvas.width = S;
        canvas.height = S;
      }
      if (continents) {
        const num = (id: ContinentId | null) => (id ? CONTINENTS.findIndex((c) => c.id === id) + 1 : 0);
        gl.paint({ S, lat0, lon0, sun: null, colours, lit: num(lit), glow: num(glow), placed: placed ? CONTINENTS.map((c) => placed.includes(c.id)) : null }, continentMask(), 'c');
      } else {
        const sun = subsolar(date);
        gl.paint({ S, lat0, lon0, sun: toVec(sun.lat, sun.lon) }, landMask(), 'l');
      }
      return;
    }
    const g = canvas.getContext('2d')!;
    if (canvas.width !== S || !img || img.width !== S) {
      canvas.width = S;
      canvas.height = S;
      img = g.createImageData(S, S);
    }
    const geo = geometry(S);
    if (idx.length < geo.n) idx = new Int32Array(geo.n);
    lookup(geo, lat0, lon0, idx);
    if (continents) {
      const num = (id: ContinentId | null) => (id ? CONTINENTS.findIndex((c) => c.id === id) + 1 : 0);
      paintContinents(img.data, geo, idx, {
        mask: continentMask(),
        colours,
        lit: num(lit),
        glow: num(glow),
        placed: placed ? CONTINENTS.map((c) => placed.includes(c.id)) : null
      });
    } else {
      const sun = subsolar(date);
      paintDay(img.data, geo, idx, landMask(), lat0, lon0, toVec(sun.lat, sun.lon) as [number, number, number]);
    }
    g.putImageData(img, 0, 0);
  }

  $effect(() => {
    void date;
    void lat0;
    void lon0;
    void size;
    void lit;
    void rough;
    void continents;
    void placed;
    void glow;
    draw();
  });
</script>

<canvas bind:this={canvas} class="globe" style="width:{size}px; height:{size}px" aria-hidden="true"></canvas>

<style>
  .globe {
    display: block;
    border-radius: 50%;
    box-shadow: 0 0 60px rgba(120, 170, 255, 0.35);
  }
</style>
