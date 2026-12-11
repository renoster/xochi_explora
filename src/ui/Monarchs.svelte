<script lang="ts">
  // Autumn on the world map: monarch butterflies fly from the north (top) down towards Mexico (the islands on the left).
  import { settings } from '../core/settings.svelte';
  import { paintedSpecies } from '../species/painted';

  const pic = $derived(settings.artStyle === 'painted' ? paintedSpecies('season-monarch')?.src : undefined);
  // sx/sy: where each butterfly rests when the iPad asks for less motion (between the islands)
  const flock = [
    { x: 52, dur: 14, delay: 0, size: 54, sx: 45, sy: 14 },
    { x: 60, dur: 17, delay: -5, size: 44, sx: 58, sy: 22 },
    { x: 46, dur: 15, delay: -9, size: 48, sx: 34, sy: 48 },
    { x: 66, dur: 19, delay: -2, size: 40, sx: 64, sy: 40 },
    { x: 56, dur: 16, delay: -12, size: 50, sx: 26, sy: 62 },
    { x: 42, dur: 18, delay: -7, size: 42, sx: 31, sy: 78 }
  ];
</script>

<div class="monarchs" aria-hidden="true">
  {#each flock as b, i (i)}
    <div class="fly" style="--sx:{b.sx}%; --sy:{b.sy}%; left:{b.x}%; width:{b.size}px; height:{b.size}px; animation-duration:{b.dur}s; animation-delay:{b.delay}s">
      <div class="wings" style="animation-delay:{-i * 0.11}s">
        {#if pic}
          <img src={import.meta.env.BASE_URL + pic} alt="" draggable="false" />
        {:else}
          <svg viewBox="-50 -40 100 80">
            <g stroke="#2b1d14" stroke-width="3.5" stroke-linejoin="round">
              <path d="M-3 -4 C-20 -38 -48 -36 -46 -14 C-45 0 -24 4 -3 2 Z" fill="#e8812a" />
              <path d="M3 -4 C20 -38 48 -36 46 -14 C45 0 24 4 3 2 Z" fill="#e8812a" />
              <path d="M-3 4 C-22 6 -36 20 -28 32 C-20 40 -8 26 -3 10 Z" fill="#f09a3e" />
              <path d="M3 4 C22 6 36 20 28 32 C20 40 8 26 3 10 Z" fill="#f09a3e" />
            </g>
            <ellipse rx="4" ry="18" fill="#2b1d14" />
          </svg>
        {/if}
      </div>
    </div>
  {/each}
</div>

<style>
  .monarchs {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }
  .fly {
    position: absolute;
    top: -12%;
    animation: south linear infinite;
  }
  /* from the top (north) down and to the left, towards Mexico, with a little swaying */
  @keyframes south {
    0% { transform: translate(0, 0) rotate(-20deg); }
    25% { transform: translate(-8vw, 30vh) rotate(-35deg); }
    50% { transform: translate(-14vw, 55vh) rotate(-15deg); }
    75% { transform: translate(-24vw, 80vh) rotate(-35deg); }
    100% { transform: translate(-30vw, 115vh) rotate(-25deg); }
  }
  .wings {
    width: 100%;
    height: 100%;
    animation: beat 0.3s ease-in-out infinite alternate;
  }
  .wings img,
  .wings svg {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: contain;
  }
  /* "Reduce motion" on the iPad: the flight would end below the screen, so the butterflies rest on the map */
  @media (prefers-reduced-motion: reduce) {
    .fly {
      animation: none !important;
      left: var(--sx) !important;
      top: var(--sy);
      transform: rotate(-20deg);
    }
    .wings {
      animation: none !important;
    }
  }
  @keyframes beat {
    from { transform: scaleX(1); }
    to { transform: scaleX(0.3); }
  }
</style>
