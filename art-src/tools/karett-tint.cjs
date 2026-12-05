// The sketch-guided hawksbill (sp-karettschildkroete-c-22) has the right shape but a cold blue-grey shell.
// Real hawksbills are amber tortoiseshell, so every pixel is re-mapped by its brightness onto a
// dark brown -> amber -> gold ramp and blended over the original to keep the painted detail.
// node karett-tint.cjs <cutout.png> <out.png>
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const [src, out] = process.argv.slice(2);
const ramp = [[0, [36, 20, 10]], [0.4, [120, 66, 24]], [0.7, [205, 140, 55]], [1, [242, 214, 150]]];
const at = (l) => {
  for (let k = 1; k < ramp.length; k++) if (l <= ramp[k][0]) {
    const [a, ca] = ramp[k - 1], [b, cb] = ramp[k], t = (l - a) / (b - a);
    return ca.map((v, c) => v + (cb[c] - v) * t);
  }
  return ramp[ramp.length - 1][1];
};
(async () => {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const l = Math.min(1, (0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]) / 235);
    const c = at(l);
    for (let k = 0; k < 3; k++) data[i + k] = data[i + k] * 0.15 + c[k] * 0.85;
  }
  await sharp(data, { raw: info }).png().toFile(out);
})();
