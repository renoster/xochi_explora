<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Mexikanischer Scherenschwanzkolibri (Mexican sheartail), hovering, facing right. (0,0) = body. ~110 x 80 -->
<g class="kolibri">
  <!-- forked "scissor" tail -->
  <path d="M-12 4 L-50 20 M-12 6 L-44 32" stroke="#2b3f33" stroke-width="3.4" stroke-linecap="round" />
  <!-- wings (blurred, beating) -->
  <g class="wings">
    <ellipse cx="-6" cy="-20" rx="24" ry="8" fill="#b9e4d2" opacity="0.65" transform="rotate(-25 -6 -20)" />
    <ellipse cx="2" cy="-24" rx="20" ry="6" fill="#d8f2e8" opacity="0.55" transform="rotate(-10 2 -24)" />
  </g>
  <!-- body -->
  <ellipse cx="0" cy="0" rx="17" ry="10" fill="#3f9a4f" transform="rotate(-20)" />
  <ellipse cx="2" cy="5" rx="10" ry="5" fill="#e9ede6" transform="rotate(-20 2 5)" />
  <!-- head with magenta throat -->
  <circle cx="15" cy="-10" r="8.5" fill="#3f9a4f" />
  <path d="M10 -4 Q18 2 24 -6 Q20 -8 16 -6 Z" fill="#d6338a" />
  <circle cx="18" cy="-12" r="2.2" fill="#111" />
  <circle cx="18.7" cy="-12.7" r="0.8" fill="#fff" />
  <!-- long thin beak -->
  <path d="M22 -12 L54 -16 L22 -9 Z" fill="#1d1d1d" />
</g>

<style>
  .kolibri {
    animation: hover 1.2s ease-in-out infinite;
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
