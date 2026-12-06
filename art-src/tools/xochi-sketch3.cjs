// Xochi v3 template: like xochi-sketch2 (same head, gills, eyes, legs and satchel, so the layer boxes in
// art-src/xochi.json stay close), but with a real axolotl body: longer and slimmer with rib grooves, and a
// long, flat tail that runs back almost straight and ends in a rounded point, with a translucent fin seam
// from behind the head over the back, around the tail tip and back under the tail.
// node art-src/tools/xochi-sketch3.cjs -> D:/AI/xochi/xochi-sketch3.png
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
<!-- fin seam: translucent, behind the body and tail -->
<path d="M560 478 C460 472 380 482 310 492 C220 506 120 530 22 588 C12 596 14 610 30 612 C100 622 170 628 230 645 C270 656 300 666 320 672 L322 640 C280 625 230 610 160 600 C110 596 75 598 50 600 C130 566 220 540 320 518 C420 500 500 495 560 500 Z" fill="#fbe1e7" stroke="#d99aab" stroke-width="2.5" opacity="0.95"/>
${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const x = 70 + i * 40; return `<path d="M${x} ${566 - i * 7.5} l${-5} ${-24 + i * 2}" stroke="#e8b3c0" stroke-width="2"/>`; }).join('')}
<!-- rear leg -->
<path d="M330 660 C320 720 300 745 270 760 L330 765 C360 740 375 700 380 665 Z" fill="#eeaabb" stroke="${ink}" stroke-width="3"/>
<g stroke="${ink}" stroke-width="3" fill="#f2b5c4">${[0, 1, 2, 3].map(i => `<ellipse cx="${266 + i * 20}" cy="${768 + (i % 2) * 3}" rx="10" ry="7"/>`).join('')}</g>
<!-- body and tail in one piece: slim, the tail flat and tapering to a rounded point -->
<path d="M640 520 C560 470 430 480 320 505 C220 528 130 555 45 595 C40 600 42 606 50 606 C140 600 220 612 300 640 C380 680 520 712 640 690 C720 660 720 560 640 520 Z" fill="url(#skin)" stroke="${ink}" stroke-width="3"/>
<!-- rib grooves along the flank -->
${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${400 + i * 34} ${560 - i * 4} C${396 + i * 34} ${600} ${400 + i * 34} ${640} ${408 + i * 34} ${672 + i * 3}" stroke="#d98ea2" stroke-width="2.5" fill="none" opacity="0.8"/>`).join('')}
<!-- belly line of the tail -->
<path d="M60 600 C150 595 240 615 320 650" stroke="#e7a0b2" stroke-width="3" fill="none"/>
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
sharp(Buffer.from(svg)).png().toFile('D:/AI/xochi/xochi-sketch3.png');
