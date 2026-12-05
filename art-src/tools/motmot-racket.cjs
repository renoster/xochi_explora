// The turquoise-browed motmot's tail ends in two "rackets": the vanes are missing along part of the
// two long feathers, only the bare shaft is left. SDXL paints a full tail, so this cuts the gap in:
// along the tail axis A -> B, between t0 and t1 the vanes become transparent and a thin dark shaft is drawn.
// node motmot-racket.cjs <cutout.png> <out.png>
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const [src, out] = process.argv.slice(2);
const A = [650, 515], B = [955, 895]; // tail root and tip in sp-motmot-11
const t0 = 0.5, t1 = 0.78, half = 48, shaft = 2.2;
const junk = [860, 700, 100, 40]; // faint scribbled "signature" beside the tail: x, y, w, h
(async () => {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (x >= junk[0] && x < junk[0] + junk[2] && y >= junk[1] && y < junk[1] + junk[3]) { data[i + 3] = 0; continue; }
    const px = x - A[0], py = y - A[1];
    const t = (px * ux + py * uy) / L, d = Math.abs(-px * uy + py * ux);
    if (t < t0 || t > t1 || d > half) continue;
    // soft ends so the vane edge looks feathered, not cut
    const edge = Math.min(1, (t - t0) / 0.03, (t1 - t) / 0.03);
    if (d < shaft) { data[i] = 38; data[i + 1] = 52; data[i + 2] = 58; data[i + 3] = 255; }
    else data[i + 3] = Math.round(data[i + 3] * (1 - Math.max(0, edge)));
  }
  await sharp(data, { raw: info }).png().toFile(out);
})();
