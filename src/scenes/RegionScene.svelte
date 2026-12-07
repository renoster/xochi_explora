<script lang="ts">
  // A region scene: tap to discover every species (spec §8 "Discover"), Xochi hints after idle time.
  import { onDestroy, onMount, untrack, type Component } from 'svelte';
  import Xochi from '../ui/Xochi.svelte';
  import Icon from '../ui/Icon.svelte';
  import PhotoPop from '../ui/PhotoPop.svelte';
  import SpeciesActor from '../species/SpeciesActor.svelte';
  import OberbayernBg from './bg/OberbayernBg.svelte';
  import CancunBg from './bg/CancunBg.svelte';
  import LosCabosBg from './bg/LosCabosBg.svelte';
  import DinoBg from './bg/DinoBg.svelte';
  import PaintedBg from './bg/PaintedBg.svelte';
  import { paintedRegion } from '../species/painted';
  import { playSfx, sayAll, type Line } from '../core/audio.svelte';
  import { lines, xochi } from '../core/i18n';
  import { species, voicedOf, type Anim, type Region } from '../core/content';
  import { discover, isFound, progress } from '../core/progress.svelte';
  import { praise } from '../core/praise';
  import { showPeek } from '../core/together.svelte';
  import { fossilById } from '../games/fossils';

  let {
    region,
    paused = false,
    intro,
    onfind,
    onpuzzle,
    onsound,
    onsort,
    ondig,
    onstory
  }: {
    region: Region;
    paused?: boolean;
    intro: Promise<boolean>;
    onfind: () => void;
    onpuzzle: () => void;
    onsound: () => void;
    onsort: () => void;
    ondig: () => void;
    onstory: () => void;
  } = $props();

  const backgrounds: Record<string, Component> = { oberbayern: OberbayernBg, cancun: CancunBg, loscabos: LosCabosBg, dinos: DinoBg };
  const Bg = $derived(backgrounds[region.id]);
  const painted = $derived(paintedRegion(region.id));

  let glowId = $state<string | null>(null);
  let photo = $state<{ id: string | null; seq: number; delay: number }>({ id: null, seq: 0, delay: 700 });
  let mood = $state<'idle' | 'talk' | 'happy'>('idle');
  let hintTimer: ReturnType<typeof setTimeout> | undefined;
  let alive = true;
  let moodTimer: ReturnType<typeof setTimeout> | undefined;

  const foundCount = $derived(region.species.filter((p) => p.id in progress.found).length);
  const allFound = $derived(foundCount === region.species.length);
  // The sound game needs two animals with a call of their own that she has already met.
  // Dino-Zeit: dig up fossils (games/Dig.svelte) when the region has skeletons.
  const canDig = $derived(region.species.some((p) => fossilById(p.id)));
  const voicedFound = $derived(voicedOf(region.id).filter((s) => s.id in progress.found).length);

  async function speak(ls: Line[], opts: { delay?: number; happyFirst?: boolean } = {}) {
    clearTimeout(moodTimer);
    if (opts.happyFirst) {
      mood = 'happy';
      moodTimer = setTimeout(() => {
        if (mood === 'happy') mood = 'talk';
      }, 1200);
    } else {
      mood = 'talk';
    }
    const completed = await sayAll(ls, { delay: opts.delay });
    if (completed) {
      clearTimeout(moodTimer);
      mood = 'idle';
    }
    return completed;
  }

  const nextHidden = () => region.species.find((p) => !isFound(p.id));

  function showHint() {
    const p = nextHidden();
    if (!p || paused) return;
    const sp = species[p.id];
    glowId = p.id;
    void speak(lines(`${sp.id}.hint`, sp.kid.hint)).then((done) => done && scheduleHint(20000));
  }

  function scheduleHint(ms = 8000) {
    clearTimeout(hintTimer);
    // The arrival speech can end after she already left for a game: no hints from a closed scene.
    if (!alive) return;
    if (!nextHidden()) return;
    hintTimer = setTimeout(showHint, ms);
  }

  function tap(id: string, anim: Anim) {
    clearTimeout(hintTimer);
    glowId = null;
    const sp = species[id];
    const { first, tap: n } = discover(id);
    const fact = sp.facts[n % sp.facts.length];
    showPeek(id, n);
    const ls: Line[] = [
      ...(first ? praise() : []),
      ...lines(`${id}.intro`, sp.kid.intro, 'both'),
      // Dinosaurs: the photo is their skeleton in a museum, so Xochi says so the first time.
      ...(first && sp.status === 'extinct' && sp.media.photo ? lines('xochi.skeletonPhoto', xochi.skeletonPhoto) : []),
      ...lines(fact.key, fact)
    ];
    const completes = first && !nextHidden();
    if (completes && region.lines.allFound) {
      ls.push(...lines(`${region.id}.allFound`, region.lines.allFound), ...lines('xochi.findOffer', xochi.findOffer));
    }
    const delay = anim === 'dive' ? 1500 : anim === 'swoop' ? 1300 : 700;
    photo = { id, seq: photo.seq + 1, delay: delay + 500 };
    void speak(ls, { delay, happyFirst: true }).then((done) => done && scheduleHint(15000));
  }

  function tapXochi() {
    void playSfx('pop');
    if (allFound) {
      void speak(lines('xochi.findOffer', xochi.findOffer));
      return;
    }
    clearTimeout(hintTimer);
    void speak(lines('xochi.search', xochi.search)).then((done) => done && showHint());
  }

  onMount(async () => {
    mood = 'talk';
    const completed = await intro;
    if (completed) mood = 'idle';
    scheduleHint();
  });

  onDestroy(() => {
    alive = false;
    clearTimeout(hintTimer);
    clearTimeout(moodTimer);
  });

  $effect(() => {
    if (paused) {
      clearTimeout(hintTimer);
      clearTimeout(moodTimer);
      mood = 'idle';
    } else {
      untrack(() => scheduleHint());
    }
  });
</script>

<div class="scene-wrap">
  <svg class="scene" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-label={region.names.de}>
    <defs>
      <radialGradient id="shadow">
        <stop offset="0" stop-color="#2d3a22" stop-opacity="0.38" />
        <stop offset="0.6" stop-color="#2d3a22" stop-opacity="0.16" />
        <stop offset="1" stop-color="#2d3a22" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="glow">
        <stop offset="0" stop-color="#fff3a0" stop-opacity="0.95" />
        <stop offset="1" stop-color="#fff3a0" stop-opacity="0" />
      </radialGradient>
    </defs>
    {#if painted}<PaintedBg {painted} />{:else if Bg}<Bg />{/if}
    {#each region.species as p (p.id)}
      {#if species[p.id]}
        <SpeciesActor
          sp={species[p.id]}
          at={painted?.place[p.id] ? { ...p, ...painted.place[p.id] } : p}
          glow={glowId === p.id}
          found={p.id in progress.found}
          ontap={(anim) => tap(p.id, anim)}
        />
      {/if}
    {/each}
  </svg>

  <PhotoPop sp={photo.id && !paused ? species[photo.id] : null} seq={photo.seq} delay={photo.delay} />

  <button class="xochi-btn" onclick={tapXochi} aria-label="Xochi">
    <Xochi {mood} />
  </button>

  <div class="games">
    <button class="game-btn paper-btn puzzle" onclick={onpuzzle} aria-label="Puzzle / Rompecabezas"><Icon name="puzzle" emoji="🧩" /></button>
    {#if canDig}
      <button class="game-btn paper-btn story" onclick={onstory} aria-label="Geschichte / Historia"><Icon name="comet" emoji="☄️" /></button>
      <button class="game-btn paper-btn dig" onclick={ondig} aria-label="Ausgraben / Excavar"><Icon name="brush" emoji="🖌️" /></button>
    {/if}
    {#if voicedFound >= 2}
      <button class="game-btn paper-btn sound" onclick={onsound} aria-label="Hörspiel / Juego de sonidos"><Icon name="ear" emoji="👂" /></button>
    {/if}
    {#if foundCount >= 3}
      <button class="game-btn paper-btn sort" onclick={onsort} aria-label="Wer wohnt wo? / ¿Quién vive dónde?"><Icon name="house" emoji="🏡" /></button>
      <button class="game-btn paper-btn" class:ready={allFound} onclick={onfind} aria-label="Suchspiel / Juego de buscar"><Icon name="lens" emoji="🔍" /></button>
    {/if}
  </div>
</div>

<style>
  .scene-wrap {
    position: fixed;
    inset: 0;
    background: #9fd8f2;
  }
  .scene {
    width: 100%;
    height: 100%;
    display: block;
  }
  .xochi-btn {
    position: fixed;
    left: max(2vw, env(safe-area-inset-left));
    bottom: max(1vh, env(safe-area-inset-bottom));
    width: min(26vw, 40vh);
    border: none;
    background: none;
    padding: 0;
  }
  .xochi-btn:active {
    transform: scale(0.96);
  }
  .games {
    position: fixed;
    right: max(2vw, env(safe-area-inset-right));
    bottom: max(2vh, env(safe-area-inset-bottom));
    display: flex;
    gap: 14px;
  }
  .game-btn {
    width: 96px;
    height: 96px;
    border-radius: 50%;
    border: 5px solid #fff;
    background: #ffd34d;
    font-size: 52px;
    line-height: 1;
    box-shadow: 0 6px 0 rgba(0, 0, 0, 0.15);
    animation: pop-in 0.5s ease-out;
    display: grid;
    place-items: center;
    padding: 0;
  }
  .game-btn.puzzle {
    background: #8fd3a4;
  }
  .game-btn.sound {
    background: #ffb27a;
  }
  .game-btn.sort {
    background: #9fd8f2;
  }
  .game-btn.story {
    background: #b9b3e0;
  }
  .game-btn.dig {
    background: #e9cf98;
  }
  .game-btn.ready {
    animation: pulse 1.6s ease-in-out infinite;
  }
  .game-btn:active {
    transform: scale(0.93);
  }
  @keyframes pop-in {
    from { transform: scale(0); }
    to { transform: scale(1); }
  }
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); }
  }
  /* painted look (app.css): one paper colour for all game buttons */
  :global(html.painted) .game-btn.paper-btn {
    background: radial-gradient(circle at 40% 35%, var(--paper-light), var(--paper) 70%, #e8dcc3);
  }
</style>
