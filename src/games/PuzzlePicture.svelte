<svelte:options namespace="svg" />

<script lang="ts">
  /** The puzzle picture (400 x 300): a species in front of a simple habitat backdrop. */
  import type { Species } from '../core/content';
  import { art, artBox } from '../species/art';
  import { PIC_H, PIC_W } from './puzzle';

  let { sp }: { sp: Species } = $props();

  const looks: Record<string, { sky: string; far: string; ground: string; water?: string }> = {
    mountain: { sky: '#bfe3f5', far: '#a3bcd3', ground: '#9fc98a' },
    sky: { sky: '#a9dcf3', far: '#a3bcd3', ground: '#c9dde8' },
    forest: { sky: '#cdebd9', far: '#4f8f5a', ground: '#86c46e' },
    moor: { sky: '#e6f0f0', far: '#9ccc65', ground: '#b7a46a' },
    river: { sky: '#bfe7f2', far: '#86c46e', ground: '#86c46e', water: '#5fb8d0' },
    water: { sky: '#d6efe2', far: '#86c46e', ground: '#9bbf73', water: '#8fc3cf' }
  };
  const look = $derived(looks[sp.habitats[0]] ?? looks.forest);
  const Art = $derived(art[sp.id]);
  const box = $derived(artBox[sp.id] ?? [-80, -120, 160, 120]);
  const s = $derived(Math.min(330 / box[2], 220 / box[3]));
  const tx = $derived(PIC_W / 2 - (box[0] + box[2] / 2) * s);
  const ty = $derived(PIC_H * 0.56 - (box[1] + box[3] / 2) * s);
</script>

<rect width={PIC_W} height={PIC_H} fill={look.sky} />
<circle cx="345" cy="52" r="26" fill="#ffe58a" />
<ellipse cx="80" cy="60" rx="40" ry="14" fill="#fff" opacity="0.85" />
<ellipse cx="105" cy="52" rx="26" ry="14" fill="#fff" opacity="0.85" />
<path d="M0 210 L70 130 L130 180 L210 110 L290 175 L350 140 L400 170 L400 300 L0 300 Z" fill={look.far} opacity="0.7" />
<path d="M0 240 Q120 205 220 228 Q320 250 400 222 L400 300 L0 300 Z" fill={look.ground} />
{#if look.water}
  <path d="M0 268 Q200 252 400 266 L400 300 L0 300 Z" fill={look.water} />
{/if}
<g transform="translate({tx} {ty}) scale({s})">
  {#if Art}<Art />{/if}
</g>
