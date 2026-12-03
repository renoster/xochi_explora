<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Xantus-Kolibri male, hovering, facing right: red bill with black tip, white eye stripe, cinnamon belly/tail.
     (0,0) = body. ~110 x 80 -->
<g class="xantus">
  <path d="M-12 2 L-44 14 L-38 22 L-12 8 Z" fill="#c57a3c" />
  <g class="wings">
    <ellipse cx="-6" cy="-20" rx="24" ry="8" fill="#c9e6d6" opacity="0.65" transform="rotate(-25 -6 -20)" />
    <ellipse cx="2" cy="-24" rx="20" ry="6" fill="#e2f3ea" opacity="0.55" transform="rotate(-10 2 -24)" />
  </g>
  <ellipse cx="0" cy="0" rx="17" ry="10" fill="#3f8f5a" transform="rotate(-20)" />
  <ellipse cx="2" cy="5" rx="11" ry="6" fill="#d39a60" transform="rotate(-20 2 5)" />
  <circle cx="15" cy="-10" r="8.5" fill="#2f3b33" />
  <path d="M10 -4 Q18 2 24 -6 Q20 -8 16 -6 Z" fill="#3fae6a" />
  <path d="M10 -13 Q16 -16 24 -14" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" />
  <circle cx="19" cy="-10" r="2.2" fill="#111" />
  <circle cx="19.7" cy="-10.7" r="0.8" fill="#fff" />
  <path d="M22 -12 L46 -15 L22 -8 Z" fill="#e0402f" />
  <path d="M40 -14.3 L50 -15.6 L40 -12.2 Z" fill="#1d1d1d" />
</g>

<style>
  .xantus {
    animation: hover 1.3s ease-in-out infinite;
  }
  .wings {
    transform-box: fill-box;
    transform-origin: 70% 100%;
    animation: buzz 0.08s linear infinite alternate;
  }
  @keyframes hover {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-5px); }
  }
  @keyframes buzz {
    from { transform: scaleY(1); }
    to { transform: scaleY(-0.6); }
  }
</style>
