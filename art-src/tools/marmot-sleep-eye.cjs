// The sleeping marmot (se2-murmeltier-schlaf seed 2): SDXL always paints its eye open. This covers the eye with
// fur of the same colour and draws a closed lid line (an arc), like the hand-drawn fixes of other species.
//   node art-src/tools/marmot-sleep-eye.cjs   (working folder D:/AI/xochi)
const sharp = require('sharp');
const IN = 'D:/AI/xochi/out/se2-murmeltier-schlaf-2-cutout.png';
const OUT = 'D:/AI/xochi/out/se2-murmeltier-schlaf-2-closed.png';
const [ex, ey] = [569, 364];

(async () => {
  const img = sharp(IN);
  // fur from the cheek just left of the eye, laid over the eye through a soft-edged oval
  const [pw, ph] = [76, 56];
  const patch = await sharp(IN).extract({ left: ex - 70 - pw / 2, top: ey - ph / 2 + 4, width: pw, height: ph }).png().toBuffer();
  const mask = Buffer.from(`<svg width="${pw}" height="${ph}" xmlns="http://www.w3.org/2000/svg"><defs><filter id="f"><feGaussianBlur stdDeviation="6"/></filter></defs>
    <ellipse cx="${pw / 2}" cy="${ph / 2}" rx="${pw / 2 - 8}" ry="${ph / 2 - 7}" fill="#fff" filter="url(#f)"/></svg>`);
  const soft = await sharp(patch).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const lid = Buffer.from(`<svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
    <path d="M${ex - 24} ${ey - 2} Q${ex} ${ey + 13} ${ex + 24} ${ey - 4}" fill="none" stroke="#2a211a" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M${ex - 17} ${ey + 5} l-4 6 M${ex - 5} ${ey + 8} l-2 7 M${ex + 8} ${ey + 7} l1 7" stroke="#2a211a" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`);
  await img.composite([{ input: soft, left: ex - pw / 2, top: ey - ph / 2 }, { input: lid }]).png().toFile(OUT);
  console.log(OUT);
})();
