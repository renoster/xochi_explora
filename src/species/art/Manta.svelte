<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Riesenmanta gliding right, seen from above at an angle (squashed vertically).
     (0,0) = centre. ~220 x 150 -->
<g class="manta">
  <path d="M-50 0 Q-90 4 -120 14" stroke="#1d2530" stroke-width="3" fill="none" stroke-linecap="round" />
  <g transform="scale(1 0.62)">
    <g class="wings">
      <path d="M70 0 C40 -30 10 -80 -10 -120 C-30 -80 -50 -30 -56 0 C-50 30 -30 80 -10 120 C10 80 40 30 70 0 Z" fill="#232c38" />
    </g>
    <!-- white shoulder patches (each manta's own) -->
    <path d="M30 -16 C10 -34 -6 -60 -14 -84 C-20 -56 -22 -30 -18 -14 Z" fill="#e9edf0" opacity="0.92" />
    <path d="M30 16 C10 34 -6 60 -14 84 C-20 56 -22 30 -18 14 Z" fill="#e9edf0" opacity="0.92" />
    <!-- head fins -->
    <path d="M66 -12 q18 -2 24 -14" stroke="#232c38" stroke-width="9" fill="none" stroke-linecap="round" />
    <path d="M66 12 q18 2 24 14" stroke="#232c38" stroke-width="9" fill="none" stroke-linecap="round" />
    <circle cx="62" cy="-16" r="3.5" fill="#0c1016" />
    <circle cx="62" cy="16" r="3.5" fill="#0c1016" />
  </g>
</g>

<style>
  .wings {
    transform-box: fill-box;
    transform-origin: 50% 50%;
    animation: flap 3.2s ease-in-out infinite;
  }
  @keyframes flap {
    0%, 100% { transform: scaleY(1); }
    50% { transform: scaleY(0.86); }
  }
</style>
