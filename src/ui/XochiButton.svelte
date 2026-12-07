<script lang="ts">
  // Xochi in the corner of a screen: tap her and she says it again. Bottom left (fixed) or top right.
  import Xochi from './Xochi.svelte';
  import type { Mood } from '../core/talker.svelte';

  let {
    mood,
    onclick,
    place = 'bottom-left',
    width,
    z
  }: { mood: Mood; onclick: () => void; place?: 'bottom-left' | 'top-right'; width: string; z?: number } = $props();
</script>

<button class="xochi-btn {place}" style:width style:z-index={z} {onclick} aria-label="Xochi">
  <Xochi {mood} />
</button>

<style>
  .xochi-btn {
    border: none;
    background: none;
    padding: 0;
  }
  .xochi-btn:active {
    transform: scale(0.96);
  }
  .bottom-left {
    position: fixed;
    left: max(2vw, env(safe-area-inset-left));
    bottom: max(1vh, env(safe-area-inset-bottom));
  }
  .top-right {
    position: absolute;
    right: max(2vw, env(safe-area-inset-right));
    top: max(1vh, var(--safe-top, env(safe-area-inset-top)));
  }
</style>
