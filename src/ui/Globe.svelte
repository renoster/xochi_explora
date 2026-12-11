<script lang="ts" module>
  import land from '../../content/world/land.json';
  import continentData from '../../content/world/continents.json';
  import { CONTINENTS, type ContinentId } from '../core/continents';

  // The land as a picture in plate carrée (longitude right, latitude up), drawn once from Natural Earth outlines.
  // Every globe pixel then looks up "land or sea" here: no clipping of polygons at the globe's edge needed.
  const MW = 2048;
  const MH = 1024;
  let mask: Uint8Array | null = null;
  function landMask(): Uint8Array {
    if (mask) return mask;
    const c = document.createElement('canvas');
    c.width = MW;
    c.height = MH;
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff';
    for (const ring of (land as { rings: number[][][] }).rings) {
      g.beginPath();
      ring.forEach(([lon, lat], i) => {
        const x = ((lon + 180) / 360) * MW;
        const y = ((90 - lat) / 180) * MH;
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      });
      g.closePath();
      g.fill();
    }
    const px = g.getImageData(0, 0, MW, MH).data;
    mask = new Uint8Array(MW * MH);
    for (let i = 0; i < mask.length; i++) mask[i] = px[i * 4] > 127 ? 1 : 0;
    return mask;
  }

  type Ring = number[][];
  const lx = (lon: number) => ((lon + 180) / 360) * MW;
  const ly = (lat: number) => ((90 - lat) / 180) * MH;
  function fillRings(g: CanvasRenderingContext2D, rings: Ring[]) {
    g.beginPath();
    for (const ring of rings) {
      ring.forEach(([lon, lat], i) => (i ? g.lineTo(lx(lon), ly(lat)) : g.moveTo(lx(lon), ly(lat))));
      g.closePath();
    }
    g.fill('evenodd');
  }

  // The continents as a picture of numbers: 0 = sea, i = CONTINENTS[i - 1]. Each continent is drawn alone
  // and read back, so the soft edges of one never mix into another's number.
  let cmask: Uint8Array | null = null;
  function continentMask(): Uint8Array {
    if (cmask) return cmask;
    const c = document.createElement('canvas');
    c.width = MW;
    c.height = MH;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    const data = continentData as { continents: Record<string, Ring[]>; split: { lon: number; west: ContinentId; east: ContinentId; rings: Ring[] } };
    cmask = new Uint8Array(MW * MH);
    CONTINENTS.forEach((ct, k) => {
      g.clearRect(0, 0, MW, MH);
      g.fillStyle = '#fff';
      fillRings(g, data.continents[ct.id] ?? []);
      // Russia: west of the Urals is Europe, east of them Asia
      const sp = data.split;
      if (ct.id === sp.west || ct.id === sp.east) {
        g.save();
        g.beginPath();
        if (ct.id === sp.west) g.rect(0, 0, lx(sp.lon), MH);
        else g.rect(lx(sp.lon), 0, MW - lx(sp.lon), MH);
        g.clip();
        fillRings(g, sp.rings);
        g.restore();
      }
      const px = g.getImageData(0, 0, MW, MH).data;
      for (let i = 0; i < cmask!.length; i++) if (px[i * 4 + 3] > 127) cmask![i] = k + 1;
    });
    return cmask;
  }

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
</script>

<script lang="ts">
  // The Earth as a ball (orthographic view), lit by the Sun from where it really stands at `date`:
  // day side bright, night side dark blue, a soft band of dusk between. Drawn pixel by pixel on a canvas.
  import { subsolar, toVec } from '../core/sun';

  // With `continents` the globe is painted by continent instead (no day and night): each one its own colour,
  // `lit` brighter and the others paler. `rough` draws at one pixel per screen point (while it is being turned).
  let {
    date = new Date(),
    lat0,
    lon0,
    size,
    continents = false,
    lit = null,
    rough = false
  }: { date?: Date; lat0: number; lon0: number; size: number; continents?: boolean; lit?: ContinentId | null; rough?: boolean } = $props();

  let canvas: HTMLCanvasElement | undefined = $state();
  const RAD = Math.PI / 180;

  // day and night colours: sea, land, ice
  const DAY = { sea: [86, 164, 214], land: [138, 190, 104], ice: [240, 244, 246] };
  const NIGHT = { sea: [22, 38, 88], land: [34, 58, 70], ice: [70, 84, 112] };

  function draw() {
    if (!canvas || size <= 0) return;
    const dpr = rough ? 1 : Math.min(2, window.devicePixelRatio || 1);
    const S = Math.round(size * dpr);
    if (canvas.width !== S) {
      canvas.width = S;
      canvas.height = S;
    }
    const g = canvas.getContext('2d')!;
    const img = g.createImageData(S, S);
    const d = img.data;
    const m = continents ? continentMask() : landMask();
    const litIdx = lit ? CONTINENTS.findIndex((c) => c.id === lit) + 1 : 0;
    const sun = subsolar(date);
    const [sx, sy, sz] = toVec(sun.lat, sun.lon);
    const sp0 = Math.sin(lat0 * RAD);
    const cp0 = Math.cos(lat0 * RAD);
    const R = S / 2 - 1;
    for (let j = 0; j < S; j++) {
      const yv = -(j + 0.5 - S / 2) / R; // up = positive
      for (let i = 0; i < S; i++) {
        const xv = (i + 0.5 - S / 2) / R;
        const rr = xv * xv + yv * yv;
        if (rr > 1) continue;
        const z = Math.sqrt(1 - rr);
        const lat = Math.asin(z * sp0 + yv * cp0);
        const lon = lon0 * RAD + Math.atan2(xv, z * cp0 - yv * sp0);
        let lonDeg = lon / RAD;
        lonDeg = ((((lonDeg + 180) % 360) + 360) % 360) - 180;
        const latDeg = lat / RAD;
        const mx = Math.min(MW - 1, Math.floor(((lonDeg + 180) / 360) * MW));
        const my = Math.min(MH - 1, Math.floor(((90 - latDeg) / 180) * MH));
        const shade = 0.72 + 0.28 * z; // a little darker towards the rim: it looks round
        const k = (j * S + i) * 4;
        d[k + 3] = rr > 0.985 ? Math.max(0, (1 - rr) / 0.015) * 255 : 255;
        if (continents) {
          const v = m[my * MW + mx];
          let c = v ? CONTINENTS[v - 1].color : DAY.sea;
          if (litIdx && v) {
            // the lit continent shines, the others fade towards grey
            c = v === litIdx ? [c[0] + (255 - c[0]) * 0.25, c[1] + (255 - c[1]) * 0.25, c[2] + (255 - c[2]) * 0.25] : [c[0] * 0.55 + 90, c[1] * 0.55 + 90, c[2] * 0.55 + 90];
          }
          d[k] = c[0] * shade;
          d[k + 1] = c[1] * shade;
          d[k + 2] = c[2] * shade;
          continue;
        }
        const isLand = m[my * MW + mx] === 1;
        const kind = isLand ? (latDeg < -60 || latDeg > 72 ? 'ice' : 'land') : 'sea';
        // light: how high the Sun stands over this point (dot product of the two directions)
        const cl = Math.cos(lat);
        const dot = cl * Math.sin(lon) * sx + Math.sin(lat) * sy + cl * Math.cos(lon) * sz;
        let t = (dot + 0.06) / 0.16;
        t = t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
        const a = DAY[kind];
        const b = NIGHT[kind];
        d[k] = (b[0] + (a[0] - b[0]) * t) * shade;
        d[k + 1] = (b[1] + (a[1] - b[1]) * t) * shade;
        d[k + 2] = (b[2] + (a[2] - b[2]) * t) * shade;
      }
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
