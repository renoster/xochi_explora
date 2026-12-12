<script lang="ts">
  /** Illustrated island for the world map. */
  let { id, sleeping = false }: { id: string; sleeping?: boolean } = $props();
</script>

<svg viewBox="0 0 300 220" class="island" aria-hidden="true">
  <ellipse cx="150" cy="172" rx="146" ry="42" fill="#7fd8d6" opacity="0.8" />
  {#if id === 'oberbayern'}
    <ellipse cx="150" cy="166" rx="128" ry="36" fill="#79b961" />
    <path d="M40 160 L105 52 L160 150 Z" fill="#a3bcd3" />
    <path d="M115 162 L185 28 L262 160 Z" fill="#8fadc7" />
    <path d="M105 52 L90 78 L102 74 L110 84 L120 72 Z M185 28 L166 62 L180 57 L188 70 L200 56 Z" fill="#fff" />
    <ellipse cx="88" cy="176" rx="30" ry="8" fill="#5fb8d0" />
    {#each [[60, 168, 1], [210, 172, 0.9], [238, 166, 1.1], [130, 178, 0.8]] as [x, y, s] (x)}
      <g transform="translate({x} {y}) scale({s})">
        <rect x="-3" y="-6" width="6" height="10" fill="#6b4a2b" />
        <path d="M0 -44 L-16 -20 L16 -20 Z M0 -30 L-20 -4 L20 -4 Z" fill="#3f7f4a" />
      </g>
    {/each}
    <g transform="translate(176 170)">
      <rect x="-10" y="-20" width="20" height="20" fill="#fbf4e4" />
      <rect x="-4" y="-40" width="8" height="20" fill="#fbf4e4" />
      <path d="M0 -54 C-7 -48 -8 -44 -4 -40 L4 -40 C8 -44 7 -48 0 -54 Z" fill="#3f7f4a" />
      <path d="M-12 -20 L0 -28 L12 -20 Z" fill="#b34a35" />
    </g>
  {:else if id === 'cancun'}
    <ellipse cx="150" cy="166" rx="128" ry="34" fill="#f3dfa8" />
    <ellipse cx="150" cy="160" rx="100" ry="24" fill="#7cc66a" />
    <!-- Maya pyramid -->
    <g transform="translate(176 160)">
      <rect x="-48" y="-14" width="96" height="14" fill="#c9b48a" />
      <rect x="-38" y="-28" width="76" height="14" fill="#d6c299" />
      <rect x="-28" y="-42" width="56" height="14" fill="#c9b48a" />
      <rect x="-18" y="-56" width="36" height="14" fill="#d6c299" />
      <rect x="-12" y="-74" width="24" height="18" fill="#bba275" />
      <rect x="-4" y="-68" width="8" height="12" fill="#6b5a3a" />
      <rect x="-6" y="-56" width="12" height="56" fill="#b9a275" opacity="0.6" />
    </g>
    <!-- palms -->
    {#each [[70, 168, 1], [105, 174, 0.8], [250, 170, 0.9]] as [x, y, s] (x)}
      <g transform="translate({x} {y}) scale({s})">
        <path d="M0 0 Q6 -40 -4 -80" stroke="#8a5a32" stroke-width="7" fill="none" stroke-linecap="round" />
        <path d="M-4 -80 q-30 -6 -42 12 M-4 -80 q30 -8 40 10 M-4 -80 q-16 -20 -36 -16 M-4 -80 q14 -22 34 -18" stroke="#2f9a4a" stroke-width="9" fill="none" stroke-linecap="round" />
      </g>
    {/each}
    <!-- coral + turtle -->
    <circle cx="30" cy="186" r="7" fill="#f47a8a" /><circle cx="40" cy="190" r="5" fill="#ff9e6b" />
    <g transform="translate(268 192)">
      <ellipse rx="13" ry="8" fill="#7a5a32" /><circle cx="14" cy="-2" r="5" fill="#8fae6b" />
    </g>
  {:else if id === 'loscabos'}
    <ellipse cx="150" cy="166" rx="128" ry="34" fill="#efcf98" />
    <path d="M40 166 Q80 120 130 150 Q170 110 220 150 L220 170 L40 170 Z" fill="#d9a066" />
    <!-- cardón cactus -->
    <g transform="translate(110 168)" fill="#4f9a55">
      <rect x="-9" y="-104" width="18" height="104" rx="9" />
      <rect x="-34" y="-72" width="14" height="44" rx="7" />
      <rect x="-34" y="-36" width="34" height="12" rx="6" />
      <rect x="20" y="-86" width="14" height="50" rx="7" />
      <rect x="0" y="-46" width="34" height="12" rx="6" />
      <path d="M-3 -96 v80 M3 -96 v80" stroke="#3f8445" stroke-width="2" />
    </g>
    <!-- El Arco -->
    <g transform="translate(248 186)">
      <path d="M-30 0 L-26 -60 Q-6 -82 14 -56 L24 0 L8 0 Q6 -36 -6 -36 Q-14 -34 -14 0 Z" fill="#a88466" />
    </g>
    <!-- whale tail -->
    <g transform="translate(40 190)">
      <path d="M0 0 Q-2 -12 -14 -20 Q-4 -18 0 -12 Q4 -18 14 -20 Q2 -12 0 0 Z" fill="#33536e" />
    </g>
  {:else if id === 'dinos'}
    <ellipse cx="150" cy="166" rx="128" ry="34" fill="#9cc36d" />
    <!-- volcano with steam, a tree fern and a long-necked dino -->
    <path d="M150 160 L205 70 L225 70 L280 160 Z" fill="#8fa3b8" />
    <ellipse cx="222" cy="52" rx="16" ry="10" fill="#fff" /><ellipse cx="236" cy="36" rx="20" ry="11" fill="#fff" />
    <g transform="translate(60 166)">
      <path d="M0 0 Q4 -40 0 -86" stroke="#6b4a2b" stroke-width="7" fill="none" stroke-linecap="round" />
      <path d="M0 -86 q-28 -4 -40 14 M0 -86 q28 -6 38 12 M0 -86 q-14 -20 -32 -18 M0 -86 q12 -22 30 -18" stroke="#3f8f4a" stroke-width="7" fill="none" stroke-linecap="round" />
    </g>
    <g transform="translate(130 168)" fill="#7d9a8e">
      <path d="M-40 -18 Q-10 -40 20 -34 Q34 -60 40 -96 Q44 -104 52 -100 Q54 -92 48 -86 Q44 -50 40 -24 Q36 -8 20 -4 Q-10 -2 -50 -6 Z" />
      <rect x="-30" y="-14" width="10" height="14" /><rect x="16" y="-14" width="10" height="14" />
    </g>
  {:else if id === 'weltall'}
    <!-- a round window into space: stars, a ringed planet and the Earth -->
    <circle cx="150" cy="104" r="96" fill="#16204e" />
    {#each [[90, 50], [212, 64], [120, 150], [228, 140], [170, 30], [70, 110], [190, 176], [150, 92]] as [x, y] (x * 1000 + y)}
      <circle cx={x} cy={y} r="2.4" fill="#fff" />
    {/each}
    <g transform="translate(118 112)">
      <path d="M-62 0 A62 14 0 0 1 62 0" fill="none" stroke="#d8c08a" stroke-width="8" transform="rotate(-14)" />
      <circle r="36" fill="#e8cf96" />
      <rect x="-36" y="-8" width="72" height="9" fill="#d6b475" />
      <path d="M-62 0 A62 14 0 0 0 62 0" fill="none" stroke="#e9d6a6" stroke-width="8" transform="rotate(-14)" />
    </g>
    <circle cx="200" cy="70" r="18" fill="#3d8fd1" />
    <path d="M190 62 q8 -4 12 4 q-4 8 -10 6 Z M204 74 q6 -2 8 4 q-4 6 -8 2 Z" fill="#6fbf5a" />
  {:else if id === 'maya'}
    <!-- Yucatán: the stepped pyramid with its stairs, a maize plant and a cacao tree -->
    <ellipse cx="150" cy="166" rx="128" ry="34" fill="#a9cf73" />
    <ellipse cx="150" cy="160" rx="104" ry="24" fill="#8fbf5a" />
    <g transform="translate(150 162)" stroke="#6b5a3a" stroke-width="2">
      {#each [0, 1, 2, 3, 4, 5, 6, 7, 8] as i (i)}
        <rect x={-60 + i * 5.5} y={-12 - i * 12} width={120 - i * 11} height="12" fill={i % 2 ? '#d6c9a4' : '#c9bb93'} />
      {/each}
      <rect x="-14" y="-130" width="28" height="22" fill="#bfae86" />
      <rect x="-5" y="-122" width="10" height="14" fill="#5a4a33" stroke="none" />
      <rect x="-9" y="-108" width="18" height="108" fill="#d9ccaa" />
    </g>
    <!-- maize -->
    <g transform="translate(58 172)">
      <path d="M0 0 V-74" stroke="#4f8f3a" stroke-width="5" />
      <path d="M0 -20 q-24 -6 -30 -26 M0 -36 q22 -8 26 -30 M0 -52 q-18 -8 -20 -26" stroke="#5fa040" stroke-width="5" fill="none" stroke-linecap="round" />
      <ellipse cx="6" cy="-44" rx="5" ry="12" fill="#e8c24a" />
    </g>
    <!-- cacao tree with pods on the trunk -->
    <g transform="translate(250 172)">
      <rect x="-5" y="-60" width="10" height="60" fill="#7a5232" />
      <ellipse cx="0" cy="-74" rx="30" ry="22" fill="#3f8a45" />
      <ellipse cx="-8" cy="-30" rx="6" ry="10" fill="#e98a2c" /><ellipse cx="9" cy="-44" rx="6" ry="10" fill="#d8b23a" />
    </g>
  {/if}
  {#if sleeping}
    <g class="clouds" fill="#fff">
      <ellipse cx="120" cy="96" rx="70" ry="34" opacity="0.92" />
      <ellipse cx="180" cy="86" rx="64" ry="36" opacity="0.92" />
      <ellipse cx="150" cy="112" rx="96" ry="28" opacity="0.92" />
    </g>
  {/if}
</svg>

<style>
  .island {
    width: 100%;
    height: auto;
    display: block;
    overflow: visible;
  }
  .clouds {
    animation: drift 8s ease-in-out infinite alternate;
  }
  @keyframes drift {
    from { transform: translateX(-6px); }
    to { transform: translateX(6px); }
  }
</style>
