// The inpainted tail (xochi-tail-<seed>.png) comes back on white: ai-paint's cutout mask is made for the crop,
// not the whole picture. Inside the inpainting mask the white is keyed out (pale fin seam stays), limited to the
// new tail shape grown a little; outside it Xochi keeps the alpha of xochi-withbag.png.
// node art-src/tools/xochi-tail-cut.cjs <xochi-tail-N.png> <out.png>
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const [src, out] = process.argv.slice(2);
const shape = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">
<path d="M300 532 C200 538 100 585 18 640 C10 646 12 654 22 656 C100 676 190 700 280 706 L330 692 L330 552 Z" fill="#fff"/></svg>`;
(async () => {
  const pic = await sharp(src).removeAlpha().raw().toBuffer();
  const base = await sharp('D:/AI/xochi/out/xochi-withbag.png').ensureAlpha().raw().toBuffer();
  const mask = await sharp('D:/AI/xochi/xochi-tail-mask.png').extractChannel(0).raw().toBuffer();
  const grown = await sharp(Buffer.from(shape)).extractChannel(3).blur(6).threshold(10).raw().toBuffer();
  const N = 1024 * 1024, outBuf = Buffer.alloc(N * 4);
  for (let k = 0; k < N; k++) {
    const r = pic[k * 3], g = pic[k * 3 + 1], b = pic[k * 3 + 2];
    let a = base[k * 4 + 3];
    if (mask[k] > 0) {
      const d = 255 - Math.min(r, g, b);
      const key = Math.max(0, Math.min(255, (d - 10) * 9));
      const x = k % 1024, y = (k / 1024) | 0;
      const erased = (x < 232 && y < 690) || (x < 266 && y < 560); // the old tail, as in xochi-tail.cjs
      a = Math.max(erased ? 0 : a, grown[k] > 0 ? key : 0);
    }
    outBuf.set([r, g, b, a], k * 4);
  }
  await sharp(outBuf, { raw: { width: 1024, height: 1024, channels: 4 } }).png().toFile(out);
  await sharp(outBuf, { raw: { width: 1024, height: 1024, channels: 4 } }).flatten({ background: '#2bb5b8' }).resize(512).jpeg()
    .toFile(out.replace(/\.png$/, '-check.jpg'));
  console.log(out);
})();
