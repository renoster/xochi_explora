<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!--
  Eisvogel (common kingfisher), facing right, drawn around the origin:
  (0,0) is where the feet touch the branch. Roughly 140 x 110 scene units.
  Renders an SVG <g>, to be placed inside the scene's <svg>.
-->
<g class="eisvogel">
  <!-- tail -->
  <path d="M-34 -30 L-62 -6 L-54 0 L-26 -22 Z" fill="#165f9a" />
  <!-- body: orange belly -->
  <ellipse cx="0" cy="-38" rx="36" ry="28" fill="#e8772e" />
  <!-- back / wing -->
  <path d="M-36 -40 Q-30 -70 4 -66 Q20 -58 14 -40 Q0 -22 -30 -24 Z" fill="#1f7fc4" />
  <path d="M-30 -44 Q-20 -60 4 -60" fill="none" stroke="#3fd0e0" stroke-width="5" stroke-linecap="round" />
  <circle cx="-14" cy="-46" r="2.4" fill="#7fe6f2" />
  <circle cx="-4" cy="-50" r="2.4" fill="#7fe6f2" />
  <circle cx="-20" cy="-38" r="2.4" fill="#7fe6f2" />
  <circle cx="-8" cy="-40" r="2.4" fill="#7fe6f2" />
  <!-- head -->
  <g class="head">
    <circle cx="22" cy="-72" r="24" fill="#2a8fd8" />
    <circle cx="16" cy="-84" r="3" fill="#7fe6f2" />
    <circle cx="26" cy="-90" r="3" fill="#7fe6f2" />
    <circle cx="8" cy="-76" r="3" fill="#7fe6f2" />
    <!-- orange cheek + white neck patch -->
    <ellipse cx="30" cy="-66" rx="11" ry="7" fill="#e8772e" />
    <ellipse cx="18" cy="-54" rx="8" ry="6" fill="#ffffff" />
    <!-- eye -->
    <circle cx="33" cy="-76" r="5" fill="#1b1b1b" />
    <circle cx="34.6" cy="-77.6" r="1.7" fill="#ffffff" />
    <!-- long dagger beak -->
    <path d="M42 -80 L96 -72 L42 -66 Z" fill="#1d1d1d" />
  </g>
  <!-- feet -->
  <path d="M-6 -12 L-8 0 M6 -12 L6 0" stroke="#d6453d" stroke-width="4" stroke-linecap="round" />
</g>

<style>
  .head {
    transform-box: fill-box;
    transform-origin: 30% 80%;
    animation: look 5s ease-in-out infinite;
  }
  @keyframes look {
    0%, 40%, 100% { transform: rotate(0deg); }
    45%, 70% { transform: rotate(-8deg); }
  }
</style>
