<script lang="ts">
  // Gentle snowfall over a winter scene: a few dozen flakes drifting down, never in the way of a tap.
  const flakes = Array.from({ length: 42 }, (_, i) => {
    // fixed pseudo-random numbers, so the snow looks the same every visit (and in the layout tests)
    const r = (k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
    return { left: r(1) * 100, size: 6 + r(2) * 10, dur: 9 + r(3) * 9, delay: -r(4) * 18, drift: (r(5) - 0.5) * 80, y: r(6) * 95 };
  });
</script>

<div class="snow" aria-hidden="true">
  {#each flakes as f, i (i)}
    <i style="left:{f.left}%; width:{f.size}px; height:{f.size}px; animation-duration:{f.dur}s; animation-delay:{f.delay}s; --drift:{f.drift}px; --y:{f.y}%"></i>
  {/each}
</div>

<style>
  .snow {
    position: fixed;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }
  i {
    position: absolute;
    top: -20px;
    border-radius: 50%;
    background: radial-gradient(circle, #fff 0 45%, rgba(255, 255, 255, 0.6) 60%, rgba(255, 255, 255, 0) 72%);
    animation: fall linear infinite;
  }
  @keyframes fall {
    to { transform: translate(var(--drift), 105vh); }
  }
  /* "Reduce motion" on the iPad: the flakes stay still, spread over the picture (not stuck above it) */
  @media (prefers-reduced-motion: reduce) {
    i {
      animation: none !important;
      top: var(--y);
    }
  }
</style>
