<script lang="ts">
  // Slide-in card for the parent in Together Mode: one hook fact + a question to ask, "more" opens the deeper layer.
  import { species } from '../core/content';
  import { settings } from '../core/settings.svelte';
  import { hidePeek, peek } from '../core/together.svelte';
  import { ui } from '../core/i18n';

  const sp = $derived(peek.id ? species[peek.id] : null);
  const L = $derived(settings.parentLang);
  const fact = $derived(sp ? sp.parentCard.facts[peek.n % sp.parentCard.facts.length] : null);
  const prompts = $derived(sp ? sp.parentCard.talkPrompts[L] : []);
  const prompt = $derived(prompts.length ? prompts[peek.n % prompts.length] : '');
  let more = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  // New card: collapse and auto-hide after a while (stays while expanded).
  $effect(() => {
    void peek.seq;
    more = false;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!more) hidePeek();
    }, 25000);
    return () => clearTimeout(timer);
  });
</script>

{#if sp && fact}
  {#key peek.seq}
    <aside class="card" aria-label={ui[L].tabCard}>
      <button class="close" onclick={hidePeek} aria-label={ui[L].close}>✕</button>
      <div class="name">
        {#if sp.media.photo}<img src={import.meta.env.BASE_URL + (sp.media.photoThumb ?? sp.media.photo)} alt="" />{/if}
        {sp.names[L]}
      </div>
      <button class="hook" onclick={() => (more = !more)}>
        💡 {fact.hook[L]} <span class="more">{more ? '−' : '+'}</span>
      </button>
      {#if more}
        <p class="deeper">{fact.deeper[L]}</p>
        {#if fact.connection}<p class="conn">🔗 {fact.connection[L]}</p>{/if}
      {/if}
      {#if prompt}<p class="ask">💬 {prompt}</p>{/if}
    </aside>
  {/key}
{/if}

<style>
  .card {
    position: fixed;
    top: max(9vh, 70px);
    right: max(2vw, env(safe-area-inset-right));
    width: min(38vw, 440px);
    max-height: 70vh;
    overflow-y: auto;
    z-index: 60;
    background: rgba(255, 253, 247, 0.97);
    color: #22343a;
    border-radius: 18px;
    padding: 12px 16px 10px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    border-left: 6px solid #ffd34d;
    animation: slide 0.4s ease-out;
    user-select: text;
    -webkit-user-select: text;
  }
  .close {
    position: absolute;
    top: 6px;
    right: 6px;
    width: 36px;
    height: 36px;
    border: none;
    background: none;
    font-size: 18px;
    color: #5c7378;
  }
  .name {
    font-size: 14px;
    font-weight: 700;
    color: #1d8fa3;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    padding-right: 30px;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .name img {
    width: 48px;
    height: 48px;
    border-radius: 10px;
    object-fit: cover;
  }
  .hook {
    display: block;
    width: 100%;
    text-align: left;
    border: none;
    background: none;
    padding: 6px 0;
    font-size: 18px;
    font-weight: 700;
    color: inherit;
    line-height: 1.3;
  }
  .more {
    color: #2bb5b8;
    font-size: 22px;
    margin-left: 4px;
  }
  .deeper,
  .conn,
  .ask {
    font-size: 15px;
    line-height: 1.4;
    margin: 4px 0 6px;
  }
  .conn {
    color: #5c7378;
  }
  .ask {
    background: #f1f8f7;
    border-radius: 10px;
    padding: 6px 10px;
  }
  @keyframes slide {
    from { transform: translateX(110%); }
    to { transform: translateX(0); }
  }
  /* painted look (app.css) */
  :global(html.painted) .card {
    background: rgba(251, 247, 238, 0.97);
    color: var(--ink);
    border-left-color: var(--ochre);
  }
</style>
