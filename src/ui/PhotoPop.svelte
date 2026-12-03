<script lang="ts">
  /**
   * The "this is what it really looks like" moment (spec §12.1): after the drawn animal reacts,
   * its real photo drops in like a Polaroid. Tap it, or wait, and it floats away.
   */
  import type { Species } from '../core/content';

  let { sp, seq, delay = 700 }: { sp: Species | null; seq: number; delay?: number } = $props();

  let shown = $state<Species | null>(null);
  let leaving = $state(false);
  const base = import.meta.env.BASE_URL;

  $effect(() => {
    void seq;
    const next = sp;
    shown = null;
    leaving = false;
    if (!next?.media.photo) return;
    const t1 = setTimeout(() => (shown = next), delay);
    const t2 = setTimeout(close, delay + 6500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  });

  function close() {
    if (!shown) return;
    leaving = true;
    setTimeout(() => (shown = null), 350);
  }
</script>

{#if shown?.media.photo}
  {#key shown.id + seq}
    <button class="polaroid" class:leaving onclick={close} aria-label="{shown.names.de} – Foto">
      <img src={base + shown.media.photo} alt="" draggable="false" />
    </button>
  {/key}
{/if}

<style>
  .polaroid {
    position: fixed;
    top: max(4vh, env(safe-area-inset-top));
    left: 38%;
    width: min(32vh, 28vw);
    padding: 10px 10px 34px;
    background: #fffdf7;
    border: none;
    border-radius: 6px;
    box-shadow: 0 14px 30px rgba(0, 0, 0, 0.28);
    transform: translateX(-50%) rotate(-3deg);
    animation: drop 0.55s cubic-bezier(0.2, 1.4, 0.4, 1);
    z-index: 40;
  }
  .polaroid img {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    object-fit: cover;
    border-radius: 3px;
    background: #e8eef0;
    pointer-events: none;
  }
  .polaroid.leaving {
    animation: away 0.35s ease-in forwards;
  }
  @keyframes drop {
    from { transform: translate(-50%, -120%) rotate(8deg); opacity: 0; }
    to { transform: translateX(-50%) rotate(-3deg); opacity: 1; }
  }
  @keyframes away {
    to { transform: translate(-50%, -30%) rotate(-8deg) scale(0.6); opacity: 0; }
  }
</style>
