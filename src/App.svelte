<script lang="ts">
  import Splash from './scenes/Splash.svelte';
  import WorldMap from './scenes/WorldMap.svelte';
  import RegionScene from './scenes/RegionScene.svelte';
  import Journal from './scenes/Journal.svelte';
  import { storyOfRegion } from './games/stories';
  import { gameIntro, isGame, type GameName } from './core/games';
  import Goodbye from './scenes/Goodbye.svelte';
  import TogetherCard from './ui/TogetherCard.svelte';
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

  // The games and the parent area load when they are first opened, so the app starts with less code to read
  // (all of it is still kept for offline use by the service worker).
  const games = {
    find: () => import('./games/FindIt.svelte'),
    puzzle: () => import('./games/Puzzle.svelte'),
    sound: () => import('./games/SoundGame.svelte'),
    sort: () => import('./games/SortGame.svelte'),
    dig: () => import('./games/Dig.svelte'),
    story: () => import('./games/Story.svelte'),
    size: () => import('./games/SizeGame.svelte'),
    daynight: () => import('./games/DayNight.svelte'),
    continents: () => import('./games/Continents.svelte'),
    words: () => import('./games/WordGame.svelte'),
    cacao: () => import('./games/CacaoGame.svelte'),
    pyramid: () => import('./games/PyramidGame.svelte')
  } satisfies Record<GameName, () => Promise<unknown>>;
  const parentPanel = () => import('./scenes/ParentPanel.svelte');

  type Screen = { name: 'map' } | { name: 'region' | GameName; id: string } | { name: 'goodbye' } | { name: 'journal'; back: Screen };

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

  const region = $derived('id' in screen ? regionById(screen.id) : undefined);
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

  /** A game button in a region: Xochi's intro starts inside the tap. */
  function openGame(name: GameName) {
    if (screen.name !== 'region' || !region) return;
    void playSfx('pop');
    go({ name, id: screen.id }, gameIntro(name, region));
  }

  function back() {
    void playSfx('pop');
    if (screen.name === 'journal') go(screen.back);
    else if (isGame(screen.name) && 'id' in screen) go({ name: 'region', id: screen.id });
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
      <RegionScene {region} paused={parentOpen} {intro} onopen={openGame} />
    {:else if screen.name === 'find' && region}
      {#await games.find() then { default: FindIt }}<FindIt {region} paused={parentOpen} {intro} onback={back} />{/await}
    {:else if screen.name === 'puzzle' && region}
      {#await games.puzzle() then { default: Puzzle }}<Puzzle {region} paused={parentOpen} {intro} onback={back} />{/await}
    {:else if screen.name === 'sound' && region}
      {#await games.sound() then { default: SoundGame }}<SoundGame {region} paused={parentOpen} {intro} onback={back} />{/await}
    {:else if screen.name === 'sort' && region}
      {#await games.sort() then { default: SortGame }}<SortGame {region} paused={parentOpen} {intro} onback={back} />{/await}
    {:else if screen.name === 'story' && region}
      {#await games.story() then { default: Story }}<Story story={storyOfRegion[region.id]} paused={parentOpen} {intro} onback={back} />{/await}
    {:else if screen.name === 'size' && region}
      {#await games.size() then { default: SizeGame }}<SizeGame {region} paused={parentOpen} {intro} onback={back} />{/await}
    {:else if screen.name === 'daynight' && region}
      {#await games.daynight() then { default: DayNight }}<DayNight paused={parentOpen} {intro} />{/await}
    {:else if screen.name === 'continents' && region}
      {#await games.continents() then { default: Continents }}<Continents paused={parentOpen} {intro} onback={back} />{/await}
    {:else if screen.name === 'words' && region}
      {#await games.words() then { default: WordGame }}<WordGame paused={parentOpen} {intro} onback={back} />{/await}
    {:else if screen.name === 'cacao' && region}
      {#await games.cacao() then { default: CacaoGame }}<CacaoGame paused={parentOpen} {intro} onback={back} />{/await}
    {:else if screen.name === 'pyramid' && region}
      {#await games.pyramid() then { default: PyramidGame }}<PyramidGame paused={parentOpen} {intro} onback={back} />{/await}
    {:else if screen.name === 'dig' && region}
      {#await games.dig() then { default: Dig }}<Dig {region} paused={parentOpen} {intro} onback={back} />{/await}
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
  {#await parentPanel() then { default: ParentPanel }}<ParentPanel onclose={() => (parentOpen = false)} />{/await}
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
