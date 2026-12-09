// Whitens the top part of a plant cut-out (the felt star of the edelweiss): desaturates green and lifts it toward warm white.
// node art-src/tools/whiten.cjs in.png out.png [fraction-of-height-from-top, default 0.5]
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
(async () => {
  const { data, info } = await sharp(process.argv[2]).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, frac = Number(process.argv[4] ?? 0.5);
  let top = h, bot = 0;
  for (let i = 0; i < w * h; i++) if (data[i * 4 + 3] > 40) { const y = (i / w) | 0; top = Math.min(top, y); bot = Math.max(bot, y); }
  const cut = top + (bot - top) * frac, soft = (bot - top) * 0.06;
  for (let i = 0; i < w * h; i++) {
    const y = (i / w) | 0, k = Math.min(1, Math.max(0, (cut - y) / soft + 0.5)); // 1 above the cut, fades out
    if (!k || data[i * 4 + 3] < 8) continue;
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], l = (r + g + b) / 3;
    const isYellow = r > 200 && g > 190 && b < 190; // keep the cream buttons warm
    const wr = 244, wg = 242, wb = 232;
    const mix = isYellow ? 0.2 : 0.62, gray = isYellow ? 0 : 0.8;
    const nr = r + (l - r) * gray, ng = g + (l - g) * gray, nb = b + (l - b) * gray;
    data[i * 4] = Math.round(r + ((nr + (wr - nr) * mix) - r) * k);
    data[i * 4 + 1] = Math.round(g + ((ng + (wg - ng) * mix) - g) * k);
    data[i * 4 + 2] = Math.round(b + ((nb + (wb - nb) * mix) - b) * k);
  }
  await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toFile(process.argv[3]);
})();
