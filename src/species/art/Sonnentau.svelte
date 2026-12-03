<svelte:options namespace="svg" />

<script lang="ts">
  // Rosette of round leaves on stalks, seen slightly from the side (y squashed).
  const leaves = [-172, -146, -118, -62, -34, -8].map((deg, i) => {
    const a = (deg * Math.PI) / 180;
    const len = 34 + (i % 2) * 6;
    return { x: Math.cos(a) * len, y: -10 + Math.sin(a) * len * 0.55, deg };
  });
  const hairs = Array.from({ length: 9 }, (_, i) => (i * 360) / 9);
</script>

<!-- Sonnentau (round-leaved sundew) on peat moss. (0,0) = ground. ~120 x 110 -->
<g class="sonnentau">
  <!-- peat moss cushion -->
  <ellipse cx="0" cy="-2" rx="60" ry="11" fill="#7fae4e" />
  <g fill="#b85c46" opacity="0.8">
    <circle cx="-38" cy="-4" r="4" /><circle cx="-14" cy="2" r="3.4" /><circle cx="22" cy="-3" r="4" /><circle cx="44" cy="0" r="3" />
  </g>
  <!-- flower stalk -->
  <path d="M2 -10 Q-4 -60 10 -100" stroke="#8a4a3a" stroke-width="3" fill="none" stroke-linecap="round" />
  <circle cx="10" cy="-102" r="5.5" fill="#fff" /><circle cx="10" cy="-102" r="1.8" fill="#f3d36b" />
  <circle cx="16" cy="-92" r="4" fill="#fbeff0" /><circle cx="4" cy="-90" r="3.4" fill="#f4dede" />
  <!-- leaves -->
  {#each leaves as l (l.deg)}
    <path d="M0 -10 L{l.x} {l.y}" stroke="#6f9a3e" stroke-width="3" stroke-linecap="round" />
    <g transform="translate({l.x} {l.y})">
      {#each hairs as h (h)}
        {@const a = (h * Math.PI) / 180}
        <path d="M0 0 L{Math.cos(a) * 13} {Math.sin(a) * 13}" stroke="#c8463a" stroke-width="1.8" />
        <circle class="drop" cx={Math.cos(a) * 14} cy={Math.sin(a) * 14} r="2.4" fill="#ffe1dc" style="animation-delay:{(h / 360) * 2}s" />
      {/each}
      <circle r="8.5" fill="#b8473b" />
      <circle r="5" fill="#8fb04a" opacity="0.5" />
    </g>
  {/each}
</g>

<style>
  .drop {
    animation: glint 2s ease-in-out infinite;
  }
  @keyframes glint {
    0%, 100% { fill: #ffe1dc; }
    50% { fill: #ffffff; }
  }
</style>
