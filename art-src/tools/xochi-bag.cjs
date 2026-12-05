// Puts a small leather satchel on the painted Xochi (seed xochi-c42-2).
//   node art-src/tools/xochi-bag.cjs sketch  -> D:/AI/xochi/xochi-bag-sketch.png + xochi-bag-mask.png
//   node art-src/tools/xochi-bag.cjs alpha <painted.png> <out.png>  -> painted picture with Xochi's alpha + the bag
const sharp = require('sharp');
const D = 'D:/AI/xochi/';
const bag = (fill) => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">
 <g transform="rotate(-10 345 545)">
  <path d="M420 505 C455 540 470 575 478 610" stroke="${fill ? '#5c3a1e' : '#fff'}" stroke-width="${fill ? 13 : 30}" fill="none"/>
  <rect x="268" y="488" width="150" height="112" rx="24" fill="${fill ? '#8f5f36' : '#fff'}" stroke="${fill ? '#4a2c15' : '#fff'}" stroke-width="${fill ? 5 : 30}"/>
  ${fill ? `<path d="M272 512 C310 560 380 560 414 512 L414 506 C414 495 405 488 394 488 L292 488 C281 488 272 495 272 506 Z" fill="#a67142" stroke="#4a2c15" stroke-width="4"/>
  <rect x="333" y="540" width="22" height="18" rx="4" fill="#c9a24a" stroke="#4a2c15" stroke-width="3"/>
  <path d="M300 590 C330 596 360 596 392 590" stroke="#6f4826" stroke-width="3" fill="none"/>` : ''}
 </g></svg>`;
(async () => {
  if (process.argv[2] === 'sketch') {
    const cut = D + 'out/xochi-c42-2-cutout.png';
    const base = await sharp(cut).flatten({ background: '#ffffff' }).png().toBuffer();
    await sharp(base).composite([{ input: Buffer.from(bag(true)) }]).png().toFile(D + 'xochi-bag-sketch.png');
    await sharp({ create: { width: 1024, height: 1024, channels: 3, background: '#000' } })
      .composite([{ input: Buffer.from(bag(false)) }]).blur(6).png().toFile(D + 'xochi-bag-mask.png');
  } else {
    const [, , , src, out] = process.argv;
    const a1 = await sharp(D + 'out/xochi-c42-2-cutout.png').extractChannel(3).raw().toBuffer();
    const shape = await sharp(Buffer.from(bag(true))).extractChannel(3).raw().toBuffer();
    const a = Buffer.alloc(a1.length);
    for (let i = 0; i < a.length; i++) a[i] = Math.max(a1[i], shape[i]);
    const rgb = await sharp(src).removeAlpha().raw().toBuffer();
    await sharp(rgb, { raw: { width: 1024, height: 1024, channels: 3 } })
      .joinChannel(a, { raw: { width: 1024, height: 1024, channels: 1 } }).png().toFile(out);
  }
})();
