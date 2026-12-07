// Hand-drawn shaded SVG sketches of the eight "Dino-Zeit" dinosaurs, side views after current reconstructions
// (horizontal backs and tails, T. rex with lips, Archaeopteryx with feathered wings and tail). SDXL alone painted
// them with wrong bodies and bared teeth, so these are the ControlNet templates for dino-jobs.cjs (sketch mode).
// They are also the dinosaurs of the simple drawn look (parent area: "Zeichnungen"):
// node art-src/tools/dino-sketches.cjs [id]  -> D:/AI/xochi/sk-dn-<id>.png (ControlNet templates)
// node art-src/tools/dino-sketches.cjs app   -> public/art/drawn/<id>.webp + src/species/art/drawn.json (box per height below)
const fs = require('fs');
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const ink = '#3a3530';
const wrap = (body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><defs>${defs}</defs><rect width="1024" height="1024" fill="#fff"/>${body}</svg>`;
const P = (d, fill, w = 6) => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const L = (d, c = ink, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const eye = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="#e9dcb8" stroke="${ink}" stroke-width="3"/><circle cx="${x + 1}" cy="${y}" r="${r * 0.6}" fill="#2a2320"/><circle cx="${x + 3}" cy="${y - 3}" r="2" fill="#fff"/>`;
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
/** a three-toed bird-like foot: toes forward (to the right) from the ankle at x, y */
const foot = (x, y, fill, s = 1) => P(`M${x - 20 * s} ${y - 10 * s} L${x + 80 * s} ${y + 6 * s} Q${x + 92 * s} ${y + 14 * s} ${x + 78 * s} ${y + 18 * s} L${x - 26 * s} ${y + 18 * s} Q${x - 34 * s} ${y + 4 * s} ${x - 20 * s} ${y - 10 * s} Z`, fill, 5) + L(`M${x + 10 * s} ${y + 4 * s} l40 ${6 * s}`, ink, 3);
/** a column leg with a round foot (sauropods, ceratopsians, stegosaurus) */
const pillar = (x, top, w, ground, fill) => P(`M${x - w / 2} ${top} C${x - w / 2 - 8} ${top + (ground - top) * 0.5} ${x - w / 2 + 6} ${ground - 40} ${x - w / 2 - 4} ${ground - 6} Q${x} ${ground + 8} ${x + w / 2 + 6} ${ground - 6} C${x + w / 2 - 2} ${ground - 40} ${x + w / 2 + 10} ${top + (ground - top) * 0.5} ${x + w / 2} ${top} Z`, fill) + [0, 1, 2].map((k) => L(`M${x - w / 2 + 6 + k * (w - 12) / 2} ${ground - 4} l0 -12`, ink, 3)).join('');
const stripes = (pts, c, w = 10) => pts.map(([x1, y1, x2, y2]) => L(`M${x1} ${y1} L${x2} ${y2}`, c, w)).join('');

const S = {};

// --- Tyrannosaurus rex: walking, head right, horizontal back and tail, closed lips, tiny two-fingered arms ---
S.trex = wrap(`
${P('M330 520 C370 600 380 690 360 760 L350 850', 'none', 0)}
<g opacity="0.9">${P('M310 470 C390 450 450 520 440 610 C432 660 410 700 400 720 L415 840 L380 850 L350 735 C310 680 290 580 310 470 Z', '#6d6f45')}${foot(392, 852, '#6d6f45', 0.9)}</g>
${P('M40 548 C180 500 320 440 450 425 C560 412 640 425 700 400 C720 392 735 380 745 372 L742 520 C705 600 620 648 520 650 C450 650 400 615 360 585 C260 565 150 560 40 548 Z', 'url(#tb)')}
${stripes([[300, 470, 320, 515], [370, 450, 390, 505], [440, 433, 455, 495], [510, 424, 520, 480], [580, 420, 585, 470], [640, 418, 640, 462]], '#5c5f39', 12)}
${P('M690 330 C740 296 880 300 945 342 C968 360 966 398 948 420 C944 440 940 452 930 462 C915 494 822 506 762 496 C722 516 702 536 690 548 C668 480 668 380 690 330 Z', 'url(#tb)')}
${L('M948 420 C890 440 810 448 766 456', ink, 4)}
${L('M760 354 C780 340 805 340 822 350', ink, 5)}
${eye(792, 368, 8)}
<ellipse cx="930" cy="360" rx="7" ry="4" fill="${ink}"/>
${P('M360 455 C460 440 540 520 520 615 C510 670 486 712 474 735 L494 846 L456 858 L432 750 C380 690 350 590 360 455 Z', 'url(#tb)')}
${foot(470, 860, '#8a8b58')}
${L('M690 572 C712 588 726 604 732 622', '#6d6f45', 13)}${L('M732 622 l14 -2 M732 622 l8 12', ink, 4)}
${L('M140 545 C300 590 430 640 600 640', '#c9c39a', 0)}
`, grad('tb', '#8f9160', '#c4bd8e'));

// --- Triceratops: walking right, big solid frill, two long brow horns forward, short nose horn, beak ---
S.triceratops = wrap(`
${pillar(330, 620, 80, 880, '#6f7a5a')}${pillar(640, 640, 70, 880, '#6f7a5a')}
${P('M60 600 C160 560 240 500 340 470 C450 440 560 450 650 480 C700 500 730 530 740 560 L740 690 C700 720 600 730 520 728 C430 728 360 715 300 690 C200 660 120 630 60 600 Z', 'url(#tc)')}
${pillar(410, 640, 92, 900, 'url(#tc)')}${pillar(700, 650, 80, 900, 'url(#tc)')}
<!-- big solid shield frill rising up and back from the skull, then the head over it -->
${P('M770 590 C700 560 630 480 620 390 C615 320 680 290 760 310 C840 330 890 400 890 470 C890 520 870 560 840 590 Z', '#a58a5c')}
${[[628, 360], [652, 316], [700, 300], [752, 304], [804, 322], [850, 360], [880, 410], [890, 465]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#c9ae7a" stroke="${ink}" stroke-width="4"/>`).join('')}
${P('M720 500 C770 450 860 450 920 500 C955 530 975 565 985 600 C960 640 905 650 860 645 C790 640 735 615 712 570 Z', 'url(#tc)')}
${P('M965 585 C990 595 1005 615 998 640 C975 650 948 645 935 635 Z', '#4a4038')}
${P('M850 500 C890 460 940 425 1000 405 C960 440 920 475 878 512 Z', '#efe3c4')}
${P('M818 498 C856 450 906 410 966 382 C928 420 890 458 846 506 Z', '#e3d5b0')}
${P('M935 545 C940 525 948 512 958 503 C958 520 954 538 948 552 Z', '#efe3c4')}
${eye(855, 520, 8)}
${L('M880 630 C910 626 935 628 955 634', ink, 3)}
`, grad('tc', '#7e8c66', '#cfc79e'));

// --- Brachiosaurus: neck raised steeply, front legs longer, back slopes down to the hips, short tail ---
S.brachiosaurus = wrap(`
${pillar(330, 640, 70, 880, '#6f7d78')}${pillar(600, 600, 72, 880, '#6f7d78')}
${P('M50 720 C140 690 230 640 330 610 C430 570 520 520 600 500 C640 490 670 470 690 440 C720 360 760 220 800 120 C812 92 846 82 866 96 C880 120 868 150 846 170 C810 270 780 390 760 520 C740 600 700 660 640 690 C560 720 460 730 380 730 C260 740 150 735 50 720 Z', 'url(#tbr)')}
${P('M800 120 C805 92 830 72 858 70 C872 60 900 62 912 78 C930 90 950 100 948 118 C930 128 905 128 880 126 C866 140 846 150 830 150 Z', 'url(#tbr)')}
${P('M842 76 C850 50 880 48 894 66', '#93a39e', 4)}
${eye(870, 92, 6)}
${L('M948 118 C925 116 905 114 885 112', ink, 3)}
${pillar(400, 660, 84, 905, 'url(#tbr)')}${pillar(680, 620, 84, 905, 'url(#tbr)')}
${stripes([[720, 400, 760, 410], [735, 330, 775, 340], [750, 260, 790, 270], [765, 190, 805, 200]], '#d8dcc8', 8)}
`, grad('tbr', '#8a9a95', '#d3d8c7'));

// --- Stegosaurus: arched back with two staggered rows of tall plates, four tail spikes, small low head ---
const plates = [[250, 560, 50, 95], [320, 510, 64, 140], [400, 462, 78, 185], [480, 442, 82, 200], [560, 452, 76, 180], [630, 487, 62, 135], [690, 532, 48, 95], [745, 577, 36, 62]];
S.stegosaurus = wrap(`
${plates.map(([x, y, w, h], i) => P(`M${x - w / 2 + 14} ${y + 30} L${x + 10} ${y - h} L${x + w / 2 + 14} ${y + 30} Z`, i % 2 ? '#b0604a' : '#c9874f', 5)).join('')}
${pillar(380, 640, 74, 880, '#66703f')}${pillar(700, 650, 60, 880, '#66703f')}
${P('M60 600 C140 580 220 560 300 520 C380 470 470 440 560 450 C650 460 720 520 780 580 C820 610 860 630 900 640 C930 650 945 670 930 690 C900 700 860 690 820 680 C780 700 740 715 700 715 C600 720 500 722 420 715 C330 705 250 680 180 650 C140 640 100 620 60 600 Z', 'url(#ts)')}
${plates.map(([x, y, w, h], i) => P(`M${x - w / 2} ${y + 20} L${x - 4} ${y - h + 10} L${x + w / 2} ${y + 20} Z`, i % 2 ? '#d4955a' : '#bb6b4f', 5)).join('')}
${P('M60 600 L10 560 L48 588 Z', '#e8dcc0', 4)}${P('M64 604 L18 530 L60 586 Z', '#e8dcc0', 4)}${P('M78 612 L50 650 L90 616 Z', '#e8dcc0', 4)}${P('M96 618 L80 665 L108 622 Z', '#e8dcc0', 4)}
${eye(895, 650, 5)}
${L('M935 682 C915 686 895 686 880 684', ink, 3)}
${pillar(460, 660, 96, 905, 'url(#ts)')}${pillar(760, 670, 66, 905, 'url(#ts)')}
`, grad('ts', '#7d8650', '#d2c79a'));

// --- Archaeopteryx: standing, wings half spread, three wing claws, long feathered bony tail, toothed snout ---
// crow-sized, short legs (a long-legged sketch came back as a heron), toothed snout, three wing claws, black wing
const vanes = Array.from({ length: 16 }, (_, i) => { const x = 400 - i * 21, y = 618 + i * 5.2; return L(`M${x} ${y} l-34 ${-26 + i * 0.8} M${x} ${y} l-34 ${24 - i * 0.4}`, '#5d5552', 3); }).join('');
const primaries = Array.from({ length: 9 }, (_, i) => L(`M${470 + i * 22} ${330 + i * 22} L${300 + i * 34} ${236 + i * 26}`, '#6a625e', 3)).join('') +
  // feather tips along the trailing edge, so it reads as a bird wing and not a sail
  Array.from({ length: 10 }, (_, i) => { const t = i / 9, x = 300 + t * 250, y = 240 + t * 300; return P(`M${x} ${y} q-30 30 -18 64 q22 -20 38 -46 z`, '#262221', 3); }).join('');
S.archaeopteryx = wrap(`
${P('M410 590 C300 600 160 630 50 690 C150 712 300 704 420 664 Z', '#2f2a28')}
${vanes}
${P('M500 660 C510 700 515 740 512 790 L560 850 L540 858 L492 800 C478 760 476 710 480 668 Z', '#3a3330')}
${L('M560 850 l46 4 M560 850 l40 -10 M546 854 l-30 8', ink, 5)}
${P('M400 600 C410 520 500 490 590 500 C660 508 700 560 690 620 C680 680 600 706 520 700 C450 694 400 660 400 600 Z', 'url(#ta)')}
${P('M640 540 C650 500 670 470 700 450 C730 430 780 428 810 436 L880 452 C888 460 884 470 872 472 L806 478 C776 488 740 500 716 520 C700 540 690 560 684 580 Z', 'url(#ta)')}
${L('M884 462 L800 472', ink, 3)}
${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${812 + i * 11} 469 l4 7 l4 -7" fill="#f6efe0" stroke="${ink}" stroke-width="1.5"/>`).join('')}
${eye(770, 452, 7)}
${P('M560 540 C600 470 640 420 690 396 C610 330 470 262 290 226 C330 290 380 360 430 420 C450 470 490 520 560 556 Z', '#262221')}
${primaries}
${P('M600 500 C640 460 660 430 690 396 C660 440 640 480 620 520 Z', '#4a423e', 3)}
${[[690, 396, 730, 380], [684, 412, 726, 410], [676, 428, 714, 440]].map(([a, b, c, d]) => L(`M${a} ${b} Q${c - 6} ${b - 10} ${c} ${d}`, ink, 4)).join('')}
${P('M560 670 C574 710 578 750 572 796 L622 852 L602 860 L552 806 C540 766 538 716 542 676 Z', '#4a403b')}
${L('M622 852 l46 4 M622 852 l40 -10 M608 856 l-30 8', ink, 5)}
`, grad('ta', '#3d3532', '#7d706a'));

// --- Compsognathus: tiny slender runner, long neck, pointed head, long thin legs, very long straight tail ---
S.compsognathus = wrap(`
<g opacity="0.9">${P('M520 560 C540 620 540 680 520 730 L545 850 L520 856 L490 740 C480 690 480 620 500 570 Z', '#8a6b48')}${foot(530, 858, '#8a6b48', 0.6)}</g>
${P('M30 470 C200 480 380 500 480 500 C560 495 620 470 660 430 C690 400 710 360 730 330 L760 350 C740 390 720 440 700 480 C670 540 620 580 560 590 C500 600 430 580 380 560 C250 520 130 500 30 470 Z', 'url(#tco)')}
${P('M720 330 C740 300 790 290 830 300 C860 306 885 312 900 320 C890 340 860 350 830 352 C800 356 770 360 750 362 Z', 'url(#tco)')}
${L('M900 320 C870 336 840 340 805 342', ink, 3)}
${eye(790, 318, 8)}
${stripes([[260, 488, 270, 520], [330, 494, 340, 530], [400, 500, 410, 545], [470, 500, 475, 548], [540, 494, 540, 540]], '#7a5a3c', 9)}
${L('M650 520 C668 545 676 565 680 585', '#9a7a55', 10)}${L('M680 585 l12 2 M680 585 l6 12', ink, 3)}
${P('M560 520 C600 560 610 630 590 690 L620 845 L595 852 L560 700 C540 640 535 580 560 520 Z', 'url(#tco)')}
${foot(610, 856, '#b08e66', 0.6)}
`, grad('tco', '#a8865e', '#e4d2ad'));

// --- Coahuilaceratops: like Triceratops, but huge brow horns curving forward and up, short nose horn, long frill ---
S.coahuilaceratops = wrap(`
${pillar(330, 620, 80, 880, '#8a5a3a')}${pillar(640, 640, 70, 880, '#8a5a3a')}
${P('M60 600 C160 560 240 500 340 470 C450 440 560 450 650 480 C700 500 730 530 740 560 L740 690 C700 720 600 730 520 728 C430 728 360 715 300 690 C200 660 120 630 60 600 Z', 'url(#tcc)')}
${stripes([[250, 520, 270, 600], [330, 480, 350, 580], [420, 455, 435, 560], [510, 450, 520, 550], [600, 460, 605, 545]], '#8a4f30', 13)}
${pillar(410, 640, 92, 900, 'url(#tcc)')}${pillar(700, 650, 80, 900, 'url(#tcc)')}
<!-- big solid shield frill rising up and back from the skull, then the head over it -->
${P('M770 590 C700 560 630 480 620 390 C615 320 680 290 760 310 C840 330 890 400 890 470 C890 520 870 560 840 590 Z', '#b57c4e')}
${[[628, 360], [652, 316], [700, 300], [752, 304], [804, 322], [850, 360], [880, 410], [890, 465]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#d9a46e" stroke="${ink}" stroke-width="4"/>`).join('')}
${P('M720 500 C770 450 860 450 920 500 C955 530 975 565 985 600 C960 640 905 650 860 645 C790 640 735 615 712 570 Z', 'url(#tcc)')}
${P('M965 585 C990 595 1005 615 998 640 C975 650 948 645 935 635 Z', '#4a3a30')}
${P('M852 498 C900 430 960 370 1016 330 C1022 330 1022 340 1016 346 C970 390 920 450 880 512 Z', '#efe3c4')}
${P('M818 496 C860 420 920 350 980 300 C988 298 990 308 984 314 C930 370 880 440 846 506 Z', '#e3d5b0')}
${P('M935 545 C940 525 948 512 958 503 C958 520 954 538 948 552 Z', '#efe3c4')}
${eye(855, 520, 8)}
${L('M880 630 C910 626 935 628 955 634', ink, 3)}
`, grad('tcc', '#c08a5a', '#e8d3a8'));

// --- Velafrons: hadrosaur, big hind legs, hands down on the ground, broad duck bill, small rounded fan crest ---
S.velafrons = wrap(`
<g opacity="0.9">${P('M390 560 C440 620 440 700 420 760 L430 860 L395 866 L380 770 C360 700 360 620 390 560 Z', '#5f7a4c')}${foot(410, 866, '#5f7a4c', 0.8)}</g>
${pillar(690, 680, 40, 875, '#5f7a4c')}
${P('M40 560 C180 520 320 470 450 450 C560 435 640 450 700 470 C740 485 770 500 790 520 L800 560 C780 620 720 670 640 690 C560 700 480 690 420 660 C330 620 200 590 40 560 Z', 'url(#tv)')}
${stripes([[260, 505, 270, 540], [340, 478, 350, 520], [420, 460, 428, 505], [500, 448, 505, 495], [580, 445, 582, 490], [650, 455, 650, 498]], '#e6d98a', 9)}
${P('M760 500 C790 460 820 430 850 420 C880 400 920 400 950 420 C975 435 1000 445 1010 470 C1000 490 975 492 950 488 C920 490 880 500 850 520 C820 560 800 580 790 590 Z', 'url(#tv)')}
${P('M960 440 C990 440 1015 455 1018 475 C1005 492 985 496 965 492 Z', '#d9c48f')}
${P('M872 428 C868 388 900 362 936 372 C956 380 960 404 950 426 Z', '#9aa86b')}
${eye(895, 430, 7)}
${L('M1010 478 C990 482 970 482 950 480', ink, 3)}
${pillar(740, 690, 38, 900, 'url(#tv)')}
${P('M470 520 C540 560 560 640 530 720 L545 860 L505 868 L485 740 C450 680 440 590 470 520 Z', 'url(#tv)')}
${foot(530, 868, '#86a067', 0.9)}
`, grad('tv', '#7d9a5f', '#d6dcaa'));

/** Height of each dinosaur in scene units (ground y = 0), the same as in art-src/painted.json. */
const HEIGHT = { trex: 230, triceratops: 170, brachiosaurus: 460, stegosaurus: 175, archaeopteryx: 90, compsognathus: 70, coahuilaceratops: 170, velafrons: 175 };
const only = process.argv[2];
(async () => {
  if (only === 'app') {
    const root = 'C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/';
    fs.mkdirSync(root + 'public/art/drawn', { recursive: true });
    const out = {};
    for (const [id, svg] of Object.entries(S)) {
      const clear = svg.replace('<rect width="1024" height="1024" fill="#fff"/>', '');
      const { data, info } = await sharp(Buffer.from(clear)).png().trim().toBuffer({ resolveWithObject: true });
      const file = `art/drawn/${id}.webp`;
      await sharp(data).resize(640, 640, { fit: 'inside' }).webp({ quality: 88, alphaQuality: 95 }).toFile(root + 'public/' + file);
      const h = HEIGHT[id], w = Math.round((h * info.width) / info.height);
      out[id] = { src: file, box: [-Math.round(w / 2), -h + 4, w, h] };
      console.log(id, out[id].box.join(' '));
    }
    fs.writeFileSync(root + 'src/species/art/drawn.json', JSON.stringify(out, null, 2) + '\n');
    return;
  }
  for (const [id, svg] of Object.entries(S)) {
    if (only && only !== id) continue;
    await sharp(Buffer.from(svg)).png().toFile(`D:/AI/xochi/sk-dn-${id}.png`);
    console.log(`D:/AI/xochi/sk-dn-${id}.png`);
  }
})();
