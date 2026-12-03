<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Kalifornischer Seelöwe sitting up on a rock, facing right. (0,0) = where it sits. ~150 x 165 -->
<g class="seeloewe">
  <!-- hind flippers turned forward (sea lions can "walk") -->
  <path d="M-58 -4 Q-80 2 -92 -4 Q-78 -16 -54 -18 Z" fill="#5c3c26" />
  <!-- body -->
  <path d="M-60 -4 C-70 -50 -30 -100 6 -118 C26 -128 40 -120 40 -100 C38 -70 30 -30 30 -4 Z" fill="#8a5c3a" />
  <path d="M-10 -10 C-6 -50 10 -86 24 -100 C34 -80 30 -40 28 -6 Z" fill="#a8774f" />
  <!-- front flipper -->
  <path d="M18 -40 C30 -20 44 -6 58 -2 C40 2 20 -2 8 -14 Z" fill="#5c3c26" />
  <!-- head, raised -->
  <g class="head">
    <ellipse cx="28" cy="-136" rx="26" ry="22" fill="#8a5c3a" />
    <path d="M44 -146 Q70 -144 74 -132 Q70 -122 48 -122 Z" fill="#8a5c3a" />
    <ellipse cx="72" cy="-134" rx="5" ry="4" fill="#2a1a10" />
    <path d="M10 -150 q-4 -6 2 -8" stroke="#5c3c26" stroke-width="4" fill="none" stroke-linecap="round" />
    <circle cx="38" cy="-142" r="5" fill="#1a110b" />
    <circle cx="39.6" cy="-143.6" r="1.7" fill="#fff" />
    <path d="M58 -128 l16 -4 M58 -126 l16 2 M58 -124 l14 6" stroke="#e8dccb" stroke-width="1.4" />
    <path d="M52 -122 q8 4 14 0" stroke="#2a1a10" stroke-width="2" fill="none" />
  </g>
</g>

<style>
  .head {
    transform-box: fill-box;
    transform-origin: 30% 100%;
    animation: bark 5s ease-in-out infinite;
  }
  @keyframes bark {
    0%, 80%, 100% { transform: rotate(0deg); }
    84% { transform: rotate(-10deg); }
    88% { transform: rotate(0deg); }
    92% { transform: rotate(-10deg); }
  }
</style>
