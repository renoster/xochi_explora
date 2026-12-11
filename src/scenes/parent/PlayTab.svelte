<script lang="ts">
  // Playing settings: Together Mode, painted or drawn pictures, puzzle size and the session time.
  import { settings } from '../../core/settings.svelte';
  import { ui } from '../../core/i18n';
  import { restartSession, secondsLeft, session } from '../../core/session.svelte';
  import { SIZES } from '../../games/puzzle';
  import { SEASONS, seasonOf } from '../../core/season';
  import { choicesFor, resetAdapt } from '../../core/adapt.svelte';

  let { onclose }: { onclose: () => void } = $props();

  const t = $derived(ui[settings.parentLang]);
  const L = $derived(settings.parentLang);
  const left = $derived(secondsLeft());
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
</script>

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

<h3>🍂 {t.season}</h3>
<div class="seg">
  <button class:active={settings.season === 'auto'} onclick={() => (settings.season = 'auto')}>{t.seasonAuto} ({t.seasonNames[seasonOf(new Date())]})</button>
  {#each SEASONS as s (s)}
    <button class:active={settings.season === s} onclick={() => (settings.season = s)}>{t.seasonNames[s]}</button>
  {/each}
</div>
<p class="hint">{t.seasonHint}</p>

<h3>🌱 {t.adaptive}</h3>
<div class="seg">
  <button class:active={settings.adaptive} onclick={() => (settings.adaptive = true)}>{t.on}</button>
  <button class:active={!settings.adaptive} onclick={() => (settings.adaptive = false)}>{t.off}</button>
</div>
<p class="hint adapt-now">{t.adaptFind}: {choicesFor('find')} {t.pictures} · {t.adaptSound}: {choicesFor('sound')} {t.pictures}</p>
<button class="btn adapt-reset" onclick={resetAdapt}>↺ {t.adaptReset}</button>
<p class="hint">{t.adaptiveHint}</p>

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
