<script lang="ts">
  /**
   * A species picture on a habitat-coloured card; `hidden` shows a soft silhouette with "?".
   * `photo` flips the card over to the real photo (field journal, spec §9.1).
   */
  import { artOf, frame } from '../species/art';
  import type { Species } from '../core/content';

  let { sp, hidden = false, photo = false }: { sp: Species; hidden?: boolean; photo?: boolean } = $props();
  const base = import.meta.env.BASE_URL;
  const flipped = $derived(photo && !hidden && !!sp.media.photo);
  const Art = $derived(artOf(sp.id));
  const bg: Record<string, string> = {
    space: '#25336a',
    mountain: '#dcebf7',
    sky: '#dcebf7',
    forest: '#e3f1d6',
    moor: '#efe6cf',
    river: '#d6f0f2',
    water: '#d6f0f2',
    sea: '#cfe8f7',
    reef: '#cdeff0',
    jungle: '#dcefd0',
    cenote: '#d4efe9',
    lagoon: '#f6e3e6',
    desert: '#f6e7cc',
    beach: '#f7ecd2',
    coast: '#e8e0d6'
  };
</script>

<div class="sticker" class:hidden class:flipped style="--bg:{bg[sp.habitats[0]] ?? '#f1f8f7'}">
  <div class="face front">
  <svg viewBox={frame(sp.id)} aria-hidden="true">
    <defs>
      <filter id="sil-{sp.id}">
        <feFlood flood-color="#5f8a8f" flood-opacity="0.35" />
        <feComposite in2="SourceAlpha" operator="in" />
      </filter>
    </defs>
    {#if Art}
      <g filter={hidden ? `url(#sil-${sp.id})` : undefined}><Art id={sp.id} /></g>
    {/if}
  </svg>
  {#if hidden}<span class="q">?</span>{/if}
  </div>
  {#if sp.media.photo && !hidden}
    <div class="face back">
      <img src={base + (sp.media.photoThumb ?? sp.media.photo)} alt="" loading="lazy" draggable="false" />
    </div>
  {/if}
</div>

<style>
  .sticker {
    position: relative;
    width: 100%;
    aspect-ratio: 1;
    transform-style: preserve-3d;
    transition: transform 0.5s cubic-bezier(0.3, 1.3, 0.5, 1);
  }
  .sticker.flipped {
    transform: rotateY(180deg);
  }
  .face {
    position: absolute;
    inset: 0;
    border-radius: 22%;
    background: var(--bg);
    box-shadow: inset 0 0 0 5px #fff, 0 6px 14px rgba(0, 0, 0, 0.12);
    display: grid;
    place-items: center;
    overflow: hidden;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
  }
  .back {
    transform: rotateY(180deg);
    background: #fff;
    padding: 5px;
  }
  .back img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 20%;
    pointer-events: none;
  }
  svg {
    width: 88%;
    height: 88%;
  }
  .hidden .face {
    background: #eef3f3;
  }
  .q {
    position: absolute;
    right: 10%;
    top: 6%;
    font-size: min(4vw, 40px);
    font-weight: 800;
    color: #8fb0b4;
  }
  /* painted look (app.css) */
  :global(html.painted) .face {
    border-radius: 18% 22% 20% 24%;
    box-shadow: inset 0 0 0 4px var(--paper-light), 0 0 0 2px var(--ink-soft), 0 6px 14px rgba(74, 52, 40, 0.15);
  }
  :global(html.painted) .hidden .face {
    background: #ece3d0;
  }
  :global(html.painted) feFlood {
    flood-color: #6b5a48;
  }
  :global(html.painted) .q {
    color: var(--ink-soft);
    font-family: var(--serif);
  }
</style>
