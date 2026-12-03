<script lang="ts">
  import Splash from './scenes/Splash.svelte';
  import WorldMap from './scenes/WorldMap.svelte';
  import RegionScene from './scenes/RegionScene.svelte';
  import Journal from './scenes/Journal.svelte';
  import FindIt from './games/FindIt.svelte';
  import ParentPanel from './scenes/ParentPanel.svelte';
  import HoldGate from './ui/HoldGate.svelte';
  import { playSfx, sayAll, stopAll, unlockAudio, type Line } from './core/audio.svelte';
  import { lines, xochi } from './core/i18n';
  import { regionById } from './core/content';
  import { progress } from './core/progress.svelte';

  type Screen =
    | { name: 'map' }
    | { name: 'region'; id: string }
    | { name: 'find'; id: string }
    | { name: 'journal'; back: Screen };

  let started = $state(false);
  let parentOpen = $state(false);
  let screen = $state<Screen>({ name: 'map' });
  let intro: Promise<boolean> = $state.raw(Promise.resolve(true));

  const region = $derived(screen.name === 'region' || screen.name === 'find' ? regionById(screen.id) : undefined);
  const foundTotal = $derived(Object.keys(progress.found).length);

  function start() {
    // Both must run synchronously inside the tap, or iOS blocks audio.
    unlockAudio();
    intro = sayAll(lines('xochi.greet', xochi.greet, 'both'));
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
    screen = next;
  }

  function openJournal() {
    void playSfx('pop');
    go({ name: 'journal', back: screen.name === 'journal' ? screen.back : screen }, lines('xochi.journal', xochi.journal));
  }

  function openFind() {
    if (screen.name !== 'region') return;
    void playSfx('pop');
    go({ name: 'find', id: screen.id }, lines('xochi.findIntro', xochi.findIntro));
  }

  function back() {
    void playSfx('pop');
    if (screen.name === 'journal') go(screen.back);
    else if (screen.name === 'find') go({ name: 'region', id: screen.id });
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
      <RegionScene {region} paused={parentOpen} {intro} onfind={openFind} />
    {:else if screen.name === 'find' && region}
      <FindIt {region} paused={parentOpen} {intro} onback={back} />
    {:else if screen.name === 'journal'}
      <Journal start={screen.back.name === 'region' ? screen.back.id : undefined} />
    {/if}
  {/key}

  <div class="nav">
    {#if screen.name !== 'map'}
      <button class="nav-btn" onclick={back} aria-label="Zurück / Regresar">
        {screen.name === 'region' ? '🗺️' : '⬅️'}
      </button>
    {/if}
    {#if screen.name === 'map' || screen.name === 'region'}
      {#key foundTotal}
        <button class="nav-btn journal" class:bump={foundTotal > 0} onclick={openJournal} aria-label="Forschertagebuch / Diario">📖</button>
      {/key}
    {/if}
  </div>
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
  .nav {
    position: fixed;
    top: max(2vh, env(safe-area-inset-top));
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
  .nav-btn:active {
    transform: scale(0.93);
  }
  .journal {
    background: #ffd34d;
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
</style>
