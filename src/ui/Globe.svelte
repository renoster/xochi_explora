<script lang="ts" module>
  import land from '../../content/world/land.json';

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
</script>

<script lang="ts">
  // The Earth as a ball (orthographic view), lit by the Sun from where it really stands at `date`:
  // day side bright, night side dark blue, a soft band of dusk between. Drawn pixel by pixel on a canvas.
  import { subsolar, toVec } from '../core/sun';

  let { date, lat0, lon0, size }: { date: Date; lat0: number; lon0: number; size: number } = $props();

  let canvas: HTMLCanvasElement | undefined = $state();
  const RAD = Math.PI / 180;

  // day and night colours: sea, land, ice
  const DAY = { sea: [86, 164, 214], land: [138, 190, 104], ice: [240, 244, 246] };
  const NIGHT = { sea: [22, 38, 88], land: [34, 58, 70], ice: [70, 84, 112] };

  function draw() {
    if (!canvas || size <= 0) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const S = Math.round(size * dpr);
    if (canvas.width !== S) {
      canvas.width = S;
      canvas.height = S;
    }
    const g = canvas.getContext('2d')!;
    const img = g.createImageData(S, S);
    const d = img.data;
    const m = landMask();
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
        const isLand = m[my * MW + mx] === 1;
        const kind = isLand ? (latDeg < -60 || latDeg > 72 ? 'ice' : 'land') : 'sea';
        // light: how high the Sun stands over this point (dot product of the two directions)
        const cl = Math.cos(lat);
        const dot = cl * Math.sin(lon) * sx + Math.sin(lat) * sy + cl * Math.cos(lon) * sz;
        let t = (dot + 0.06) / 0.16;
        t = t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
        const shade = 0.72 + 0.28 * z; // a little darker towards the rim: it looks round
        const a = DAY[kind];
        const b = NIGHT[kind];
        const k = (j * S + i) * 4;
        d[k] = (b[0] + (a[0] - b[0]) * t) * shade;
        d[k + 1] = (b[1] + (a[1] - b[1]) * t) * shade;
        d[k + 2] = (b[2] + (a[2] - b[2]) * t) * shade;
        // soft edge
        d[k + 3] = rr > 0.985 ? Math.max(0, (1 - rr) / 0.015) * 255 : 255;
      }
    }
    g.putImageData(img, 0, 0);
  }

  $effect(() => {
    void date;
    void lat0;
    void lon0;
    void size;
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
