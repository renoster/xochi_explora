// Layout sketches for the MUSA story: SDXL on its own paints beaches full of people instead of statues under water,
// so the statues come from these drawings (ControlNet follows their edges). Plain standing figures of no one in
// particular, in loose rows on the sand: no copy of a real MUSA artwork.
// node art-src/tools/musa-sketch.cjs -> D:/AI/xochi/sk-musa-sea.png (under water), sk-musa-yard.png (workshop yard)
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const W = 1344, H = 832, ink = '#3a3530';

/** One standing figure, feet at (x, y), h tall; v varies the pose a little (arms, step). */
function figure(x, y, h, v, fill) {
  const s = h / 100, w = 3.5 / s; // the outline stays about 3.5 px whatever the size
  const arm = [[-14, 0], [-10, -6], [-18, 8]][v % 3];
  const step = [0, 4, -3][(v + 1) % 3];
  const g = (d) => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">` +
    g(`M-9 0 L-8 -44 L-2 -44 L-1 0 Z`) + g(`M${1 + step} 0 L2 -44 L8 -44 L${9 + step} 0 Z`) +   // legs
    g(`M-12 -42 C-13 -60 -12 -72 -9 -78 L9 -78 C12 -72 13 -60 12 -42 Z`) +                       // body
    g(`M-11 -76 L${arm[0]} ${-50 + arm[1]} L${arm[0] + 5} ${-48 + arm[1]} L-7 -70 Z`) +             // left arm
    g(`M11 -76 L${-arm[0]} ${-50 - arm[1] / 2} L${-arm[0] - 5} ${-48 - arm[1] / 2} L7 -70 Z`) +     // right arm
    `<ellipse cx="0" cy="-89" rx="8" ry="10" fill="${fill}" stroke="${ink}" stroke-width="${w}"/>` + '</g>';
}

// three loose rows, back to front; the gaps leave room for the story animals in the finale
const rows = [
  { y: 470, h: 95, xs: [120, 230, 330, 455, 560, 870, 980, 1090, 1210] },
  { y: 590, h: 150, xs: [60, 210, 380, 720, 1000, 1180, 1300] },
  { y: 790, h: 250, xs: [150, 420, 980, 1240] }
];
const crowd = (fill) => rows.map((r, ri) => r.xs.map((x, i) => figure(x, r.y, r.h, i + ri, fill)).join('')).join('');

const sea = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdbe0"/><stop offset="1" stop-color="#3aa6b8"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#w)"/>
  <path d="M0 470 C300 440 700 455 ${W} 430 L${W} ${H} L0 ${H} Z" fill="#e8dcbc" stroke="${ink}" stroke-width="3"/>
  ${[180, 520, 900, 1200].map((x) => `<path d="M${x} 0 L${x + 60} 0 L${x + 200} 430 L${x + 120} 430 Z" fill="#ffffff" opacity="0.18"/>`).join('')}
  ${crowd('#9ea3a1')}
</svg>`;

const yard = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#bfe3f2"/>
  <rect x="0" y="300" width="${W}" height="180" fill="#f1e6cf" stroke="${ink}" stroke-width="3"/>
  <path d="M0 470 L${W} 430 L${W} ${H} L0 ${H} Z" fill="#e6d3ae" stroke="${ink}" stroke-width="3"/>
  ${[90, 1250].map((x) => `<path d="M${x} 470 C${x - 10} 300 ${x + 10} 200 ${x} 120" fill="none" stroke="${ink}" stroke-width="14"/>` +
    [-60, -20, 20, 60].map((a) => `<path d="M${x} 120 q${a * 1.6} -40 ${a * 3} 10" fill="none" stroke="#3f7d3a" stroke-width="12"/>`).join('')).join('')}
  ${crowd('#c9cac4')}
</svg>`;

(async () => {
  await sharp(Buffer.from(sea)).png().toFile('D:/AI/xochi/sk-musa-sea.png');
  await sharp(Buffer.from(yard)).png().toFile('D:/AI/xochi/sk-musa-yard.png');
  console.log('2 sketches');
})();
