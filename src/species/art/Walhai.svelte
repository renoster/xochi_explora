<svelte:options namespace="svg" />

<script lang="ts">
  // Spots: a deterministic scatter inside the upper body.
  const spots: [number, number, number][] = [];
  for (let i = 0; i < 70; i++) {
    const x = -112 + ((i * 37) % 230);
    const y = -32 + ((i * 53) % 46);
    if ((x / 135) ** 2 + ((y + 2) / 36) ** 2 < 0.78 && y < 16) spots.push([x, y, 2.2 + (i % 3) * 0.7]);
  }
</script>

<!-- Walhai (whale shark), swimming right. (0,0) = body centre. ~315 x 125 -->
<g class="walhai">
  <g class="tail">
    <path d="M-118 -2 L-160 -56 Q-146 -14 -150 0 Q-146 16 -162 44 Z" fill="#2f4d6b" />
  </g>
  <path d="M-20 -36 L-44 -72 L8 -38 Z" fill="#2f4d6b" />
  <path d="M-80 -20 L-92 -38 L-66 -24 Z" fill="#2f4d6b" />
  <path d="M-125 -4 Q-60 -42 40 -40 Q120 -36 152 -6 Q154 4 150 10 Q120 34 40 36 Q-60 34 -125 6 Z" fill="#3d6488" />
  <path d="M-112 8 Q-40 28 40 28 Q110 26 148 10 Q120 34 40 36 Q-60 34 -112 10 Z" fill="#dde8ee" />
  <path d="M-60 -34 v52 M-30 -38 v58 M0 -40 v62 M30 -40 v60 M60 -38 v54" stroke="#6f93b0" stroke-width="2" opacity="0.6" />
  {#each spots as [x, y, r], i (i)}
    <circle cx={x} cy={y} {r} fill="#fff" opacity="0.92" />
  {/each}
  <path d="M84 -18 q-4 14 0 26 M92 -20 q-4 14 0 28 M100 -20 q-4 14 0 28" stroke="#2c4a66" stroke-width="2.4" fill="none" />
  <path d="M40 20 L16 56 L72 24 Z" fill="#2f4d6b" />
  <path d="M152 4 Q132 10 112 7" stroke="#1f3550" stroke-width="3" fill="none" stroke-linecap="round" />
  <circle cx="126" cy="-10" r="4" fill="#15222f" />
  <circle cx="127.3" cy="-11.3" r="1.4" fill="#fff" />
</g>

<style>
  .tail {
    transform-box: fill-box;
    transform-origin: 100% 50%;
    animation: swish 2.4s ease-in-out infinite;
  }
  .walhai {
    animation: glide 7s ease-in-out infinite;
  }
  @keyframes swish {
    0%, 100% { transform: rotate(-7deg); }
    50% { transform: rotate(7deg); }
  }
  @keyframes glide {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(12px, -6px); }
  }
</style>
