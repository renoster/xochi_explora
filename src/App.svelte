<script lang="ts">
  import Splash from './scenes/Splash.svelte';
  import RiverScene from './scenes/RiverScene.svelte';
  import ParentPanel from './scenes/ParentPanel.svelte';
  import HoldGate from './ui/HoldGate.svelte';
  import { sayAll, stopAll, unlockAudio } from './core/audio.svelte';
  import { lines, xochi } from './core/i18n';

  let started = $state(false);
  let parentOpen = $state(false);
  let intro: Promise<boolean> = $state.raw(Promise.resolve(true));

  function start() {
    // Both must run synchronously inside the tap, or iOS blocks audio and speech.
    unlockAudio();
    intro = sayAll(lines('xochi.greet', xochi.greet, 'both'));
    started = true;
  }

  function openParent() {
    stopAll();
    parentOpen = true;
  }
</script>

{#if !started}
  <Splash onstart={start} />
{:else}
  <RiverScene paused={parentOpen} {intro} />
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
