<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Brauenmotmot (turquoise-browed motmot) perched, facing right; the pendulum tail hangs below
     the branch. (0,0) = feet on the branch. ~110 x 240 -->
<g class="motmot">
  <g class="tail">
    <path d="M-6 -16 L-12 40 L-2 40 Z" fill="#2c7fb0" />
    <path d="M-10 40 L-16 116 M-4 40 L-2 116" stroke="#2b2b2b" stroke-width="2.4" stroke-linecap="round" />
    <path d="M-16 114 q-9 10 -4 24 q6 8 10 0 q4 -14 -6 -24 Z" fill="#2f88c9" />
    <path d="M-2 114 q-6 10 0 24 q8 6 10 -2 q1 -14 -10 -22 Z" fill="#2f88c9" />
    <path d="M-20 134 q4 6 10 0 M-2 134 q6 6 10 -2" stroke="#1b1b1b" stroke-width="4" fill="none" stroke-linecap="round" />
  </g>
  <!-- body -->
  <ellipse cx="0" cy="-36" rx="19" ry="28" fill="#c9773a" />
  <path d="M-18 -46 Q-10 -66 10 -60 Q4 -30 -14 -12 Q-22 -26 -18 -46 Z" fill="#4f9a3a" />
  <path d="M-16 -30 Q-12 -16 -8 -10" stroke="#2f6fb0" stroke-width="5" fill="none" stroke-linecap="round" />
  <!-- head -->
  <circle cx="8" cy="-72" r="17" fill="#8a7a35" />
  <path d="M-6 -78 Q8 -92 26 -80" stroke="#43d1e0" stroke-width="5" fill="none" stroke-linecap="round" />
  <path d="M0 -72 L26 -70 L24 -64 L2 -66 Z" fill="#1d1d1d" />
  <circle cx="14" cy="-70" r="3.4" fill="#1a1a1a" />
  <circle cx="15" cy="-71" r="1.2" fill="#fff" />
  <path d="M10 -58 l8 10 l6 -10 Z" fill="#1d1d1d" />
  <path d="M12 -58 l6 8 M22 -58 l-4 8" stroke="#43d1e0" stroke-width="1.6" />
  <!-- beak -->
  <path d="M24 -76 Q44 -74 50 -66 Q40 -68 24 -66 Z" fill="#2a2a2a" />
  <!-- feet -->
  <path d="M-4 -8 v8 M6 -8 v8" stroke="#6b6b6b" stroke-width="3" stroke-linecap="round" />
</g>

<style>
  .tail {
    transform-box: fill-box;
    transform-origin: 55% 0%;
    animation: pendulum 1.8s ease-in-out infinite;
  }
  @keyframes pendulum {
    0%, 100% { transform: rotate(-14deg); }
    50% { transform: rotate(14deg); }
  }
</style>
