<script lang="ts">
  // The tech check: is the app installed, ready offline, are the voices there; updates, reset and speech debugging.
  import { settings } from '../../core/settings.svelte';
  import { onMount } from 'svelte';
  import { applyAudioSession, hasExactLocale, playSfx, rawSpeechTest, refreshVoices, sayAll, speechLog, voiceFileCount, voicesFor } from '../../core/audio.svelte';
  import { ui, xochi } from '../../core/i18n';
  import { applyUpdate, pwa } from '../../core/pwa.svelte';
  import { viewportInfo } from '../../core/viewport';
  import { resetProgress } from '../../core/progress.svelte';

  const t = $derived(ui[settings.parentLang]);
  let confirmReset = $state(false);
  let diag = $state({ screen: '', standalone: false, online: true, controlled: false, persisted: false, usage: '' });

  async function runDiag() {
    refreshVoices();
    const nav = navigator as Navigator & { standalone?: boolean };
    diag.screen = viewportInfo();
    diag.standalone = matchMedia('(display-mode: standalone)').matches || nav.standalone === true;
    diag.online = navigator.onLine;
    diag.controlled = !!navigator.serviceWorker?.controller;
    diag.persisted = (await navigator.storage?.persisted?.()) ?? false;
    const est = await navigator.storage?.estimate?.();
    diag.usage = est?.usage != null ? `${(est.usage / 1024 / 1024).toFixed(1)} MB` : '–';
  }

  async function requestPersist() {
    await navigator.storage?.persist?.();
    await runDiag();
  }

  onMount(runDiag);

  function setSession(v: 'auto' | 'playback') {
    settings.audioMode = v;
    applyAudioSession();
  }
</script>

{#if pwa.needRefresh}
  <button class="btn update" onclick={applyUpdate}>⬇ {t.update}</button>
{/if}
<table class="diag">
  <tbody>
    <tr><td>{t.standalone}</td><td>{diag.standalone ? '✅' : '⚠️'} {diag.standalone ? t.yes : t.no}</td></tr>
    <tr><td>{t.offlineReady}</td><td>{diag.controlled || pwa.offlineReady ? '✅' : '⚠️'} {diag.controlled || pwa.offlineReady ? t.yes : t.no}</td></tr>
    <tr><td>{t.online}</td><td>{diag.online ? '🌐 ' + t.yes : '✈️ ' + t.no}</td></tr>
    <tr><td>{t.persisted}</td><td>{diag.persisted ? '✅' : '⚠️'} {diag.persisted ? t.yes : t.no}</td></tr>
    <tr><td>{t.usage}</td><td>{diag.usage}</td></tr>
    <tr><td>{t.voiceFiles}</td><td>{voiceFileCount} {voiceFileCount > 0 ? '✅' : '⚠️'}</td></tr>
    <tr><td>{t.voicesDe}</td><td>{voicesFor('de').length} {voicesFor('de').filter((v) => v.local).length ? '✅' : '⚠️'}</td></tr>
    <tr><td>{t.voicesEs}</td><td>{voicesFor('es').length} {hasExactLocale('es') ? '✅ es-MX' : `⚠️ ${t.withoutMx}`}</td></tr>
    <tr><td>{t.upToDate}</td><td>{__APP_VERSION__}</td></tr>
    <tr><td>{t.screenInfo}</td><td class="small">{diag.screen}</td></tr>
  </tbody>
</table>
{#if pwa.error}<p class="note">⚠️ {pwa.error}</p>{/if}

<div class="btn-row">
  <button class="btn" onclick={runDiag}>↻ {t.refresh}</button>
  <button class="btn" onclick={() => void playSfx('chirp')}>🐦 {t.testSfx}</button>
  <button class="btn" onclick={() => void sayAll([{ key: 'xochi.voiceTest', lang: 'de', text: xochi.voiceTest.de }, { key: 'xochi.voiceTest', lang: 'es', text: xochi.voiceTest.es }])}>🗣 {t.testBoth}</button>
  {#if !diag.persisted}<button class="btn" onclick={requestPersist}>💾 {t.persist}</button>{/if}
  <button
    class="btn"
    onclick={() => {
      if (confirmReset) {
        resetProgress();
        confirmReset = false;
      } else confirmReset = true;
    }}>🧽 {confirmReset ? t.resetConfirm : t.resetProgress}</button
  >
</div>
<h3>🔊 {t.speechDebug}</h3>
<p class="label">{t.audioMode}</p>
<div class="seg">
  <button class:active={settings.audioMode === 'auto'} onclick={() => setSession('auto')}>{t.audioAuto}</button>
  <button class:active={settings.audioMode === 'playback'} onclick={() => setSession('playback')}>{t.audioPlayback}</button>
</div>
<div class="btn-row">
  <button class="btn" onclick={() => rawSpeechTest('de', 'Hallo, das ist ein Test.')}>RAW 🇩🇪</button>
  <button class="btn" onclick={() => rawSpeechTest('es', 'Hola, esto es una prueba.')}>RAW 🇲🇽</button>
  <button class="btn" onclick={() => (speechLog.lines = [])}>🧹 {t.clearLog}</button>
</div>
<p class="hint">{t.speechDebugHint}</p>
<pre class="log">{speechLog.lines.join('\n') || '–'}</pre>

<p class="note">✈️ {t.airplaneHint}</p>
