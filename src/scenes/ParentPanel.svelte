<script lang="ts">
  // The parent area: tabs for the species cards, playing, voices, family voices, the tech check and credits.
  import { onMount } from 'svelte';
  import { settings } from '../core/settings.svelte';
  import { ui } from '../core/i18n';
  import { refreshVoices } from '../core/audio.svelte';
  import { isPlayable, regions, speciesOf } from '../core/content';
  import { progress } from '../core/progress.svelte';
  import { session } from '../core/session.svelte';
  import CardTab from './parent/CardTab.svelte';
  import PlayTab from './parent/PlayTab.svelte';
  import VoiceTab from './parent/VoiceTab.svelte';
  import TechTab from './parent/TechTab.svelte';
  import CreditsTab from './parent/CreditsTab.svelte';
  import FamilyTab from './parent/FamilyTab.svelte';
  import './parent/tabs.css';

  let { onclose }: { onclose: () => void } = $props();

  let tab = $state<'card' | 'play' | 'voice' | 'family' | 'tech' | 'credits'>(session.ended ? 'play' : 'card');
  const t = $derived(ui[settings.parentLang]);
  const L = $derived(settings.parentLang);
  // kept here, so the card shows the same animal when she comes back to the tab
  let selId = $state(progress.lastSpecies ?? speciesOf(regions.find(isPlayable)?.id ?? '')[0]?.id ?? 'eisvogel');
  let open = $state<number | null>(0);

  onMount(refreshVoices);
</script>

<div class="backdrop" role="presentation">
  <div class="panel" role="dialog" aria-modal="true" aria-label={t.title}>
    <header>
      <h1>{t.title}</h1>
      <div class="lang-switch">
        <button class:active={L === 'de'} onclick={() => (settings.parentLang = 'de')}>🇩🇪</button>
        <button class:active={L === 'es'} onclick={() => (settings.parentLang = 'es')}>🇲🇽</button>
      </div>
      <button class="close" onclick={onclose}>{t.close} ✕</button>
    </header>

    <nav>
      <button class:active={tab === 'card'} onclick={() => (tab = 'card')}>{t.tabCard}</button>
      <button class:active={tab === 'play'} onclick={() => (tab = 'play')}>{t.tabPlay}</button>
      <button class:active={tab === 'voice'} onclick={() => (tab = 'voice')}>{t.tabVoice}</button>
      <button class:active={tab === 'family'} onclick={() => (tab = 'family')}>{t.tabFamily}</button>
      <button class:active={tab === 'tech'} onclick={() => (tab = 'tech')}>{t.tabTech}</button>
      <button class:active={tab === 'credits'} onclick={() => (tab = 'credits')}>{t.tabCredits}</button>
    </nav>

    <section class="content">
      {#if tab === 'card'}
        <CardTab bind:selId bind:open />
      {:else if tab === 'play'}
        <PlayTab {onclose} />
      {:else if tab === 'voice'}
        <VoiceTab />
      {:else if tab === 'family'}
        <FamilyTab />
      {:else if tab === 'tech'}
        <TechTab />
      {:else if tab === 'credits'}
        <CreditsTab />
      {/if}
    </section>
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    background: rgba(10, 40, 50, 0.45);
    display: grid;
    place-items: center;
    z-index: 100;
    padding: max(16px, var(--safe-top, env(safe-area-inset-top))) max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
  }
  .panel {
    background: #fffdf7;
    color: #22343a;
    width: min(980px, 100%);
    height: 100%;
    max-height: 760px;
    border-radius: 24px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    user-select: text;
    -webkit-user-select: text;
  }
  header {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 16px 20px 8px;
  }
  h1 {
    font-size: 24px;
    margin: 0;
    flex: 1;
  }
  .lang-switch button,
  .close,
  nav button {
    border: 2px solid #cfe3e4;
    background: #fff;
    border-radius: 12px;
    padding: 10px 14px;
    font-size: 17px;
    color: inherit;
    min-height: 44px;
  }
  .lang-switch {
    display: flex;
    gap: 6px;
  }
  .lang-switch button {
    font-size: 22px;
    padding: 4px 10px;
  }
  nav {
    display: flex;
    gap: 8px;
    padding: 0 20px 10px;
    border-bottom: 1px solid #e6eeee;
  }
  .content {
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    padding: 12px 20px 24px;
    flex: 1;
  }
</style>
