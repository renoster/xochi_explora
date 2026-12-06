// Xochi's old tail curled up and ended in a frilly tassel. Real axolotls have a long, flat tail that runs back
// almost straight and ends in a rounded point, with a thin translucent fin seam around it.
// This keeps the approved Xochi (xochi-withbag.png) and only swaps the tail: the old tail is erased, a new
// tail with a fin seam is drawn in skin colours, and that area becomes the mask for an inpainting job
// (xochi-tail.json) that repaints it in the same watercolour style.
// node art-src/tools/xochi-tail.cjs -> D:/AI/xochi/xochi-tail-template.png, xochi-tail-mask.png
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const src = 'D:/AI/xochi/out/xochi-withbag.png';
const tail = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">
<defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9a2ad"/><stop offset="1" stop-color="#f3c4cb"/></linearGradient></defs>
<path d="M300 532 C200 538 100 585 18 640 C10 646 12 654 22 656 C100 676 190 700 280 706 L282 684 C200 680 120 664 52 648 C120 610 210 572 300 562 Z" fill="#f8dadf" stroke="#cf8f9c" stroke-width="2"/>
<path d="M330 552 C230 552 150 585 40 645 C120 664 210 684 330 692 Z" fill="url(#t)" stroke="#b8737f" stroke-width="2.5"/>
${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${60 + i * 34} ${622 - i * 10} l-4 -16" stroke="#dba1ad" stroke-width="1.5"/>`).join('')}
</svg>`;
(async () => {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const old = Buffer.alloc(W * info.height);
  for (let y = 0; y < info.height; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    const isTail = (x < 232 && y < 690) || (x < 266 && y < 560);
    if (isTail && data[i + 3] > 0) { data[i + 3] = 0; old[y * W + x] = 255; }
  }
  const erased = await sharp(data, { raw: info }).png().toBuffer();
  const tailPng = await sharp(Buffer.from(tail)).png().toBuffer();
  // skin texture from Xochi's own flank, tiled and clipped to the tail body (not the fin seam)
  const patch = await sharp(src).extract({ left: 300, top: 600, width: 260, height: 90 }).flatten({ background: '#f0b7c0' })
    .resize(330, 170, { fit: 'fill' }).toBuffer();
  const tiles = [{ input: patch, left: 0, top: 530 }];
  const body = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><path d="M300 552 C230 552 150 585 40 645 C120 664 210 684 330 692 L330 552 Z" fill="#fff"/></svg>`;
  const skin = await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([...tiles, { input: await sharp(Buffer.from(body)).png().toBuffer(), blend: 'dest-in' }]).png().toBuffer();
  // the tail goes behind the body, so the rear leg and the flank stay in front of its base
  const withTail = await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: tailPng }, { input: skin }, { input: erased }]).png().toBuffer();
  await sharp(withTail).flatten({ background: '#ffffff' }).png().toFile('D:/AI/xochi/xochi-tail-template.png');
  // mask: old tail + new tail, grown a little so the seams get repainted too
  const newA = await sharp(tailPng).extractChannel(3).raw().toBuffer();
  const m = Buffer.alloc(W * info.height);
  for (let k = 0; k < m.length; k++) m[k] = old[k] || newA[k] ? 255 : 0;
  // also the seam where the tail meets the body (below the satchel)
  for (let y = 560; y < 690; y++) for (let x = 200; x < 250; x++) m[y * W + x] = 255;
  await sharp(m, { raw: { width: W, height: info.height, channels: 1 } }).blur(8).threshold(20).png().toFile('D:/AI/xochi/xochi-tail-mask.png');
  await sharp(withTail).png().toFile('D:/AI/xochi/xochi-tail-preview.png');
  console.log('tail template and mask written');
})();
