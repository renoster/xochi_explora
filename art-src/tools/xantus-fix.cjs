// SDXL painted Xantus's hummingbird (sp-xantuskolibri-66) with a ruby throat and a black bill, like a
// ruby-throated hummingbird. The male really has an emerald throat, a red bill with a black tip and a bold
// white stripe behind the eye. This recolours those three spots in place.
// node xantus-fix.cjs <cutout.png> <out.png>
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const [src, out] = process.argv.slice(2);
(async () => {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const at = (x, y) => (y * W + x) * 4;
  // throat: red feathers become emerald green
  for (let y = 205; y < 420; y++) for (let x = 555; x < 775; x++) {
    const i = at(x, y), r = data[i], g = data[i + 1], b = data[i + 2];
    if (r > g + 40 && r > b + 30) { data[i] = r * 0.12; data[i + 1] = r * 0.72; data[i + 2] = r * 0.42; }
  }
  // bill: dark pixels from the gape to just before the tip become coral red, shaded by their brightness
  for (let y = 140; y < 220; y++) for (let x = 772; x < 940; x++) {
    const i = at(x, y), l = (data[i] + data[i + 1] + data[i + 2]) / 3;
    if (data[i + 3] > 40 && l < 110) { const k = 0.55 + l / 200; data[i] = 205 * k; data[i + 1] = 62 * k; data[i + 2] = 48 * k; }
  }
  // white stripe behind the eye, soft-edged, running back and down to the nape
  const A = [632, 236], B = [548, 282], half = 7;
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
  for (let y = 215; y < 305; y++) for (let x = 530; x < 650; x++) {
    const px = x - A[0], py = y - A[1], t = (px * dx + py * dy) / (L * L);
    if (t < 0 || t > 1) continue;
    const d = Math.abs(px * dy - py * dx) / L, w = half * (1 - 0.5 * t);
    const a = Math.max(0, Math.min(1, (w - d) / 2.5)) * 0.8;
    const i = at(x, y);
    if (data[i + 3] < 128 || a <= 0) continue;
    for (let c = 0; c < 3; c++) data[i + c] = data[i + c] * (1 - a) + 250 * a;
  }
  await sharp(data, { raw: info }).png().toFile(out);
})();
