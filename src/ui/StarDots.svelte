<script lang="ts">
  // The five stars at the top of a game: one lights up for every round she has finished.
  let { round, total, center = false, off = 'rgba(255, 255, 255, 0.55)' }: { round: number; total: number; center?: boolean; off?: string } = $props();
</script>

<div class="dots" class:center style:--off={off} aria-hidden="true">
  {#each Array(total) as _, i (i)}<i class:on={i < round}>★</i>{/each}
</div>

<style>
  .dots {
    position: absolute;
    top: max(3vh, var(--safe-top, env(safe-area-inset-top)));
    display: flex;
    gap: 10px;
    font-size: 36px;
  }
  .dots.center {
    left: 0;
    right: 0;
    justify-content: center;
  }
  i {
    font-style: normal;
    color: var(--off);
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
    transition: color 0.3s, transform 0.3s;
  }
  i.on {
    color: #ffd34d;
    transform: scale(1.15);
  }
  :global(html.painted) i {
    color: rgba(74, 52, 40, 0.18);
  }
  :global(html.painted) i.on {
    color: var(--ochre);
    text-shadow: none;
  }
</style>
