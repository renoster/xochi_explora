<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Buckelwal breaching: front of the body rises out of the water at an angle; foam hides the cut.
     (0,0) = waterline. ~250 x 240 -->
<g class="wal">
  <g transform="rotate(-55)">
    <!-- long white pectoral fin (Megaptera = "big wing") -->
    <path d="M118 24 C90 74 36 108 -8 118 C26 88 64 56 92 22 Z" fill="#e9eef2" stroke="#3b4a5c" stroke-width="3" />
    <path d="M-40 -38 C40 -54 150 -48 226 -12 Q238 0 228 12 C150 42 40 46 -40 40 Z" fill="#3b4a5c" />
    <!-- throat grooves -->
    <path d="M-40 20 C40 34 150 32 224 10 C150 42 40 46 -40 40 Z" fill="#e6edf2" />
    <path d="M30 32 C100 34 160 28 210 14 M30 38 C100 40 160 34 214 18" stroke="#b9c6d0" stroke-width="2" fill="none" />
    <!-- knobs (tubercles) on the head -->
    <g fill="#2c3846">
      <circle cx="176" cy="-22" r="4" /><circle cx="192" cy="-18" r="4" /><circle cx="206" cy="-13" r="3.6" />
      <circle cx="184" cy="-8" r="3.4" /><circle cx="200" cy="-4" r="3.2" /><circle cx="215" cy="-6" r="3" />
    </g>
    <path d="M228 8 Q186 16 140 10" stroke="#1f2a36" stroke-width="3" fill="none" stroke-linecap="round" />
    <circle cx="146" cy="-2" r="4.5" fill="#0f151c" />
    <circle cx="147.4" cy="-3.4" r="1.5" fill="#fff" />
  </g>
  <!-- foam and spray at the waterline -->
  <g fill="#fff">
    <ellipse cx="0" cy="4" rx="78" ry="18" opacity="0.95" />
    <circle cx="-56" cy="-8" r="14" /><circle cx="-30" cy="-14" r="16" /><circle cx="44" cy="-10" r="14" /><circle cx="66" cy="-2" r="11" />
    <circle cx="-74" cy="-30" r="5" opacity="0.8" /><circle cx="78" cy="-34" r="6" opacity="0.8" /><circle cx="94" cy="-14" r="4" opacity="0.8" />
  </g>
</g>
