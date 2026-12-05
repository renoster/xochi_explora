<script lang="ts">
  import Xochi from '../ui/Xochi.svelte';
  import Icon from '../ui/Icon.svelte';

  /** "Tap Xochi to start": the first tap unlocks audio and speech on iOS. */
  let { onstart }: { onstart: () => void } = $props();
</script>

<div class="splash">
  <div class="bubbles" aria-hidden="true">
    {#each [12, 28, 47, 63, 80, 91] as left, i (left)}
      <span style="left:{left}%; animation-delay:{i * 0.9}s; width:{14 + (i % 3) * 10}px; height:{14 + (i % 3) * 10}px"></span>
    {/each}
  </div>

  <button class="start" onclick={onstart} aria-label="Start">
    <div class="ring"><Xochi mood="idle" /></div>
    <div class="tap" aria-hidden="true"><Icon name="hand" emoji="👆" /></div>
  </button>

  <p class="title">Xochi Explora</p>
</div>

<style>
  .splash {
    position: fixed;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: radial-gradient(circle at 50% 40%, #6fe0dc 0%, #2bb5b8 45%, #1d8fa3 100%);
    overflow: hidden;
  }
  .start {
    border: none;
    background: none;
    padding: 0;
    position: relative;
  }
  .ring {
    width: min(46vw, 62vh);
    aspect-ratio: 1;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.22);
    box-shadow: 0 0 0 14px rgba(255, 255, 255, 0.12);
    display: grid;
    place-items: center;
    padding: 6%;
    animation: pulse 2.2s ease-in-out infinite;
  }
  .start:active .ring {
    transform: scale(0.95);
  }
  .tap {
    position: absolute;
    right: 4%;
    bottom: 2%;
    font-size: min(9vw, 12vh);
    width: 1.1em;
    height: 1.1em;
    display: grid;
    animation: tap 1.4s ease-in-out infinite;
  }
  .title {
    margin: 3vh 0 0;
    color: #fff;
    font-size: min(5vw, 7vh);
    font-weight: 800;
    letter-spacing: 0.02em;
    text-shadow: 0 3px 0 rgba(0, 0, 0, 0.12);
  }
  .bubbles span {
    position: absolute;
    bottom: -40px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.35);
    animation: rise 6s linear infinite;
  }
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.04); }
  }
  @keyframes tap {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(-10px, -14px); }
  }
  @keyframes rise {
    from { transform: translateY(0); opacity: 0.9; }
    to { transform: translateY(-110vh); opacity: 0; }
  }
  /* painted look (app.css) */
  :global(html.painted) .splash {
    background: var(--paper) var(--paper-img, none) center / cover no-repeat;
  }
  :global(html.painted) .ring {
    background: radial-gradient(circle at 46% 44%, rgba(159, 200, 196, 0.55), rgba(159, 200, 196, 0.32) 52%, rgba(196, 214, 170, 0.18) 68%, transparent 71%);
    box-shadow: none;
  }
  :global(html.painted) .title {
    color: var(--ink);
    font-family: var(--serif);
    font-style: italic;
    font-weight: 600;
    text-shadow: none;
  }
  :global(html.painted) .bubbles span {
    background: rgba(143, 184, 196, 0.28);
  }
</style>
