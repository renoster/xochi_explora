<script lang="ts">
  // A region scene: tap to discover every species (spec §8 "Discover"), Xochi hints after idle time.
  import { onDestroy, onMount, untrack, type Component } from 'svelte';
  import XochiButton from '../ui/XochiButton.svelte';
  import Icon from '../ui/Icon.svelte';
  import PhotoPop from '../ui/PhotoPop.svelte';
  import SpeciesActor from '../species/SpeciesActor.svelte';
  import OberbayernBg from './bg/OberbayernBg.svelte';
  import CancunBg from './bg/CancunBg.svelte';
  import LosCabosBg from './bg/LosCabosBg.svelte';
  import DinoBg from './bg/DinoBg.svelte';
  import SpaceBg from './bg/SpaceBg.svelte';
  import MayaBg from './bg/MayaBg.svelte';
  import SpaceOrbits from './bg/SpaceOrbits.svelte';
  import PaintedBg from './bg/PaintedBg.svelte';
  import { paintedRegion } from '../species/painted';
  import { playSfx, sayAll, type Line } from '../core/audio.svelte';
  import { lines, xochi } from '../core/i18n';
  import { species, voicedOf, type Anim, type Region } from '../core/content';
  import { discover, isFound, progress } from '../core/progress.svelte';
  import { praise } from '../core/praise';
  import { showPeek } from '../core/together.svelte';
  import { fossilById } from '../games/fossils';
  import { storyIcon, storyOfRegion } from '../games/stories';
  import { seasonLine, seasonRegion } from '../core/seasonNow.svelte';
  import { artOf, boxOf } from '../species/art';
  import Snow from '../ui/Snow.svelte';

  let {
    region,
    paused = false,
    intro,
    onfind,
    onpuzzle,
    onsound,
    onsort,
    ondig,
    onstory,
    onsize = () => {},
    ondaynight = () => {},
    oncontinents = () => {},
    onmaya = () => {}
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
    /** Weltall: "Wer ist größer?" and the day-and-night globe. */
    onsize?: () => void;
    ondaynight?: () => void;
    oncontinents?: () => void;
    /** Maya & Azteken: the word game, the cacao steps and the pyramid. */
    onmaya?: (game: 'words' | 'cacao' | 'pyramid') => void;
  } = $props();

  const backgrounds: Record<string, Component> = { oberbayern: OberbayernBg, cancun: CancunBg, loscabos: LosCabosBg, dinos: DinoBg, weltall: SpaceBg, maya: MayaBg };
  const space = $derived(region.id === 'weltall');
  const maya = $derived(region.id === 'maya');
  const Bg = $derived(backgrounds[region.id]);
  const painted = $derived(paintedRegion(region.id));

  // Regions with many species have a second screen (species with page: 2), reached with the arrow.
  let page = $state(1);
  const hasPage2 = $derived(region.species.some((p) => p.page === 2));
  const onPage = (p: { page?: number }) => (p.page ?? 1) === page;
  // The season: snow scenes, no butterflies in winter, extras like whale calves (core/season.ts).
  const sr = $derived(seasonRegion(region.id));
  const seasonal = $derived(painted ? { ...painted, bg: sr.bg ?? painted.bg, bg2: sr.bg2 ?? painted.bg2, flyers: sr.noFlyers ? [] : painted.flyers } : undefined);
  const bgPainted = $derived(seasonal && page === 2 && seasonal.bg2 ? { ...seasonal, bg: seasonal.bg2, flyers: [] } : seasonal);
  const extras = $derived((sr.extras ?? []).filter((e) => onPage(e) && (e.kind === 'young' || painted)));
  const hiddenOnOther = $derived(region.species.some((p) => !onPage(p) && !(p.id in progress.found)));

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
  const story = $derived(storyOfRegion[region.id]);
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

  // Hints stay on the screen she is looking at; only when it is done does Xochi point at the arrow
  // (jumping back to page 1 on its own was confusing).
  function showHint() {
    const p = region.species.find((q) => onPage(q) && !isFound(q.id));
    if (paused) return;
    if (!p) {
      if (!nextHidden()) return;
      glowId = null;
      void speak(lines('xochi.otherPage', xochi.otherPage)).then((done) => done && scheduleHint(20000));
      return;
    }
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
    // A season line (the sleeping marmot every time, others every other tap) instead of the usual fact.
    const seasonTap = sr.tap?.[id] && (sr.sleep?.includes(id) || n % 2 === 0) ? seasonLine(sr.tap[id]) : null;
    showPeek(id, n);
    const ls: Line[] = [
      ...(first ? praise() : []),
      ...lines(`${id}.intro`, sp.kid.intro, 'both'),
      // Dinosaurs: the photo is their skeleton in a museum, so Xochi says so the first time.
      ...(first && sp.status === 'extinct' && sp.media.photo ? lines('xochi.skeletonPhoto', xochi.skeletonPhoto) : []),
      ...(seasonTap ?? lines(fact.key, fact))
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
    {#if bgPainted}<PaintedBg painted={bgPainted} />{:else if Bg}<Bg />{/if}
    {#if space}
      {@const at = (id: string) => region.species.find((p) => p.id === id)}
      {@const sun = at('sonne')}
      {#if sun}<SpaceOrbits {sun} earth={at('erde')} />{/if}
    {/if}
    {#each extras as e, i (i)}
      {#if e.kind === 'young'}
        {@const YoungArt = artOf(e.of)}
        {#if YoungArt}
          {@const b = boxOf(e.of)}
          <g class="extra young" transform="translate({e.x} {e.y}) scale({e.flip ? -e.scale : e.scale} {e.scale})" aria-hidden="true">
            <g class="bob" style="transform-origin: {b[0] + b[2] / 2}px {b[1] + b[3] / 2}px"><YoungArt id={e.of} /></g>
          </g>
        {/if}
      {:else}
        <image class="extra" href={import.meta.env.BASE_URL + e.src} x={e.x - e.w / 2} y={e.y - e.h} width={e.w} height={e.h} aria-hidden="true" />
      {/if}
    {/each}
    {#each region.species.filter(onPage) as p (p.id)}
      {#if species[p.id]}
        <SpeciesActor
          sp={species[p.id]}
          at={painted?.place[p.id] ? { ...p, ...painted.place[p.id] } : p}
          glow={glowId === p.id}
          found={p.id in progress.found}
          artId={sr.art?.[p.id]}
          mark={sr.sleep?.includes(p.id) ? 'zzz' : sr.sing?.includes(p.id) ? 'notes' : undefined}
          ontap={(anim) => tap(p.id, anim)}
        />
      {/if}
    {/each}
  </svg>

  {#if sr.snow}<Snow />{/if}

  <PhotoPop sp={photo.id && !paused ? species[photo.id] : null} seq={photo.seq} delay={photo.delay} />

  <XochiButton {mood} onclick={tapXochi} width="min(26vw, 40vh)" />

  {#if hasPage2}
    <button
      class="game-btn paper-btn pager"
      class:ready={hiddenOnOther}
      class:back={page === 2}
      onclick={() => { void playSfx('pop'); page = page === 1 ? 2 : 1; glowId = null; }}
      aria-label={page === 1 ? 'Weiter / Más' : 'Zurück / Atrás'}
    >{page === 1 ? '➡️' : '⬅️'}</button>
  {/if}

  <div class="games">
    <button class="game-btn paper-btn puzzle" onclick={onpuzzle} aria-label="Puzzle / Rompecabezas"><Icon name="puzzle" emoji="🧩" /></button>
    {#if story}
      <button class="game-btn paper-btn story" onclick={onstory} aria-label="Geschichte / Historia"><Icon name={storyIcon[story].name} emoji={storyIcon[story].emoji} /></button>
    {/if}
    {#if canDig}
      <button class="game-btn paper-btn dig" onclick={ondig} aria-label="Ausgraben / Excavar"><Icon name="brush" emoji="🖌️" /></button>
    {/if}
    {#if voicedFound >= 2}
      <button class="game-btn paper-btn sound" onclick={onsound} aria-label="Hörspiel / Juego de sonidos"><Icon name="ear" emoji="👂" /></button>
    {/if}
    {#if space}
      <button class="game-btn paper-btn daynight" onclick={ondaynight} aria-label="Tag und Nacht / Día y noche"><Icon name="globe" emoji="🌍" /></button>
      <button class="game-btn paper-btn continents" onclick={oncontinents} aria-label="Erdteile / Continentes"><Icon name="continents" emoji="🗺️" /></button>
    {/if}
    {#if maya}
      <button class="game-btn paper-btn words" onclick={() => onmaya('words')} aria-label="Wörter von früher / Palabras de antes"><Icon name="avocado" emoji="🥑" /></button>
      <button class="game-btn paper-btn cacao" onclick={() => onmaya('cacao')} aria-label="Vom Kakao zum Getränk / Del cacao a la bebida"><Icon name="cacao" emoji="🍫" /></button>
      <button class="game-btn paper-btn pyramid" onclick={() => onmaya('pyramid')} aria-label="Pyramide bauen / Construir la pirámide"><Icon name="pyramid" emoji="🛕" /></button>
    {/if}
    {#if space && foundCount >= 3}
      <button class="game-btn paper-btn size" onclick={onsize} aria-label="Wer ist größer? / ¿Quién es más grande?"><Icon name="scale" emoji="⚖️" /></button>
    {/if}
    {#if foundCount >= 3 && region.sort !== 'none'}
      <button class="game-btn paper-btn sort" onclick={onsort} aria-label="Wer wohnt wo? / ¿Quién vive dónde?"><Icon name="house" emoji="🏡" /></button>
    {/if}
    {#if foundCount >= 3}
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
  .games {
    position: fixed;
    right: max(2vw, env(safe-area-inset-right));
    top: max(2vh, var(--safe-top, env(safe-area-inset-top)));
    display: flex;
    gap: 14px;
  }
  .extra {
    pointer-events: none;
  }
  .young .bob {
    animation: young-bob 3.2s ease-in-out infinite alternate;
  }
  @keyframes young-bob {
    from { transform: translateY(0); }
    to { transform: translateY(-10px); }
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
  .game-btn.daynight {
    background: #8fb9f0;
  }
  .game-btn.continents {
    background: #a8d69a;
  }
  .game-btn.words {
    background: #b8d98a;
  }
  .game-btn.cacao {
    background: #e2b48a;
  }
  .game-btn.pyramid {
    background: #e6d7a8;
  }
  .game-btn.size {
    background: #f2c48a;
  }
  .pager {
    position: fixed;
    right: max(2vw, env(safe-area-inset-right));
    top: 50%;
    margin-top: -48px;
    background: #fff2c9;
  }
  .pager.back {
    right: auto;
    left: max(2vw, env(safe-area-inset-left));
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
