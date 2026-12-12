<svelte:options namespace="svg" />

<script lang="ts">
  // Maya & Azteken (drawn look): a sunny clearing in the lowland jungle of Yucatán, jungle trees and palms at the
  // back, an open grassy plaza with a sandy path in front. The pyramid itself is one of the things to discover.
  const trees = [[90, 520, 1.3], [300, 470, 1], [520, 500, 0.9], [1320, 480, 1.1], [1500, 520, 1.3], [760, 460, 0.7]];
  const palms = [[200, 600, 1], [1420, 610, 1.05], [640, 560, 0.75]];
</script>

<defs>
  <linearGradient id="my-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8ccbe8" />
    <stop offset="1" stop-color="#e3f2f0" />
  </linearGradient>
  <linearGradient id="my-grass" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#a9cf6e" />
    <stop offset="1" stop-color="#7fae4f" />
  </linearGradient>
</defs>

<rect width="1600" height="1000" fill="url(#my-sky)" />
<circle cx="1260" cy="140" r="58" fill="#ffe27a" />
<g fill="#fff" opacity="0.9">
  <ellipse cx="300" cy="150" rx="90" ry="30" /><ellipse cx="370" cy="130" rx="70" ry="34" />
  <ellipse cx="900" cy="110" rx="80" ry="26" /><ellipse cx="960" cy="96" rx="60" ry="28" />
</g>
<!-- the jungle edge -->
<path d="M0 560 Q120 470 260 520 Q400 450 560 510 Q720 440 880 500 Q1040 440 1200 500 Q1380 450 1600 520 V660 H0 Z" fill="#4f8a45" />
{#each trees as [x, y, s] (x)}
  <g transform="translate({x} {y}) scale({s})">
    <rect x="-10" y="-10" width="20" height="120" fill="#7a5a3a" />
    <ellipse cx="0" cy="-40" rx="110" ry="70" fill="#3f7f42" />
    <ellipse cx="-40" cy="-70" rx="70" ry="50" fill="#4f9450" />
  </g>
{/each}
<rect y="620" width="1600" height="380" fill="url(#my-grass)" />
{#each palms as [x, y, s] (x)}
  <g transform="translate({x} {y}) scale({s})">
    <path d="M0 0 Q12 -90 -6 -180" stroke="#8a5a32" stroke-width="14" fill="none" stroke-linecap="round" />
    <path d="M-6 -180 q-60 -10 -90 26 M-6 -180 q60 -14 86 22 M-6 -180 q-30 -44 -74 -36 M-6 -180 q26 -46 70 -40" stroke="#2f8a45" stroke-width="16" fill="none" stroke-linecap="round" />
  </g>
{/each}
<!-- the sandy path -->
<path d="M820 1000 C800 900 900 800 1100 720 C1200 690 1300 680 1400 670" stroke="#e8d3a0" stroke-width="70" fill="none" stroke-linecap="round" opacity="0.9" />
<g fill="#6f9f45">
  {#each [[120, 900], [380, 960], [1500, 940], [980, 980], [620, 870]] as [x, y] (x)}
    <path d="M{x} {y} q-14 -40 -30 -50 M{x} {y} q4 -46 -4 -60 M{x} {y} q16 -40 30 -48" stroke="#5e9440" stroke-width="7" fill="none" stroke-linecap="round" />
  {/each}
</g>
