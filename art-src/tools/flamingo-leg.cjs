// sp-flamingo-66 has a third leg: a bent one from the belly down-left to the knee and back across to the right leg.
// Erase it row by row and keep the two standing legs (left column L1, right leg L2 from x 540).
// node art-src/tools/flamingo-leg.cjs -> D:/AI/xochi/out/sp-flamingo-66-2legs-cutout.png
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
(async () => {
  const src = 'D:/AI/xochi/out/sp-flamingo-66-cutout.png';
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const lerp = (y, y0, a, y1, b) => a + ((b - a) * (y - y0)) / (y1 - y0);
  for (let y = 560; y <= 768; y++) {
    const thighL = y < 615 ? lerp(y, 560, 421, 615, 388) : 340;
    // left standing leg: its left/right edge, from the measured rows
    const l1l = y < 700 ? lerp(y, 560, 476, 700, 441) : lerp(y, 700, 441, 768, 452);
    const l1r = y < 700 ? lerp(y, 560, 501, 700, 468) : lerp(y, 700, 468, 768, 462);
    for (let x = 340; x < 548; x++) {
      if (x >= l1l - 1 && x <= l1r + 1) continue;           // keep the left leg
      if (x < thighL) continue;                             // keep the body and wing
      if (x >= 515 && y < 705) continue;                    // keep the right leg's upper part
      if (y < 700 && x > l1r) continue;                     // thigh is only left of the left leg
      data[(y * W + x) * 4 + 3] = 0;
    }
  }
  // the right knee: the old leg's joint sticks out on its left side; the leg itself is about 16 px wide there
  for (let y = 735; y <= 800; y++) {
    let r = 0;
    for (let x = 620; x > 530; x--) if (data[(y * W + x) * 4 + 3] > 128) { r = x; break; }
    for (let x = 520; x < r - 17; x++) data[(y * W + x) * 4 + 3] = 0;
  }
  await sharp(data, { raw: info }).png().toFile('D:/AI/xochi/out/sp-flamingo-66-2legs-cutout.png');
  console.log('ok');
})();
