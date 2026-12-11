<svelte:options namespace="svg" />

<script lang="ts">
  /** The puzzle picture (400 x 300): a species in front of a simple habitat backdrop. */
  import type { Species } from '../core/content';
  import { artOf, boxOf } from '../species/art';
  import { paintedHome, paintedSpecies } from '../species/painted';
  import { PIC_H, PIC_W } from './puzzle';

  let { sp }: { sp: Species } = $props();

  const looks: Record<string, { sky: string; far: string; ground: string; water?: string; under?: boolean }> = {
    mountain: { sky: '#bfe3f5', far: '#a3bcd3', ground: '#9fc98a' },
    sky: { sky: '#a9dcf3', far: '#a3bcd3', ground: '#c9dde8' },
    forest: { sky: '#cdebd9', far: '#4f8f5a', ground: '#86c46e' },
    moor: { sky: '#e6f0f0', far: '#9ccc65', ground: '#b7a46a' },
    river: { sky: '#bfe7f2', far: '#86c46e', ground: '#86c46e', water: '#5fb8d0' },
    water: { sky: '#d6efe2', far: '#86c46e', ground: '#9bbf73', water: '#8fc3cf' },
    sea: { sky: '#5fc4dc', far: '#2f8fb8', ground: '#f0dca8', under: true },
    reef: { sky: '#6fd3d8', far: '#3aa0b8', ground: '#f0dca8', under: true },
    jungle: { sky: '#cfeeda', far: '#3f8f4f', ground: '#6fae4f' },
    cenote: { sky: '#bde8e0', far: '#c9bd9a', ground: '#3fc1c9' },
    lagoon: { sky: '#cdeefa', far: '#3f7f4a', ground: '#e9b9b0', water: '#e6a9b4' },
    desert: { sky: '#bfe3f5', far: '#c9a58a', ground: '#e6c48e' },
    beach: { sky: '#bfe3f5', far: '#2f8fc4', ground: '#f3dfb0' },
    coast: { sky: '#bfe3f5', far: '#c49b74', ground: '#9c7656', water: '#2f8fc4' },
    space: { sky: '#1b2a5e', far: '#1b2a5e', ground: '#1b2a5e' }
  };
  const look = $derived(looks[sp.habitats[0]] ?? looks.forest);
  const Art = $derived(artOf(sp.id));
  const box = $derived(boxOf(sp.id));
  const s = $derived(Math.min(330 / box[2], 220 / box[3]));
  const tx = $derived(PIC_W / 2 - (box[0] + box[2] / 2) * s);
  const ty = $derived(PIC_H * 0.56 - (box[1] + box[3] / 2) * s);

  // A painted species stands in its own painted scene: the piece of it around its place,
  // zoomed so the scene matches the animal's size (k = scene units per puzzle pixel).
  const home = $derived(paintedSpecies(sp.id) ? paintedHome(sp.id) : undefined);
  const view = $derived.by(() => {
    if (!home) return null;
    const k = Math.min(home.at.scale / s, 1600 / PIC_W, 1000 / PIC_H);
    const left = Math.min(1600 - PIC_W * k, Math.max(0, home.at.x - tx * k));
    const top = Math.min(1000 - PIC_H * k, Math.max(0, home.at.y - ty * k));
    return { k, left, top };
  });
</script>

{#if home && view}
  <g transform="scale({1 / view.k}) translate({-view.left} {-view.top})">
    <image href={import.meta.env.BASE_URL + home.region.bg} width="1600" height="1000" preserveAspectRatio="xMidYMid slice" />
  </g>
  {#if paintedSpecies(sp.id)?.shadow}
    <ellipse cx={tx + (box[0] + box[2] / 2) * s} cy={ty - 2 * s} rx={box[2] * 0.42 * s} ry={Math.max(7, box[2] * 0.07) * s} fill="#2d3a22" opacity="0.2" />
  {/if}
{:else}

<rect width={PIC_W} height={PIC_H} fill={look.sky} />
{#if sp.habitats[0] === 'space'}
  <!-- space: a dark sky with a few stars -->
  {#each [[30, 40], [80, 250], [150, 30], [260, 270], [330, 60], [370, 200], [60, 150], [300, 140], [200, 280], [120, 110]] as [x, y] (x * 1000 + y)}
    <circle cx={x} cy={y} r="2.2" fill="#fff" opacity="0.85" />
  {/each}
{:else if look.under}
  <!-- underwater: light rays, bubbles, sandy floor with coral -->
  <path d="M60 0 L110 0 L40 300 L0 300 Z M200 0 L240 0 L190 300 L140 300 Z" fill="#fff" opacity="0.12" />
  <circle cx="330" cy="80" r="6" fill="none" stroke="#fff" stroke-width="2" opacity="0.6" />
  <circle cx="345" cy="55" r="4" fill="none" stroke="#fff" stroke-width="2" opacity="0.6" />
  <path d="M0 262 Q200 240 400 260 L400 300 L0 300 Z" fill={look.ground} />
  <path d="M40 270 q-6 -26 4 -40 q6 18 -4 40 Z M60 272 q4 -20 16 -26 q-2 16 -16 26 Z" fill="#f47a8a" />
  <path d="M340 272 q-10 -24 0 -36 q10 14 0 36 Z" fill="#ff9e6b" />
{:else}
  <circle cx="345" cy="52" r="26" fill="#ffe58a" />
  <ellipse cx="80" cy="60" rx="40" ry="14" fill="#fff" opacity="0.85" />
  <ellipse cx="105" cy="52" rx="26" ry="14" fill="#fff" opacity="0.85" />
  <path d="M0 210 L70 130 L130 180 L210 110 L290 175 L350 140 L400 170 L400 300 L0 300 Z" fill={look.far} opacity="0.7" />
  <path d="M0 240 Q120 205 220 228 Q320 250 400 222 L400 300 L0 300 Z" fill={look.ground} />
{/if}
{#if look.water}
  <path d="M0 268 Q200 252 400 266 L400 300 L0 300 Z" fill={look.water} />
{/if}
{/if}
<g transform="translate({tx} {ty}) scale({s})">
  {#if Art}<Art id={sp.id} />{/if}
</g>
