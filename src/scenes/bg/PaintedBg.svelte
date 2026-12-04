<svelte:options namespace="svg" />

<script lang="ts">
  // A painted scene (scene units 1600 x 1000) with its little flyers: painted butterflies that
  // flutter along a looping path, wings beating.
  import type { PaintedRegion } from '../../species/painted';

  let { painted }: { painted: PaintedRegion } = $props();
  const base = import.meta.env.BASE_URL;

  /** A smooth closed path through the points (Catmull-Rom as cubic Béziers), for animateMotion (works in Safari; offset-path on SVG doesn't). */
  function loop(pts: [number, number][]): string {
    const n = pts.length;
    const P = (i: number) => pts[(i + n) % n];
    let d = `M${P(0)[0]} ${P(0)[1]}`;
    for (let i = 0; i < n; i++) {
      const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(0)} ${c1[1].toFixed(0)} ${c2[0].toFixed(0)} ${c2[1].toFixed(0)} ${p2[0]} ${p2[1]}`;
    }
    return d;
  }
</script>

<image href={base + painted.bg} width="1600" height="1000" preserveAspectRatio="xMidYMid slice" />
{#each painted.flyers ?? [] as f, i (i)}
  <g class="flyer" aria-hidden="true">
    <animateMotion path={loop(f.path)} dur="{f.dur}s" begin="-{f.delay ?? 0}s" repeatCount="indefinite" />
    <g class="wings" style="animation-delay: -{i * 0.13}s">
      <image href={base + f.src} x={-f.w / 2} y={-f.w / 2} width={f.w} height={f.w} />
    </g>
  </g>
{/each}

<style>
  .flyer {
    pointer-events: none;
  }
  .wings {
    transform-box: fill-box;
    transform-origin: center;
    animation: beat 0.32s ease-in-out infinite alternate;
  }
  @keyframes beat {
    from { transform: scaleX(1); }
    to { transform: scaleX(0.35); }
  }
</style>
