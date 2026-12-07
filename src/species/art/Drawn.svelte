<svelte:options namespace="svg" />

<script lang="ts">
  // A drawn picture (flat colours, ink outline) for species whose drawing is an image rather than SVG code:
  // the dinosaurs, rendered from art-src/tools/dino-sketches.cjs (drawn.json). Same units as the SVG art, ground at y = 0.
  import drawn from './drawn.json';

  let { id }: { id: string } = $props();
  const d = $derived((drawn as Record<string, { src: string; box: number[] }>)[id]);
  const base = import.meta.env.BASE_URL;
</script>

{#if d}
  <image href={base + d.src} x={d.box[0]} y={d.box[1]} width={d.box[2]} height={d.box[3]} preserveAspectRatio="none" />
{/if}
