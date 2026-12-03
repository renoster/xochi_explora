<svelte:options namespace="svg" />

<script lang="ts">
  // Chiemgau panorama: Alps (sky: Bartgeier, scree: Alpensalamander), mountain forest (Auerhuhn,
  // Frauenschuh), forest track with puddle (Gelbbauchunke), moor (Sonnentau), river Traun (Eisvogel).
  const firs = [
    [150, 640, 1.1], [215, 600, 0.9], [285, 630, 1.2], [345, 590, 0.85], [470, 600, 0.95], [530, 640, 1.15], [600, 610, 0.8]
  ];
  const birches = [[1240, 640, 1], [1440, 620, 0.9]];
  const cotton = [[1205, 690], [1265, 708], [1370, 700], [1420, 688], [1340, 712], [1460, 704]];
  const reeds = [[1215, 845], [1240, 860], [1262, 842], [1290, 868], [1318, 850], [1345, 866]];
  const wave = (y: number, amp: number) => {
    let d = `M-200 ${y}`;
    for (let x = -200; x < 1800; x += 100) d += ` q25 ${-amp} 50 0 t50 0`;
    return d;
  };
</script>

<defs>
  <linearGradient id="ob-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9fd8f2" />
    <stop offset="1" stop-color="#e6f6f0" />
  </linearGradient>
  <linearGradient id="ob-river" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6cc3d6" />
    <stop offset="1" stop-color="#2a7f9e" />
  </linearGradient>
</defs>

<!-- sky, sun, clouds -->
<rect width="1600" height="1000" fill="url(#ob-sky)" />
<circle cx="1290" cy="140" r="62" fill="#ffe58a" />
<circle cx="1290" cy="140" r="86" fill="#ffe58a" opacity="0.25" />
<g class="cloud c1">
  <ellipse cx="300" cy="150" rx="90" ry="34" fill="#fff" />
  <ellipse cx="360" cy="130" rx="60" ry="34" fill="#fff" />
  <ellipse cx="250" cy="140" rx="50" ry="28" fill="#fff" />
</g>
<g class="cloud c2">
  <ellipse cx="980" cy="110" rx="70" ry="26" fill="#fff" opacity="0.9" />
  <ellipse cx="1025" cy="96" rx="46" ry="26" fill="#fff" opacity="0.9" />
</g>

<!-- Chiemgau Alps -->
<path d="M0 560 L170 350 L320 460 L520 240 L700 440 L860 310 L1040 470 L1230 260 L1420 420 L1600 330 L1600 660 L0 660 Z" fill="#a3bcd3" />
<path d="M0 600 L120 470 L260 540 L420 420 L600 560 L760 470 L940 580 L1110 450 L1300 560 L1450 470 L1600 540 L1600 680 L0 680 Z" fill="#8fadc7" />
<path d="M520 240 L478 288 L505 282 L522 302 L546 278 L572 290 Z" fill="#fff" />
<path d="M1230 260 L1190 306 L1215 300 L1232 318 L1255 296 L1278 308 Z" fill="#fff" />
<path d="M170 350 L140 388 L160 384 L174 398 L190 382 L205 390 Z" fill="#fff" />
<path d="M860 310 L835 340 L852 337 L862 350 L876 336 L890 342 Z" fill="#fff" />

<!-- meadow hills -->
<path d="M0 640 Q300 540 640 610 Q920 670 1220 600 Q1430 550 1600 600 L1600 860 L0 860 Z" fill="#86c46e" />
<path d="M0 760 Q400 700 820 740 Q1200 780 1600 730 L1600 880 L0 880 Z" fill="#79b961" />

<!-- scree / rocks at the foot of the mountain (Alpensalamander) -->
<g fill="#9aa3a8">
  <ellipse cx="940" cy="598" rx="46" ry="20" />
  <ellipse cx="1090" cy="596" rx="52" ry="22" />
  <ellipse cx="1010" cy="604" rx="90" ry="16" fill="#b2babd" />
  <ellipse cx="975" cy="580" rx="24" ry="12" fill="#aab2b6" />
</g>

<!-- chapel with onion dome -->
<g transform="translate(790 640)">
  <rect x="-22" y="-44" width="44" height="44" fill="#fbf4e4" />
  <path d="M-26 -44 L0 -64 L26 -44 Z" fill="#b34a35" />
  <rect x="-9" y="-92" width="18" height="34" fill="#fbf4e4" />
  <path d="M0 -122 C-14 -110 -16 -100 -9 -92 L9 -92 C16 -100 14 -110 0 -122 Z" fill="#3f7f4a" />
  <path d="M0 -122 v-10" stroke="#c9a640" stroke-width="3" />
  <rect x="-6" y="-24" width="12" height="24" rx="6" fill="#7a5132" />
</g>

<!-- mountain forest (Auerhuhn, Frauenschuh) -->
{#each firs as [x, y, s] (x)}
  <g transform="translate({x} {y}) scale({s})">
    <rect x="-7" y="-10" width="14" height="24" fill="#6b4a2b" />
    <path d="M0 -150 L-40 -80 L40 -80 Z M0 -118 L-50 -40 L50 -40 Z M0 -80 L-58 -2 L58 -2 Z" fill="#3f7f4a" />
  </g>
{/each}
<g fill="#4f8f3a">
  <ellipse cx="330" cy="676" rx="70" ry="16" />
  <ellipse cx="560" cy="690" rx="60" ry="14" />
  <!-- blueberry bushes -->
  <circle cx="300" cy="668" r="4" fill="#3d4f9a" /><circle cx="312" cy="672" r="4" fill="#3d4f9a" /><circle cx="548" cy="684" r="4" fill="#3d4f9a" />
</g>

<!-- forest track with puddle (Gelbbauchunke) -->
<path d="M700 880 Q760 800 830 770 Q900 740 960 700 Q1000 670 1040 640" fill="none" stroke="#c9a77a" stroke-width="56" stroke-linecap="round" />
<path d="M700 880 Q760 800 830 770 Q900 740 960 700" fill="none" stroke="#b8946a" stroke-width="6" stroke-dasharray="14 18" />
<ellipse cx="860" cy="766" rx="86" ry="22" fill="#7d6a4f" />
<ellipse cx="860" cy="764" rx="76" ry="17" fill="#8fc3cf" />
<ellipse cx="830" cy="759" rx="24" ry="4" fill="#fff" opacity="0.5" />

<!-- moor (Sonnentau) -->
<path d="M1150 700 Q1180 640 1300 640 Q1440 630 1500 660 Q1530 700 1480 720 Q1320 740 1180 724 Z" fill="#9b8a55" />
<path d="M1170 708 Q1250 680 1330 690 Q1420 676 1490 700" fill="none" stroke="#b5a066" stroke-width="10" stroke-linecap="round" />
<ellipse cx="1210" cy="690" rx="30" ry="7" fill="#4e6f78" />
<ellipse cx="1420" cy="706" rx="36" ry="8" fill="#4e6f78" />
{#each birches as [x, y, s] (x)}
  <g transform="translate({x} {y}) scale({s})">
    <rect x="-5" y="-110" width="10" height="110" fill="#f4f1ea" />
    <path d="M-5 -80 h5 M0 -50 h5 M-5 -28 h4" stroke="#2f2f2f" stroke-width="3" />
    <ellipse cx="0" cy="-122" rx="32" ry="40" fill="#9ccc65" />
  </g>
{/each}
{#each cotton as [x, y] (x)}
  <path d="M{x} {y} v-22" stroke="#6b7f3a" stroke-width="2.5" />
  <circle cx={x} cy={y - 26} r="6" fill="#fff" />
{/each}

<!-- river Traun -->
<path d="M0 850 Q400 820 800 850 T1600 840 L1600 1000 L0 1000 Z" fill="url(#ob-river)" />
<g fill="none" stroke="#fff" stroke-linecap="round">
  <path class="wave w1" d={wave(890, 9)} stroke-width="4" opacity="0.35" />
  <path class="wave w2" d={wave(945, 11)} stroke-width="5" opacity="0.3" />
</g>
<!-- branch over the water (Eisvogel) -->
<path d="M1640 742 Q1380 770 1070 802" fill="none" stroke="#6b4a2b" stroke-width="20" stroke-linecap="round" />
<path d="M1400 768 Q1430 726 1478 712" fill="none" stroke="#6b4a2b" stroke-width="9" stroke-linecap="round" />
<ellipse cx="1484" cy="708" rx="24" ry="11" fill="#5ea548" transform="rotate(-20 1484 708)" />
<!-- Xochi's mossy stone -->
<ellipse cx="290" cy="955" rx="230" ry="62" fill="#7d8b8f" />
<ellipse cx="270" cy="928" rx="190" ry="36" fill="#8fb36a" opacity="0.8" />
<g pointer-events="none">
  {#each reeds as [x, top], i (x)}
    <path d="M{x} 900 Q{x + 6} {(900 + top) / 2} {x + (i % 2 ? 8 : -6)} {top}" fill="none" stroke="#4f8f3a" stroke-width="6" stroke-linecap="round" />
  {/each}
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
  @keyframes flow {
    from { transform: translateX(0); }
    to { transform: translateX(-100px); }
  }
  @keyframes drift {
    from { transform: translateX(-60px); }
    to { transform: translateX(140px); }
  }
</style>
