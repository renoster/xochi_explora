// Sketches for Xochi's face variants (closed eyes, open mouth) on the chosen painting.
// node art-src/tools/xochi-face.cjs <base.png>  -> D:/AI/xochi/xochi-eyes-{sketch,mask}.png, xochi-mouth-{sketch,mask}.png
// Closed eyes: skin from just above each eye is copied over it (soft round edge), then a lash curve.
const sharp = require('sharp');
const D = 'D:/AI/xochi/';
const W = 1024;
const svg = (body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}">${body}</svg>`);
const eyes = [[563, 455], [705, 452]];
const R = 34;
(async () => {
  const base = await sharp(process.argv[2]).flatten({ background: '#fff' }).png().toBuffer();
  const disc = await sharp(svg(`<circle cx="${R + 6}" cy="${R + 6}" r="${R}" fill="#fff"/>`))
    .extract({ left: 0, top: 0, width: 2 * R + 12, height: 2 * R + 12 }).blur(4).extractChannel(3).raw().toBuffer();
  const patches = [];
  for (const [x, y] of eyes) {
    const s = 2 * R + 12;
    const rgb = await sharp(base).extract({ left: x - R - 6, top: y - R - 6 - 62, width: s, height: s }).removeAlpha().raw().toBuffer();
    const p = await sharp(rgb, { raw: { width: s, height: s, channels: 3 } }).joinChannel(disc, { raw: { width: s, height: s, channels: 1 } }).png().toBuffer();
    patches.push({ input: p, left: x - R - 6, top: y - R - 6 });
  }
  const lash = eyes.map(([x, y]) => `<path d="M${x - 20} ${y - 3} Q${x} ${y + 13} ${x + 20} ${y - 3}" stroke="#3a2226" stroke-width="4.5" fill="none" stroke-linecap="round"/>`).join('');
  await sharp(await sharp(base).composite(patches).png().toBuffer()).composite([{ input: svg(lash) }]).png().toFile(D + 'xochi-eyes-sketch.png');
  await sharp({ create: { width: W, height: W, channels: 3, background: '#000' } })
    .composite([{ input: svg(eyes.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="40" ry="36" fill="#fff"/>`).join('')) }])
    .blur(5).png().toFile(D + 'xochi-eyes-mask.png');
  // open mouth: the smile opened into a small happy "ah"
  const mouth = `<path d="M556 502 Q636 516 718 500 Q702 546 636 550 Q570 546 556 502 Z" fill="#7a2e3c" stroke="#3a2226" stroke-width="4"/>
    <path d="M600 540 Q636 526 672 540 Q655 550 636 550 Q617 550 600 540 Z" fill="#d77684"/>`;
  await sharp(base).composite([{ input: svg(mouth) }]).png().toFile(D + 'xochi-mouth-sketch.png');
  await sharp({ create: { width: W, height: W, channels: 3, background: '#000' } })
    .composite([{ input: svg('<ellipse cx="636" cy="524" rx="112" ry="52" fill="#fff"/>') }])
    .blur(6).png().toFile(D + 'xochi-mouth-mask.png');
})();
