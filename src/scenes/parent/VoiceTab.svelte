<script lang="ts">
  // Voice settings: which language Xochi speaks, the iPad voices as a backup, and the speed.
  import { settings, type Lang, type Narration } from '../../core/settings.svelte';
  import { ui, xochi } from '../../core/i18n';
  import { hasExactLocale, sayAll, voiceState, voicesFor } from '../../core/audio.svelte';

  const t = $derived(ui[settings.parentLang]);
  const L = $derived(settings.parentLang);
  const langs: Lang[] = ['de', 'es'];

  function testVoice(lang: Lang) {
    void sayAll([{ key: 'xochi.voiceTest', lang, text: xochi.voiceTest[lang] }]);
  }

  const narrationOptions: { v: Narration; label: () => string }[] = [
    { v: 'de', label: () => '🇩🇪 Deutsch' },
    { v: 'es', label: () => '🇲🇽 Español' },
    { v: 'both', label: () => `🇩🇪🇲🇽 ${t.both}` }
  ];
</script>

<h3>{t.narration}</h3>
<div class="seg">
  {#each narrationOptions as o (o.v)}
    <button class:active={settings.narration === o.v} onclick={() => (settings.narration = o.v)}>{o.label()}</button>
  {/each}
</div>

{#if settings.narration === 'both'}
  <h3>{t.primary}</h3>
  <div class="seg">
    <button class:active={settings.primary === 'de'} onclick={() => (settings.primary = 'de')}>🇩🇪 Deutsch</button>
    <button class:active={settings.primary === 'es'} onclick={() => (settings.primary = 'es')}>🇲🇽 Español</button>
  </div>
{/if}

<p class="note">🎙 {t.voicesNote}</p>
{#each langs as lang (lang)}
  {@const list = voicesFor(lang)}
  <h3>{lang === 'de' ? t.voiceDe : t.voiceEs}</h3>
  <div class="voice-row">
    <select bind:value={settings.voiceURI[lang]}>
      <option value={null}>{t.auto}{list[0] ? ` – ${list[0].name} (${list[0].lang})` : ''}</option>
      {#each list as v (v.uri)}
        <option value={v.uri}>{v.name} ({v.lang}){v.local ? '' : ` – ${t.network}`}</option>
      {/each}
    </select>
    <button class="btn" onclick={() => testVoice(lang)}>▶ {t.test}</button>
  </div>
  {#if list.length === 0}
    <p class="note">⚠️ {t.noVoice}</p>
  {/if}
  {#if lang === 'es' && voiceState.list.length > 0 && !hasExactLocale('es')}
    <p class="note">⚠️ {t.noMx}</p>
  {/if}
{/each}

<h3>{t.rate}: {settings.rate.toFixed(2)}</h3>
<input type="range" min="0.6" max="1.2" step="0.05" bind:value={settings.rate} />
