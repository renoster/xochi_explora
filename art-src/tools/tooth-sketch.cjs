// Template for the "hunters" picture of the dinosaur sorting game: one big fossil tooth on a little sand patch.
// (From words SDXL drew paws, then a footprint that looked like leaves, then whole T. rex heads.)
// node art-src/tools/tooth-sketch.cjs -> D:/AI/xochi/sk-tooth.png
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const ink = '#4a3a2c';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="#fff"/>
<defs><linearGradient id="t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4ead2"/><stop offset="0.6" stop-color="#e2cfa4"/><stop offset="1" stop-color="#b8996a"/></linearGradient>
<linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a98157"/><stop offset="1" stop-color="#7a5a3c"/></linearGradient></defs>
<ellipse cx="512" cy="860" rx="330" ry="60" fill="#e3cf9f"/>
<path d="M380 840 C370 760 380 700 400 650 L640 650 C660 700 670 760 650 840 Q515 880 380 840 Z" fill="url(#r)" stroke="${ink}" stroke-width="6"/>
<path d="M400 650 C390 520 420 360 500 230 C540 170 590 140 640 130 C610 200 600 300 610 420 C618 520 640 600 640 650 Z" fill="url(#t)" stroke="${ink}" stroke-width="6"/>
${Array.from({ length: 14 }, (_, i) => { const y = 170 + i * 34, x = 628 - i * 1.5 + (i > 6 ? (i - 6) * 1.5 : 0); return `<path d="M${x} ${y} l14 8 l-12 6" fill="none" stroke="${ink}" stroke-width="3"/>`; }).join('')}
<path d="M450 600 C445 480 470 360 530 260" fill="none" stroke="#fffaf0" stroke-width="14" stroke-linecap="round" opacity="0.8"/>
</svg>`;
sharp(Buffer.from(svg)).png().toFile('D:/AI/xochi/sk-tooth.png').then(() => console.log('D:/AI/xochi/sk-tooth.png'));
