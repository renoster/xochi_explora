<script lang="ts">
  // The species card for parents: facts that grow in depth, things to talk about, sources and credits.
  import { settings } from '../../core/settings.svelte';
  import { ui } from '../../core/i18n';
  import { isPlayable, regions, species as allSpecies, speciesOf } from '../../core/content';
  import { progress } from '../../core/progress.svelte';
  import CreditLine from '../../ui/CreditLine.svelte';

  // Crops, crafts and the like (Maya & Azteken): the profile line says where they come from, not how protected they are.
  const ORIGIN = new Set(['crop', 'native', 'craft', 'heritage', 'domestic']);

  let { selId = $bindable(), open = $bindable() }: { selId: string; open: number | null } = $props();

  const base = import.meta.env.BASE_URL;
  const t = $derived(ui[settings.parentLang]);
  const L = $derived(settings.parentLang);
  const species = $derived(allSpecies[selId]);
  const card = $derived(species.parentCard);

  function pick(id: string) {
    selId = id;
    open = 0;
  }
</script>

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
    <dt>{species.status === 'extinct' ? t.era : species.kind === 'body' ? t.body : ORIGIN.has(species.status) ? t.origin : t.status}</dt><dd>{card.profile.status[L]}</dd>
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
