<svelte:options namespace="svg" />

<script lang="ts">
  // Dino-Zeit (drawn look): volcano with a steam plume far away, fern plain in front, tree ferns and a
  // monkey-puzzle conifer at the edges, the warm lagoon with small islands on the right (like Solnhofen).
  const ferns = [[80, 720, 1.2], [200, 900, 1], [620, 940, 0.9], [900, 960, 1.1], [1180, 930, 0.9], [1540, 900, 1.1], [420, 760, 0.8], [1000, 720, 0.7]];
  const treeFerns = [[90, 700, 1.25], [230, 690, 1], [1500, 640, 1.1]];
  const frond = (a: number) => `M0 0 q${40 * Math.cos(a)} ${-40 + 40 * Math.sin(a)} ${110 * Math.cos(a)} ${30 * Math.sin(a) + 20}`;
</script>

<defs>
  <linearGradient id="dn-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9fd3e6" />
    <stop offset="1" stop-color="#f3ecd2" />
  </linearGradient>
  <linearGradient id="dn-plain" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9cc36d" />
    <stop offset="1" stop-color="#6f9f4c" />
  </linearGradient>
</defs>

<rect width="1600" height="1000" fill="url(#dn-sky)" />
<circle cx="260" cy="130" r="60" fill="#ffe27a" />
<!-- volcano with a steam plume -->
<g class="steam" fill="#fff" opacity="0.85">
  <ellipse cx="905" cy="200" rx="40" ry="26" />
  <ellipse cx="940" cy="160" rx="52" ry="30" />
  <ellipse cx="990" cy="120" rx="60" ry="32" />
</g>
<path d="M650 520 L860 250 L940 250 L1170 520 Z" fill="#8fa3b8" />
<path d="M860 250 L940 250 L960 290 Q920 280 900 300 Q880 280 845 290 Z" fill="#6d7f93" />
<!-- far hills -->
<path d="M0 520 Q200 440 420 500 Q620 460 820 510 Q1050 450 1300 500 Q1450 470 1600 500 L1600 620 L0 620 Z" fill="#87ad74" />
<!-- lagoon with islands -->
<path d="M980 560 Q1200 520 1600 540 L1600 700 Q1350 690 1150 660 Q1020 640 980 560 Z" fill="#6fcfd0" />
<ellipse cx="1260" cy="585" rx="70" ry="14" fill="#e9d8a6" /><ellipse cx="1260" cy="578" rx="44" ry="10" fill="#7fae5f" />
<ellipse cx="1460" cy="600" rx="50" ry="10" fill="#e9d8a6" /><ellipse cx="1460" cy="594" rx="30" ry="8" fill="#7fae5f" />
<path d="M1000 640 Q1200 690 1600 700 L1600 740 Q1300 740 1100 700 Z" fill="#efe0b4" />
<!-- fern plain -->
<path d="M0 600 Q300 570 600 600 Q900 640 1100 660 Q1350 700 1600 720 L1600 1000 L0 1000 Z" fill="url(#dn-plain)" />
<!-- araucaria (monkey-puzzle) on the right edge -->
<g transform="translate(1560 700)">
  <rect x="-10" y="-330" width="20" height="330" fill="#7a5a3c" />
  {#each [0, 1, 2, 3, 4] as k (k)}
    <path d="M0 {-330 + k * 55} q-90 10 -120 40 M0 {-330 + k * 55} q80 10 110 40" stroke="#3f6f45" stroke-width="16" fill="none" stroke-linecap="round" />
  {/each}
</g>
{#each treeFerns as [x, y, s] (x)}
  <g transform="translate({x} {y}) scale({s})">
    <path d="M0 0 Q8 -90 0 -200" stroke="#6b4a2b" stroke-width="16" fill="none" stroke-linecap="round" />
    <g transform="translate(0 -200)" stroke="#3f8f4a" stroke-width="12" fill="none" stroke-linecap="round">
      {#each [-2.6, -2, -1.2, -0.5, 0.2] as a (a)}<path d={frond(a)} />{/each}
    </g>
  </g>
{/each}
{#each ferns as [x, y, s] (x)}
  <g transform="translate({x} {y}) scale({s})" fill="#4f8f45">
    <path d="M0 0 Q-60 -40 -90 -10 Q-50 -30 0 0 Z M0 0 Q-20 -70 -10 -100 Q0 -60 0 0 Z M0 0 Q50 -60 90 -40 Q50 -30 0 0 Z" />
  </g>
{/each}

<style>
  .steam {
    animation: puff 6s ease-in-out infinite alternate;
  }
  @keyframes puff {
    from { transform: translateY(0); opacity: 0.85; }
    to { transform: translateY(-14px); opacity: 0.55; }
  }
</style>
