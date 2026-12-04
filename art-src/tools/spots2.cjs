// Sketch rough colour shapes into the scene, then repaint each spot gently (denoise ~0.6) so it blends in.
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const fs = require('fs');
const BASE = 'D:/AI/xochi/out/ob404-river-9.png';
const SKETCH = 'D:/AI/xochi/out/ob404-sketch.png';
const STYLE = 'detail of a seamless classic 19th century natural history landscape painting, fine ink linework, delicate watercolor wash, calm natural colors, sunny summer day, ';
const NEG = 'photo, 3d render, cartoon, blurry, text, watermark, frame, border, plate, dish, bowl, book, page, map, compass, vignette, oval frame, picture in picture, inset, people, animals, birds';

const houses = (list) => list.map(([x, y, w]) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${w * 0.6}" fill="#f2eee4"/><path d="M${x - 2} ${y} L${x + w / 2} ${y - w * 0.35} L${x + w + 2} ${y} Z" fill="#6e4a36"/><rect x="${x + 2}" y="${y + w * 0.25}" width="${w - 4}" height="2" fill="#5a3e2c"/>`).join('');

const spots = {
  puddle: {
    crop: [110, 650, 240, 180], size: [1152, 864], denoise: 0.62,
    sketch: '<ellipse cx="212" cy="752" rx="58" ry="20" fill="#5e4c38"/><ellipse cx="212" cy="751" rx="50" ry="15" fill="#8796a0"/><ellipse cx="200" cy="748" rx="26" ry="6" fill="#c9d5dc"/>',
    mask: '<ellipse cx="212" cy="752" rx="76" ry="32"/>',
    prompt: 'a shallow muddy rain puddle on a sandy dirt footpath, still water reflecting the pale sky, wet brown mud rim, a few pebbles, grass at the edges'
  },
  moor: {
    crop: [990, 570, 280, 170], size: [1216, 736], denoise: 0.66,
    sketch: '<path d="M1030 678 C1040 632 1090 608 1150 608 C1210 608 1245 632 1250 678 Z" fill="#6f6a3e"/>' +
      '<ellipse cx="1140" cy="650" rx="52" ry="13" fill="#2f3532"/><ellipse cx="1128" cy="647" rx="22" ry="4" fill="#8a9aa2"/>' +
      '<ellipse cx="1070" cy="664" rx="26" ry="9" fill="#9b4c3c"/><ellipse cx="1210" cy="662" rx="24" ry="9" fill="#a35a40"/><ellipse cx="1170" cy="640" rx="20" ry="6" fill="#8a9a44"/>' +
      Array.from({ length: 22 }, (_, i) => `<circle cx="${1045 + ((i * 37) % 190)}" cy="${622 + ((i * 23) % 46)}" r="2.4" fill="#fbfaf2"/>`).join(''),
    mask: '<path d="M1018 686 C1025 622 1085 594 1150 594 C1220 594 1262 622 1262 686 Z"/>',
    prompt: 'a small raised bog in a meadow, a dark peat pool, cushions of red and green sphagnum moss, white fluffy tufts of cotton grass, pink heather, low wet grass'
  },
  chapel: {
    crop: [985, 405, 160, 120], size: [1280, 960], denoise: 0.58,
    sketch: '<rect x="1046" y="458" width="30" height="22" fill="#f4f1ea"/><path d="M1043 459 L1061 444 L1079 459 Z" fill="#7a4632"/>' +
      '<rect x="1072" y="436" width="12" height="44" fill="#f4f1ea"/><ellipse cx="1078" cy="430" rx="8" ry="8" fill="#6a3a2a"/><rect x="1077" y="418" width="2" height="6" fill="#4a3a2a"/>' +
      '<rect x="1055" y="466" width="5" height="9" fill="#5a4a3a"/>',
    mask: '<ellipse cx="1064" cy="458" rx="40" ry="38"/>',
    prompt: 'a small white Bavarian chapel with a red-brown onion dome bell tower on a green meadow hillside, sunlit white walls, dark wooden door'
  },
  village: {
    crop: [560, 500, 200, 120], size: [1280, 768], denoise: 0.6,
    sketch: houses([[600, 556, 18], [624, 562, 16], [662, 552, 20], [690, 566, 15], [612, 578, 15], [650, 576, 17]]) +
      '<rect x="640" y="532" width="9" height="34" fill="#f4f1ea"/><ellipse cx="644.5" cy="528" rx="6" ry="6" fill="#6a3a2a"/>' +
      '<rect x="709" y="512" width="2.5" height="62" fill="#e8eef4"/>' + Array.from({ length: 8 }, (_, i) => `<rect x="709" y="${514 + i * 7}" width="2.5" height="3.5" fill="#3d6fb0"/>`).join('') +
      '<path d="M704 520 L716 520" stroke="#4a6a3a" stroke-width="2"/>',
    mask: '<ellipse cx="656" cy="556" rx="70" ry="40"/>',
    prompt: 'a small Bavarian village in a green valley, white farmhouses with dark wooden balconies and brown roofs, a white church with an onion dome tower, a tall thin maypole with blue and white spiral stripes, meadows'
  }
};

(async () => {
  const W = 1344, H = 832;
  const svg = (body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`);
  const sketch = await sharp(svg(Object.values(spots).map((s) => s.sketch).join(''))).blur(0.8).png().toBuffer();
  await sharp(BASE).composite([{ input: sketch }]).png().toFile(SKETCH);
  for (const [k, s] of Object.entries(spots)) {
    const file = `D:/AI/xochi/masks/s2-${k}.png`;
    await sharp(svg(`<rect width="${W}" height="${H}"/><g fill="#fff">${s.mask}</g>`)).png().toFile(file);
    fs.writeFileSync(`D:/AI/xochi/jobs/spot2-${k}.json`, JSON.stringify({
      name: `spot2-${k}`, template: SKETCH, mask: file, crop: s.crop, out: 'D:/AI/xochi/out',
      prompt: STYLE + s.prompt, negative: NEG, width: s.size[0], height: s.size[1],
      seeds: [1, 2, 3, 4], steps: 30, cfg: 6, denoise: s.denoise, control: 0, vae: 'sdxl-vae-fp16-fix.safetensors'
    }, null, 2));
  }
  console.log('sketch + spot2 jobs written');
})();
