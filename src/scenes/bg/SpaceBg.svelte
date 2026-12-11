<svelte:options namespace="svg" />

<script lang="ts">
  // Weltall (drawn look): deep blue night with stars, a soft Milky Way band and the Sun's glow on the left.
  // The stars come from a fixed formula, so the sky is the same on every visit (and in the layout tests).
  const stars = Array.from({ length: 140 }, (_, i) => {
    const r = (k: number) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
    return { x: r(1) * 1600, y: r(2) * 1000, s: 1 + r(3) * 2.6, o: 0.45 + r(4) * 0.55, tw: r(5) < 0.25 };
  });
</script>

<defs>
  <linearGradient id="sp-sky" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#1b2a5e" />
    <stop offset="0.6" stop-color="#121b44" />
    <stop offset="1" stop-color="#0b1130" />
  </linearGradient>
  <radialGradient id="sp-glow" cx="250" cy="410" r="520" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#ffcf6b" stop-opacity="0.55" />
    <stop offset="0.45" stop-color="#ff9e4a" stop-opacity="0.12" />
    <stop offset="1" stop-color="#ff9e4a" stop-opacity="0" />
  </radialGradient>
  <linearGradient id="sp-milky" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0" stop-color="#b9c7ff" stop-opacity="0" />
    <stop offset="0.5" stop-color="#b9c7ff" stop-opacity="0.18" />
    <stop offset="1" stop-color="#b9c7ff" stop-opacity="0" />
  </linearGradient>
</defs>

<rect width="1600" height="1000" fill="url(#sp-sky)" />
<path d="M0 900 C400 700 900 520 1600 120 L1600 330 C1000 640 500 820 0 1000 Z" fill="url(#sp-milky)" />
<rect width="1600" height="1000" fill="url(#sp-glow)" />
{#each stars as st, i (i)}
  <circle class:tw={st.tw} cx={st.x} cy={st.y} r={st.s} fill="#fff" opacity={st.o} style="animation-delay:{-(i % 7) * 0.6}s" />
{/each}

<style>
  .tw {
    animation: twinkle 3.2s ease-in-out infinite alternate;
  }
  @keyframes twinkle {
    from { opacity: 0.25; }
    to { opacity: 1; }
  }
</style>
