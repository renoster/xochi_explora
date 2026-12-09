<script lang="ts">
  // Xochi's field journal (spec §9.1): a sticker per species; undiscovered ones are soft silhouettes.
  import Sticker from '../ui/Sticker.svelte';
  import PhotoPop from '../ui/PhotoPop.svelte';
  import { playCall, playSfx, sayAll } from '../core/audio.svelte';
  import { lines, xochi } from '../core/i18n';
  import { isPlayable, regions, speciesOf, type Species } from '../core/content';
  import { discover, progress } from '../core/progress.svelte';
  import { showPeek } from '../core/together.svelte';

  let { start }: { start?: string } = $props();

  const pages = regions.filter(isPlayable);
  let page = $state(pages.find((r) => r.id === start)?.id ?? pages[0]?.id);
  const list = $derived(page ? speciesOf(page) : []);
  let popId = $state<string | null>(null);
  /** Stickers turned over to the real photo (a tap flips back and forth). */
  let flipped = $state<Record<string, boolean>>({});
  /** The big photo: a tap on a sticker that already shows its photo opens it (and turns the sticker back). */
  let big = $state<{ sp: Species | null; seq: number }>({ sp: null, seq: 0 });

  function tap(sp: Species) {
    popId = sp.id;
    setTimeout(() => (popId = null), 600);
    if (!(sp.id in progress.found)) {
      void playSfx('pop');
      void sayAll(lines('xochi.notYet', xochi.notYet));
      return;
    }
    if (sp.media.photo) {
      if (flipped[sp.id]) big = { sp, seq: big.seq + 1 };
      flipped[sp.id] = !flipped[sp.id];
    }
    const { tap: n } = discover(sp.id);
    const fact = sp.facts[n % sp.facts.length];
    showPeek(sp.id, n);
    void playCall(sp);
    void sayAll([...lines(`${sp.id}.intro`, sp.kid.intro, 'both'), ...lines(fact.key, fact)]);
  }
</script>

<div class="journal">
  <div class="book">
    {#if pages.length > 1}
      <nav>
        {#each pages as r (r.id)}
          <button class:active={page === r.id} onclick={() => (page = r.id)}>{r.flag} {r.names.de}</button>
        {/each}
      </nav>
    {/if}
    <div class="grid" style="--cols:{list.length > 12 ? 5 : list.length > 6 ? 4 : 3}; --cell:{list.length > 12 ? 21 : 30}vh">
      {#each list as sp (sp.id)}
        <button class="cell" class:pop={popId === sp.id} onclick={() => tap(sp)} aria-label={sp.names.de}>
          <Sticker {sp} hidden={!(sp.id in progress.found)} photo={!!flipped[sp.id]} />
        </button>
      {/each}
    </div>
  </div>
</div>
<PhotoPop sp={big.sp} seq={big.seq} delay={0} />

<style>
  .journal {
    position: fixed;
    inset: 0;
    background: #c98f5a;
    background-image: radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.12), transparent 50%);
    display: grid;
    place-items: center;
    padding: 2vh 3vw;
  }
  .book {
    width: min(94vw, 150vh);
    height: 94vh;
    background: #fffaf0;
    border-radius: 28px;
    box-shadow: 0 12px 0 #a9744a, 0 20px 40px rgba(0, 0, 0, 0.25);
    padding: 3vh 4vw 3vh;
    padding-top: max(3vh, 96px);
    display: flex;
    flex-direction: column;
    gap: 2vh;
    background-image: linear-gradient(90deg, transparent calc(50% - 2px), #ecdcc4 calc(50% - 2px), #ecdcc4 calc(50% + 2px), transparent calc(50% + 2px));
  }
  nav {
    display: flex;
    gap: 10px;
    justify-content: center;
  }
  nav button {
    border: 3px solid #ecdcc4;
    background: #fff;
    border-radius: 999px;
    padding: 8px 18px;
    font-size: 20px;
    font-weight: 700;
    color: #5a4330;
  }
  nav button.active {
    background: #ffd34d;
    border-color: #ffd34d;
  }
  .grid {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(var(--cols), 1fr);
    gap: 2.5vh 2.5vw;
    align-content: center;
    justify-items: center;
    overflow-y: auto; /* safety net: never lose a sticker below the page edge */
    min-height: 0;
  }
  .cell {
    width: min(100%, var(--cell, 30vh));
    border: none;
    background: none;
    padding: 0;
    transition: transform 0.15s;
  }
  .cell:active {
    transform: scale(0.94) rotate(-2deg);
  }
  .cell.pop {
    animation: pop 0.6s ease-out;
  }
  @keyframes pop {
    0%, 100% { transform: scale(1) rotate(0deg); }
    40% { transform: scale(1.12) rotate(3deg); }
  }
  /* painted look (app.css) */
  :global(html.painted) .journal {
    background: #7a5134 var(--leather-img, none) center / cover no-repeat;
  }
  :global(html.painted) .book {
    background: var(--paper) var(--paper-img, none) center / cover no-repeat;
    border-radius: 10px 14px 12px 16px;
    box-shadow: 0 10px 0 #5e3d26, 0 20px 40px rgba(0, 0, 0, 0.3);
    position: relative;
  }
  :global(html.painted) .book::after {
    content: '';
    position: absolute;
    top: 3%;
    bottom: 3%;
    left: calc(50% - 1px);
    width: 2px;
    background: rgba(74, 52, 40, 0.18);
    box-shadow: 0 0 12px 4px rgba(74, 52, 40, 0.08);
    pointer-events: none;
  }
  :global(html.painted) nav button {
    font-family: var(--serif);
    font-weight: 600;
    background: transparent;
    border: 2px solid var(--ink-soft);
    color: var(--ink);
  }
  :global(html.painted) nav button.active {
    background: rgba(217, 164, 65, 0.35);
    border-color: var(--ink);
  }
</style>
