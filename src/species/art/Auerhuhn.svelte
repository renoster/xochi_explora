<svelte:options namespace="svg" />

<script lang="ts">
  // Tail fan: feathers radiating from (-35,-78)
  const cx = -35;
  const cy = -78;
  const angles = Array.from({ length: 11 }, (_, i) => 190 + i * 16);
  const pt = (a: number, r: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
</script>

<!-- Auerhahn (male capercaillie) displaying, facing right. (0,0) = feet. ~190 x 175 -->
<g class="auerhuhn">
  <g class="fan">
    <path d="M{cx} {cy} m-78 4 a78 78 0 0 1 156 0 Z" fill="#26262b" />
    {#each angles as a (a)}
      {@const [x1, y1] = pt(a, 20)}
      {@const [x2, y2] = pt(a, 74)}
      {@const [sx, sy] = pt(a, 62)}
      <path d="M{x1} {y1} L{x2} {y2}" stroke="#3e3e46" stroke-width="3" />
      <circle cx={sx} cy={sy} r="3.6" fill="#f2f2f2" />
    {/each}
  </g>
  <!-- legs -->
  <path d="M-8 -16 v16 M10 -16 v16" stroke="#3a3a40" stroke-width="9" stroke-linecap="round" />
  <path d="M-8 0 l-8 2 M-8 0 l6 2 M10 0 l-8 2 M10 0 l8 2" stroke="#55555c" stroke-width="3" stroke-linecap="round" />
  <!-- body -->
  <ellipse cx="0" cy="-46" rx="48" ry="34" fill="#34343a" />
  <ellipse cx="-8" cy="-50" rx="32" ry="20" fill="#6b4b2e" />
  <path d="M-34 -50 q14 -10 30 -6 M-30 -42 q14 -8 28 -4" stroke="#57391f" stroke-width="2.5" fill="none" />
  <circle cx="12" cy="-62" r="5" fill="#f4f4f4" />
  <!-- glossy green breast -->
  <ellipse cx="32" cy="-58" rx="17" ry="22" fill="#1f5f4f" />
  <path d="M24 -70 q8 4 12 14" stroke="#3c8f78" stroke-width="3" fill="none" stroke-linecap="round" />
  <!-- neck + head (raised, singing) -->
  <g class="head">
    <path d="M24 -78 Q30 -104 44 -114 L58 -106 Q50 -88 44 -66 Z" fill="#2f2f36" />
    <circle cx="50" cy="-118" r="17" fill="#2f2f36" />
    <!-- beard -->
    <path d="M44 -104 l2 14 l4 -8 l3 10 l3 -12 Z" fill="#1d1d22" />
    <!-- red "rose" above the eye -->
    <ellipse cx="51" cy="-128" rx="10" ry="5" fill="#e0322d" />
    <circle cx="54" cy="-120" r="3.4" fill="#111" />
    <circle cx="55.2" cy="-121.2" r="1.2" fill="#fff" />
    <!-- pale hooked beak -->
    <path d="M62 -124 Q76 -126 78 -114 Q72 -118 63 -112 Z" fill="#efe6c8" />
  </g>
</g>

<style>
  .head {
    transform-box: fill-box;
    transform-origin: 20% 90%;
    animation: bob 3.6s ease-in-out infinite;
  }
  .fan {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: fan 3.6s ease-in-out infinite;
  }
  @keyframes bob {
    0%, 60%, 100% { transform: rotate(0deg); }
    70%, 85% { transform: rotate(-6deg); }
  }
  @keyframes fan {
    0%, 60%, 100% { transform: scale(1); }
    75% { transform: scale(1.03); }
  }
</style>
