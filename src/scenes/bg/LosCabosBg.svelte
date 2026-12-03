<svelte:options namespace="svg" />

<script lang="ts">
  // Baja California Sur: desert with mountains (left), beach, Sea of Cortez with El Arco (right),
  // and the sea cut open underwater (bottom right).
  const smallCacti = [[90, 760, 0.8], [470, 700, 0.6], [180, 600, 0.5]];
  const rocks = [[60, 860, 40], [440, 820, 30]];
  const wave = (y: number, amp: number, x0: number) => {
    let d = `M${x0} ${y}`;
    for (let x = x0; x < 1800; x += 100) d += ` q25 ${-amp} 50 0 t50 0`;
    return d;
  };
</script>

<defs>
  <linearGradient id="lc-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7fc8ee" />
    <stop offset="1" stop-color="#fbe9cf" />
  </linearGradient>
  <linearGradient id="lc-sea" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1f5f9c" />
    <stop offset="1" stop-color="#2f9cc4" />
  </linearGradient>
  <linearGradient id="lc-deep" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2a8fb8" />
    <stop offset="1" stop-color="#14456f" />
  </linearGradient>
</defs>

<rect width="1600" height="1000" fill="url(#lc-sky)" />
<circle cx="980" cy="140" r="58" fill="#ffd86b" />
<circle cx="980" cy="140" r="84" fill="#ffd86b" opacity="0.25" />
<g class="cloud">
  <ellipse cx="420" cy="110" rx="70" ry="22" fill="#fff" opacity="0.9" />
  <ellipse cx="460" cy="98" rx="44" ry="22" fill="#fff" opacity="0.9" />
</g>
<!-- birds -->
<path d="M1160 200 q10 -8 20 0 q10 -8 20 0 M1220 170 q8 -6 16 0 q8 -6 16 0" stroke="#4a4a4a" stroke-width="3" fill="none" />

<!-- Sierra de la Laguna in the distance -->
<path d="M0 470 L90 380 L170 430 L280 340 L380 420 L470 370 L560 410 L600 430 L600 520 L0 520 Z" fill="#b99a85" opacity="0.75" />

<!-- Sea of Cortez (surface) -->
<path d="M600 430 L1600 430 L1600 742 L780 742 Q700 600 600 430 Z" fill="url(#lc-sea)" />
<path class="wave" d={wave(520, 5, 700)} stroke="#fff" stroke-width="3" fill="none" opacity="0.35" />
<path class="wave" d={wave(640, 6, 760)} stroke="#fff" stroke-width="3" fill="none" opacity="0.35" />

<!-- El Arco: granite rocks with the arch (Land's End) -->
<g>
  <path d="M1180 742 L1196 600 L1230 520 L1250 600 L1258 742 Z" fill="#b48d6a" />
  <path d="M1300 742 L1296 560 L1320 420 L1356 330 L1400 380 L1430 470 L1460 560 L1470 742 Z" fill="#c49b74" />
  <path d="M1240 600 Q1270 540 1310 560 L1306 742 L1258 742 Z" fill="#a98262" />
  <path d="M1258 742 Q1262 650 1284 640 Q1300 650 1302 742 Z" fill="url(#lc-sea)" />
  <path d="M1356 330 L1340 460 M1400 380 L1390 520 M1320 420 L1330 560" stroke="#a37d5c" stroke-width="5" fill="none" />
  <!-- low flat rock for the sea lion -->
  <path d="M1300 742 L1310 700 Q1390 680 1470 700 L1480 742 Z" fill="#9c7656" />
  <path d="M1310 700 Q1390 682 1470 700" stroke="#fff" stroke-width="3" fill="none" opacity="0.4" />
</g>

<!-- desert land -->
<path d="M0 500 Q200 470 420 500 Q560 520 650 560 L620 1000 L0 1000 Z" fill="#e6c48e" />
<path d="M0 620 Q200 590 420 620 Q520 640 600 680 L560 1000 L0 1000 Z" fill="#dcb47c" />
<!-- beach -->
<path d="M560 520 Q640 520 700 600 Q760 690 820 760 Q860 860 880 1000 L560 1000 Q520 800 560 520 Z" fill="#f3dfb0" />
<path d="M700 600 Q760 690 820 760 Q860 860 880 1000" stroke="#fff" stroke-width="6" fill="none" opacity="0.7" />

<!-- palo de Adán with red flowers (hummingbird food) -->
<g transform="translate(560 610)">
  <path d="M0 0 Q-14 -90 -30 -170 M0 0 Q4 -100 6 -190 M0 0 Q20 -80 40 -150 M0 0 Q-30 -60 -60 -110" stroke="#7d6a52" stroke-width="5" fill="none" stroke-linecap="round" />
  {#each [[-30, -170], [6, -190], [40, -150], [-60, -110]] as [x, y] (x)}
    <ellipse cx={x} cy={y} rx="9" ry="14" fill="#e0403a" />
    <ellipse cx={x + 3} cy={y - 8} rx="5" ry="8" fill="#ff6b52" />
  {/each}
  <g fill="#7fae5a">
    <ellipse cx="-14" cy="-80" rx="7" ry="3" /><ellipse cx="10" cy="-110" rx="7" ry="3" /><ellipse cx="24" cy="-70" rx="7" ry="3" /><ellipse cx="-40" cy="-70" rx="7" ry="3" />
  </g>
</g>

{#each smallCacti as [x, y, s] (x)}
  <g transform="translate({x} {y}) scale({s})">
    <rect x="-14" y="-120" width="28" height="120" rx="14" fill="#5b9a63" />
    <path d="M-14 -50 Q-40 -50 -40 -80" stroke="#5b9a63" stroke-width="20" fill="none" stroke-linecap="round" />
    <path d="M14 -70 Q36 -70 36 -96" stroke="#5b9a63" stroke-width="20" fill="none" stroke-linecap="round" />
  </g>
{/each}
{#each rocks as [x, y, r] (x)}
  <ellipse cx={x} cy={y} rx={r} ry={r * 0.6} fill="#b89b7a" />
{/each}
<!-- turtle nest on the beach -->
<g transform="translate(620 900)">
  <ellipse rx="40" ry="12" fill="#e2c88f" />
  <circle cx="-10" cy="-4" r="7" fill="#fbf6ea" /><circle cx="4" cy="-6" r="7" fill="#fbf6ea" /><circle cx="14" cy="0" r="6" fill="#fbf6ea" />
</g>

<!-- underwater cut-away -->
<path d="M790 742 L1600 742 L1600 1000 L870 1000 Q850 860 790 742 Z" fill="url(#lc-deep)" />
<path class="wave" d={wave(748, 6, 800)} stroke="#fff" stroke-width="4" fill="none" opacity="0.6" />
<path d="M900 742 L950 742 L880 1000 L860 1000 Z M1180 742 L1220 742 L1160 1000 L1120 1000 Z" fill="#fff" opacity="0.07" />
<!-- rocky reef (Cabo Pulmo) -->
<path d="M1120 1000 Q1150 960 1200 970 Q1240 950 1280 975 L1300 1000 Z" fill="#5f6f6a" />
<path d="M1440 1000 q-6 -50 14 -76 q10 40 -14 76 Z" fill="#e7a04a" />
<path d="M1500 1000 q4 -40 26 -56 q-4 34 -26 56 Z" fill="#c76ad0" />
<g fill="#ffd34d">
  <path d="M960 790 l14 -6 l0 12 Z M972 784 q14 -2 18 6 q-4 8 -18 6 Z" />
  <path d="M1500 800 l14 -6 l0 12 Z M1512 794 q14 -2 18 6 q-4 8 -18 6 Z" />
</g>
<g class="bubbles" fill="none" stroke="#fff" stroke-width="2" opacity="0.7">
  <circle cx="1180" cy="930" r="5" /><circle cx="1190" cy="900" r="3.5" /><circle cx="1460" cy="900" r="4.5" />
</g>

<!-- Xochi's spot: sandy rise in the desert -->
<ellipse cx="290" cy="955" rx="240" ry="60" fill="#d4a86e" />
<ellipse cx="270" cy="930" rx="190" ry="32" fill="#e8c890" opacity="0.8" />

<style>
  .cloud {
    animation: drift 90s linear infinite alternate;
  }
  .wave {
    animation: flow 6s linear infinite;
  }
  .bubbles {
    animation: rise 4s ease-in infinite;
  }
  @keyframes drift {
    from { transform: translateX(-80px); }
    to { transform: translateX(140px); }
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
