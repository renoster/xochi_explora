// Hand-drawn shaded SVG sketches of the species SDXL gets wrong from words alone (cardón cactus, devil ray,
// manta, breaching humpback, whale shark, hawksbill turtle). They are the ControlNet outline templates for the sp-*-c jobs in region-jobs2.cjs.
// node art-src/tools/mx-sketches.cjs -> D:/AI/xochi/sk-<id>.png
const sharp = require('sharp');
const ink = '#3a3530';
const wrap = (body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><defs>${defs}</defs><rect width="1024" height="1024" fill="#fff"/>${body}</svg>`;

// --- cardón: short trunk, many thick ribbed columns rising from low elbows ---
function column(d, w) {
  return `<path d="${d}" stroke="${ink}" stroke-width="${w + 8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${d}" stroke="#6f9160" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${d}" stroke="#8fae78" stroke-width="${w * 0.45}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  ${[-0.32, -0.12, 0.12, 0.32].map((f) => `<path d="${d}" transform="translate(${f * w} 0)" stroke="#4c6b40" stroke-width="2.5" fill="none" stroke-dasharray="14 4"/>`).join('')}`;
}
const cardon = wrap(`
<ellipse cx="512" cy="955" rx="330" ry="28" fill="#e6d3a8"/>
${column('M512 950 L512 120', 92)}
${column('M500 860 Q330 860 330 700 L330 230', 78)}
${column('M500 900 Q200 900 200 760 L200 360', 70)}
${column('M524 840 Q690 840 690 690 L690 190', 80)}
${column('M524 895 Q830 895 830 740 L830 330', 70)}
<path d="M470 950 L470 860 L556 860 L556 950 Z" fill="#7d8a5c" stroke="${ink}" stroke-width="5"/>`);

// --- Munk's devil ray leaping, seen from below: white belly, dark wing tips, small head fins, thin tail ---
const mobula = wrap(`
<path d="M512 250 C560 250 600 300 640 330 C760 300 880 230 960 170 C900 300 800 420 640 520 C600 560 560 600 530 640 L512 920 L494 640 C464 600 424 560 384 520 C224 420 124 300 64 170 C144 230 264 300 384 330 C424 300 464 250 512 250 Z" fill="url(#belly)" stroke="${ink}" stroke-width="6"/>
<path d="M960 170 C900 300 800 420 700 480 C760 360 860 250 960 170 Z" fill="#5a4f66" opacity="0.85"/>
<path d="M64 170 C124 300 224 420 324 480 C264 360 164 250 64 170 Z" fill="#5a4f66" opacity="0.85"/>
<path d="M470 262 C450 230 440 200 448 180 C468 200 482 230 490 252 Z" fill="#6b6276" stroke="${ink}" stroke-width="4"/>
<path d="M554 262 C574 230 584 200 576 180 C556 200 542 230 534 252 Z" fill="#6b6276" stroke="${ink}" stroke-width="4"/>
<path d="M462 300 Q512 318 562 300" stroke="${ink}" stroke-width="5" fill="none"/>
${[0, 1, 2, 3, 4].map((i) => `<path d="M${470 + i * 4} ${360 + i * 22} q42 10 84 0" stroke="#9a94a6" stroke-width="3" fill="none"/>`).join('')}
${[[300, 760], [700, 800], [420, 980], [620, 960], [250, 900], [780, 930]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="14" fill="#cfe6f0" stroke="#6a8fa3" stroke-width="3"/>`).join('')}`,
`<linearGradient id="belly" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f2f6"/><stop offset="1" stop-color="#dcd8e2"/></linearGradient>`);

// --- giant oceanic manta from above: black back, white shoulder patches, rolled head fins ---
const manta = wrap(`
<path d="M512 330 C600 330 660 360 720 400 C820 420 920 440 990 520 C900 540 800 560 700 610 C640 660 580 700 512 720 C444 700 384 660 324 610 C224 560 124 540 34 520 C104 440 204 420 304 400 C364 360 424 330 512 330 Z" fill="#26272b" stroke="${ink}" stroke-width="6"/>
<path d="M420 360 C380 420 330 450 260 460 C330 470 390 455 440 420 Z" fill="#eef0f2"/>
<path d="M604 360 C644 420 694 450 764 460 C694 470 634 455 584 420 Z" fill="#eef0f2"/>
<path d="M430 340 C410 300 400 270 414 250 C440 270 456 300 462 330 Z" fill="#3a3b40" stroke="${ink}" stroke-width="4"/>
<path d="M594 340 C614 300 624 270 610 250 C584 270 568 300 562 330 Z" fill="#3a3b40" stroke="${ink}" stroke-width="4"/>
<path d="M460 336 Q512 346 564 336" stroke="#8a8c92" stroke-width="5" fill="none"/>
<path d="M512 720 L506 900 L518 900 Z" fill="#26272b" stroke="${ink}" stroke-width="3"/>
<path d="M512 400 L512 690" stroke="#44464c" stroke-width="5"/>`);

// --- humpback whale breaching: arched body rising up-right, very long white pectoral flippers, splash ---
const buckelwal = wrap(`
<path d="M720 110 C830 140 860 250 820 360 C770 500 650 650 520 740 C450 790 380 830 320 860 L240 810 C320 760 380 700 420 610 C500 460 560 300 610 190 C640 130 680 110 720 110 Z" fill="url(#whale)" stroke="${ink}" stroke-width="6"/>
<path d="M700 200 C720 300 680 420 610 540 C560 620 500 690 430 740" stroke="#f1f1ee" stroke-width="44" fill="none" stroke-linecap="round"/>
${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${712 - i * 10} ${210 + i * 18} C${700 - i * 10} ${320 + i * 18} ${640 - i * 10} ${450 + i * 18} ${560 - i * 10} ${560 + i * 18}" stroke="#a9aaa6" stroke-width="2.5" fill="none"/>`).join('')}
<path d="M660 330 C560 330 420 300 300 240 C330 280 420 340 520 380 C580 400 630 400 660 380 Z" fill="#f4f4f1" stroke="${ink}" stroke-width="5"/>
<path d="M720 380 C820 420 900 500 950 600 C890 560 800 500 700 440 Z" fill="#f4f4f1" stroke="${ink}" stroke-width="5"/>
${[[700, 150], [726, 136], [748, 160], [690, 180], [730, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#55585c" stroke="${ink}" stroke-width="2"/>`).join('')}
<circle cx="744" cy="260" r="8" fill="${ink}"/>
<path d="M120 900 C200 820 260 860 300 800 C340 860 420 820 480 880 C560 840 600 900 660 870 C700 930 600 980 400 980 C240 980 100 960 120 900 Z" fill="#e8f2f6" stroke="#6a8fa3" stroke-width="4"/>`,
`<linearGradient id="whale" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2d3136"/><stop offset="1" stop-color="#4a4f55"/></linearGradient>`);

// --- whale shark, three-quarter view from the front and a little above (like an underwater photo):
// very wide flat shovel head with the slit mouth straight across its front edge, small eye at the mouth corner,
// ridges running back along the body, checkerboard of white spots and pale lines, long pectoral fin,
// first dorsal fin far back, tall tail with a long upper lobe ---
const sharkBody = 'M985 640 C970 570 900 520 800 480 C700 440 600 400 500 360 C400 325 320 305 240 292 L236 338 C320 380 420 450 520 560 C600 650 680 730 780 770 C860 795 960 760 985 700 Z';
const spots = [];
for (let x = 250; x < 990; x += 22) for (let y = 290; y < 790; y += 22) {
  const r = x > 700 ? 4 : x > 450 ? 5.5 : 4.5;
  spots.push(`<circle cx="${x + ((y * 7) % 9) - 4}" cy="${y + ((x / 22) % 2) * 11}" r="${r}" fill="#f1efe9"/>`);
}
const walhai = wrap(`
<path d="M262 300 C200 240 130 150 70 60 C100 160 150 250 238 338 Z" fill="#4a4f57" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
<path d="M240 330 C210 370 180 400 150 430 C200 420 240 390 262 352 Z" fill="#4a4f57" stroke="${ink}" stroke-width="5"/>
<path d="M500 362 C480 310 450 260 420 220 C410 270 410 320 400 350 Z" fill="#4a4f57" stroke="${ink}" stroke-width="6"/>
<path d="M330 312 C320 290 305 270 290 262 C290 285 288 300 282 308 Z" fill="#4a4f57" stroke="${ink}" stroke-width="5"/>
<path d="M560 600 C440 640 280 690 100 720 C260 730 440 715 590 670 Z" fill="#555a62" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
<path d="${sharkBody}" fill="url(#shark)" stroke="${ink}" stroke-width="6"/>
<g clip-path="url(#sharkclip)">
${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => { const x = 330 + i * 50; return `<path d="M${x} ${250 + i * 25} C${x + 40} ${330 + i * 30} ${x + 60} ${430 + i * 30} ${x + 50} ${560 + i * 22}" stroke="#d9d6cf" stroke-width="3.5" fill="none" opacity="0.75"/>`; }).join('')}
${spots.join('')}
<path d="M250 300 C450 360 700 470 960 600" stroke="#2a2e34" stroke-width="5" fill="none"/>
<path d="M250 318 C440 400 640 520 880 690" stroke="#2a2e34" stroke-width="4" fill="none"/>
<path d="M560 640 C640 720 720 770 800 790 L1000 800 L1000 700 C930 740 820 770 700 720 Z" fill="#cfcac2" opacity="0.9"/></g>
<path d="M985 655 C960 720 880 765 790 768" stroke="${ink}" stroke-width="12" fill="none" stroke-linecap="round"/>
<path d="M980 668 C950 725 880 755 800 755" stroke="#8b8580" stroke-width="4" fill="none"/>
<circle cx="770" cy="735" r="7" fill="${ink}"/>`,
`<linearGradient id="shark" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#3c4048"/><stop offset="0.7" stop-color="#5d6068"/><stop offset="1" stop-color="#bdb8b0"/></linearGradient><clipPath id="sharkclip"><path d="${sharkBody}"/></clipPath>`);

// --- hawksbill turtle swimming, seen from above: hawk-like pointed beak, overlapping amber tortoiseshell
// scutes, saw-toothed rear edge, long swept-back front flippers with two claws, short rear flippers ---
const scute = (pts, c) => `<path d="M${pts}Z" fill="${c}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`;
const streaks = (cx, cy) => [0, 1, 2, 3, 4, 5].map((k) => { const a = k * 1.05 + 0.3; return `<path d="M${cx} ${cy} l${Math.cos(a) * 38} ${Math.sin(a) * 38}" stroke="#e7b75a" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`; }).join('');
const flipScales = (x0, y0, x1, y1, n) => Array.from({ length: n }, (_, k) => { const t = (k + 0.5) / n; return `<ellipse cx="${x0 + (x1 - x0) * t}" cy="${y0 + (y1 - y0) * t}" rx="13" ry="9" fill="#e9d6a0" stroke="#5a4028" stroke-width="2"/>`; }).join('');
const karettschildkroete = wrap(`
<path d="M360 360 C260 340 150 380 60 470 C150 450 250 430 330 440 Z" fill="#6b4a2c" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
<path d="M664 360 C764 340 874 380 964 470 C874 450 774 430 694 440 Z" fill="#6b4a2c" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
${flipScales(320, 380, 110, 450, 7)}${flipScales(704, 380, 914, 450, 7)}
<path d="M408 700 C360 740 330 790 320 840 C370 810 410 770 440 730 Z" fill="#6b4a2c" stroke="${ink}" stroke-width="6"/>
<path d="M616 700 C664 740 694 790 704 840 C654 810 614 770 584 730 Z" fill="#6b4a2c" stroke="${ink}" stroke-width="6"/>
<path d="M512 830 L500 880 L524 880 Z" fill="#6b4a2c" stroke="${ink}" stroke-width="4"/>
<path d="M470 300 C470 240 488 190 512 160 C536 190 554 240 554 300 Z" fill="#7a5634" stroke="${ink}" stroke-width="6"/>
<path d="M500 166 L512 140 L524 166 Z" fill="#3a2a1c"/>
${[[490, 200], [534, 200], [512, 230], [492, 260], [532, 260]].map(([x, y]) => `<path d="M${x - 12} ${y} l12 -10 l12 10 l-12 12 Z" fill="#e9d6a0" stroke="#5a4028" stroke-width="2"/>`).join('')}
<circle cx="486" cy="222" r="6" fill="${ink}"/><circle cx="538" cy="222" r="6" fill="${ink}"/>
<path d="M512 290 C640 290 720 380 730 500 C736 620 680 740 620 790 L600 800 L590 790 L570 810 L555 800 L540 820 L512 830 L484 820 L469 800 L454 810 L434 790 L424 800 L404 790 C344 740 288 620 294 500 C304 380 384 290 512 290 Z" fill="#5a3a20" stroke="${ink}" stroke-width="7"/>
${scute('512 300 L572 330 L560 400 L464 400 L452 330 ', '#9a6630')}${scute('464 400 L560 400 L572 490 L452 490 ', '#8a5a2a')}${scute('452 490 L572 490 L566 590 L458 590 ', '#9a6630')}${scute('458 590 L566 590 L556 690 L468 690 ', '#8a5a2a')}${scute('468 690 L556 690 L540 790 L484 790 ', '#9a6630')}
${scute('452 330 L464 400 L452 490 L310 470 C320 400 360 340 452 330 ', '#7d5228')}${scute('452 490 L458 590 L320 600 C300 560 300 520 310 470 ', '#946030')}${scute('458 590 L468 690 L380 720 C350 680 330 640 320 600 ', '#7d5228')}${scute('468 690 L484 790 L420 780 C400 760 390 740 380 720 ', '#946030')}
${scute('572 330 L560 400 L572 490 L714 470 C704 400 664 340 572 330 ', '#7d5228')}${scute('572 490 L566 590 L704 600 C724 560 724 520 714 470 ', '#946030')}${scute('566 590 L556 690 L644 720 C674 680 694 640 704 600 ', '#7d5228')}${scute('556 690 L540 790 L604 780 C624 760 634 740 644 720 ', '#946030')}
${[[512, 355], [512, 445], [512, 540], [512, 640], [512, 740], [390, 420], [380, 535], [400, 650], [634, 420], [644, 535], [624, 650]].map(([x, y]) => streaks(x, y)).join('')}`);

(async () => {
  for (const [id, svg] of Object.entries({ cardon, mobula, manta, buckelwal, walhai, karettschildkroete })) {
    await sharp(Buffer.from(svg)).png().toFile(`D:/AI/xochi/sk-${id}.png`);
  }
  console.log('sketches written');
})();
