<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Orca swimming right. (0,0) = body centre. ~280 x 150 -->
<g class="orca">
  <g class="tail">
    <path d="M-116 -2 L-150 -36 Q-140 -6 -150 0 Q-140 8 -152 34 Z" fill="#14181e" />
  </g>
  <!-- tall dorsal fin -->
  <path d="M-10 -40 L-24 -100 Q2 -64 30 -40 Z" fill="#14181e" />
  <path d="M-122 -2 Q-60 -46 40 -44 Q110 -40 132 -6 Q136 6 126 14 Q90 40 20 40 Q-60 36 -122 6 Z" fill="#14181e" />
  <!-- white belly and chin -->
  <path d="M126 14 Q90 40 20 40 Q-20 38 -40 30 Q-10 22 30 26 Q80 26 110 8 Z" fill="#f4f6f8" />
  <path d="M-60 26 Q-40 14 -10 22 Q-40 34 -60 26 Z" fill="#f4f6f8" />
  <!-- grey saddle behind the fin -->
  <path d="M-44 -38 Q-20 -30 0 -38 Q-20 -24 -44 -30 Z" fill="#8a929c" />
  <!-- white eye patch (not the eye!) -->
  <ellipse cx="74" cy="-14" rx="20" ry="8" fill="#f4f6f8" transform="rotate(-8 74 -14)" />
  <circle cx="98" cy="-8" r="3" fill="#000" />
  <circle cx="98.8" cy="-8.8" r="1" fill="#fff" />
  <path d="M126 6 Q110 12 94 10" stroke="#3a424c" stroke-width="2" fill="none" />
  <!-- pectoral fin -->
  <path d="M40 26 L22 64 Q50 50 60 28 Z" fill="#14181e" />
</g>

<style>
  .tail {
    transform-box: fill-box;
    transform-origin: 100% 50%;
    animation: swish 1.8s ease-in-out infinite;
  }
  .orca {
    animation: glide 6s ease-in-out infinite;
  }
  @keyframes swish {
    0%, 100% { transform: scaleY(1) rotate(-6deg); }
    50% { transform: scaleY(0.8) rotate(6deg); }
  }
  @keyframes glide {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(-10px, 5px); }
  }
</style>
