// A richer hand-drawn axolotl (shading, feathery gills, ink lines) as the template for the painted Xochi.
// node art-src/tools/xochi-sketch2.cjs -> D:/AI/xochi/xochi-sketch2.png
const sharp = require('sharp');
const ink = '#7a4048';
function gill(x0, y0, cx, cy, x1, y1) {
  const d = `M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`;
  return `<path d="${d}" stroke="#f3a3b8" stroke-width="44" stroke-dasharray="3 5" fill="none" stroke-linecap="round"/>
  <path d="${d}" stroke="#e0607f" stroke-width="30" stroke-dasharray="2 6" fill="none"/>
  <path d="${d}" stroke="#c94a6a" stroke-width="9" fill="none" stroke-linecap="round"/>`;
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">
<defs>
 <radialGradient id="skin" cx="0.45" cy="0.35" r="0.75"><stop offset="0" stop-color="#fde2e8"/><stop offset="0.6" stop-color="#f6c0cd"/><stop offset="1" stop-color="#e49aac"/></radialGradient>
 <radialGradient id="head" cx="0.45" cy="0.35" r="0.7"><stop offset="0" stop-color="#fee6ec"/><stop offset="0.7" stop-color="#f7c3cf"/><stop offset="1" stop-color="#e8a0b2"/></radialGradient>
 <linearGradient id="bag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8754a"/><stop offset="1" stop-color="#7a4f2c"/></linearGradient>
</defs>
<rect width="1024" height="1024" fill="#fff"/>
<!-- tail with fin -->
<path d="M260 640 C180 650 110 610 50 520 C120 560 190 560 270 560 Z" fill="#f0b3c2" stroke="${ink}" stroke-width="3"/>
<path d="M60 525 C130 520 200 510 290 520 L290 545 C200 545 130 548 60 525 Z" fill="#f8d3dc" opacity="0.9"/>
<!-- rear leg -->
<path d="M300 660 C290 720 270 745 240 760 L300 765 C330 740 345 700 350 665 Z" fill="#eeaabb" stroke="${ink}" stroke-width="3"/>
<g stroke="${ink}" stroke-width="3" fill="#f2b5c4">${[0, 1, 2, 3].map(i => `<ellipse cx="${236 + i * 20}" cy="${768 + (i % 2) * 3}" rx="10" ry="7"/>`).join('')}</g>
<!-- body -->
<path d="M260 560 C300 470 500 450 640 520 C720 560 720 660 640 690 C520 730 330 720 270 650 Z" fill="url(#skin)" stroke="${ink}" stroke-width="3"/>
<!-- dorsal fin -->
<path d="M280 535 C360 470 470 455 560 470" stroke="#fbd9e1" stroke-width="10" fill="none" stroke-linecap="round"/>
<!-- satchel + strap -->
<path d="M470 505 C520 560 560 640 575 700" stroke="#6e4526" stroke-width="12" fill="none"/>
<rect x="330" y="495" width="140" height="105" rx="22" fill="url(#bag)" stroke="#4d2f19" stroke-width="4" transform="rotate(-8 400 547)"/>
<path d="M336 528 C380 552 430 548 466 520" stroke="#4d2f19" stroke-width="4" fill="#8e5f38" transform="rotate(-8 400 547)"/>
<circle cx="402" cy="557" r="7" fill="#c9a24a" stroke="#4d2f19" stroke-width="2"/>
<!-- front legs -->
<path d="M560 670 C570 730 580 760 610 775 L655 770 C630 745 620 710 615 668 Z" fill="#f2b5c4" stroke="${ink}" stroke-width="3"/>
<g stroke="${ink}" stroke-width="3" fill="#f5c3cf">${[0, 1, 2, 3].map(i => `<ellipse cx="${606 + i * 18}" cy="${780 + (i % 2) * 3}" rx="9" ry="7"/>`).join('')}</g>
<!-- gills -->
${gill(500, 380, 450, 300, 450, 210)}${gill(480, 430, 400, 380, 340, 360)}${gill(485, 490, 410, 500, 350, 545)}
${gill(760, 380, 810, 300, 820, 210)}${gill(780, 430, 860, 380, 920, 360)}${gill(775, 490, 850, 500, 910, 545)}
<!-- head -->
<path d="M470 470 C460 360 540 310 630 310 C730 310 800 360 790 470 C785 560 720 610 630 612 C540 610 476 560 470 470 Z" fill="url(#head)" stroke="${ink}" stroke-width="3"/>
<!-- eyes -->
<circle cx="565" cy="455" r="19" fill="#2a1a20"/><circle cx="695" cy="455" r="19" fill="#2a1a20"/>
<circle cx="571" cy="448" r="6" fill="#fff"/><circle cx="701" cy="448" r="6" fill="#fff"/>
<!-- smile -->
<path d="M545 520 C595 560 665 560 715 520" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>
<ellipse cx="530" cy="510" rx="22" ry="12" fill="#f19ab0" opacity="0.5"/><ellipse cx="730" cy="510" rx="22" ry="12" fill="#f19ab0" opacity="0.5"/>
</svg>`;
sharp(Buffer.from(svg)).png().toFile('D:/AI/xochi/xochi-sketch2.png');
