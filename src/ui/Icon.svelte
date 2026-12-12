<script lang="ts">
  // A button picture: painted (public/art/ui/, from scripts/ui-export.mjs) or a small ink drawing in the
  // painted look, the emoji in the drawn look or when there is no painting of it yet.
  import ui from '../../content/ui.json';
  import { settings } from '../core/settings.svelte';

  let { name, emoji }: { name: string; emoji: string } = $props();
  // pics: the bigger game pictures (Maya word and cacao games), looked up the same way
  const icons = { ...(ui as { pics?: Record<string, string> }).pics, ...(ui.icons as Record<string, string>) };
  const painted = $derived(settings.artStyle === 'painted');
  /** Hand-drawn ink pictures: arrows, the pointing hand and the puzzle piece (SDXL cannot paint those well). */
  const ink: Record<string, string> = {
    puzzle: 'M20 30 H39 C36 22 41 15 48 15 C55 15 60 22 57 30 H76 V47 C84 44 88 50 88 56 C88 62 84 68 76 65 V82 H20 V65 C28 68 33 62 33 56 C33 50 28 44 20 47 Z',
    hand: 'M40 88 C30 82 23 68 21 58 C20 51 27 49 31 55 L36 63 L36 18 C36 10 46 10 46 18 L46 47 C46 40 56 40 56 47 L56 51 C56 44 66 44 66 51 L66 55 C66 48 76 49 76 56 L76 69 C76 80 70 87 61 89 Z',
    back: 'M70 28 C52 20 30 28 24 48 M24 48 L16 34 M24 48 L39 44 M24 48 C30 70 58 80 78 66',
    brush: 'M64 14 L82 32 L50 58 L38 46 Z M38 46 L50 58 C48 72 32 84 14 84 C14 66 26 50 38 46 Z',
    again: 'M74 40 C70 24 50 16 34 24 C20 32 16 52 26 66 C36 80 60 82 72 68 M74 40 L78 24 M74 40 L59 36'
  };
  const fills: Record<string, string> = { hand: 'var(--paper-light)', puzzle: '#b5c79a', brush: '#d9b36a' };
</script>

{#if painted && ink[name]}
  <svg class="icon" viewBox="0 0 96 96" aria-hidden="true">
    <path d={ink[name]} fill={fills[name] ?? 'none'} stroke="var(--ink)" stroke-width={fills[name] ? 5 : 7} stroke-linecap="round" stroke-linejoin="round" />
  </svg>
{:else if painted && icons[name]}
  <img class="icon" src={import.meta.env.BASE_URL + icons[name]} alt="" draggable="false" />
{:else}
  <span class="emoji">{emoji}</span>
{/if}

<style>
  .icon {
    width: 78%;
    height: 78%;
    object-fit: contain;
    display: block;
    margin: auto;
    pointer-events: none;
  }
  .emoji {
    line-height: 1;
  }
</style>
