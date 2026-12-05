<script lang="ts">
  /**
   * Parental gate (spec §11): hold the corner button for 3 seconds.
   * A short tap does nothing, so a 3-year-old won't open settings by accident.
   */
  let { onopen, holdMs = 3000 }: { onopen: () => void; holdMs?: number } = $props();

  let progress = $state(0);
  let raf = 0;
  let startAt = 0;

  function tick(now: number) {
    progress = Math.min(1, (now - startAt) / holdMs);
    if (progress >= 1) {
      cancel();
      onopen();
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  function start(e: PointerEvent) {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    startAt = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  }

  function cancel() {
    cancelAnimationFrame(raf);
    progress = 0;
  }
</script>

<button
  class="gate"
  aria-label="Elternbereich / Área de papás (3 Sekunden halten)"
  style="--p: {progress}"
  onpointerdown={start}
  onpointerup={cancel}
  onpointercancel={cancel}
  oncontextmenu={(e) => e.preventDefault()}
>
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Zm7.4-2.5a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.4-2.5 1a7.4 7.4 0 0 0-1.7-1L14.9 3h-4l-.4 2.6c-.6.3-1.2.6-1.7 1l-2.5-1-2 3.4L6.4 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.4 2.5-1c.5.4 1.1.7 1.7 1l.4 2.6h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.4-2.1-1.6Z"
      fill="currentColor"
    />
  </svg>
</button>

<style>
  .gate {
    position: fixed;
    top: max(10px, var(--safe-top, env(safe-area-inset-top)));
    right: max(10px, env(safe-area-inset-right));
    width: 52px;
    height: 52px;
    border-radius: 50%;
    border: none;
    padding: 12px;
    color: rgba(255, 255, 255, 0.9);
    background:
      conic-gradient(#ffd34d calc(var(--p) * 360deg), rgba(0, 0, 0, 0.18) 0) border-box;
    z-index: 50;
    touch-action: none;
  }
  .gate::before {
    content: '';
    position: absolute;
    inset: 5px;
    border-radius: 50%;
    background: rgba(29, 143, 163, 0.75);
    z-index: -1;
  }
  .gate svg {
    width: 100%;
    height: 100%;
    position: relative;
  }
  /* painted look: an ink gear on a paper disc, the hold ring fills ochre */
  :global(html.painted) .gate {
    color: var(--ink-soft);
    background: conic-gradient(var(--ochre) calc(var(--p) * 360deg), rgba(74, 52, 40, 0.25) 0) border-box;
  }
  :global(html.painted) .gate::before {
    background: var(--paper-light);
  }
</style>
