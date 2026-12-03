<svelte:options namespace="svg" />

<script lang="ts">
  // Yucatán panorama: jungle with ceiba and pyramid (left), cenote (middle), lagoon with
  // mangroves and beach (right), Caribbean Sea cut open underwater (bottom right).
  const palms = [[1450, 712, 1], [1560, 700, 0.9], [130, 640, 0.9]];
  const bushes = [[60, 660, 90], [380, 650, 70], [600, 680, 80], [960, 700, 60]];
  const wave = (y: number, amp: number) => {
    let d = `M800 ${y}`;
    for (let x = 800; x < 1800; x += 100) d += ` q25 ${-amp} 50 0 t50 0`;
    return d;
  };
</script>

<defs>
  <linearGradient id="cc-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8fd6f0" />
    <stop offset="1" stop-color="#eaf8f2" />
  </linearGradient>
  <linearGradient id="cc-sea" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3fd0d0" />
    <stop offset="0.35" stop-color="#22a6c4" />
    <stop offset="1" stop-color="#16759e" />
  </linearGradient>
  <linearGradient id="cc-cenote" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2b6f7a" />
    <stop offset="1" stop-color="#3fc1c9" />
  </linearGradient>
</defs>

<rect width="1600" height="1000" fill="url(#cc-sky)" />
<circle cx="1350" cy="120" r="60" fill="#ffe27a" />
<circle cx="1350" cy="120" r="86" fill="#ffe27a" opacity="0.25" />
<g class="cloud">
  <ellipse cx="900" cy="130" rx="80" ry="28" fill="#fff" />
  <ellipse cx="950" cy="114" rx="50" ry="28" fill="#fff" />
</g>

<!-- distant jungle hills -->
<path d="M0 470 Q150 400 320 440 Q500 380 700 430 Q880 390 1060 450 L1060 680 L0 680 Z" fill="#5f9f56" />
<!-- pyramid (El Castillo style) -->
<g transform="translate(760 560)">
  <rect x="-120" y="-24" width="240" height="24" fill="#cbb68b" />
  <rect x="-100" y="-48" width="200" height="24" fill="#d8c59c" />
  <rect x="-80" y="-72" width="160" height="24" fill="#cbb68b" />
  <rect x="-60" y="-96" width="120" height="24" fill="#d8c59c" />
  <rect x="-30" y="-130" width="60" height="34" fill="#bea57a" />
  <rect x="-10" y="-122" width="20" height="26" fill="#6b5a3a" />
  <rect x="-16" y="-96" width="32" height="96" fill="#bba275" opacity="0.7" />
</g>
<path d="M0 560 Q200 520 420 560 Q620 600 900 570 Q1000 560 1060 590 L1060 700 L0 700 Z" fill="#4f8f45" />

<!-- jungle floor -->
<path d="M0 680 Q300 650 600 680 Q800 700 1000 690 L1000 1000 L0 1000 Z" fill="#6fae4f" />
<path d="M0 820 Q300 790 600 820 Q800 840 1000 830 L1000 1000 L0 1000 Z" fill="#62a046" />
{#each bushes as [x, y, r] (x)}
  <ellipse cx={x} cy={y} rx={r} ry={r * 0.45} fill="#3f8f3f" />
  <ellipse cx={x + r * 0.3} cy={y - r * 0.2} rx={r * 0.6} ry={r * 0.32} fill="#56a54a" />
{/each}

<!-- heliconia with red flowers (hummingbird food) -->
<g transform="translate(520 660)">
  <path d="M0 0 C-4 -80 6 -180 0 -270" stroke="#3f8f3f" stroke-width="6" fill="none" />
  <ellipse cx="-30" cy="-120" rx="40" ry="12" fill="#4f9a45" transform="rotate(-40 -30 -120)" />
  <ellipse cx="30" cy="-170" rx="40" ry="12" fill="#56a54a" transform="rotate(35 30 -170)" />
  {#each [-200, -225, -250, -272] as y, i (y)}
    <path d="M0 {y} l{i % 2 ? 26 : -26} -6 l{i % 2 ? -22 : 22} 16 Z" fill="#e8402e" />
    <path d="M{i % 2 ? 24 : -24} {y - 6} l{i % 2 ? 2 : -2} -2" stroke="#ffd34d" stroke-width="3" />
  {/each}
</g>

<!-- cenote (motmot) -->
<g transform="translate(800 800)">
  <ellipse rx="140" ry="52" fill="#d8cfb3" />
  <ellipse rx="118" ry="40" fill="url(#cc-cenote)" />
  <ellipse cy="14" rx="96" ry="22" fill="#5fd6dc" opacity="0.9" />
  <ellipse cx="-30" cy="10" rx="30" ry="4" fill="#fff" opacity="0.5" />
  <path d="M-80 -32 q4 30 -6 56 M-40 -38 q-4 24 4 44 M60 -36 q6 26 -2 50" stroke="#3f7f3a" stroke-width="3" fill="none" />
</g>
<!-- small tree with the motmot's branch over the cenote -->
<path d="M930 790 C926 740 930 700 924 600" stroke="#7a5a3a" stroke-width="14" fill="none" stroke-linecap="round" />
<path d="M926 652 C890 652 840 652 790 656" stroke="#7a5a3a" stroke-width="8" fill="none" stroke-linecap="round" />
<ellipse cx="930" cy="580" rx="60" ry="36" fill="#4f9a45" />
<ellipse cx="900" cy="596" rx="36" ry="20" fill="#5fae52" />

<!-- mangroves + lagoon (flamingo) -->
<g fill="#2f6f3a">
  <ellipse cx="1060" cy="580" rx="70" ry="34" /><ellipse cx="1170" cy="570" rx="80" ry="36" /><ellipse cx="1290" cy="582" rx="70" ry="30" />
</g>
<path d="M1020 610 l-10 30 M1040 610 l6 30 M1150 600 l-8 34 M1180 604 l8 30 M1280 606 l-6 30 M1300 606 l8 28" stroke="#6b4a2b" stroke-width="4" />
<path d="M990 640 Q1150 600 1350 630 Q1420 650 1360 680 Q1150 700 1000 680 Z" fill="#e9b9b0" />
<path d="M1010 650 Q1150 620 1330 640" stroke="#f4cfc8" stroke-width="5" fill="none" />

<!-- beach + palms -->
<path d="M960 720 Q1100 690 1300 700 Q1450 690 1600 700 L1600 760 L960 760 Z" fill="#f3dfa8" />
{#each palms as [x, y, s] (x)}
  <g transform="translate({x} {y}) scale({s})">
    <path d="M0 0 Q10 -60 -6 -130" stroke="#8a5a32" stroke-width="10" fill="none" stroke-linecap="round" />
    <path d="M-6 -130 q-46 -8 -64 18 M-6 -130 q46 -12 62 14 M-6 -130 q-24 -32 -56 -26 M-6 -130 q22 -34 54 -28 M-6 -130 q0 -30 -4 -44" stroke="#2f9a4a" stroke-width="12" fill="none" stroke-linecap="round" />
  </g>
{/each}

<!-- Caribbean Sea, cut open underwater -->
<path d="M940 760 Q1000 740 1100 742 L1600 742 L1600 1000 L900 1000 Q930 880 940 760 Z" fill="url(#cc-sea)" />
<path class="wave" d={wave(752, 6)} stroke="#fff" stroke-width="4" fill="none" opacity="0.6" />
<path d="M1000 760 L1060 760 L960 1000 L900 1000 Z M1200 760 L1240 760 L1180 1000 L1130 1000 Z" fill="#fff" opacity="0.08" />
<!-- reef -->
<g>
  <path d="M1240 1000 q-10 -50 10 -80 q16 34 0 80 Z" fill="#f47a8a" />
  <path d="M1270 1000 q4 -40 30 -60 q-2 36 -30 60 Z" fill="#ff9e6b" />
  <path d="M1480 1000 q-6 -60 20 -90 q10 50 -20 90 Z" fill="#b06ad0" />
  <path d="M1520 1000 q10 -40 40 -50 q-10 34 -40 50 Z" fill="#f47a8a" />
  <circle cx="1430" cy="980" r="22" fill="#e9a23b" />
  <path d="M1580 1000 q-4 -50 10 -70 M1590 1000 q6 -40 0 -60" stroke="#3f9f6f" stroke-width="5" fill="none" />
</g>
<g class="bubbles" fill="none" stroke="#fff" stroke-width="2" opacity="0.7">
  <circle cx="1300" cy="900" r="5" /><circle cx="1310" cy="870" r="3.5" /><circle cx="1520" cy="880" r="4.5" />
</g>

<!-- Xochi's spot: limestone rock in the jungle -->
<ellipse cx="290" cy="955" rx="230" ry="62" fill="#cfc4a4" />
<ellipse cx="270" cy="928" rx="190" ry="36" fill="#8fb36a" opacity="0.7" />

<style>
  .cloud {
    animation: drift 80s linear infinite alternate;
  }
  .wave {
    animation: flow 5s linear infinite;
  }
  .bubbles {
    animation: rise 4s ease-in infinite;
  }
  @keyframes drift {
    from { transform: translateX(-80px); }
    to { transform: translateX(120px); }
  }
  @keyframes flow {
    from { transform: translateX(0); }
    to { transform: translateX(-100px); }
  }
  @keyframes rise {
    from { transform: translateY(0); opacity: 0.7; }
    to { transform: translateY(-120px); opacity: 0; }
  }
</style>
