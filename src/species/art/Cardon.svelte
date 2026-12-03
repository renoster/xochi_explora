<svelte:options namespace="svg" />

<script lang="ts">
  // Cardón: trunk and arms as rounded columns with vertical ribs.
  type Col = { x: number; top: number; bottom: number; w: number };
  const cols: Col[] = [
    { x: 0, top: -430, bottom: 0, w: 56 },
    { x: -78, top: -330, bottom: -150, w: 42 },
    { x: 74, top: -370, bottom: -190, w: 42 },
    { x: -128, top: -250, bottom: -120, w: 34 }
  ];
  const ribs = (c: Col) => [-0.3, 0, 0.3].map((f) => c.x + f * c.w);
</script>

<!-- Cardón (Pachycereus pringlei). (0,0) = base. ~300 x 440 -->
<g class="cardon">
  <!-- elbows connecting arms to the trunk -->
  <path d="M-20 -150 Q-78 -150 -78 -190" stroke="#4f8a5a" stroke-width="40" fill="none" stroke-linecap="round" />
  <path d="M20 -190 Q74 -190 74 -230" stroke="#4f8a5a" stroke-width="40" fill="none" stroke-linecap="round" />
  <path d="M-78 -120 Q-128 -120 -128 -150" stroke="#4f8a5a" stroke-width="32" fill="none" stroke-linecap="round" />
  {#each cols as c (c.x)}
    <rect x={c.x - c.w / 2} y={c.top} width={c.w} height={c.bottom - c.top} rx={c.w / 2} fill="#5b9a63" />
    {#each ribs(c) as rx (rx)}
      <line x1={rx} y1={c.top + c.w * 0.4} x2={rx} y2={c.bottom - 6} stroke="#457a4d" stroke-width="3" />
    {/each}
    <!-- white flower + fruit at the tip -->
    <circle cx={c.x - 6} cy={c.top + 4} r="7" fill="#f7f3e6" />
    <circle cx={c.x + 8} cy={c.top + 6} r="5" fill="#d9634a" />
  {/each}
  <!-- woodpecker hole -->
  <ellipse cx="6" cy="-290" rx="9" ry="12" fill="#2f4a30" />
</g>
