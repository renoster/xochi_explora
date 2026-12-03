<svelte:options namespace="svg" />

<script lang="ts">
  // Plumeria: thick forked branches, leaf rosettes at the tips, white pinwheel flowers.
  const tips = [
    [-70, -150],
    [8, -196],
    [80, -146]
  ];
  const flowers = [
    [-78, -170, 0], [-58, -176, 30], [-68, -158, 60],
    [0, -216, 10], [20, -212, 40], [10, -200, 70],
    [76, -166, 20], [96, -160, 50], [86, -150, 80]
  ];
  const petals = [0, 72, 144, 216, 288];
</script>

<!-- Sac Nicté (Plumeria / frangipani). (0,0) = ground. ~210 x 235 -->
<g class="sacnicte">
  <path d="M0 0 C-2 -40 -4 -70 0 -90 C-20 -110 -50 -130 -70 -150 M0 -90 C4 -130 6 -160 8 -196 M0 -90 C30 -110 60 -126 80 -146" stroke="#8d8579" stroke-width="13" fill="none" stroke-linecap="round" />
  {#each tips as [x, y] (x)}
    {#each [-60, -20, 20, 60, 100] as a (a)}
      <ellipse cx={x} cy={y} rx="30" ry="8" fill="#4f9a45" transform="rotate({a} {x} {y}) translate(22 0)" />
    {/each}
  {/each}
  {#each flowers as [x, y, r] (x * 1000 + y)}
    <g transform="translate({x} {y}) rotate({r})">
      {#each petals as p (p)}
        <ellipse cx="7" cy="2.5" rx="8.5" ry="4.8" fill="#fffdf4" stroke="#eadfc2" stroke-width="0.8" transform="rotate({p})" />
      {/each}
      <circle r="3.6" fill="#ffd54a" />
    </g>
  {/each}
</g>

<style>
  .sacnicte {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: breeze 6s ease-in-out infinite;
  }
  @keyframes breeze {
    0%, 100% { transform: rotate(-1deg); }
    50% { transform: rotate(1.5deg); }
  }
</style>
