<script lang="ts">
  /**
   * The "this is what it really looks like" moment (spec §12.1): after the drawn animal reacts,
   * its real photo pops up big, in its own shape so the whole animal is visible, over a dimmed scene.
   * A tap anywhere, or waiting, sends it away.
   */
  import type { Species } from '../core/content';

  let { sp, seq, delay = 700 }: { sp: Species | null; seq: number; delay?: number } = $props();

  const SHOW_MS = 8000;
  let shown = $state<Species | null>(null);
  let leaving = $state(false);
  const base = import.meta.env.BASE_URL;

  $effect(() => {
    void seq;
    const next = sp;
    shown = null;
    leaving = false;
    if (!next?.media.photo) return;
    new Image().src = base + next.media.photo; // load during the delay, so it pops in whole
    const t1 = setTimeout(() => (shown = next), delay);
    const t2 = setTimeout(close, delay + SHOW_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  });

  function close() {
    if (!shown || leaving) return;
    leaving = true;
    setTimeout(() => (shown = null), 350);
  }
</script>

{#if shown?.media.photo}
  {#key shown.id + seq}
    <button class="backdrop" class:leaving onclick={close} aria-label="{shown.names.de} – Foto">
      <span class="card">
        <img
          src={base + shown.media.photo}
          alt=""
          draggable="false"
          style="--r: {shown.media.photoSize ? shown.media.photoSize[0] / shown.media.photoSize[1] : 4 / 3}"
        />
      </span>
    </button>
  {/key}
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    display: grid;
    place-items: center;
    padding: max(4vh, var(--safe-top, env(safe-area-inset-top))) 4vw max(4vh, env(safe-area-inset-bottom));
    background: rgba(18, 32, 40, 0.55);
    border: none;
    z-index: 40;
    animation: dim 0.3s ease-out;
  }
  .card {
    display: block;
    padding: 12px;
    background: #fffdf7;
    border-radius: 28px;
    box-shadow: 0 18px 44px rgba(0, 0, 0, 0.35);
    animation: pop 0.5s cubic-bezier(0.2, 1.35, 0.4, 1);
  }
  .card img {
    display: block;
    /* The photo keeps its own shape (--r = width / height) and is as big as fits. */
    width: min(92vw - 24px, (86vh - 24px) * var(--r));
    aspect-ratio: var(--r);
    border-radius: 18px;
    background: #e8eef0;
    pointer-events: none;
  }
  .backdrop.leaving {
    animation: undim 0.35s ease-in forwards;
  }
  .backdrop.leaving .card {
    animation: away 0.35s ease-in forwards;
  }
  @keyframes dim {
    from { background: rgba(18, 32, 40, 0); }
  }
  @keyframes undim {
    to { background: rgba(18, 32, 40, 0); }
  }
  @keyframes pop {
    from { transform: scale(0.4); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }
  @keyframes away {
    to { transform: scale(0.6); opacity: 0; }
  }
</style>
