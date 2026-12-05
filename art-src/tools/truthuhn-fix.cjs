// SDXL painted the ocellated turkey (sp-pfauentruthuhn2-22) with a red head and yellow legs. The real bird has
// a bare sky-blue head with orange knobs and red legs, so those spots are recoloured in place.
// node truthuhn-fix.cjs <cutout.png> <out.png>
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const [src, out] = process.argv.slice(2);
(async () => {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const at = (x, y) => (y * W + x) * 4;
  // head: red skin -> sky blue, shaded by brightness; the reddest specks become orange knobs
  for (let y = 90; y < 200; y++) for (let x = 800; x < 900; x++) {
    const i = at(x, y), r = data[i], g = data[i + 1], b = data[i + 2];
    if (data[i + 3] < 60 || !(r > g + 45 && r > b + 35)) continue;
    const l = (r + g + b) / 3 / 140;
    if ((x * 7 + y * 13) % 23 === 0 && y < 150) { data[i] = 235 * l; data[i + 1] = 130 * l; data[i + 2] = 40 * l; }
    else { data[i] = 80 * l; data[i + 1] = 150 * l; data[i + 2] = 215 * l; }
  }
  // legs and feet: yellow -> pinkish red
  for (let y = 690; y < 920; y++) for (let x = 400; x < 850; x++) {
    const i = at(x, y), r = data[i], g = data[i + 1], b = data[i + 2];
    if (data[i + 3] < 60 || !(r > b + 60 && g > b + 30)) continue;
    const l = (r + g + b) / 3 / 150;
    data[i] = 205 * l; data[i + 1] = 92 * l; data[i + 2] = 88 * l;
  }
  await sharp(data, { raw: info }).png().toFile(out);
})();
