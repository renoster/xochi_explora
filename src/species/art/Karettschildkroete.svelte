<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Echte Karettschildkröte (hawksbill), swimming right, seen from above. (0,0) = centre. ~200 x 170 -->
<g class="turtle">
  <g class="flip-front">
    <path d="M24 -30 C40 -60 70 -84 92 -86 C80 -66 60 -44 40 -24 Z" fill="#a7783e" />
    <path d="M24 30 C40 60 70 84 92 86 C80 66 60 44 40 24 Z" fill="#a7783e" />
  </g>
  <path d="M-50 -26 C-66 -40 -84 -42 -92 -36 C-80 -26 -66 -20 -52 -16 Z" fill="#a7783e" />
  <path d="M-50 26 C-66 40 -84 42 -92 36 C-80 26 -66 20 -52 16 Z" fill="#a7783e" />
  <!-- head with beak -->
  <ellipse cx="74" cy="0" rx="24" ry="15" fill="#b98a4a" />
  <path d="M94 -6 L108 2 L94 8 Z" fill="#7a5a2e" />
  <path d="M60 -8 l8 0 M58 0 l10 2 M62 8 l8 -2" stroke="#7a5a2e" stroke-width="2" />
  <circle cx="84" cy="-7" r="3" fill="#1d1d1d" />
  <circle cx="84" cy="7" r="3" fill="#1d1d1d" />
  <!-- shell with serrated edge and overlapping scutes -->
  <path d="M-66 0 L-60 -24 L-50 -32 L-38 -40 L-22 -44 L-4 -46 L14 -44 L30 -40 L44 -32 L56 -20 L62 0 L56 20 L44 32 L30 40 L14 44 L-4 46 L-22 44 L-38 40 L-50 32 L-60 24 Z" fill="#6e4720" />
  <ellipse cx="-2" cy="0" rx="56" ry="38" fill="#9a6428" />
  <g stroke="#5a3916" stroke-width="2.4" fill="#c48a3a">
    <path d="M-34 -12 L-20 -20 L-4 -12 L-4 12 L-20 20 L-34 12 Z" />
    <path d="M-4 -12 L12 -20 L28 -12 L28 12 L12 20 L-4 12 Z" />
    <path d="M28 -12 L40 -16 L50 -6 L50 6 L40 16 L28 12 Z" />
    <path d="M-34 -12 L-20 -20 L-16 -34 L-36 -30 Z" />
    <path d="M-4 -12 L-20 -20 L-16 -34 L4 -36 L12 -20 Z" />
    <path d="M28 -12 L12 -20 L4 -36 L26 -32 L40 -16 Z" />
    <path d="M-34 12 L-20 20 L-16 34 L-36 30 Z" />
    <path d="M-4 12 L-20 20 L-16 34 L4 36 L12 20 Z" />
    <path d="M28 12 L12 20 L4 36 L26 32 L40 16 Z" />
  </g>
  <g fill="#e2b062" opacity="0.6">
    <circle cx="-22" cy="-4" r="3" /><circle cx="10" cy="4" r="3.5" /><circle cx="36" cy="-2" r="2.5" /><circle cx="-6" cy="-26" r="2.5" /><circle cx="18" cy="26" r="2.5" />
  </g>
</g>

<style>
  .flip-front {
    transform-box: fill-box;
    transform-origin: 20% 50%;
    animation: paddle 2.4s ease-in-out infinite;
  }
  @keyframes paddle {
    0%, 100% { transform: scale(1, 1); }
    50% { transform: scale(0.85, 0.75); }
  }
</style>
