<svelte:options namespace="svg" />

<script lang="ts" module>
  /** Drawn radius of each body (not to scale: the Sun would not fit, the Moon would be too small to tap). */
  export const planetR: Record<string, number> = {
    sonne: 150, merkur: 34, venus: 46, erde: 52, mond: 32, mars: 40, jupiter: 92, saturn: 62, uranus: 48, neptun: 46
  };
  /** Saturn's rings reach this far to each side. */
  export const SATURN_RING = 140;
  /** Box of each body [x, y, w, h], (0,0) = bottom centre. */
  export function planetBox(id: string): [number, number, number, number] {
    const r = planetR[id];
    if (id === 'saturn') return [-SATURN_RING, -2 * r, 2 * SATURN_RING, 2 * r];
    if (id === 'sonne') return [-r - 24, -2 * r - 24, 2 * r + 48, 2 * r + 24];
    return [-r, -2 * r, 2 * r, 2 * r];
  }
</script>

<script lang="ts">
  // The Sun, the eight planets and the Moon, drawn simply (Weltall, drawn look). One component for all,
  // picked by id. (0,0) = the bottom of the ball, like the animals' feet.
  let { id }: { id: string } = $props();
  const r = $derived(planetR[id] ?? 40);
  const g = $derived(`pl-${id}`);
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);
  /** A crater: [x, y, r] as fractions of the radius. */
  const craters = [[-0.4, -0.3, 0.18], [0.35, -0.45, 0.12], [0.2, 0.3, 0.22], [-0.25, 0.45, 0.1], [0.55, 0.1, 0.1], [-0.6, 0.15, 0.08]];
</script>

<g class="planet" transform="translate(0 {-r})">
  <defs>
    <radialGradient id="{g}-shade" cx="0.35" cy="0.35" r="0.75">
      <stop offset="0" stop-color="#fff" stop-opacity="0.35" />
      <stop offset="0.6" stop-color="#fff" stop-opacity="0" />
      <stop offset="1" stop-color="#0b1330" stop-opacity="0.45" />
    </radialGradient>
    <clipPath id="{g}-clip"><circle {r} /></clipPath>
  </defs>

  {#if id === 'sonne'}
    <g class="rays">
      {#each rays as a (a)}
        <path d="M-14 {-r + 6} L0 {-r - 24} L14 {-r + 6} Z" fill="#ffb631" transform="rotate({a})" />
      {/each}
    </g>
    <circle {r} fill="#ffd23f" />
    <circle r={r * 0.82} fill="#ffe174" />
    <circle {r} fill="none" stroke="#f39a1e" stroke-width="6" />
  {:else if id === 'saturn'}
    <!-- back half of the rings, then the ball, then the front half -->
    <path d="M{-SATURN_RING} 0 A{SATURN_RING} 30 0 0 1 {SATURN_RING} 0" fill="none" stroke="#d8c08a" stroke-width="16" transform="rotate(-14)" />
    <circle {r} fill="#e8cf96" />
    <g clip-path="url(#{g}-clip)">
      <rect x={-r} y={-r * 0.55} width={2 * r} height={r * 0.22} fill="#d6b475" />
      <rect x={-r} y={r * 0.05} width={2 * r} height={r * 0.18} fill="#cfa967" />
      <rect x={-r} y={r * 0.5} width={2 * r} height={r * 0.16} fill="#d6b475" />
    </g>
    <circle {r} fill="url(#{g}-shade)" />
    <path d="M{-SATURN_RING} 0 A{SATURN_RING} 30 0 0 0 {SATURN_RING} 0" fill="none" stroke="#e9d6a6" stroke-width="16" transform="rotate(-14)" />
    <path d="M{-SATURN_RING + 18} 0 A{SATURN_RING - 18} 22 0 0 0 {SATURN_RING - 18} 0" fill="none" stroke="#b99b62" stroke-width="3" transform="rotate(-14)" />
  {:else}
    {@const base = { merkur: '#a9a39b', venus: '#f0d9a0', erde: '#3d8fd1', mond: '#d9d6cf', mars: '#d4643a', jupiter: '#e7c9a0', uranus: '#9fe0e4', neptun: '#3e66d6' }[id] ?? '#ccc'}
    <circle {r} fill={base} />
    <g clip-path="url(#{g}-clip)">
      {#if id === 'merkur' || id === 'mond'}
        {#each craters as [x, y, c] (x)}
          <circle cx={x * r} cy={y * r} r={c * r} fill={id === 'mond' ? '#b9b5ac' : '#8c867e'} />
          <circle cx={x * r + c * r * 0.2} cy={y * r + c * r * 0.2} r={c * r * 0.7} fill={id === 'mond' ? '#c9c5bd' : '#9b958c'} />
        {/each}
      {:else if id === 'venus'}
        <path d="M{-r} {-r * 0.3} C{-r * 0.3} {-r * 0.6} {r * 0.3} {0} {r} {-r * 0.35}" fill="none" stroke="#e2bf75" stroke-width={r * 0.18} />
        <path d="M{-r} {r * 0.35} C{-r * 0.2} {0} {r * 0.4} {r * 0.6} {r} {r * 0.25}" fill="none" stroke="#f7e6bd" stroke-width={r * 0.16} />
      {:else if id === 'erde'}
        <!-- the Americas on the left, Europe and Africa on the right, white clouds -->
        <path d="M{-r * 0.55} {-r * 0.75} C{-r * 0.2} {-r * 0.8} {-r * 0.1} {-r * 0.45} {-r * 0.35} {-r * 0.2} C{-r * 0.5} {0} {-r * 0.25} {r * 0.2} {-r * 0.15} {r * 0.45} C{-r * 0.1} {r * 0.75} {-r * 0.35} {r * 0.85} {-r * 0.45} {r * 0.55} C{-r * 0.55} {r * 0.25} {-r * 0.75} {0} {-r * 0.8} {-r * 0.35} Z" fill="#6fbf5a" />
        <path d="M{r * 0.3} {-r * 0.7} C{r * 0.6} {-r * 0.75} {r * 0.75} {-r * 0.4} {r * 0.55} {-r * 0.25} C{r * 0.8} {-r * 0.05} {r * 0.75} {r * 0.4} {r * 0.5} {r * 0.7} C{r * 0.35} {r * 0.45} {r * 0.2} {r * 0.1} {r * 0.25} {-r * 0.2} C{r * 0.15} {-r * 0.4} {r * 0.15} {-r * 0.6} {r * 0.3} {-r * 0.7} Z" fill="#7fc062" />
        <path d="M{-r} {-r * 0.05} q{r * 0.4} {-r * 0.15} {r * 0.8} 0 M{r * 0.05} {r * 0.25} q{r * 0.4} {-r * 0.12} {r * 0.9} 0" stroke="#fff" stroke-width={r * 0.09} stroke-linecap="round" fill="none" opacity="0.85" />
        <ellipse cx="0" cy={-r * 0.95} rx={r * 0.5} ry={r * 0.14} fill="#fff" />
      {:else if id === 'mars'}
        <path d="M{-r} {r * 0.1} C{-r * 0.4} {-r * 0.2} {0} {r * 0.3} {r} {0} L{r} {r * 0.3} C{r * 0.2} {r * 0.5} {-r * 0.4} {r * 0.2} {-r} {r * 0.4} Z" fill="#a8452a" opacity="0.7" />
        <circle cx={-r * 0.3} cy={-r * 0.35} r={r * 0.16} fill="#b8512f" />
        <ellipse cx="0" cy={-r * 0.95} rx={r * 0.45} ry={r * 0.15} fill="#fff" />
      {:else if id === 'jupiter'}
        {#each [[-0.75, 0.12, '#c99a6b'], [-0.45, 0.14, '#f3e1c4'], [-0.2, 0.16, '#b97b4f'], [0.1, 0.12, '#f3e1c4'], [0.32, 0.16, '#c99a6b'], [0.62, 0.12, '#dcb88f']] as [y, h, c] (y)}
          <rect x={-r} y={Number(y) * r} width={2 * r} height={Number(h) * r} fill={String(c)} />
        {/each}
        <ellipse cx={r * 0.3} cy={r * 0.4} rx={r * 0.22} ry={r * 0.12} fill="#c4502f" />
      {:else if id === 'uranus'}
        <rect x={-r} y={-r * 0.2} width={2 * r} height={r * 0.2} fill="#b6ebee" opacity="0.6" />
      {:else if id === 'neptun'}
        <rect x={-r} y={-r * 0.35} width={2 * r} height={r * 0.16} fill="#5a82e6" />
        <ellipse cx={-r * 0.2} cy={r * 0.15} rx={r * 0.22} ry={r * 0.12} fill="#26429c" />
        <path d="M{-r * 0.1} {r * 0.42} q{r * 0.3} {-r * 0.08} {r * 0.6} 0" stroke="#dfe8ff" stroke-width={r * 0.07} fill="none" stroke-linecap="round" />
      {/if}
    </g>
    <circle {r} fill="url(#{g}-shade)" />
    {#if id === 'uranus'}
      <!-- Uranus lies on its side: its thin rings stand upright -->
      <ellipse rx={r * 0.32} ry={r * 1.15} fill="none" stroke="#d6f4f6" stroke-width="3" transform="rotate(8)" />
    {/if}
  {/if}
</g>

<style>
  .rays {
    animation: spin 40s linear infinite;
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
</style>
