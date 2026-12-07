// Asteroid story, pictures 4/5 ("es wurde lange dunkel und kalt"): SDXL painted only a misty grey valley, never a
// dark one. So st-dark-55 (pale hidden sun) is darkened and cooled in code, with a heavier dusty sky at the top.
// node art-src/tools/story-dark.cjs   (the caption at the bottom edge is cut off) -> D:/AI/xochi/out/st-dark-55-dim.png
const sharp = require('../../node_modules/sharp');
const src = 'D:/AI/xochi/out/st-dark-55.png';
(async () => {
  const { width: W, height: H } = await sharp(src).metadata();
  const haze = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5b5650" stop-opacity="0.75"/><stop offset="0.45" stop-color="#6a6660" stop-opacity="0.35"/>
    <stop offset="1" stop-color="#3c4048" stop-opacity="0.25"/></linearGradient>
    <radialGradient id="s"><stop offset="0" stop-color="#f2ead8" stop-opacity="0.8"/><stop offset="0.35" stop-color="#e8e0cc" stop-opacity="0.45"/><stop offset="1" stop-color="#e8e0cc" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/><circle cx="${W * 0.27}" cy="${H * 0.2}" r="${H * 0.12}" fill="url(#s)"/></svg>`;
  // the bottom edge has a printed caption and the top and left a paper margin: cut them off
  const cut = Math.round(H * 0.05);
  const cropped = await sharp(src).extract({ left: Math.round(W * 0.02), top: Math.round(H * 0.02), width: Math.round(W * 0.98), height: H - cut - Math.round(H * 0.02) }).resize(W, H, { fit: 'fill' }).png().toBuffer();
  await sharp(cropped)
    .modulate({ brightness: 0.8, saturation: 0.6 })
    .composite([{ input: Buffer.from(haze) }])
    .png()
    .toFile('D:/AI/xochi/out/st-dark-55-dim.png');
  console.log('st-dark-55-dim');
})();
