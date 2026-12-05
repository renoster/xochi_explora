<script lang="ts">
  // Xochi the axolotl: painted (docs/ai-art.md) or drawn, as the parents chose under 🎨.
  import { settings } from '../core/settings.svelte';
  import XochiDrawn from './XochiDrawn.svelte';
  import XochiPainted from './XochiPainted.svelte';

  type Mood = 'idle' | 'talk' | 'happy' | 'sleepy';
  let { mood = 'idle' }: { mood?: Mood } = $props();
</script>

{#if settings.artStyle === 'painted'}
  <XochiPainted {mood} />
{:else}
  <XochiDrawn {mood} />
{/if}
