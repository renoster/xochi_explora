<svelte:options namespace="svg" />

<script lang="ts">
  import { MOON_ORBIT, ORBIT, ORBIT_TILT } from './orbits';
  // Weltall: the planets' paths around the Sun and the Moon's path around the Earth, under the bodies.
  let { sun, earth }: { sun: { x: number; y: number }; earth?: { x: number; y: number } } = $props();
</script>

<g class="orbits" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2.5" opacity="0.38">
  {#each Object.entries(ORBIT) as [id, rx] (id)}
    <ellipse cx={sun.x} cy={sun.y} {rx} ry={rx * ORBIT_TILT} />
  {/each}
  {#if earth}
    <circle cx={earth.x} cy={earth.y} r={MOON_ORBIT} stroke-dasharray="6 8" />
  {/if}
</g>
