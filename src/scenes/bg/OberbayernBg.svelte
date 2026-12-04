<svelte:options namespace="svg" />

<script lang="ts">
  // Chiemgau panorama: Alps (sky: Bartgeier, scree: Alpensalamander), Chiemsee with the chapel and a
  // maypole, mountain forest (Auerhuhn, Frauenschuh), forest track with puddle (Gelbbauchunke),
  // moor with a boardwalk (Sonnentau), river Traun (Eisvogel). Decoration only: the species sit on top.

  /** Peaks as [left foot x, top x, top y, right foot x]; each gets a sunny and a shady face. */
  const far: [number, number, number, number][] = [
    [-80, 120, 330, 330], [230, 420, 300, 600], [520, 700, 340, 880], [800, 1000, 290, 1200], [1120, 1330, 320, 1520], [1440, 1620, 300, 1800]
  ];
  const near: [number, number, number, number][] = [
    [-60, 170, 350, 380], [300, 520, 240, 760], [680, 860, 310, 1060], [980, 1230, 260, 1480], [1380, 1600, 330, 1800]
  ];
  const base = 640;
  const peak = ([l, x, y, r]: [number, number, number, number], foot = base) =>
    `M${l} ${foot} L${x} ${y} L${r} ${foot} Z`;
  const shade = ([, x, y, r]: [number, number, number, number], foot = base) =>
    `M${x} ${y} L${r} ${foot} L${x + (r - x) * 0.25} ${foot} Z`;
  /** A jagged snow cap reaching `d` below the top. */
  const snow = ([l, x, y, r]: [number, number, number, number], d: number, foot = base) => {
    const kl = (x - l) / (foot - y), kr = (r - x) / (foot - y);
    const yl = y + d, yr = y + d * 0.85;
    return `M${x} ${y} L${x - kl * d} ${yl} L${x - kl * d * 0.55} ${yl - d * 0.18} L${x - kl * d * 0.3} ${yl + d * 0.12} L${x} ${yl - d * 0.1} L${x + kr * d * 0.35} ${yr + d * 0.15} L${x + kr * d * 0.6} ${yr - d * 0.1} L${x + kr * d * 0.9} ${yr} Z`;
  };

  const farFirs = Array.from({ length: 18 }, (_, i) => [20 + i * 38 + (i % 3) * 7, 600 + (i % 4) * 5, 0.32 + (i % 3) * 0.05]);
  const firs = [
    [150, 640, 1.1], [215, 600, 0.9], [285, 630, 1.2], [345, 590, 0.85], [470, 600, 0.95], [530, 640, 1.15], [600, 610, 0.8]
  ];
  const birches = [[1240, 640, 1], [1440, 620, 0.9]];
  const cotton = [[1195, 690], [1232, 712], [1265, 702], [1370, 700], [1404, 714], [1420, 688], [1340, 716], [1460, 704], [1488, 692]];
  const heather = [[1180, 716], [1300, 728], [1352, 724], [1450, 716], [1260, 726], [1395, 726]];
  const reeds = [[1215, 845], [1240, 860], [1262, 842], [1290, 868], [1318, 850], [1345, 866]];
  /** Meadow flowers [x, y, kind]: 0 gentian, 1 daisy, 2 buttercup. Kept clear of the species. */
  const flowers = [
    [70, 700, 2], [110, 724, 1], [190, 712, 0], [250, 740, 1], [470, 734, 2], [520, 716, 0], [740, 700, 1], [990, 690, 0],
    [1050, 720, 1], [1100, 690, 2], [1540, 690, 1], [1570, 728, 0], [40, 780, 1], [560, 790, 2], [1000, 800, 1], [1560, 790, 2]
  ];
  const tufts = [[30, 742], [140, 760], [380, 750], [610, 770], [700, 742], [960, 740], [1080, 760], [1520, 760], [300, 820], [1500, 820]];
  const pebbles = [[460, 852, 16], [500, 858, 10], [930, 852, 14], [968, 858, 9], [1530, 846, 13], [1565, 852, 8], [640, 860, 11]];
  const wave = (y: number, amp: number) => {
    let d = `M-200 ${y}`;
    for (let x = -200; x < 1800; x += 100) d += ` q25 ${-amp} 50 0 t50 0`;
    return d;
  };
</script>

<defs>
  <linearGradient id="ob-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8fd0f0" />
    <stop offset="0.65" stop-color="#cdeef6" />
    <stop offset="1" stop-color="#f1f8ea" />
  </linearGradient>
  <linearGradient id="ob-far" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#b9c9e0" />
    <stop offset="1" stop-color="#cfdceb" />
  </linearGradient>
  <linearGradient id="ob-near" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8ea7c4" />
    <stop offset="0.75" stop-color="#9cb6c9" />
    <stop offset="1" stop-color="#7fa98a" />
  </linearGradient>
  <linearGradient id="ob-lake" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8fd3e3" />
    <stop offset="1" stop-color="#5fb3cc" />
  </linearGradient>
  <linearGradient id="ob-river" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6cc3d6" />
    <stop offset="1" stop-color="#2a7f9e" />
  </linearGradient>
  <linearGradient id="ob-meadow" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9bd07a" />
    <stop offset="1" stop-color="#7cbc63" />
  </linearGradient>
  <linearGradient id="ob-pool" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#a9dcec" />
    <stop offset="1" stop-color="#4e7f8a" />
  </linearGradient>
  <radialGradient id="ob-sun">
    <stop offset="0.55" stop-color="#ffe58a" />
    <stop offset="1" stop-color="#ffe58a" stop-opacity="0" />
  </radialGradient>
</defs>

<!-- sky, sun, clouds, distant birds -->
<rect width="1600" height="1000" fill="url(#ob-sky)" />
<circle class="sun-glow" cx="1290" cy="140" r="130" fill="url(#ob-sun)" opacity="0.5" />
<circle cx="1290" cy="140" r="62" fill="#ffe58a" />
<g class="cloud c1" fill="#fff">
  <ellipse cx="300" cy="150" rx="90" ry="34" />
  <ellipse cx="360" cy="130" rx="60" ry="34" />
  <ellipse cx="250" cy="140" rx="50" ry="28" />
  <ellipse cx="310" cy="168" rx="110" ry="18" opacity="0.7" />
</g>
<g class="cloud c2" fill="#fff" opacity="0.9">
  <ellipse cx="980" cy="110" rx="70" ry="26" />
  <ellipse cx="1025" cy="96" rx="46" ry="26" />
  <ellipse cx="940" cy="118" rx="40" ry="18" />
</g>
<g class="cloud c3" fill="#fff" opacity="0.75">
  <ellipse cx="1480" cy="250" rx="60" ry="18" />
  <ellipse cx="1510" cy="240" rx="36" ry="18" />
</g>
<g fill="none" stroke="#5d7488" stroke-width="3" stroke-linecap="round" opacity="0.55">
  <path d="M1040 200 q8 -8 16 0 q8 -8 16 0" />
  <path d="M1080 222 q6 -6 12 0 q6 -6 12 0" />
</g>

<!-- far range in the haze -->
{#each far as p (p[1])}
  <path d={peak(p, 660)} fill="url(#ob-far)" />
  <path d={shade(p, 660)} fill="#a9bbd4" opacity="0.6" />
  <path d={snow(p, 46, 660)} fill="#f4f8fc" opacity="0.9" />
{/each}

<!-- Chiemgau Alps: sunny left faces, shady right faces, snow -->
{#each near as p (p[1])}
  <path d={peak(p)} fill="url(#ob-near)" />
  <path d={shade(p)} fill="#6f88a6" opacity="0.55" />
  <path d={snow(p, 70)} fill="#fff" />
  <path d="M{p[1]} {p[2]} L{p[1] + (p[3] - p[1]) * 0.09} {p[2] + 60} L{p[1] + 6} {p[2] + 48} Z" fill="#dfe8f2" />
{/each}

<!-- Chiemsee with a little sailboat (behind the meadow) -->
<path d="M520 640 Q560 596 760 592 Q980 588 1180 600 Q1250 610 1240 640 Z" fill="url(#ob-lake)" />
<g stroke="#fff" stroke-linecap="round" opacity="0.6">
  <path d="M640 606 h40 M800 600 h60 M960 604 h34 M1080 608 h44" stroke-width="3" />
</g>
<g class="boat">
  <path d="M676 612 h34 l-6 8 h-22 Z" fill="#8a5a3a" />
  <path d="M692 610 v-36 l20 32 Z" fill="#fff" />
  <path d="M690 612 v-30 l-14 26 Z" fill="#f4e6c8" />
</g>

<!-- meadow hills -->
<path d="M0 640 Q300 540 640 610 Q920 670 1220 600 Q1430 550 1600 600 L1600 860 L0 860 Z" fill="url(#ob-meadow)" />
<path d="M0 640 Q300 540 640 610 Q920 670 1220 600 Q1430 550 1600 600" fill="none" stroke="#b5df92" stroke-width="6" opacity="0.7" />
<path d="M0 760 Q400 700 820 740 Q1200 780 1600 730 L1600 880 L0 880 Z" fill="#79b961" />

<!-- a row of distant firs on the hill -->
{#each farFirs as [x, y, s] (x)}
  <path transform="translate({x} {y}) scale({s})" d="M0 -150 L-40 -60 L-22 -62 L-52 0 L52 0 L22 -62 L40 -60 Z" fill="#4e8a62" opacity="0.75" />
{/each}

<!-- scree / rocks at the foot of the mountain (Alpensalamander) -->
<g>
  <ellipse cx="1010" cy="606" rx="96" ry="18" fill="#a7afb3" />
  <path d="M900 604 Q912 576 944 574 Q978 576 986 604 Z" fill="#9aa3a8" />
  <path d="M944 574 Q978 576 986 604 L960 604 Q962 586 944 574 Z" fill="#7f898e" />
  <path d="M1036 606 Q1050 568 1092 566 Q1134 570 1144 606 Z" fill="#9aa3a8" />
  <path d="M1092 566 Q1134 570 1144 606 L1112 606 Q1112 580 1092 566 Z" fill="#7f898e" />
  <ellipse cx="975" cy="582" rx="22" ry="10" fill="#b8c0c3" />
  <circle cx="1170" cy="604" r="8" fill="#9aa3a8" /><circle cx="880" cy="606" r="6" fill="#9aa3a8" />
</g>

<!-- chapel with onion dome, at the lake shore -->
<g transform="translate(790 640)">
  <ellipse cx="0" cy="2" rx="40" ry="6" fill="#5e9a4c" opacity="0.6" />
  <rect x="-22" y="-44" width="44" height="44" fill="#fbf4e4" />
  <rect x="8" y="-44" width="14" height="44" fill="#eadfc6" />
  <path d="M-26 -44 L0 -64 L26 -44 Z" fill="#b34a35" />
  <rect x="-9" y="-92" width="18" height="34" fill="#fbf4e4" />
  <rect x="-5" y="-84" width="10" height="10" rx="5" fill="#7a5132" />
  <path d="M0 -122 C-14 -110 -16 -100 -9 -92 L9 -92 C16 -100 14 -110 0 -122 Z" fill="#3f7f4a" />
  <path d="M0 -122 v-10 M-4 -128 h8" stroke="#c9a640" stroke-width="3" />
  <rect x="-6" y="-24" width="12" height="24" rx="6" fill="#7a5132" />
</g>

<!-- Bavarian maypole (white and blue) with a little wreath -->
<g transform="translate(852 650)">
  <rect x="-4" y="-232" width="8" height="232" fill="#fff" />
  {#each Array.from({ length: 11 }, (_, i) => i) as i (i)}
    <path d="M-4 {-14 - i * 20} L4 {-24 - i * 20} L4 {-16 - i * 20} L-4 {-6 - i * 20} Z" fill="#3a7fd0" />
  {/each}
  <path d="M-18 -196 h36 M-14 -170 h28 M-12 -146 h24" stroke="#6b4a2b" stroke-width="3" />
  <ellipse cx="0" cy="-232" rx="16" ry="5" fill="none" stroke="#3f7f4a" stroke-width="4" />
  <path d="M-2 -236 L0 -262 L2 -236 Z M-10 -244 q10 -8 20 0" fill="#3f7f4a" stroke="#3f7f4a" stroke-width="2" />
  <path class="flag" d="M4 -250 h22 l-4 6 l4 6 h-22 Z" fill="#3a7fd0" />
</g>

<!-- mountain forest (Auerhuhn, Frauenschuh) -->
{#each firs as [x, y, s] (x)}
  <g transform="translate({x} {y}) scale({s})">
    <rect x="-7" y="-10" width="14" height="24" fill="#6b4a2b" />
    <path d="M0 -152 L-34 -96 L-20 -98 L-48 -50 L-30 -52 L-60 -2 L60 -2 L30 -52 L48 -50 L20 -98 L34 -96 Z" fill="#3f7f4a" />
    <path d="M0 -152 L34 -96 L20 -98 L48 -50 L30 -52 L60 -2 L14 -2 Z" fill="#336b3e" />
    <path d="M0 -152 L-14 -126" stroke="#5a9a5e" stroke-width="4" stroke-linecap="round" />
  </g>
{/each}
<g>
  <ellipse cx="330" cy="676" rx="70" ry="16" fill="#4f8f3a" />
  <ellipse cx="560" cy="690" rx="60" ry="14" fill="#4f8f3a" />
  <!-- blueberry bushes -->
  <g fill="#3d4f9a">
    <circle cx="300" cy="668" r="4" /><circle cx="312" cy="672" r="4" /><circle cx="360" cy="670" r="4" />
    <circle cx="548" cy="684" r="4" /><circle cx="584" cy="688" r="4" />
  </g>
  <!-- fly agaric toadstool -->
  <g transform="translate(110 690)">
    <rect x="-4" y="-16" width="8" height="16" rx="3" fill="#fbf4e4" />
    <path d="M-16 -14 Q0 -36 16 -14 Z" fill="#d9483b" />
    <circle cx="-6" cy="-22" r="2.5" fill="#fff" /><circle cx="5" cy="-25" r="2" fill="#fff" /><circle cx="8" cy="-17" r="2" fill="#fff" />
  </g>
</g>

<!-- meadow flowers and grass tufts -->
<g pointer-events="none">
  {#each tufts as [x, y] (x + ',' + y)}
    <path d="M{x - 10} {y} q4 -16 6 -22 M{x} {y} q0 -18 2 -26 M{x + 10} {y} q-2 -14 -6 -20" stroke="#5d9e48" stroke-width="3" fill="none" stroke-linecap="round" />
  {/each}
  {#each flowers as [x, y, k] (x + ',' + y)}
    <path d="M{x} {y} v-14" stroke="#5d9e48" stroke-width="2.5" />
    {#if k === 0}
      <path d="M{x - 7} {y - 26} L{x} {y - 12} L{x + 7} {y - 26} Q{x} {y - 22} {x - 7} {y - 26} Z" fill="#2f5fc4" />
    {:else if k === 1}
      <g fill="#fff">
        <circle cx={x - 5} cy={y - 16} r="4" /><circle cx={x + 5} cy={y - 16} r="4" />
        <circle cx={x} cy={y - 21} r="4" /><circle cx={x} cy={y - 11} r="4" />
      </g>
      <circle cx={x} cy={y - 16} r="3" fill="#f2c230" />
    {:else}
      <circle cx={x} cy={y - 17} r="6" fill="#f5cf2c" /><circle cx={x} cy={y - 17} r="2.5" fill="#e0a81c" />
    {/if}
  {/each}
</g>

<!-- forest track with puddle (Gelbbauchunke) -->
<path d="M700 880 Q760 800 830 770 Q900 740 960 700 Q1000 670 1040 640" fill="none" stroke="#c9a77a" stroke-width="56" stroke-linecap="round" />
<path d="M700 880 Q760 800 830 770 Q900 740 960 700" fill="none" stroke="#b8946a" stroke-width="6" stroke-dasharray="14 18" />
<g fill="#a88a64"><circle cx="742" cy="840" r="5" /><circle cx="1000" cy="672" r="4" /><circle cx="930" cy="716" r="3" /></g>
<ellipse cx="860" cy="766" rx="86" ry="22" fill="#7d6a4f" />
<ellipse cx="860" cy="764" rx="76" ry="17" fill="#8fc3cf" />
<ellipse cx="830" cy="759" rx="24" ry="4" fill="#fff" opacity="0.5" />

<!-- moor (Sonnentau): peat, pools that mirror the sky, heather, cotton grass, a boardwalk -->
<path d="M1150 700 Q1180 640 1300 640 Q1440 630 1500 660 Q1530 700 1480 720 Q1320 740 1180 724 Z" fill="#9b8a55" />
<path d="M1160 712 Q1180 664 1300 660 Q1430 652 1494 676" fill="none" stroke="#7c8b4a" stroke-width="14" stroke-linecap="round" opacity="0.6" />
<ellipse cx="1210" cy="690" rx="30" ry="7" fill="url(#ob-pool)" />
<ellipse cx="1420" cy="706" rx="36" ry="8" fill="url(#ob-pool)" />
<ellipse cx="1318" cy="664" rx="22" ry="5" fill="url(#ob-pool)" />
<path d="M1200 688 h14 M1410 704 h18" stroke="#fff" stroke-width="2" opacity="0.7" stroke-linecap="round" />
<g>
  <path d="M1262 742 L1290 668 M1306 742 L1330 668" stroke="#7a5a3a" stroke-width="4" />
  {#each Array.from({ length: 8 }, (_, i) => i) as i (i)}
    <path d="M{1262 + i * 3.6} {742 - i * 10} h{44 + 0.4 * i}" stroke="#b08a5c" stroke-width="7" stroke-linecap="round" />
  {/each}
</g>
{#each heather as [x, y] (x)}
  <g fill="#c06aa8"><circle cx={x} cy={y} r="3.5" /><circle cx={x + 6} cy={y - 4} r="3" /><circle cx={x - 5} cy={y - 5} r="3" /></g>
{/each}
{#each birches as [x, y, s] (x)}
  <g transform="translate({x} {y}) scale({s})">
    <rect x="-5" y="-110" width="10" height="110" fill="#f4f1ea" />
    <path d="M-5 -80 h5 M0 -50 h5 M-5 -28 h4 M2 -96 h3" stroke="#2f2f2f" stroke-width="3" />
    <ellipse cx="0" cy="-122" rx="32" ry="40" fill="#9ccc65" />
    <ellipse cx="10" cy="-112" rx="20" ry="28" fill="#86b955" />
  </g>
{/each}
{#each cotton as [x, y] (x)}
  <path d="M{x} {y} v-22" stroke="#6b7f3a" stroke-width="2.5" />
  <circle cx={x} cy={y - 26} r="6" fill="#fff" />
  <circle cx={x + 3} cy={y - 29} r="4" fill="#fff" />
{/each}

<!-- butterflies -->
<g class="fly f1" pointer-events="none">
  <g class="wings"><path d="M0 0 q-14 -14 -16 0 q2 10 16 0 q14 -14 16 0 q-2 10 -16 0" fill="#f5a623" /></g>
</g>
<g class="fly f2" pointer-events="none">
  <g class="wings"><path d="M0 0 q-12 -12 -14 0 q2 9 14 0 q12 -12 14 0 q-2 9 -14 0" fill="#fff" stroke="#c9d8e6" stroke-width="1" /></g>
</g>

<!-- river Traun -->
<path d="M0 850 Q400 820 800 850 T1600 840 L1600 1000 L0 1000 Z" fill="url(#ob-river)" />
<path d="M0 850 Q400 820 800 850 T1600 840" fill="none" stroke="#c4e6d4" stroke-width="8" opacity="0.6" />
{#each pebbles as [x, y, r] (x)}
  <ellipse cx={x} cy={y} rx={r} ry={r * 0.6} fill="#a2a89c" />
  <ellipse cx={x - r * 0.3} cy={y - r * 0.2} rx={r * 0.4} ry={r * 0.2} fill="#c3c8bd" />
{/each}
<g fill="none" stroke="#fff" stroke-linecap="round">
  <path class="wave w1" d={wave(890, 9)} stroke-width="4" opacity="0.35" />
  <path class="wave w2" d={wave(945, 11)} stroke-width="5" opacity="0.3" />
</g>
<g fill="#fff" class="glint">
  <path d="M560 905 l4 -10 l4 10 l-4 4 Z" /><path d="M1180 930 l4 -10 l4 10 l-4 4 Z" /><path d="M900 972 l3 -8 l3 8 l-3 3 Z" />
</g>
<!-- branch over the water (Eisvogel) -->
<path d="M1640 742 Q1380 770 1070 802" fill="none" stroke="#6b4a2b" stroke-width="20" stroke-linecap="round" />
<path d="M1640 736 Q1380 764 1080 796" fill="none" stroke="#86603c" stroke-width="5" stroke-linecap="round" opacity="0.7" />
<path d="M1400 768 Q1430 726 1478 712" fill="none" stroke="#6b4a2b" stroke-width="9" stroke-linecap="round" />
<ellipse cx="1484" cy="708" rx="24" ry="11" fill="#5ea548" transform="rotate(-20 1484 708)" />
<ellipse cx="1452" cy="722" rx="16" ry="7" fill="#6fb455" transform="rotate(20 1452 722)" />
<!-- Xochi's mossy stone -->
<ellipse cx="290" cy="955" rx="230" ry="62" fill="#7d8b8f" />
<ellipse cx="270" cy="928" rx="190" ry="36" fill="#8fb36a" opacity="0.8" />
<g pointer-events="none">
  {#each reeds as [x, top], i (x)}
    <path d="M{x} 900 Q{x + 6} {(900 + top) / 2} {x + (i % 2 ? 8 : -6)} {top}" fill="none" stroke="#4f8f3a" stroke-width="6" stroke-linecap="round" />
  {/each}
  <ellipse cx="1243" cy="852" rx="5" ry="14" fill="#7a5132" />
  <ellipse cx="1320" cy="840" rx="5" ry="14" fill="#7a5132" />
</g>

<style>
  .wave {
    animation: flow 6s linear infinite;
  }
  .w2 {
    animation-duration: 9s;
  }
  .cloud {
    animation: drift 70s linear infinite alternate;
  }
  .c2 {
    animation-duration: 90s;
  }
  .c3 {
    animation-duration: 110s;
    animation-direction: alternate-reverse;
  }
  .sun-glow {
    transform-origin: 1290px 140px;
    animation: pulse 6s ease-in-out infinite alternate;
  }
  .boat {
    animation: sail 60s ease-in-out infinite alternate;
  }
  .flag {
    transform-origin: 4px -244px;
    animation: wave-flag 2.4s ease-in-out infinite alternate;
  }
  .f1 {
    animation: fly1 26s ease-in-out infinite;
  }
  .f2 {
    animation: fly2 32s ease-in-out infinite;
  }
  .wings {
    animation: flap 0.35s ease-in-out infinite alternate;
  }
  .glint {
    animation: twinkle 3s ease-in-out infinite alternate;
  }
  @keyframes flow {
    from { transform: translateX(0); }
    to { transform: translateX(-100px); }
  }
  @keyframes drift {
    from { transform: translateX(-60px); }
    to { transform: translateX(140px); }
  }
  @keyframes pulse {
    from { transform: scale(0.92); }
    to { transform: scale(1.08); }
  }
  @keyframes sail {
    from { transform: translateX(0); }
    to { transform: translateX(380px); }
  }
  @keyframes wave-flag {
    from { transform: scaleX(1) skewY(0deg); }
    to { transform: scaleX(0.85) skewY(6deg); }
  }
  @keyframes fly1 {
    0%, 100% { transform: translate(120px, 520px); }
    20% { transform: translate(300px, 470px); }
    40% { transform: translate(520px, 520px); }
    60% { transform: translate(690px, 470px); }
    80% { transform: translate(420px, 560px); }
  }
  @keyframes fly2 {
    0%, 100% { transform: translate(1140px, 560px); }
    25% { transform: translate(1300px, 500px); }
    50% { transform: translate(1520px, 600px); }
    75% { transform: translate(1360px, 610px); }
  }
  @keyframes flap {
    from { transform: scaleX(1); }
    to { transform: scaleX(0.35); }
  }
  @keyframes twinkle {
    from { opacity: 0.15; }
    to { opacity: 0.9; }
  }
</style>
