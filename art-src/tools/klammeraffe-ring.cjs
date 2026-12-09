// bn6-klammeraffe-304 has a metal-looking ring where the tail wraps the branch (from the loops in the sketch).
// Paint it out with strips of branch and paper copied from beside it (the branch is horizontal there), and write
// the mask for the gentle repaint job bn6-klammeraffe-ring.
// node art-src/tools/klammeraffe-ring.cjs -> D:/AI/xochi/out/km304-noring.png, D:/AI/xochi/masks/km-ring.png
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
if (process.argv[2] !== 'alpha') (async () => {
  const src = 'D:/AI/xochi/out/bn6-klammeraffe-304.png';
  const strip = (left, top, width, height) => sharp(src).extract({ left, top, width, height }).toBuffer();
  await sharp(src).composite([
    { input: await strip(380, 135, 52, 95), left: 316, top: 135 },  // right half of the ring
    { input: await strip(196, 135, 20, 95), left: 260, top: 135 },  // left edge of the ring
  ]).toFile('D:/AI/xochi/out/km304-noring.png');
  const mask = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024"/>
<ellipse cx="305" cy="185" rx="70" ry="55" fill="#fff"/></svg>`;
  await sharp(Buffer.from(mask)).blur(8).png().toFile('D:/AI/xochi/masks/km-ring.png');
  console.log('ok');
})();

// Step 2 (after the repaint job, seed 3 chosen): the crop repaint writes no real cutout, so take the alpha of
// bn6-klammeraffe-304-cutout and, around the old ring only, cut by the distance from the paper colour.
// node art-src/tools/klammeraffe-ring.cjs alpha -> D:/AI/xochi/out/km304-final-cutout.png
if (process.argv[2] === 'alpha') (async () => {
  const rgb = await sharp('D:/AI/xochi/out/bn6-klammeraffe-ring-3.png').removeAlpha().raw().toBuffer();
  const a304 = await sharp('D:/AI/xochi/out/bn6-klammeraffe-304-cutout.png').extractChannel(3).raw().toBuffer();
  const paper = [rgb[(20 * 1024 + 20) * 3], rgb[(20 * 1024 + 20) * 3 + 1], rgb[(20 * 1024 + 20) * 3 + 2]];
  const out = Buffer.alloc(1024 * 1024 * 4);
  for (let i = 0; i < 1024 * 1024; i++) {
    const x = i % 1024, y = (i / 1024) | 0;
    let a = a304[i];
    if (((x - 305) / 80) ** 2 + ((y - 185) / 65) ** 2 < 1) {
      const d = Math.abs(rgb[i * 3] - paper[0]) + Math.abs(rgb[i * 3 + 1] - paper[1]) + Math.abs(rgb[i * 3 + 2] - paper[2]);
      const ad = Math.max(0, Math.min(255, (d - 18) * 6));
      a = y > 160 && y < 202 ? Math.max(a304[i], ad) : ad; // keep the branch itself solid
    }
    out[i * 4] = rgb[i * 3]; out[i * 4 + 1] = rgb[i * 3 + 1]; out[i * 4 + 2] = rgb[i * 3 + 2]; out[i * 4 + 3] = a;
  }
  await sharp(out, { raw: { width: 1024, height: 1024, channels: 4 } }).png().toFile('D:/AI/xochi/out/km304-final-cutout.png');
  console.log('paper', paper);
})();
