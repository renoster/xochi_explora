<script lang="ts">
  // "Der Stein aus dem Weltall" (Dino-Zeit): Xochi tells, picture by picture, how the asteroid fell into the sea
  // by Yucatán (Chicxulub), dust hid the sun, the big dinosaurs died out, and small feathered dinosaurs survived:
  // the birds she knows (Eisvogel, Kolibri). Calm on purpose: no fire, nobody in danger, "und irgendwann gab es
  // sie nicht mehr". The pictures turn by themselves; at the end: again or back.
  // "Das Meer ruht sich aus" (Los Cabos): Cabo Pulmo. The reef was fished almost empty, the village stopped
  // fishing (national park since 1995), the small and then the big fish came back: today there is more than five
  // times as much fish (Aburto-Oropeza et al. 2011). Calm too: no nets full of fish.
  // "Der Bartgeier kommt zurück" (Oberbayern): people wrongly blamed it for stealing lambs and hunted it until it was
  // gone from the Alps (early 20th century); bred in zoos, released since 2021 by LBV and Nationalpark Berchtesgaden
  // from a rock niche in the Klausbachtal (Wally and Bavaria first), fed unseen. No hunters shown.
  // "Das Museum unter Wasser" (Cancún): MUSA. Snorkelers and divers wore the natural reef down, so from 2009 on more
  // than 500 statues of pH-neutral cement went onto the sea floor as a new reef to draw visitors away; corals and
  // fish moved in. The finale names only what is true of the sea off Cancún (hawksbills at reefs, whale sharks in
  // summer near Isla Mujeres), not that they visit the statues. Which region tells which: stories.ts.
  // The scene paintings are used in both art styles; the animals follow the parent setting (artOf).
  import { onDestroy, onMount } from 'svelte';
  import Xochi from '../ui/Xochi.svelte';
  import RoundButton from '../ui/RoundButton.svelte';
  import { artOf, boxOf } from '../species/art';
  import { playSfx, sayAll, type Sfx } from '../core/audio.svelte';
  import { lines } from '../core/i18n';
  import storyLines from '../../content/lines/story.json';
  import painted from '../../content/painted.json';
  import ui from '../../content/ui.json';
  import type { StoryId } from './stories';

  let { story = 'asteroid', paused = false, intro, onback }: { story?: StoryId; paused?: boolean; intro: Promise<boolean>; onback: () => void } = $props();

  type Key = keyof typeof storyLines;
  /** An animal in the picture: where its feet are (scene units 1600 x 1000) and how tall it is. */
  type Actor = { id: string; x: number; y: number; h: number; delay: number };
  type Page = { bg: string; line: Key; sfx?: Sfx; dim?: boolean; actors?: Actor[] };

  const base = import.meta.env.BASE_URL;
  const bg = ui.bg as Record<string, string>;
  const dinoPlace = painted.regions.dinos.place;

  const asteroid: Page[] = [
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

  const pulmo: Page[] = [
    { bg: painted.regions.loscabos.bg, line: 'pulmoPlace', sfx: 'splash' },
    { bg: bg['pulmo-full'], line: 'pulmoReef', sfx: 'bubbles' },
    { bg: bg['pulmo-empty'], line: 'pulmoEmpty', dim: true },
    { bg: bg['pulmo-rest'], line: 'pulmoRest', sfx: 'splash' },
    { bg: bg['pulmo-small'], line: 'pulmoSmall', sfx: 'bubbles' },
    { bg: bg['pulmo-big'], line: 'pulmoBig', sfx: 'bubbles' },
    {
      bg: bg['pulmo-today'],
      line: 'pulmoToday',
      sfx: 'sparkle',
      actors: [
        { id: 'kaiserfisch', x: 560, y: 640, h: 170, delay: 0 },
        { id: 'golfina', x: 960, y: 820, h: 190, delay: 2.2 },
        { id: 'mobula', x: 1240, y: 480, h: 170, delay: 3.6 }
      ]
    }
  ];

  // The picture model cannot paint a bearded vulture (it paints songbirds and crows), so the vultures in the sky
  // are the species painting itself, flying over empty mountain pictures.
  const geier: Page[] = [
    { bg: painted.regions.oberbayern.bg, line: 'geierPlace', sfx: 'whoosh' },
    {
      bg: bg['geier-past'],
      line: 'geierPast',
      sfx: 'whoosh',
      actors: [
        { id: 'bartgeier', x: 560, y: 380, h: 220, delay: 0 },
        { id: 'bartgeier', x: 1120, y: 260, h: 150, delay: 1.2 },
        { id: 'bartgeier', x: 1380, y: 420, h: 110, delay: 2.2 }
      ]
    },
    { bg: bg['geier-empty'], line: 'geierEmpty', dim: true },
    { bg: bg['geier-chick'], line: 'geierChick', sfx: 'chirp' },
    {
      bg: bg['geier-niche'],
      line: 'geierNiche',
      actors: [
        { id: 'bartgeier', x: 520, y: 360, h: 170, delay: 0.6 },
        { id: 'bartgeier', x: 860, y: 250, h: 140, delay: 2.4 }
      ]
    },
    {
      bg: bg['geier-fly'],
      line: 'geierFly',
      sfx: 'whoosh',
      actors: [{ id: 'bartgeier', x: 800, y: 420, h: 300, delay: 0 }]
    },
    {
      bg: bg['geier-today'],
      line: 'geierToday',
      sfx: 'sparkle',
      actors: [
        { id: 'murmeltier', x: 520, y: 900, h: 150, delay: 0 },
        { id: 'steinbock', x: 900, y: 900, h: 260, delay: 2.2 },
        { id: 'bartgeier', x: 1250, y: 420, h: 230, delay: 3.6 }
      ]
    }
  ];

  const musa: Page[] = [
    { bg: painted.regions.cancun.bg, line: 'musaPlace', sfx: 'splash' },
    { bg: bg['musa-crowd'], line: 'musaCrowd', sfx: 'splash' },
    { bg: bg['musa-workshop'], line: 'musaWorkshop', sfx: 'brush' },
    { bg: bg['musa-bare'], line: 'musaBare', sfx: 'bubbles' },
    { bg: bg['musa-grow'], line: 'musaGrow', sfx: 'bubbles' },
    { bg: bg['musa-reef'], line: 'musaReef', sfx: 'bubbles' },
    {
      bg: bg['musa-today'],
      line: 'musaToday',
      sfx: 'sparkle',
      actors: [
        { id: 'karettschildkroete', x: 520, y: 600, h: 220, delay: 0 },
        { id: 'walhai', x: 1230, y: 400, h: 280, delay: 2.4 }
      ]
    }
  ];

  // "Die Maya und die Venus" (Weltall): the Maya watched Venus and counted its return (about 584 days); they wrote
  // it in a bark-paper book, the Dresden Codex, which is kept in Dresden today. Ends with Venus as the evening star.
  const venus: Page[] = [
    { bg: painted.regions.cancun.bg, line: 'venusPlace', sfx: 'chirp' },
    { bg: bg['venus-sky'], line: 'venusSky', sfx: 'sparkle' },
    { bg: bg['venus-count'], line: 'venusCount' },
    { bg: bg['venus-book'], line: 'venusBook', sfx: 'brush' },
    { bg: bg['venus-dresden'], line: 'venusDresden' },
    { bg: bg['venus-today'], line: 'venusToday', sfx: 'sparkle' }
  ];

  // "Xólotl und der Axolotl" (Maya & Azteken): the Aztec story (Florentine Codex) of why the axolotl has its name.
  // The Sun stood still and the gods had to go so it could move; only Xólotl did not want to. He hid as a maize
  // plant, then as a maguey (agave), then jumped into the water and became the axolotl. Told gently: nobody dies,
  // and no god is painted (Xólotl is shown as the Xolo dog named after him). Ends in Xochimilco today.
  const xolotl: Page[] = [
    { bg: painted.regions.maya.bg, line: 'xoPlace', sfx: 'chirp' },
    { bg: bg['xolotl-sun'], line: 'xoSun', sfx: 'sparkle' },
    { bg: bg['xolotl-sun'], line: 'xoXolotl', sfx: 'bark', actors: [{ id: 'xolo', x: 900, y: 920, h: 300, delay: 0.3 }] },
    { bg: bg['xolotl-mais'], line: 'xoMais', sfx: 'whoosh', actors: [{ id: 'xolo', x: 1180, y: 960, h: 170, delay: 0.6 }] },
    { bg: bg['xolotl-agave'], line: 'xoAgave', sfx: 'whoosh', actors: [{ id: 'xolo', x: 520, y: 940, h: 190, delay: 0.6 }] },
    { bg: bg['xolotl-lake'], line: 'xoLake', sfx: 'splash' },
    { bg: bg['xolotl-today'], line: 'xoToday', sfx: 'sparkle' }
  ];

  // svelte-ignore state_referenced_locally (a story never changes while it is open)
  const pages: Page[] = { asteroid, pulmo, geier, musa, venus, xolotl }[story];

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
          {#each pages[page].actors ?? [] as a, i (i)}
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
      <RoundButton onclick={again} label="Nochmal / Otra vez" icon="again" emoji="🔁" size={110} />
      <RoundButton onclick={onback} label="Zurück / Regresar" icon="back" emoji="🏞️" size={110} />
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
</style>
