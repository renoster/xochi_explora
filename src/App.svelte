<script lang="ts">
  import Splash from './scenes/Splash.svelte';
  import WorldMap from './scenes/WorldMap.svelte';
  import RegionScene from './scenes/RegionScene.svelte';
  import Journal from './scenes/Journal.svelte';
  import FindIt from './games/FindIt.svelte';
  import Puzzle from './games/Puzzle.svelte';
  import SoundGame from './games/SoundGame.svelte';
  import SortGame from './games/SortGame.svelte';
  import Dig from './games/Dig.svelte';
  import Story from './games/Story.svelte';
  import SizeGame from './games/SizeGame.svelte';
  import DayNight from './games/DayNight.svelte';
  import Continents from './games/Continents.svelte';
  import WordGame from './games/WordGame.svelte';
  import CacaoGame from './games/CacaoGame.svelte';
  import PyramidGame from './games/PyramidGame.svelte';
  import mayaLines from '../content/lines/maya.json';
  import contLines from '../content/lines/continents.json';
  import spaceLines from '../content/lines/space.json';
  import { storyOfRegion } from './games/stories';
  import storyLines from '../content/lines/story.json';
  import Goodbye from './scenes/Goodbye.svelte';
  import TogetherCard from './ui/TogetherCard.svelte';
  import ParentPanel from './scenes/ParentPanel.svelte';
  import HoldGate from './ui/HoldGate.svelte';
  import Icon from './ui/Icon.svelte';
  import ui from '../content/ui.json';
  import { audioBusy, playSfx, sayAll, stopAll, unlockAudio, type Line } from './core/audio.svelte';
  import { settings, type Narration } from './core/settings.svelte';
  import { session } from './core/session.svelte';
  import { hidePeek } from './core/together.svelte';
  import { lines, xochi } from './core/i18n';
  import { regionById } from './core/content';
  import { progress } from './core/progress.svelte';
  import { familyNow, loadRecordings } from './core/family.svelte';
  import { HELLO_KEY } from './core/familyVoices';
  import { seasonNews } from './core/seasonNow.svelte';

  type Screen =
    | { name: 'map' }
    | { name: 'region'; id: string }
    | { name: 'find'; id: string }
    | { name: 'puzzle'; id: string }
    | { name: 'sound'; id: string }
    | { name: 'sort'; id: string }
    | { name: 'dig'; id: string }
    | { name: 'story'; id: string }
    | { name: 'size'; id: string }
    | { name: 'daynight'; id: string }
    | { name: 'continents'; id: string }
    | { name: 'words'; id: string }
    | { name: 'cacao'; id: string }
    | { name: 'pyramid'; id: string }
    | { name: 'goodbye' }
    | { name: 'journal'; back: Screen };

  // The painted look (app.css html.painted): paper, ink and the painted backgrounds as CSS variables.
  $effect(() => {
    const html = document.documentElement;
    html.classList.toggle('painted', settings.artStyle === 'painted');
    // An absolute address: a relative url() inside a CSS variable is resolved against the stylesheet that uses
    // it (assets/index-*.css in the build), not against the page, and would 404 there.
    for (const [k, v] of Object.entries(ui.bg as Record<string, string>))
      html.style.setProperty(`--${k}-img`, `url("${new URL(import.meta.env.BASE_URL + v, document.baseURI).href}")`);
  });

  let started = $state(false);
  let parentOpen = $state(false);
  let screen = $state<Screen>({ name: 'map' });
  let intro: Promise<boolean> = $state.raw(Promise.resolve(true));

  const region = $derived(
    screen.name === 'region' || screen.name === 'find' || screen.name === 'puzzle' || screen.name === 'sound' || screen.name === 'sort' || screen.name === 'dig' || screen.name === 'story' || screen.name === 'size' || screen.name === 'daynight' || screen.name === 'continents' || screen.name === 'words' || screen.name === 'cacao' || screen.name === 'pyramid'
      ? regionById(screen.id) : undefined
  );
  const foundTotal = $derived(Object.keys(progress.found).length);

  // Family voices: into memory before the first tap, so they can play inside it.
  void loadRecordings();

  function start() {
    // Both must run synchronously inside the tap, or iOS blocks audio.
    unlockAudio();
    // After Xochi's greeting a family hello, if someone recorded one (otherwise it is skipped).
    // The season's news on the map (monarchs in autumn), once a season.
    intro = sayAll([...lines('xochi.greet', xochi.greet, 'both'), ...seasonNews('map'), ...lines(HELLO_KEY, { de: '', es: '' }, 'both')]);
    started = true;
  }

  /** Switch screens. `speech` starts right away (inside the tap) and is handed to the next screen. */
  function go(next: Screen, speech?: Line[] | Promise<boolean>) {
    if (speech instanceof Promise) intro = speech;
    else if (speech) intro = sayAll(speech);
    else {
      stopAll();
      intro = Promise.resolve(true);
    }
    hidePeek();
    screen = next;
  }

  // ---------- session timer (spec §15) ----------
  $effect(() => {
    if (!started) return;
    const id = setInterval(() => {
      if (parentOpen || session.ended) return;
      session.elapsed++;
      const limit = settings.sessionMinutes * 60;
      if (!limit) return;
      // Wait for a quiet moment so Xochi never cuts herself off.
      if (!session.warned && session.elapsed >= limit - 60 && !audioBusy()) {
        session.warned = true;
        void sayAll(lines('xochi.soonSleep', xochi.soonSleep));
      } else if (session.elapsed >= limit && !audioBusy()) {
        session.ended = true;
        go({ name: 'goodbye' });
      }
    }, 1000);
    return () => clearInterval(id);
  });

  // Parent pressed "continue" in the parent area.
  $effect(() => {
    if (!session.ended && screen.name === 'goodbye') screen = { name: 'map' };
  });

  const narrations: Narration[] = ['de', 'es', 'both'];
  const flag: Record<Narration, string> = { de: '🇩🇪', es: '🇲🇽', both: '🇩🇪🇲🇽' };
  function cycleNarration() {
    settings.narration = narrations[(narrations.indexOf(settings.narration) + 1) % narrations.length];
    void sayAll(lines('xochi.voiceTest', xochi.voiceTest, 'both'));
  }

  function openJournal() {
    void playSfx('pop');
    go({ name: 'journal', back: screen.name === 'journal' ? screen.back : screen }, lines('xochi.journal', xochi.journal));
  }

  function openPuzzle() {
    if (screen.name !== 'region') return;
    void playSfx('pop');
    go({ name: 'puzzle', id: screen.id }, lines('xochi.puzzleIntro', xochi.puzzleIntro));
  }

  function openFind() {
    if (screen.name !== 'region') return;
    void playSfx('pop');
    go({ name: 'find', id: screen.id }, lines('xochi.findIntro', xochi.findIntro));
  }

  function openSound() {
    if (screen.name !== 'region') return;
    void playSfx('pop');
    go({ name: 'sound', id: screen.id }, lines('xochi.soundIntro', xochi.soundIntro));
  }

  function openSort() {
    if (screen.name !== 'region') return;
    void playSfx('pop');
    const diet = regionById(screen.id)?.sort === 'diet';
    go({ name: 'sort', id: screen.id }, diet ? lines('xochi.sortIntroDiet', xochi.sortIntroDiet) : lines('xochi.sortIntro', xochi.sortIntro));
  }

  function openDig() {
    if (screen.name !== 'region') return;
    void playSfx('pop');
    go({ name: 'dig', id: screen.id }, lines('xochi.digIntro', xochi.digIntro));
  }

  function openStory() {
    if (screen.name !== 'region') return;
    void playSfx('pop');
    go({ name: 'story', id: screen.id }, lines('story.intro', storyLines.intro));
  }

  function openSize() {
    if (screen.name !== 'region') return;
    void playSfx('pop');
    go({ name: 'size', id: screen.id }, lines('space.sizeIntro', spaceLines.sizeIntro));
  }

  function openDayNight() {
    if (screen.name !== 'region') return;
    void playSfx('pop');
    go({ name: 'daynight', id: screen.id }, lines('space.dnIntro', spaceLines.dnIntro));
  }

  function openContinents() {
    if (screen.name !== 'region') return;
    void playSfx('pop');
    go({ name: 'continents', id: screen.id }, lines('continents.intro', contLines.intro));
  }

  // Maya & Azteken: "Wörter von früher", "Vom Kakao zum Getränk", "Pyramide bauen".
  function openMaya(name: 'words' | 'cacao' | 'pyramid') {
    if (screen.name !== 'region') return;
    void playSfx('pop');
    const id = screen.id;
    if (name === 'words') go({ name: 'words', id }, lines('maya.wordIntro', mayaLines.wordIntro));
    else if (name === 'cacao') go({ name: 'cacao', id }, lines('maya.cacaoIntro', mayaLines.cacaoIntro));
    else go({ name: 'pyramid', id }, lines('maya.pyIntro', mayaLines.pyIntro));
  }

  function back() {
    void playSfx('pop');
    if (screen.name === 'journal') go(screen.back);
    else if (screen.name === 'find' || screen.name === 'puzzle' || screen.name === 'sound' || screen.name === 'sort' || screen.name === 'dig' || screen.name === 'story' || screen.name === 'size' || screen.name === 'daynight' || screen.name === 'continents' || screen.name === 'words' || screen.name === 'cacao' || screen.name === 'pyramid') go({ name: 'region', id: screen.id });
    else go({ name: 'map' });
  }

  function openParent() {
    stopAll();
    parentOpen = true;
  }
</script>

{#if !started}
  <Splash onstart={start} />
{:else}
  {#key screen}
    {#if screen.name === 'map'}
      <WorldMap paused={parentOpen} {intro} onpick={(id, p) => go({ name: 'region', id }, p)} />
    {:else if screen.name === 'region' && region}
      <RegionScene {region} paused={parentOpen} {intro} onfind={openFind} onpuzzle={openPuzzle} onsound={openSound} onsort={openSort} ondig={openDig} onstory={openStory} onsize={openSize} ondaynight={openDayNight} oncontinents={openContinents} onmaya={openMaya} />
    {:else if screen.name === 'find' && region}
      <FindIt {region} paused={parentOpen} {intro} onback={back} />
    {:else if screen.name === 'puzzle' && region}
      <Puzzle {region} paused={parentOpen} {intro} onback={back} />
    {:else if screen.name === 'sound' && region}
      <SoundGame {region} paused={parentOpen} {intro} onback={back} />
    {:else if screen.name === 'sort' && region}
      <SortGame {region} paused={parentOpen} {intro} onback={back} />
    {:else if screen.name === 'story' && region}
      <Story story={storyOfRegion[region.id]} paused={parentOpen} {intro} onback={back} />
    {:else if screen.name === 'size' && region}
      <SizeGame {region} paused={parentOpen} {intro} onback={back} />
    {:else if screen.name === 'daynight' && region}
      <DayNight paused={parentOpen} {intro} />
    {:else if screen.name === 'continents' && region}
      <Continents paused={parentOpen} {intro} onback={back} />
    {:else if screen.name === 'words' && region}
      <WordGame paused={parentOpen} {intro} onback={back} />
    {:else if screen.name === 'cacao' && region}
      <CacaoGame paused={parentOpen} {intro} onback={back} />
    {:else if screen.name === 'pyramid' && region}
      <PyramidGame paused={parentOpen} {intro} onback={back} />
    {:else if screen.name === 'dig' && region}
      <Dig {region} paused={parentOpen} {intro} onback={back} />
    {:else if screen.name === 'goodbye'}
      <Goodbye />
    {:else if screen.name === 'journal'}
      <Journal start={screen.back.name === 'region' ? screen.back.id : undefined} />
    {/if}
  {/key}

  {#if screen.name !== 'goodbye'}
  <div class="nav">
    {#if screen.name !== 'map'}
      <button class="nav-btn paper-btn" onclick={back} aria-label="Zurück / Regresar">
        {#if screen.name === 'region'}<Icon name="map" emoji="🗺️" />{:else}<Icon name="back" emoji="⬅️" />{/if}
      </button>
    {/if}
    {#if screen.name === 'map' || screen.name === 'region'}
      {#key foundTotal}
        <button class="nav-btn paper-btn journal" class:bump={foundTotal > 0} onclick={openJournal} aria-label="Forschertagebuch / Diario"><Icon name="book" emoji="📖" /></button>
      {/key}
    {/if}
    {#if settings.together}
      <button class="nav-btn paper-btn lang" onclick={cycleNarration} aria-label="Sprache / Idioma">{flag[settings.narration]}</button>
    {/if}
  </div>
  {/if}
  <TogetherCard />
{/if}

{#if familyNow.who}
  <div class="family-who" aria-live="polite">💛 {familyNow.who}</div>
{/if}

{#if !parentOpen}
  <HoldGate onopen={openParent} />
{/if}

{#if parentOpen}
  <ParentPanel onclose={() => (parentOpen = false)} />
{/if}

<div class="rotate" aria-hidden="true">
  <div class="phone">📱</div>
  <div class="arrow">↻</div>
</div>

<style>
  .family-who {
    position: fixed;
    top: max(2vh, var(--safe-top, env(safe-area-inset-top)));
    left: 50%;
    transform: translateX(-50%);
    padding: 10px 22px;
    border-radius: 999px;
    background: rgba(255, 253, 247, 0.92);
    border: 4px solid #fff;
    box-shadow: 0 5px 0 rgba(0, 0, 0, 0.12);
    font-size: 30px;
    font-weight: 800;
    color: #6a4a38;
    z-index: 60;
    pointer-events: none;
    animation: who-in 0.35s ease-out;
  }
  @keyframes who-in {
    from { transform: translateX(-50%) scale(0.6); opacity: 0; }
  }
  .nav {
    position: fixed;
    top: max(2vh, var(--safe-top, env(safe-area-inset-top)));
    left: max(2vw, env(safe-area-inset-left));
    display: flex;
    gap: 16px;
    z-index: 50;
  }
  .nav-btn {
    width: 88px;
    height: 88px;
    border-radius: 50%;
    border: 5px solid #fff;
    background: rgba(255, 255, 255, 0.75);
    font-size: 46px;
    line-height: 1;
    box-shadow: 0 5px 0 rgba(0, 0, 0, 0.12);
  }
  .nav-btn {
    display: grid;
    place-items: center;
    padding: 0;
  }
  .nav-btn:active {
    transform: scale(0.93);
  }
  .journal {
    background: #ffd34d;
  }
  .lang {
    width: auto;
    min-width: 88px;
    padding: 0 12px;
    border-radius: 44px;
    font-size: 38px;
  }
  .bump {
    animation: bump 0.7s ease-out;
  }
  @keyframes bump {
    0%, 100% { transform: scale(1); }
    40% { transform: scale(1.25) rotate(-6deg); }
  }
  .rotate {
    display: none;
  }
  /* The game is landscape-only (spec §11). iOS ignores the manifest orientation, so ask to rotate. */
  @media (orientation: portrait) {
    .rotate {
      position: fixed;
      inset: 0;
      z-index: 200;
      background: #2bb5b8;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 24px;
      font-size: 96px;
      color: #fff;
    }
    .phone {
      animation: turn 2s ease-in-out infinite;
    }
  }
  @keyframes turn {
    0%, 30% { transform: rotate(0deg); }
    60%, 100% { transform: rotate(-90deg); }
  }
  /* painted look (app.css) */
  @media (orientation: portrait) {
    :global(html.painted) .rotate {
      background: var(--paper) var(--paper-img, none) center / cover no-repeat;
      color: var(--ink);
    }
  }
</style>
