<svelte:options namespace="svg" />

<script lang="ts">
  // Tail feathers fanning down-left from (-30,-62), each with a blue-bronze eye spot.
  const tail = [200, 215, 230, 245, 260].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return { deg, x: -30 + Math.cos(a) * 70, y: -62 + Math.sin(a) * 70 };
  });
</script>

<!-- Pfauentruthuhn (ocellated turkey) male, facing right. (0,0) = feet. ~185 x 165 -->
<g class="pavo">
  {#each tail as t (t.deg)}
    <path d="M-30 -62 L{t.x} {t.y}" stroke="#7d8a92" stroke-width="18" stroke-linecap="round" />
    <circle cx={t.x} cy={t.y} r="9.5" fill="#c27f2e" />
    <circle cx={t.x} cy={t.y} r="6.5" fill="#3a7bd5" />
    <circle cx={t.x} cy={t.y} r="2.6" fill="#7fd0ff" />
  {/each}
  <!-- legs -->
  <path d="M-8 -28 L-10 0 M12 -28 L14 0" stroke="#d9486a" stroke-width="5" stroke-linecap="round" />
  <path d="M-10 0 l-8 2 M-10 0 l7 2 M14 0 l-7 2 M14 0 l9 2" stroke="#d9486a" stroke-width="3" stroke-linecap="round" />
  <!-- body with iridescent scale feathers -->
  <ellipse cx="0" cy="-58" rx="46" ry="34" fill="#2f6f5f" />
  <g fill="none" stroke-width="2.2">
    {#each [[-24, -76], [-6, -80], [12, -76], [-30, -60], [-12, -62], [6, -62], [24, -60], [-22, -44], [-4, -44], [14, -44]] as [x, y] (x * 1000 + y)}
      <path d="M{x - 7} {y} q7 8 14 0" stroke="#c8a04a" />
    {/each}
  </g>
  <!-- copper wing with white bars -->
  <ellipse cx="-8" cy="-56" rx="28" ry="16" fill="#b8742f" />
  <path d="M-30 -60 h40 M-32 -52 h40" stroke="#f3eee2" stroke-width="3" />
  <!-- neck and bare blue head with orange warts -->
  <g class="head">
    <path d="M28 -76 Q40 -96 44 -112 L56 -108 Q50 -90 44 -66 Z" fill="#4f86d8" />
    <circle cx="50" cy="-118" r="14" fill="#4f86d8" />
    <g fill="#f08a24">
      <circle cx="44" cy="-131" r="4" /><circle cx="51" cy="-134" r="4.4" /><circle cx="58" cy="-131" r="4" />
      <circle cx="40" cy="-118" r="2.6" /><circle cx="46" cy="-104" r="2.8" /><circle cx="52" cy="-96" r="2.6" /><circle cx="42" cy="-90" r="2.4" />
    </g>
    <circle cx="54" cy="-120" r="4.4" fill="#e0322d" />
    <circle cx="54.5" cy="-120" r="2.2" fill="#1a1a1a" />
    <circle cx="55.3" cy="-120.8" r="0.8" fill="#fff" />
    <path d="M62 -118 Q72 -116 72 -110 Q66 -112 62 -110 Z" fill="#e9d9b8" />
  </g>
</g>

<style>
  .head {
    transform-box: fill-box;
    transform-origin: 20% 90%;
    animation: peck 4s ease-in-out infinite;
  }
  @keyframes peck {
    0%, 70%, 100% { transform: rotate(0deg); }
    78% { transform: rotate(18deg); }
    86% { transform: rotate(0deg); }
  }
</style>
