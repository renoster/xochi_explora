<svelte:options namespace="svg" />

<script lang="ts">
  // Draws skeleton elements (fossils.ts): ink outline first, then the bone colour on top.
  // `ghost` draws only the flat silhouette (the outline she fills with the pieces).
  import { BONE, HOLE, INK, prims, type El } from './fossils';

  let { els, ink, ghost = false }: { els: El[]; ink: number; ghost?: boolean } = $props();
  const ps = $derived(prims(els));
</script>

{#each ps as p, i (i)}
  {#if p.k === 'stroke'}
    <path d={p.d} fill="none" stroke={INK} stroke-width={p.w + ink * 2} stroke-linecap="round" stroke-linejoin="round" />
  {:else if p.k === 'fill'}
    <path d={p.d} fill={INK} stroke={INK} stroke-width={ink * 2} stroke-linejoin="round" />
  {:else if p.k === 'dot'}
    <circle cx={p.c[0]} cy={p.c[1]} r={p.r + ink} fill={INK} />
  {/if}
{/each}
{#if !ghost}
  {#each ps as p, i (i)}
    {#if p.k === 'stroke'}
      <path d={p.d} fill="none" stroke={BONE} stroke-width={p.w} stroke-linecap="round" stroke-linejoin="round" />
    {:else if p.k === 'fill'}
      <path d={p.d} fill={BONE} />
    {:else if p.k === 'dot'}
      <circle cx={p.c[0]} cy={p.c[1]} r={p.r} fill={BONE} />
    {:else}
      <circle cx={p.c[0]} cy={p.c[1]} r={p.r} fill={HOLE} />
    {/if}
  {/each}
{/if}
