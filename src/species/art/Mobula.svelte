<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Teufelsrochen (Munk's mobula) leaping, belly towards the viewer, tilted. (0,0) = body centre. ~190 x 120 -->
<g class="mobula">
  <g transform="rotate(-14)">
    <path d="M-20 10 Q-60 30 -96 40" stroke="#4a5160" stroke-width="3" fill="none" stroke-linecap="round" />
    <path d="M40 -2 C20 -20 -20 -44 -84 -40 C-50 -24 -30 -10 -24 0 C-30 10 -50 24 -84 40 C-20 44 20 20 40 2 Z" fill="#5a6372" />
    <path d="M40 -2 C20 -14 -6 -26 -40 -26 C-24 -14 -18 -6 -16 0 C-18 6 -24 14 -40 26 C-6 26 20 14 40 2 Z" fill="#f3f1ec" />
    <!-- head fins (rolled) -->
    <path d="M40 -6 q14 -6 18 -16" stroke="#5a6372" stroke-width="7" fill="none" stroke-linecap="round" />
    <path d="M40 6 q14 6 18 16" stroke="#5a6372" stroke-width="7" fill="none" stroke-linecap="round" />
    <path d="M36 -2 q6 2 0 4" stroke="#2b2f37" stroke-width="2.5" fill="none" />
    <path d="M4 -10 l0 6 M10 -10 l0 6 M4 4 l0 6 M10 4 l0 6" stroke="#b9bdc4" stroke-width="2" />
  </g>
  <!-- drops -->
  <g fill="#cfeefa">
    <circle cx="-70" cy="44" r="5" /><circle cx="-50" cy="58" r="4" /><circle cx="60" cy="30" r="4" /><circle cx="-90" cy="20" r="3" />
  </g>
</g>
