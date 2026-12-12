<script lang="ts">
  // Hub (spec §6): Xochi's bubble floats over the sea; tap an island to fly there.
  import { onDestroy, onMount, untrack } from 'svelte';
  import Xochi from '../ui/Xochi.svelte';
  import { createTalker } from '../core/talker.svelte';
  import Island from './bg/Island.svelte';
  import Icon from '../ui/Icon.svelte';
  import ui from '../../content/ui.json';
  import { settings } from '../core/settings.svelte';
  import { playSfx, sayAll, type Line } from '../core/audio.svelte';
  import { lines, xochi } from '../core/i18n';
  import { isPlayable, regions, type Region } from '../core/content';
  import { progress } from '../core/progress.svelte';
  import { seasonMap, seasonNews } from '../core/seasonNow.svelte';
  import Monarchs from '../ui/Monarchs.svelte';

  let {
    paused = false,
    intro,
    onpick
  }: { paused?: boolean; intro: Promise<boolean>; onpick: (id: string, intro: Promise<boolean>) => void } = $props();

  // Two rows of three: the family places and the sky above, the Maya, Cancún and the dinosaurs below
  // (the bubble sits bottom left, under Los Cabos).
  const spots: Record<string, { left: number; top: number }> = {
    loscabos: { left: 3, top: 5 },
    weltall: { left: 38, top: 1 },
    oberbayern: { left: 72, top: 5 },
    maya: { left: 24, top: 47 },
    cancun: { left: 50, top: 44 },
    dinos: { left: 75, top: 50 }
  };

  const talk = createTalker();
  const speak = (ls: Line[]) => talk.speak(ls);
  let flight = $state<{ dx: number; dy: number } | null>(null);
  let bubble: HTMLElement | undefined = $state();
  const islandEls: Record<string, HTMLElement> = {};
  let hintTimer: ReturnType<typeof setTimeout> | undefined;
  let alive = true;
  let flyTimer: ReturnType<typeof setTimeout> | undefined;

  function scheduleHint() {
    clearTimeout(hintTimer);
    if (!alive) return; // the intro can end after the map was left
    hintTimer = setTimeout(() => {
      if (!paused && !flight) void speak(lines('xochi.mapHint', xochi.mapHint));
    }, 12000);
  }

  function pick(r: Region) {
    if (flight) return;
    clearTimeout(hintTimer);
    if (!isPlayable(r) || !r.lines.arrive) {
      void playSfx('pop');
      void speak(lines('xochi.soon', xochi.soon)).then((d) => d && scheduleHint());
      return;
    }
    // Speech starts inside the tap (iOS); the scene takes over the running promise.
    // ... and the season's surprise in that region, the first time this season.
    const p = sayAll([...lines(`${r.id}.arrive`, r.lines.arrive), ...seasonNews(r.id)]);
    talk.mood = 'happy';
    void playSfx('whoosh');
    const a = bubble?.getBoundingClientRect();
    const b = islandEls[r.id]?.getBoundingClientRect();
    flight = a && b ? { dx: b.left + b.width / 2 - (a.left + a.width / 2), dy: b.top + b.height / 2 - (a.top + a.height / 2) } : { dx: 0, dy: 0 };
    flyTimer = setTimeout(() => onpick(r.id, p), 950);
  }

  function tapXochi() {
    void playSfx('pop');
    void speak(lines('xochi.mapHint', xochi.mapHint)).then((d) => d && scheduleHint());
  }

  /** Painted island pictures (art/ui/isles-*), in the painted look. */
  const isles = $derived(settings.artStyle === 'painted' ? (ui.isles as Record<string, string>) : {});
  const count = (r: Region) => r.species.filter((p) => p.id in progress.found).length;

  onMount(async () => {
    talk.mood = 'talk';
    if (await intro) talk.mood = 'idle';
    scheduleHint();
  });

  onDestroy(() => {
    alive = false;
    clearTimeout(hintTimer);
    clearTimeout(flyTimer);
  });

  $effect(() => {
    if (paused) clearTimeout(hintTimer);
    else untrack(scheduleHint);
  });
</script>

<div class="map">
  <svg class="sea" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path d="M82 42 C78 48 72 52 68 54" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 10" stroke-linecap="round" vector-effect="non-scaling-stroke" />
    <path d="M16 42 C18 50 22 56 27 60" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 10" stroke-linecap="round" vector-effect="non-scaling-stroke" />
    <!-- Cancún and the Maya are close neighbours -->
    <path d="M46 68 C48 70 51 70 53 68" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 10" stroke-linecap="round" vector-effect="non-scaling-stroke" />
    <!-- the time-travel trip to the dinosaurs -->
    <path d="M72 70 C74 74 77 74 80 72" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 10" stroke-linecap="round" vector-effect="non-scaling-stroke" />
  </svg>
  {#if seasonMap()?.monarchs}<Monarchs />{/if}
  <div class="waves" aria-hidden="true">
    {#each [[12, 70], [55, 30], [85, 75], [28, 12], [60, 88], [90, 48]] as [x, y] (x)}
      <span style="left:{x}%; top:{y}%">〰</span>
    {/each}
  </div>

  {#each regions.filter((r) => !r.onGlobe) as r (r.id)}
    {@const s = spots[r.id] ?? { left: 40, top: 40 }}
    {@const n = count(r)}
    <button
      class="island-btn"
      class:sleeping={!isPlayable(r)}
      style="left:{s.left}%; top:{s.top}%"
      bind:this={islandEls[r.id]}
      onclick={() => pick(r)}
      aria-label={r.names.de}
    >
      {#if isles[r.id]}
        <img class="isle" src={import.meta.env.BASE_URL + isles[r.id]} alt="" draggable="false" />
      {:else}
        <Island id={r.id} sleeping={!isPlayable(r)} />
      {/if}
      <span class="label">{r.flag} {r.names.de}</span>
      {#if isPlayable(r)}
        <span class="stars" aria-hidden="true">
          {#each r.species as p (p.id)}<i class:on={p.id in progress.found}></i>{/each}
        </span>
        {#if n === r.species.length}<span class="crown" aria-hidden="true"><Icon name="star" emoji="⭐" /></span>{/if}
      {/if}
    </button>
  {/each}

  <button
    class="bubble"
    class:flying={flight}
    bind:this={bubble}
    style={flight ? `transform: translate(${flight.dx}px, ${flight.dy}px) scale(0.55)` : ''}
    onclick={tapXochi}
    aria-label="Xochi"
  >
    <div class="in-bubble"><Xochi mood={talk.mood} /></div>
  </button>
</div>

<style>
  .map {
    position: fixed;
    inset: 0;
    background: radial-gradient(circle at 50% 45%, #5fd0d8 0%, #2bb5b8 45%, #1d8fa3 100%);
    overflow: hidden;
  }
  .sea {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0.8;
  }
  .waves span {
    position: absolute;
    color: rgba(255, 255, 255, 0.35);
    font-size: 4vw;
    animation: bob 4s ease-in-out infinite alternate;
  }
  .island-btn {
    position: absolute;
    width: min(24vw, 37vh);
    border: none;
    background: none;
    padding: 0;
    animation: float 5s ease-in-out infinite;
  }
  .island-btn:nth-of-type(2) {
    animation-delay: -1.6s;
  }
  .island-btn:nth-of-type(3) {
    animation-delay: -3.2s;
  }
  .island-btn:nth-of-type(4) {
    animation-delay: -2.4s;
  }
  .island-btn:nth-of-type(5) {
    animation-delay: -0.8s;
  }
  .island-btn:active {
    transform: scale(0.96);
  }
  .island-btn.sleeping :global(svg) {
    filter: saturate(0.7);
  }
  .isle {
    width: 100%;
    display: block;
    pointer-events: none;
  }
  .label {
    display: inline-block;
    margin-top: -4px;
    padding: 4px 14px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.85);
    color: #22343a;
    font-size: min(2.2vw, 20px);
    font-weight: 700;
  }
  .stars {
    display: flex;
    justify-content: center;
    gap: 5px;
    margin-top: 6px;
  }
  .stars i {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.4);
  }
  .stars i.on {
    background: #ffd34d;
    box-shadow: 0 0 6px #fff3a0;
  }
  .crown {
    position: absolute;
    top: -6%;
    right: 8%;
    font-size: min(5vw, 48px);
    width: 1.2em;
    height: 1.2em;
    display: grid;
    animation: bob 1.6s ease-in-out infinite alternate;
  }
  .bubble {
    position: absolute;
    left: max(3vw, env(safe-area-inset-left));
    bottom: max(3vh, env(safe-area-inset-bottom));
    width: min(19vw, 28vh);
    aspect-ratio: 1;
    border-radius: 50%;
    border: 4px solid rgba(255, 255, 255, 0.85);
    background: radial-gradient(circle at 35% 30%, rgba(255, 255, 255, 0.75), rgba(255, 255, 255, 0.18) 45%, rgba(120, 220, 230, 0.35));
    padding: 0;
    display: grid;
    place-items: center;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
    transition: transform 0.95s cubic-bezier(0.5, -0.2, 0.4, 1.2);
    animation: bob 3s ease-in-out infinite alternate;
  }
  .in-bubble {
    width: 80%;
  }
  .bubble.flying {
    animation: none;
  }
  @keyframes float {
    0%, 100% { translate: 0 0; }
    50% { translate: 0 -10px; }
  }
  @keyframes bob {
    from { translate: 0 0; }
    to { translate: 0 -8px; }
  }
  /* painted look (app.css) */
  :global(html.painted) .map {
    background: #cfe3df var(--sea-img, none) center / cover no-repeat;
  }
  :global(html.painted) .sea path {
    stroke: rgba(74, 52, 40, 0.55);
  }
  :global(html.painted) .waves {
    display: none;
  }
  :global(html.painted) .island-btn.sleeping .isle {
    filter: saturate(0.6) opacity(0.85);
  }
  :global(html.painted) .label {
    background: rgba(251, 247, 238, 0.88);
    border: 2px solid var(--ink-soft);
    color: var(--ink);
    font-family: var(--serif);
    font-weight: 600;
  }
  :global(html.painted) .stars i {
    background: rgba(74, 52, 40, 0.18);
  }
  :global(html.painted) .stars i.on {
    background: var(--ochre);
    box-shadow: 0 0 0 2px rgba(74, 52, 40, 0.35);
  }
  :global(html.painted) .bubble {
    border: 3px solid rgba(74, 52, 40, 0.4);
    background: radial-gradient(circle at 40% 35%, rgba(251, 247, 238, 0.85), rgba(251, 247, 238, 0.45) 55%, rgba(159, 200, 196, 0.35));
    box-shadow: 0 8px 22px rgba(74, 52, 40, 0.18);
  }
</style>
