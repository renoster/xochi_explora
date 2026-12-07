<script lang="ts">
  // "Der Stein aus dem Weltall" (Dino-Zeit): Xochi tells, picture by picture, how the asteroid fell into the sea
  // by Yucatán (Chicxulub), dust hid the sun, the big dinosaurs died out, and small feathered dinosaurs survived:
  // the birds she knows (Eisvogel, Kolibri). Calm on purpose: no fire, nobody in danger, "und irgendwann gab es
  // sie nicht mehr". The pictures turn by themselves; at the end: again or back.
  // The scene paintings are used in both art styles; the animals follow the parent setting (artOf).
  import { onDestroy, onMount } from 'svelte';
  import Xochi from '../ui/Xochi.svelte';
  import Icon from '../ui/Icon.svelte';
  import { artOf, boxOf } from '../species/art';
  import { playSfx, sayAll, type Sfx } from '../core/audio.svelte';
  import { lines } from '../core/i18n';
  import storyLines from '../../content/lines/story.json';
  import painted from '../../content/painted.json';
  import ui from '../../content/ui.json';

  let { paused = false, intro, onback }: { paused?: boolean; intro: Promise<boolean>; onback: () => void } = $props();

  type Key = keyof typeof storyLines;
  /** An animal in the picture: where its feet are (scene units 1600 x 1000) and how tall it is. */
  type Actor = { id: string; x: number; y: number; h: number; delay: number };
  type Page = { bg: string; line: Key; sfx?: Sfx; dim?: boolean; actors?: Actor[] };

  const base = import.meta.env.BASE_URL;
  const bg = ui.bg as Record<string, string>;
  const dinoPlace = painted.regions.dinos.place;

  const pages: Page[] = [
    {
      bg: painted.regions.dinos.bg,
      line: 'dinos',
      sfx: 'stomp',
      actors: [
        { id: 'trex', x: dinoPlace.trex.x, y: dinoPlace.trex.y, h: 0, delay: 0 },
        { id: 'triceratops', x: dinoPlace.triceratops.x, y: dinoPlace.triceratops.y, h: 0, delay: 0.4 }
      ]
    },
    { bg: bg['story-meteor'], line: 'stone', sfx: 'whoosh' },
    { bg: bg['story-impact'], line: 'fell', sfx: 'splash' },
    { bg: bg['story-dark'], line: 'dark' },
    { bg: bg['story-dark'], line: 'gone', dim: true },
    { bg: bg['story-dawn'], line: 'birds', sfx: 'chirp' },
    {
      bg: bg['story-today'],
      line: 'today',
      sfx: 'sparkle',
      actors: [
        { id: 'archaeopteryx', x: 640, y: 880, h: 250, delay: 0 },
        { id: 'eisvogel', x: 980, y: 880, h: 240, delay: 2.4 },
        { id: 'kolibri', x: 1270, y: 760, h: 190, delay: 3.8 }
      ]
    }
  ];

  let page = $state(0);
  let done = $state(false);
  let mood = $state<'idle' | 'talk' | 'happy'>('talk');
  let alive = true;
  let run = 0;

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  /** Size of an animal: its own scale in the painted Dino-Zeit scene, or scaled to the asked height. */
  function sizeOf(a: Actor) {
    const box = boxOf(a.id);
    if (a.h) return a.h / box[3];
    const p = dinoPlace[a.id as keyof typeof dinoPlace];
    return p?.scale ?? 1;
  }

  async function tell(from: number) {
    const my = ++run;
    done = false;
    for (let i = from; i < pages.length; i++) {
      if (!alive || my !== run) return;
      page = i;
      const p = pages[i];
      if (p.sfx) void playSfx(p.sfx);
      await wait(900);
      while (alive && my === run) {
        while (paused && alive) await wait(300);
        mood = i === pages.length - 1 ? 'happy' : 'talk';
        if (await sayAll(lines(`story.${p.line}`, storyLines[p.line]))) break;
        if (!paused) return; // stopped from outside (leaving the screen)
      }
      mood = 'idle';
      await wait(1400);
    }
    if (alive && my === run) done = true;
  }

  function again() {
    void playSfx('pop');
    void tell(0);
  }

  onMount(async () => {
    if (!(await intro) || !alive) return;
    void tell(0);
  });

  onDestroy(() => {
    alive = false;
  });
</script>

<div class="story">
  {#key page}
    <div class="pic" class:dim={pages[page].dim}>
      <div class="cam">
      <img src={base + pages[page].bg} alt="" draggable="false" />
      {#if pages[page].actors}
        <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {#each pages[page].actors ?? [] as a (a.id)}
            {@const Art = artOf(a.id)}
            <g transform="translate({a.x} {a.y}) scale({sizeOf(a)})">
              <g class="actor" style="animation-delay: {a.delay}s">
                {#if Art}<Art id={a.id} />{/if}
              </g>
            </g>
          {/each}
        </svg>
      {/if}
      </div>
    </div>
  {/key}

  <div class="dots" aria-hidden="true">
    {#each pages as _, i (i)}
      <span class:on={i <= page}></span>
    {/each}
  </div>

  {#if done}
    <div class="actions">
      <button class="round-btn paper-btn" onclick={again} aria-label="Nochmal / Otra vez"><Icon name="again" emoji="🔁" /></button>
      <button class="round-btn paper-btn" onclick={onback} aria-label="Zurück / Regresar"><Icon name="back" emoji="🏞️" /></button>
    </div>
  {/if}

  <div class="xochi">
    <Xochi {mood} />
  </div>
</div>

<style>
  .story {
    position: fixed;
    inset: 0;
    background: #1d2430;
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
  }
  .pic {
    position: absolute;
    inset: 0;
    animation: fade 1.2s ease-out both;
  }
  .cam,
  .pic img,
  .pic svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  /* a slow camera move, so the still picture feels alive */
  .cam {
    animation: drift 14s ease-out both;
    transform-origin: 50% 60%;
  }
  .pic.dim img {
    filter: brightness(0.92) saturate(0.9);
  }
  .actor {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: rise 0.9s cubic-bezier(0.3, 1.4, 0.5, 1) both;
  }
  .dots {
    position: absolute;
    left: 50%;
    bottom: max(2.5vh, env(safe-area-inset-bottom));
    transform: translateX(-50%);
    display: flex;
    gap: 12px;
  }
  .dots span {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.45);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    transition: background 0.6s;
  }
  .dots span.on {
    background: #ffd34d;
  }
  .actions {
    position: absolute;
    top: max(3vh, var(--safe-top, env(safe-area-inset-top)));
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    gap: 5vw;
  }
  .round-btn {
    display: grid;
    place-items: center;
    padding: 0;
    width: 110px;
    height: 110px;
    border-radius: 50%;
    border: 6px solid #fff;
    background: #ffd34d;
    font-size: 56px;
    box-shadow: 0 6px 0 rgba(0, 0, 0, 0.15);
    animation: deal 0.45s ease-out both;
  }
  .round-btn:active {
    transform: scale(0.93);
  }
  .xochi {
    position: absolute;
    left: max(1vw, env(safe-area-inset-left));
    bottom: 0;
    width: min(20vw, 30vh);
    pointer-events: none;
  }
  @keyframes fade {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes drift {
    from { transform: scale(1.02); }
    to { transform: scale(1.1); }
  }
  @keyframes rise {
    from { transform: translateY(12%) scale(0.6); opacity: 0; }
    to { transform: translateY(0) scale(1); opacity: 1; }
  }
  @keyframes deal {
    from { transform: translateY(40px) scale(0.8); opacity: 0; }
    to { transform: translateY(0) scale(1); opacity: 1; }
  }
</style>
