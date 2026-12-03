<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Bartgeier (bearded vulture) in flight, facing right. (0,0) = body centre. ~220 x 150 -->
<g class="bartgeier">
  <!-- far wing (down, behind) -->
  <path d="M-6 6 C-20 30 -40 44 -62 54 L-52 56 L-62 64 L-44 62 L-50 70 L-30 62 C-10 48 6 30 18 10 Z" fill="#232328" />
  <!-- wedge-shaped tail -->
  <path d="M-40 -2 L-104 -12 L-114 2 L-104 16 L-40 10 Z" fill="#2b2b30" />
  <path d="M-48 2 L-104 2" stroke="#3d3d44" stroke-width="2" />
  <!-- body: rust-orange underparts, dark back -->
  <ellipse cx="6" cy="4" rx="48" ry="17" fill="#e98b3a" />
  <path d="M-40 0 Q0 -18 46 -8 Q20 -4 -40 6 Z" fill="#3a3a40" />
  <!-- near wing (raised) -->
  <g class="wing">
    <path
      d="M-22 -4 C-30 -46 -64 -78 -100 -96 L-92 -84 L-108 -84 L-90 -74 L-104 -68 L-84 -62 L-96 -52 L-74 -50 C-56 -30 -32 -10 14 -6 Z"
      fill="#34343b"
    />
    <path d="M-20 -10 C-40 -40 -60 -60 -86 -78 M-10 -8 C-30 -30 -50 -46 -76 -58" stroke="#4b4b54" stroke-width="2.4" fill="none" />
  </g>
  <!-- head -->
  <circle cx="58" cy="-6" r="16" fill="#f4c88c" />
  <path d="M52 -10 L72 -8 L70 -2 L54 -4 Z" fill="#1d1d1d" />
  <circle cx="60" cy="-9" r="5" fill="#d43a30" />
  <circle cx="60" cy="-9" r="3.1" fill="#f4e7b0" />
  <circle cx="60.4" cy="-9" r="1.4" fill="#111" />
  <!-- hooked beak + beard -->
  <path d="M70 -10 Q84 -10 86 0 Q80 -3 70 -2 Z" fill="#6e6e72" />
  <path d="M72 -1 l2 9 l2 -6 l2 7 l1 -10 Z" fill="#161616" />
</g>

<style>
  .bartgeier {
    animation: soar 6s ease-in-out infinite;
  }
  .wing {
    transform-box: fill-box;
    transform-origin: 90% 95%;
    animation: flap 6s ease-in-out infinite;
  }
  @keyframes soar {
    0%, 100% { transform: translate(0, 0) rotate(0deg); }
    50% { transform: translate(0, -12px) rotate(-3deg); }
  }
  @keyframes flap {
    0%, 40%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(10deg); }
    60% { transform: rotate(0deg); }
  }
</style>
