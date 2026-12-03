<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Alpensalamander: glossy black, crawling to the right. (0,0) = ground under the belly. ~190 x 50 -->
<g class="alpensalamander">
  <!-- far legs -->
  <path d="M-16 -14 q-4 8 -12 14 M40 -16 q6 8 14 14" stroke="#2c2d35" stroke-width="8" fill="none" stroke-linecap="round" />
  <!-- tail -->
  <g class="tail">
    <path d="M-40 -26 C-70 -28 -92 -22 -106 -34 C-100 -12 -72 -8 -38 -12 Z" fill="#17171c" />
  </g>
  <!-- body -->
  <ellipse cx="2" cy="-22" rx="50" ry="15" fill="#1d1d23" />
  <!-- head -->
  <ellipse cx="58" cy="-26" rx="25" ry="16" fill="#1d1d23" />
  <ellipse cx="40" cy="-35" rx="12" ry="6" fill="#2a2a33" />
  <!-- sheen + rib grooves -->
  <path d="M-38 -31 Q0 -41 42 -37" stroke="#6b7180" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.75" />
  <path d="M-22 -32 v15 M-10 -34 v17 M2 -34 v17 M14 -33 v16 M26 -32 v14" stroke="#33343e" stroke-width="2.4" />
  <!-- eye -->
  <circle cx="66" cy="-32" r="6.5" fill="#3d3944" />
  <circle cx="66.5" cy="-32" r="4.2" fill="#09090b" />
  <circle cx="68" cy="-33.6" r="1.7" fill="#fff" />
  <!-- smile -->
  <path d="M64 -20 q9 4 16 -2" stroke="#55535f" stroke-width="2.2" fill="none" stroke-linecap="round" />
  <!-- near legs -->
  <path d="M-26 -12 q-6 8 -16 12 M30 -12 q6 8 16 12" stroke="#17171c" stroke-width="9" fill="none" stroke-linecap="round" />
  <path d="M-46 1 l-5 -1 M-46 1 l-3 4 M50 1 l5 -1 M50 1 l3 4" stroke="#17171c" stroke-width="3.4" stroke-linecap="round" />
</g>

<style>
  .tail {
    transform-box: fill-box;
    transform-origin: 100% 50%;
    animation: wag 3s ease-in-out infinite;
  }
  @keyframes wag {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(5deg); }
  }
</style>
