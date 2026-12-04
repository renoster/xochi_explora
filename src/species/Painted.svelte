<svelte:options namespace="svg" />

<script lang="ts">
  // A painted species picture, in place of its drawn SVG artwork (same units, ground at y = 0).
  import { paintedSpecies } from './painted';

  let { id }: { id: string } = $props();
  const p = $derived(paintedSpecies(id));
  const base = import.meta.env.BASE_URL;
</script>

{#if p}
  <image href={base + p.src} x={p.box[0]} y={p.box[1]} width={p.box[2]} height={p.box[3]} preserveAspectRatio="none" />
{/if}
