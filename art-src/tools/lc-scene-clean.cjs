// Covers the painted signatures in the bottom corners of the Los Cabos second screen with soft-edged sand patches
// copied from beside them. node art-src/tools/lc-scene-clean.cjs -> D:/AI/xochi/out/s2-loscabos-4-clean.png
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const f = 'D:/AI/xochi/out/s2-loscabos-4.png';
const soft = 22;
// edge: the side ('left' or 'right') that touches the picture border stays solid; the bottom stays solid too
const patch = async (sx, sy, l, t, w, h, edge) => {
  const ramp = (d) => Math.max(0, Math.min(1, d / soft)); // 0 at the patch edge, 1 after "soft" pixels
  const mask = Buffer.alloc(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const side = edge === 'left' ? ramp(w - 1 - x) : ramp(x);
    mask[y * w + x] = Math.round(255 * side * ramp(y));
  }
  const rgb = await sharp(f).extract({ left: sx, top: sy, width: w, height: h }).removeAlpha().png().toBuffer(); // own step: sharp runs removeAlpha after joinChannel
  const px = await sharp(rgb).joinChannel(mask, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();
  return { input: px, left: l, top: t };
};
(async () => {
  const comps = [await patch(185, 730, 0, 730, 210, 102, 'left'), await patch(1120, 780, 1250, 780, 94, 52, 'right')];
  await sharp(f).composite(comps).toFile('D:/AI/xochi/out/s2-loscabos-4-clean.png');
  console.log('D:/AI/xochi/out/s2-loscabos-4-clean.png');
})();
