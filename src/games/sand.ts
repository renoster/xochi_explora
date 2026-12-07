// Fossil dig: the sand on the slab. A canvas covered with sand that a finger rubs away (destination-out),
// and a way to tell how much is gone. Written against the small CanvasRenderingContext2D calls it needs, so it can be tested.

/** When this much of the sand is gone, the dig is done. */
export const CLEAR_AT = 0.55;

const TONES = ['#d2ad70', '#f1dcae', '#bf9a5f', '#ead0a0', '#c9a46a'];

/** Covers the whole canvas with speckled sand and a few small stones. */
export function paintSand(g: CanvasRenderingContext2D, w: number, h: number, rnd: () => number = Math.random) {
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#e4c58e';
  g.fillRect(0, 0, w, h);
  for (let k = 0; k < (w * h) / 90; k++) {
    g.fillStyle = TONES[k % TONES.length];
    g.globalAlpha = 0.35 + rnd() * 0.5;
    g.beginPath();
    g.arc(rnd() * w, rnd() * h, 0.6 + rnd() * 1.8, 0, Math.PI * 2);
    g.fill();
  }
  for (let k = 0; k < 26; k++) {
    g.fillStyle = TONES[(k * 3) % TONES.length];
    g.globalAlpha = 0.6;
    g.beginPath();
    g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 6, 2 + rnd() * 4, rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

/** Clears a round spot (a bone peeks out of the sand). */
export function clearSpot(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

/** Rubs the sand away along a line, with a round brush of radius r. */
export function rub(g: CanvasRenderingContext2D, a: [number, number], b: [number, number], r: number) {
  g.globalCompositeOperation = 'destination-out';
  g.lineCap = 'round';
  g.lineWidth = r * 2;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.lineTo(b[0] + 0.01, b[1]);
  g.stroke();
}

/** How much of the sand is gone (0 to 1), counted on every 12th pixel. */
export function clearedFraction(g: CanvasRenderingContext2D, w: number, h: number): number {
  const d = g.getImageData(0, 0, w, h).data;
  let gone = 0;
  let n = 0;
  for (let i = 3; i < d.length; i += 4 * 12) {
    n++;
    if (d[i] < 60) gone++;
  }
  return n ? gone / n : 0;
}

/** The brush grows with the slab, but never gets too small for a toddler's finger. */
export const brushRadius = (canvasWidth: number) => Math.max(28, canvasWidth * 0.06);
