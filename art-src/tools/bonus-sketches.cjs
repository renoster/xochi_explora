// Simple shaded SVG sketches of the bonus species where SDXL painted the wrong animal from words alone
// (manatee with legs, cave fish with eyes, beaver without a paddle tail, edelweiss as a random herb,
// gray whale as a striped fish, stag beetle with wrong jaws). They are the ControlNet templates for bonus-jobs2.cjs:
// node art-src/tools/bonus-sketches.cjs [id]  -> D:/AI/xochi/sk-bn-<id>.png
const fs = require('fs');
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const ink = '#3a3530';
const wrap = (body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><defs>${defs}</defs><rect width="1024" height="1024" fill="#fff"/>${body}</svg>`;
const P = (d, fill, w = 6) => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const L = (d, c = ink, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const E = (cx, cy, rx, ry, fill, w = 5, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${ink}" stroke-width="${w}" transform="rotate(${rot} ${cx} ${cy})"/>`;
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

const S = {};

// --- Manatee: plump torpedo, head right, two paddle flippers, flat round paddle tail, NO hind legs ---
S.manati = wrap(`
${P('M110 520 C60 470 40 540 70 590 C80 640 120 650 150 600 C180 560 160 540 110 520 Z', '#8a8d86')}
${P('M120 560 C60 600 80 640 140 600', 'none', 0)}
${P('M150 540 C280 430 560 400 720 440 C800 460 850 500 850 550 C850 610 790 660 700 670 C520 690 280 640 150 580 Z', 'url(#mn)')}
${P('M800 470 C880 450 930 500 925 545 C920 590 870 620 820 610 C790 590 780 500 800 470 Z', 'url(#mn)')}
${P('M560 630 C600 700 650 740 690 720 C700 690 660 650 620 630 Z', '#7d807a')}
${L('M820 560 Q850 575 890 565', ink, 4)}
${E(870, 520, 7, 7, '#222', 3)}${E(915, 565, 5, 5, '#222', 2)}
${L('M880 585 l10 10 M890 580 l12 8', ink, 3)}
${L('M300 480 Q320 560 300 630 M420 450 Q440 540 420 650 M540 440 Q560 540 540 660', '#6a6d66', 4)}
`, grad('mn', '#a5a8a0', '#6f726b'));

// --- Blind cavefish (Typhliasina pearsei): short, plump, translucent bluish-white, big blunt head with NO eyes, body tapering back,
// one low fin running round the pointed tail (head right) ---
S.hoehlenfisch = wrap(`
${P('M120 520 C200 470 330 440 470 430 C600 420 700 400 790 420 C880 440 930 500 915 560 C900 620 820 650 720 640 C600 630 440 600 330 580 C240 565 160 560 120 520 Z', 'url(#hf)')}
${P('M170 500 C300 440 480 410 640 400 C560 440 340 470 190 520 Z', '#dfe3f5', 4)}
${P('M160 545 C300 600 520 640 700 650 C560 620 340 580 190 560 Z', '#dfe3f5', 4)}
${P('M120 520 C95 500 90 545 120 565 C135 555 135 535 120 520 Z', '#dfe3f5', 4)}
${P('M720 640 C760 690 800 700 830 680 C820 660 790 650 770 640 Z', '#dfe3f5', 4)}
${L('M905 560 Q860 590 810 585', ink, 3)}
${L('M870 470 q16 6 26 22', '#9aa3c4', 3)}
`, grad('hf', '#eef1ff', '#c4cbea'));

// --- Beaver: sitting upright, head right, big flat scaly paddle tail resting on the ground on the left ---
S.biber = wrap(`
${P('M80 780 C40 740 60 690 130 685 C230 680 300 700 340 750 C330 800 260 830 160 820 C120 815 95 800 80 780 Z', '#4f3f33')}
${[[130, 740], [190, 735], [250, 745], [160, 780], [225, 785], [285, 770]].map(([x, y]) => `<path d="M${x - 18} ${y} q18 -18 36 0 q-18 18 -36 0z" fill="none" stroke="#2f261f" stroke-width="3"/>`).join('')}
${P('M330 760 C310 640 360 520 470 470 C560 435 660 450 700 520 C730 580 700 700 700 780 C640 850 440 860 330 760 Z', 'url(#bi)')}
${P('M600 520 C620 440 720 410 790 440 C850 465 880 520 870 560 C855 600 780 610 720 590 C650 580 590 560 600 520 Z', 'url(#bi)')}
${E(660, 440, 22, 22, '#6b4a31', 5)}
${P('M830 540 C860 540 880 555 870 575 C860 590 820 585 815 565 Z', '#2b2118', 4)}
${L('M790 560 q30 12 60 8', ink, 3)}
${E(770, 495, 9, 9, '#111', 3)}
${P('M640 620 C690 600 760 590 790 600 C800 640 780 670 740 670 C690 670 650 650 640 620 Z', '#6a4b34', 5)}
${P('M690 640 C660 700 640 760 680 790 C720 780 740 730 730 650 Z', '#5a4130', 5)}
${P('M470 840 C500 800 560 800 610 815 C640 825 660 840 650 860 C600 870 520 870 470 840 Z', '#6a4b34')}
${L('M770 600 C790 570 830 560 860 570', '#4f8b3a', 7)}
`, grad('bi', '#8a6240', '#5c3f29'));

// --- Edelweiss: ~11 thick woolly white bracts in two layers (long ones behind, shorter in front), a cluster of 7 pale cream buttons,
// a woolly stem and narrow silver-grey lance leaves ---
const bract = (a, len, w) => `<g transform="translate(512 360) rotate(${a})">${P(`M0 0 C${w} -${len * 0.2} ${w * 0.9} -${len * 0.7} 0 -${len} C-${w * 0.9} -${len * 0.7} -${w} -${len * 0.2} 0 0 Z`, 'url(#ew)', 4)}</g>`;
S.edelweiss = wrap(`
${L('M512 440 C514 560 506 680 512 840', '#a9b09c', 18)}
${P('M512 650 C440 600 350 580 300 600 C360 650 450 670 512 668 Z', '#aab3a0')}
${P('M512 620 C590 570 680 550 730 570 C670 625 580 645 512 640 Z', '#aab3a0')}
${P('M512 760 C450 720 380 710 335 725 C390 775 460 785 512 782 Z', '#aab3a0')}
${P('M512 740 C575 700 645 690 690 705 C640 755 570 770 512 762 Z', '#aab3a0')}
${[8, 70, 128, 190, 250, 310].map((a) => bract(a, 250, 50)).join('')}
${[38, 100, 160, 220, 280, 340].map((a) => bract(a, 215, 48)).join('')}
${[[512, 340], [478, 322], [548, 322], [470, 365], [555, 365], [512, 392], [512, 300]].map(([x, y]) => E(x, y, 26, 24, '#efe6b4', 4)).join('')}
`, grad('ew', '#ffffff', '#e4e4da'));

// --- Gray whale (head right): long slender smooth body, no dorsal fin, small knuckles on the back, narrow head, horizontal tail flukes
// (a wide flat crescent) at the end of a rising tail stock ---
S.grauwal = wrap(`
${P('M215 470 C170 440 140 400 120 350 L100 345 C60 335 30 315 25 285 C70 305 105 307 125 298 C145 305 185 305 220 285 C215 320 185 340 150 350 C165 395 200 430 250 450 Z', '#6f7478')}
${P('M200 400 C330 430 560 450 760 440 C860 430 930 470 960 520 C930 560 860 590 760 590 C560 600 320 570 200 480 Z', 'url(#gw)')}
${L('M965 540 C900 560 840 565 760 555', ink, 4)}
${P('M600 570 C620 620 650 640 690 630 C685 605 650 575 625 560 Z', '#7a7e82', 5)}
${E(850, 520, 7, 7, '#222', 3)}
${[330, 390, 450, 510].map((x) => `<path d="M${x} 438 q10 -14 22 0" fill="none" stroke="${ink}" stroke-width="4"/>`).join('')}
${[[400, 500, 22], [520, 520, 18], [700, 540, 20], [820, 490, 14]].map(([x, y, r]) => E(x, y, r, r * 0.7, '#e3dfd2', 3)).join('')}
`, grad('gw', '#8c9195', '#5e6367'));

// --- Stag beetle (male), TOP view: shiny chestnut wing cases, black head with two big branched antler-like jaws pointing forward (up),
// thick jointed legs, six of them, club antennae ---
const leg = (x1, y1, x2, y2, x3, y3) => L(`M${x1} ${y1} L${x2} ${y2} L${x3} ${y3}`, '#2b211a', 16) + L(`M${x3} ${y3} l${x3 > x1 ? 18 : -18} 14`, '#2b211a', 9);
S.hirschkaefer = wrap(`
${leg(430, 520, 330, 480, 270, 560)}${leg(594, 520, 694, 480, 754, 560)}
${leg(425, 590, 320, 600, 270, 690)}${leg(599, 590, 704, 600, 754, 690)}
${leg(440, 660, 350, 720, 320, 810)}${leg(584, 660, 674, 720, 704, 810)}
${P('M512 480 C400 480 380 600 395 700 C410 790 470 830 512 830 C554 830 614 790 629 700 C644 600 624 480 512 480 Z', 'url(#hk)')}
${L('M512 490 L512 825', '#2a1209', 5)}
${P('M512 470 C440 470 420 430 430 395 C450 360 574 360 594 395 C604 430 584 470 512 470 Z', '#3a2f2a')}
${P('M432 400 C400 380 380 330 390 270 C396 230 420 190 450 170 C440 220 440 260 455 300 C465 340 470 370 470 400 Z', '#4a2c1a')}
${P('M452 255 C430 245 420 225 428 205 C440 215 455 230 455 255 Z', '#4a2c1a', 4)}
${P('M592 400 C624 380 644 330 634 270 C628 230 604 190 574 170 C584 220 584 260 569 300 C559 340 554 370 554 400 Z', '#4a2c1a')}
${P('M572 255 C594 245 604 225 596 205 C584 215 569 230 569 255 Z', '#4a2c1a', 4)}
${L('M470 365 C440 330 430 305 440 280 M554 365 C584 330 594 305 584 280', '#6b4a31', 5)}
${E(468, 398, 9, 9, '#111', 3)}${E(556, 398, 9, 9, '#111', 3)}
${L('M495 372 C480 340 470 330 460 322 M529 372 C544 340 554 330 564 322', ink, 5)}
`, grad('hk', '#b0592a', '#6a2e14'));

// --- Geoffroy's spider monkey: crouching, facing right; black head (pale eye rings), black arms, legs, hands; rusty-brown back; long tail
// rising up and curling at the tip ---
S.klammeraffe = wrap(`
${P('M360 640 C250 600 215 470 290 360 C340 285 440 250 470 305 C490 350 440 380 415 345', 'none', 14).replace('fill="none"', 'fill="none"')}
${L('M360 640 C250 600 215 470 290 360 C340 285 440 250 470 305 C490 350 440 380 415 345', '#8a4a22', 30)}
${P('M330 520 C340 450 450 420 570 450 C640 470 660 560 620 640 C580 700 430 720 360 670 C320 640 320 560 330 520 Z', 'url(#km)')}
${L('M420 640 C400 720 440 790 470 850 C490 880 520 880 530 865', '#26211f', 40)}
${L('M640 520 C700 600 760 680 790 790 C795 830 810 850 840 850', '#26211f', 34)}
${L('M600 540 C640 620 640 720 610 800 C600 840 620 860 650 855', '#26211f', 30)}
${P('M610 440 C600 380 650 330 710 335 C770 340 800 390 790 440 C780 490 720 510 670 500 C630 490 612 470 610 440 Z', '#26211f')}
${E(698, 415, 22, 20, '#f2d6c4', 3)}${E(752, 418, 22, 20, '#f2d6c4', 3)}
${E(698, 416, 8, 8, '#2a1a12', 2)}${E(752, 419, 8, 8, '#2a1a12', 2)}
${P('M705 450 C725 440 745 450 755 465 C750 485 720 490 705 470 Z', '#f0cdb8', 3)}
${E(668, 350, 20, 20, '#26211f', 3)}
`, grad('km', '#a0592b', '#6e3a1c'));

// --- Spider monkey v2 (the crouching one looked like an owl monkey): slim body hanging below a branch by the tail
// (wrapped twice round the branch) and one raised arm; small head with a dark face, pale eye rings and muzzle;
// golden-brown body, darker very long limbs, black hands and feet ---
S.klammeraffe2 = wrap(`
${P('M110 175 C300 160 600 168 920 150 L922 178 C600 196 300 190 112 204 Z', '#7a5a3a', 5)}
${L('M445 610 C330 600 290 480 300 360 C305 280 300 220 300 185', '#8a5a2c', 24)}
${E(300, 182, 26, 30, 'none', 9)}${E(330, 186, 24, 30, 'none', 9)}
${L('M300 185 C285 205 300 225 318 212', '#8a5a2c', 18)}
${L('M575 410 C600 330 620 250 628 190', '#4a3220', 28)}
${P('M612 205 C605 175 625 158 645 165 C660 172 655 195 640 205 Z', '#1e1a18', 4)}
${P('M480 335 C540 310 600 350 592 440 C585 520 555 600 505 640 C465 655 435 620 438 560 C440 470 445 370 480 335 Z', 'url(#ka)')}
${L('M585 395 C600 500 615 640 640 780', '#4a3220', 26)}
${P('M625 770 C620 800 640 830 665 828 C675 815 668 790 650 775 Z', '#1e1a18', 4)}
${L('M450 610 C420 680 400 760 430 840', '#4a3220', 28)}
${P('M415 830 C400 860 420 885 450 880 C460 865 450 840 435 830 Z', '#1e1a18', 4)}
${L('M510 630 C520 700 540 780 520 860', '#4a3220', 28)}
${P('M505 850 C490 880 512 905 540 898 C548 882 535 858 520 850 Z', '#1e1a18', 4)}
${E(540, 300, 60, 58, '#9a6a36', 6)}
${P('M528 265 C560 250 600 270 600 305 C600 345 575 365 550 362 C520 358 505 335 510 300 C512 285 518 272 528 265 Z', '#2e2622', 4)}
${E(555, 295, 15, 13, '#e8d2b8', 3)}${E(588, 297, 13, 12, '#e8d2b8', 3)}
${E(557, 296, 6, 6, '#1a120c', 2)}${E(589, 298, 5, 5, '#1a120c', 2)}
${P('M560 325 C575 318 595 322 598 335 C592 352 568 355 558 342 Z', '#e0c6aa', 3)}
${L('M570 345 Q580 349 590 344', ink, 3)}
${E(490, 290, 12, 16, '#7a4c26', 3)}
`, grad('ka', '#c89452', '#8a5a2c'));

// --- Biznaga (Ferocactus peninsulae): ONE fat barrel cactus with deep ribs, spine clusters, a crown ring of flowers,
// on a low sandy mound (words alone gave whole sheets of different cacti) ---
S.biznaga = (() => {
  const ribs = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((t) => {
    const x = 512 + t * 230, top = 330 + Math.abs(t) * 60, bot = 820 - Math.abs(t) * 10;
    return L(`M${512 + t * 120} ${top - 40} Q${x + t * 40} ${(top + bot) / 2} ${512 + t * 200} ${bot}`, '#2f5a33', 5);
  }).join('');
  let spines = '';
  for (let r = 0; r < 9; r++) for (let k = 0; k < 7; k++) {
    const t = -1 + r * 0.25, y = 360 + k * 65 + Math.abs(t) * 30, x = 512 + t * (150 + k * 12);
    spines += L(`M${x} ${y} l-22 -18 M${x} ${y} l22 -18 M${x} ${y} l0 -28 M${x} ${y} q14 24 2 34`, '#a5482c', 3);
  }
  const flowers = [-0.8, -0.55, -0.3, 0, 0.3, 0.55, 0.8].map((t) =>
    E(512 + t * 140, 300 + Math.abs(t) * 30, 30, 22, '#f2a531', 4)).join('');
  return wrap(`
${P('M200 840 C260 800 760 800 830 840 C780 880 260 880 200 840 Z', '#d9c39a', 4)}
${P('M290 820 C230 640 260 420 360 330 C430 280 600 280 670 330 C770 420 800 640 740 820 C620 850 410 850 290 820 Z', 'url(#bz)')}
${ribs}${spines}${flowers}
`, grad('bz', '#6c9a5a', '#3d6a3a'));
})();

(async () => {
  for (const [id, svg] of Object.entries(S)) {
    if (process.argv[2] && process.argv[2] !== id) continue;
    await sharp(Buffer.from(svg)).png().toFile(`D:/AI/xochi/sk-bn-${id}.png`);
    console.log(`D:/AI/xochi/sk-bn-${id}.png`);
  }
})();
