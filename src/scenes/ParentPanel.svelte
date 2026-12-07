<script lang="ts">
  import { onMount } from 'svelte';
  import { settings, type Lang, type Narration } from '../core/settings.svelte';
  import { ui, xochi } from '../core/i18n';
  import {
    applyAudioSession,
    hasExactLocale,
    playSfx,
    rawSpeechTest,
    refreshVoices,
    sayAll,
    speechLog,
    voiceFileCount,
    voiceState,
    voicesFor
  } from '../core/audio.svelte';
  import { applyUpdate, pwa } from '../core/pwa.svelte';
  import { viewportInfo } from '../core/viewport';
  import { credited, isPlayable, regions, species as allSpecies, speciesOf } from '../core/content';
  import { progress, resetProgress } from '../core/progress.svelte';
  import { restartSession, secondsLeft, session } from '../core/session.svelte';
  import { SIZES } from '../games/puzzle';
  import CreditLine from '../ui/CreditLine.svelte';

  let { onclose }: { onclose: () => void } = $props();

  const base = import.meta.env.BASE_URL;
  let tab = $state<'card' | 'play' | 'voice' | 'tech' | 'credits'>(session.ended ? 'play' : 'card');
  const left = $derived(secondsLeft());
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  let open = $state<number | null>(0);
  const t = $derived(ui[settings.parentLang]);
  const L = $derived(settings.parentLang);
  let selId = $state(progress.lastSpecies ?? speciesOf(regions.find(isPlayable)?.id ?? '')[0]?.id ?? 'eisvogel');
  const species = $derived(allSpecies[selId]);
  const card = $derived(species.parentCard);
  let confirmReset = $state(false);

  function pick(id: string) {
    selId = id;
    open = 0;
  }
  const langs: Lang[] = ['de', 'es'];

  // ---------- tech check ----------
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

  function testVoice(lang: Lang) {
    void sayAll([{ key: 'xochi.voiceTest', lang, text: xochi.voiceTest[lang] }]);
  }

  const narrationOptions: { v: Narration; label: () => string }[] = [
    { v: 'de', label: () => '🇩🇪 Deutsch' },
    { v: 'es', label: () => '🇲🇽 Español' },
    { v: 'both', label: () => `🇩🇪🇲🇽 ${t.both}` }
  ];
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
      <button class:active={tab === 'tech'} onclick={() => (tab = 'tech')}>{t.tabTech}</button>
      <button class:active={tab === 'credits'} onclick={() => (tab = 'credits')}>{t.tabCredits}</button>
    </nav>

    <section class="content">
      {#if tab === 'card'}
        {#each regions.filter(isPlayable) as r (r.id)}
          <div class="chips">
            <span class="chip-region">{r.flag} {r.names[L]}</span>
            {#each speciesOf(r.id) as s (s.id)}
              <button class="chip" class:active={s.id === selId} onclick={() => pick(s.id)}>
                {s.names[L]}{s.id in progress.found ? ' ✓' : ''}
              </button>
            {/each}
          </div>
        {/each}
        <div class="card-head">
          {#if species.media.photo}
            <img class="photo" src={base + (species.media.photoThumb ?? species.media.photo)} alt={species.names[L]} />
          {/if}
          <div>
            <h2>{species.names[L]}</h2>
            <p class="sub">{species.names[L === 'de' ? 'es' : 'de']} · <i>{species.names.sci}</i></p>
          </div>
          <dl class="profile">
            <dt>{t.size}</dt><dd>{card.profile.size[L]}</dd>
            <dt>{species.status === 'extinct' ? t.era : t.status}</dt><dd>{card.profile.status[L]}</dd>
          </dl>
        </div>

        <h3>{t.facts}</h3>
        <ol class="facts">
          {#each card.facts as f, i (f.key)}
            <li class:open={open === i}>
              <button class="hook" onclick={() => (open = open === i ? null : i)}>
                <span class="num">{i + 1}</span>
                <span>{f.hook[L]}</span>
                <span class="chev">{open === i ? '−' : '+'}</span>
              </button>
              {#if open === i}
                <div class="deeper">
                  <p>{f.deeper[L]}</p>
                  {#if f.connection}
                    <p class="conn">🔗 <b>{t.connection}:</b> {f.connection[L]}</p>
                  {/if}
                </div>
              {/if}
            </li>
          {/each}
        </ol>

        <div class="two">
          <div class="box">
            <h3>💬 {t.talk}</h3>
            <ul>
              {#each card.talkPrompts[L] as p (p)}<li>{p}</li>{/each}
            </ul>
          </div>
          <div class="box">
            <h3>🌿 {t.real}</h3>
            <p>{card.realWorld[L]}</p>
          </div>
        </div>
        {#if species.factChecked.sources.length === 0}
          <p class="note">⚠️ {t.unchecked}</p>
        {:else}
          <details class="sources">
            <summary>📚 {t.sources} ({species.factChecked.sources.length})</summary>
            <p class="hint">{t.sourcesNote}</p>
            <ul>
              {#each species.factChecked.sources as s (s.url)}
                <li><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title || s.url}</a></li>
              {/each}
            </ul>
          </details>
        {/if}
        {#if species.media.photoCredit || species.media.callCredit}
          <p class="credits-small">
            {#if species.media.photoCredit}<CreditLine label={t.photo} c={species.media.photoCredit} /><br />{/if}
            {#if species.media.callCredit}<CreditLine label={t.sound} c={species.media.callCredit} />{/if}
          </p>
        {/if}
      {:else if tab === 'play'}
        {#if session.ended}
          <p class="note">🌙 {t.sessionOver}</p>
          <button class="btn update" onclick={() => { restartSession(); onclose(); }}>▶ {t.continuePlay}</button>
        {/if}
        <h3>👪 {t.together}</h3>
        <div class="seg">
          <button class:active={settings.together} onclick={() => (settings.together = true)}>{t.on}</button>
          <button class:active={!settings.together} onclick={() => (settings.together = false)}>{t.off}</button>
        </div>
        <p class="hint">{t.togetherHint}</p>

        <h3>🎨 {t.artStyle}</h3>
        <div class="seg">
          <button class:active={settings.artStyle === 'painted'} onclick={() => (settings.artStyle = 'painted')}>{t.painted}</button>
          <button class:active={settings.artStyle === 'drawn'} onclick={() => (settings.artStyle = 'drawn')}>{t.drawn}</button>
        </div>
        <p class="hint">{t.artStyleHint}</p>

        <h3>🧩 {t.puzzleSize}</h3>
        <div class="seg">
          {#each SIZES as n (n)}
            <button class:active={settings.puzzlePieces === n} onclick={() => (settings.puzzlePieces = n)}>{n}</button>
          {/each}
        </div>

        <h3>⏰ {t.sessionLength}</h3>
        <div class="seg">
          {#each [0, 5, 10, 15, 20, 30] as m (m)}
            <button class:active={settings.sessionMinutes === m} onclick={() => (settings.sessionMinutes = m)}>
              {m === 0 ? t.off : `${m} ${t.minutes}`}
            </button>
          {/each}
        </div>
        {#if left !== null && !session.ended}
          <p class="hint">⏳ {t.left} {fmt(left)}</p>
          <button class="btn" onclick={restartSession}>↻ {t.restartTimer}</button>
        {/if}
      {:else if tab === 'voice'}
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
      {:else if tab === 'tech'}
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
      {:else if tab === 'credits'}
        <p class="hint">{t.creditsHint}</p>
        <ul class="credit-list">
          {#each credited() as s (s.id)}
            <li>
              <b>{s.names[L]}</b> <i>({s.names.sci})</i><br />
              {#if s.media.photoCredit}<CreditLine label={t.photo} c={s.media.photoCredit} /><br />{/if}
              {#if s.media.callCredit}<CreditLine label={t.sound} c={s.media.callCredit} />{/if}
            </li>
          {/each}
        </ul>
        <p class="hint">{t.creditsOwn}</p>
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
  nav button,
  .seg button,
  .btn {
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
  .active {
    background: #2bb5b8 !important;
    border-color: #2bb5b8 !important;
    color: #fff !important;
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
  h2 {
    margin: 4px 0 0;
    font-size: 28px;
  }
  h3 {
    font-size: 17px;
    margin: 18px 0 8px;
    color: #1d8fa3;
  }
  .sub {
    margin: 2px 0 0;
    color: #5c7378;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    margin-bottom: 8px;
  }
  .chip-region {
    font-weight: 700;
    margin-right: 4px;
  }
  .chip {
    border: 2px solid #cfe3e4;
    background: #fff;
    border-radius: 999px;
    padding: 6px 12px;
    font-size: 15px;
    color: inherit;
    min-height: 40px;
  }
  .photo {
    width: 120px;
    height: 120px;
    object-fit: cover;
    border-radius: 14px;
    flex-shrink: 0;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
  }
  .credits-small {
    margin-top: 10px;
  }
  .sources {
    margin-top: 10px;
    font-size: 14px;
  }
  .sources summary {
    cursor: pointer;
    font-weight: 700;
  }
  .sources ul {
    margin: 6px 0 0;
    padding-left: 20px;
    display: grid;
    gap: 4px;
  }
  .sources a {
    color: inherit;
    word-break: break-word;
  }
  .credit-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 12px;
  }
  .credit-list li {
    font-size: 15px;
    line-height: 1.4;
  }
  .card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }
  .profile {
    display: grid;
    grid-template-columns: auto auto;
    gap: 4px 12px;
    margin: 0;
    font-size: 15px;
    background: #f1f8f7;
    padding: 10px 14px;
    border-radius: 12px;
  }
  .profile dt {
    font-weight: 700;
  }
  .profile dd {
    margin: 0;
  }
  .facts {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 8px;
  }
  .facts li {
    border: 2px solid #e3eeee;
    border-radius: 14px;
    background: #fff;
  }
  .facts li.open {
    border-color: #2bb5b8;
  }
  .hook {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 12px;
    text-align: left;
    background: none;
    border: none;
    padding: 12px 14px;
    font-size: 18px;
    font-weight: 700;
    color: inherit;
  }
  .hook span:nth-child(2) {
    flex: 1;
  }
  .num {
    flex: none;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: #ffd34d;
    display: grid;
    place-items: center;
    font-size: 15px;
  }
  .chev {
    font-size: 24px;
    color: #2bb5b8;
  }
  .deeper {
    padding: 0 16px 12px 56px;
    font-size: 16px;
    line-height: 1.45;
  }
  .deeper p {
    margin: 0 0 8px;
  }
  .conn {
    color: #5c7378;
  }
  .two {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .box {
    background: #f1f8f7;
    border-radius: 14px;
    padding: 2px 14px 10px;
    font-size: 16px;
    line-height: 1.4;
  }
  .box ul {
    margin: 0;
    padding-left: 20px;
  }
  .note {
    font-size: 15px;
    color: #8a5a00;
    background: #fff6dc;
    padding: 8px 12px;
    border-radius: 10px;
  }
  .seg {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .voice-row {
    display: flex;
    gap: 8px;
  }
  select {
    flex: 1;
    font-size: 17px;
    padding: 8px;
    border-radius: 12px;
    border: 2px solid #cfe3e4;
    background: #fff;
    min-height: 44px;
  }
  input[type='range'] {
    width: 100%;
  }
  .diag {
    width: 100%;
    border-collapse: collapse;
    font-size: 16px;
  }
  .diag td {
    padding: 8px 6px;
    border-bottom: 1px solid #e6eeee;
  }
  .diag td:last-child {
    text-align: right;
  }
  .btn-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 14px;
  }
  .label {
    font-size: 15px;
    margin: 4px 0 6px;
  }
  .hint {
    font-size: 14px;
    color: #5c7378;
    margin: 8px 0;
  }
  .log {
    background: #22343a;
    color: #d8f3f1;
    font-size: 13px;
    line-height: 1.45;
    padding: 10px 12px;
    border-radius: 10px;
    max-height: 220px;
    overflow-y: auto;
    white-space: pre-wrap;
    user-select: text;
    -webkit-user-select: text;
  }
  .small {
    font-size: 12px;
  }
  .update {
    width: 100%;
    background: #ffd34d;
    border-color: #ffd34d;
    font-weight: 700;
    margin-bottom: 10px;
  }
</style>
