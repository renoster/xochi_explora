<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Frauenschuh (lady's slipper orchid). (0,0) = ground. ~115 x 180 -->
<g class="frauenschuh">
  <path d="M0 0 Q-2 -70 8 -136" stroke="#4c8a3a" stroke-width="6" fill="none" stroke-linecap="round" />
  <!-- leaves with ribs -->
  <g>
    <ellipse cx="-24" cy="-36" rx="34" ry="12" fill="#5ea548" transform="rotate(-28 -24 -36)" />
    <path d="M-2 -24 Q-26 -36 -52 -50" stroke="#4c8a3a" stroke-width="2" fill="none" />
    <ellipse cx="28" cy="-66" rx="32" ry="11" fill="#6db556" transform="rotate(24 28 -66)" />
    <path d="M2 -78 Q28 -66 54 -56" stroke="#4c8a3a" stroke-width="2" fill="none" />
    <ellipse cx="-18" cy="-96" rx="26" ry="9" fill="#5ea548" transform="rotate(-36 -18 -96)" />
  </g>
  <g class="flower">
    <!-- dorsal sepal -->
    <ellipse cx="9" cy="-166" rx="7" ry="20" fill="#6b2a1c" transform="rotate(8 9 -166)" />
    <!-- twisted side petals -->
    <path d="M4 -144 q-10 6 -16 2 q-8 -2 -14 6 q-6 6 -12 6" stroke="#6b2a1c" stroke-width="6" fill="none" stroke-linecap="round" />
    <path d="M16 -144 q10 6 16 2 q8 -2 14 6 q6 6 12 6" stroke="#6b2a1c" stroke-width="6" fill="none" stroke-linecap="round" />
    <!-- the yellow "shoe" -->
    <ellipse cx="10" cy="-128" rx="18" ry="16" fill="#f6cf2c" />
    <ellipse cx="10" cy="-121" rx="15" ry="8" fill="#e8b81a" />
    <ellipse cx="10" cy="-139" rx="8" ry="4" fill="#c98c10" />
    <circle cx="6" cy="-131" r="1.3" fill="#a8461f" /><circle cx="13" cy="-132" r="1.3" fill="#a8461f" />
    <ellipse cx="3" cy="-133" rx="4" ry="2.5" fill="#fff6b0" opacity="0.8" />
  </g>
</g>

<style>
  .frauenschuh {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: breeze 5s ease-in-out infinite;
  }
  @keyframes breeze {
    0%, 100% { transform: rotate(-1.5deg); }
    50% { transform: rotate(2deg); }
  }
</style>
