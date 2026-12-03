<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Tortuga golfina crawling over the sand towards the sea (right), seen from above.
     (0,0) = centre. ~200 x 130 -->
<g class="golfina">
  <!-- flipper tracks behind her -->
  <g stroke="#d8c08a" stroke-width="5" stroke-linecap="round" opacity="0.8">
    <path d="M-80 -30 l-12 -6 M-104 -30 l-12 -6 M-128 -30 l-12 -6" />
    <path d="M-80 30 l-12 6 M-104 30 l-12 6 M-128 30 l-12 6" />
  </g>
  <g class="flippers">
    <path d="M22 -30 C34 -56 56 -66 74 -64 C64 -48 50 -34 36 -22 Z" fill="#7c7a52" />
    <path d="M22 30 C34 56 56 66 74 64 C64 48 50 34 36 22 Z" fill="#7c7a52" />
  </g>
  <path d="M-44 -22 C-58 -34 -72 -34 -78 -28 C-68 -20 -56 -16 -46 -14 Z" fill="#7c7a52" />
  <path d="M-44 22 C-58 34 -72 34 -78 28 C-68 20 -56 16 -46 14 Z" fill="#7c7a52" />
  <!-- head -->
  <ellipse cx="62" cy="0" rx="20" ry="15" fill="#8f8c60" />
  <path d="M80 -4 L88 0 L80 5 Z" fill="#5b5937" />
  <circle cx="70" cy="-7" r="2.8" fill="#1d1d1d" />
  <circle cx="70" cy="7" r="2.8" fill="#1d1d1d" />
  <!-- round olive shell -->
  <ellipse cx="-2" cy="0" rx="52" ry="46" fill="#5f6b3f" />
  <ellipse cx="-2" cy="0" rx="44" ry="38" fill="#7f8b52" />
  <g stroke="#5a6438" stroke-width="2.4" fill="none">
    <path d="M-30 -10 L-14 -18 L4 -18 L20 -10 L20 10 L4 18 L-14 18 L-30 10 Z" />
    <path d="M-14 -18 L-16 -36 M4 -18 L6 -37 M20 -10 L32 -26 M-30 -10 L-40 -22 M-14 18 L-16 36 M4 18 L6 37 M20 10 L32 26 M-30 10 L-40 22 M-30 0 L-44 0 M20 0 L40 0" />
  </g>
</g>

<style>
  .flippers {
    transform-box: fill-box;
    transform-origin: 20% 50%;
    animation: crawl 2.6s ease-in-out infinite;
  }
  @keyframes crawl {
    0%, 100% { transform: scale(1, 1); }
    50% { transform: scale(0.85, 0.8); }
  }
</style>
