<script module lang="ts">
  // Which dinosaur comes next: a shuffled round through all five, kept while the app is open.
  let order: string[] = [];
  let at = 0;
  function nextId(ids: string[]) {
    if (order.length !== ids.length) order = ids.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
    return order[at++ % order.length];
  }
</script>

<script lang="ts">
  // "Fossilien ausgraben" (Dino-Zeit): wipe the sand off a stone slab with a finger, the bones tumble apart,
  // she drags them back into the outline (generous snap, nothing can go wrong), and the skeleton turns into
  // the dinosaur, which stomps. Xochi names it and tells where it was dug up.
  import { onDestroy, onMount, tick, untrack } from 'svelte';
  import RoundButton from '../ui/RoundButton.svelte';
  import XochiButton from '../ui/XochiButton.svelte';
  import { createTalker } from '../core/talker.svelte';
  import Icon from '../ui/Icon.svelte';
  import Bones from './Bones.svelte';
  import { fossilById, fossils, pieceBox, type Fossil } from './fossils';
  import { centre, digLayout, shuffledSlots, type Box, type Pt } from './digLayout';
  import { CLEAR_AT, brushRadius, clearSpot, clearedFraction, paintSand, rub as rubSand } from './sand';
  import { artOf, boxOf } from '../species/art';
  import { playSfx, sayAll, type Line } from '../core/audio.svelte';
  import { lines, xochi } from '../core/i18n';
  import { species, type Region } from '../core/content';
  import { settings } from '../core/settings.svelte';

  let {
    region,
    paused = false,
    intro,
    onback
  }: { region: Region; paused?: boolean; intro: Promise<boolean>; onback: () => void } = $props();

  const ids = untrack(() => fossils.map((f) => f.id).filter((id) => region.species.some((p) => p.id === id)));

  let fossil = $state<Fossil>(fossilById(nextId(ids))!);
  const sp = $derived(species[fossil.id]);
  const Art = $derived(artOf(fossil.id));

  /** Shuffled order of the four places beside the slab where the pieces wait. */
  let slotOrder = $state([0, 1, 2, 3]);

  /**
   * Slab around the dinosaur; four waiting places, two on each side of it, where the tumbled pieces
   * lie shrunk to fit; all in species units.
   */
  const lay = $derived(digLayout(boxOf(fossil.id), fossil.pieces.map(pieceBox), slotOrder));

  let phase = $state<'dig' | 'build' | 'alive' | 'done'>('dig');
  let off = $state<Pt[]>([]);
  let placed = $state<boolean[]>([]);
  let scattered = $state(false);
  let transformed = $state(false);
  let stomp = $state(0);
  const talk = createTalker();
  const speak = talk.speak;
  let wiggle = $state<{ i: number; n: number }>({ i: -1, n: 0 });
  let glow = $state(-1);
  let hand = $state<{ x: number; y: number; dx: number; dy: number } | null>(null);
  let swipe = $state<{ x: number; y: number } | null>(null);

  let svg = $state<SVGSVGElement>();
  let slabEl = $state<SVGRectElement>();
  let canvas = $state<HTMLCanvasElement>();
  let sandRect = $state<{ left: number; top: number; width: number; height: number; radius: number } | null>(null);
  let sandGone = $state(false);

  let hintTimer: ReturnType<typeof setTimeout> | undefined;
  let hintLevel = 0;
  let alive = true;
  /** Every new speech sequence bumps this; an older sequence stops at its next step. */
  let seq = 0;
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const capture = (el: Element, id: number) => {
    try {
      el.setPointerCapture(id);
    } catch {
      /* the pointer is already gone */
    }
  };

  async function say(ls: Line[], happy = false) {
    clearTimeout(hintTimer);
    const my = ++seq;
    if ((await speak(ls, happy)) && my === seq && alive) scheduleHint();
  }

  function reset() {
    phase = 'dig';
    slotOrder = shuffledSlots();
    off = fossil.pieces.map(() => [0, 0] as Pt);
    placed = fossil.pieces.map(() => false);
    scattered = false;
    transformed = false;
    sandGone = false;
    glow = -1;
    hand = null;
    swipe = null;
    hintLevel = 0;
  }
  reset();

  // ---------- screen <-> species units ----------
  function toScreen(x: number, y: number): Pt {
    const m = svg?.getScreenCTM();
    return m ? [m.a * x + m.e, m.d * y + m.f] : [0, 0];
  }
  const unitsPerPx = () => 1 / (svg?.getScreenCTM()?.a || 1);

  // ---------- sand ----------
  let lastPt: Pt | null = null;
  let lastBrush = 0;
  let lastCheck = 0;

  function placeSand() {
    const r = slabEl?.getBoundingClientRect();
    if (!r) return;
    sandRect = { left: r.left, top: r.top, width: r.width, height: r.height, radius: r.width * 0.045 };
  }

  function drawSand() {
    placeSand();
    if (!canvas || !sandRect) return;
    const w = Math.round(sandRect.width);
    const h = Math.round(sandRect.height);
    canvas.width = w;
    canvas.height = h;
    const g = sandCtx()!;
    paintSand(g, w, h);
    // A bone peeks out already: the skull.
    const head = fossil.pieces.findIndex((p) => p.part === 'head');
    const [hx, hy] = centre(lay.pb[Math.max(0, head)]);
    const [cx, cy] = toCanvas(hx, hy);
    clearSpot(g, cx, cy, brushR() * 0.75);
  }

  function toCanvas(x: number, y: number): Pt {
    const [sx, sy] = toScreen(x, y);
    const r = slabEl!.getBoundingClientRect();
    const k = canvas!.width / r.width;
    return [(sx - r.left) * k, (sy - r.top) * k];
  }
  const brushR = () => (canvas ? brushRadius(canvas.width) : 30);

  function canvasPt(e: PointerEvent): Pt {
    const r = canvas!.getBoundingClientRect();
    const k = canvas!.width / r.width;
    return [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
  }

  function sandDown(e: PointerEvent) {
    if (phase !== 'dig' || sandGone || !canvas) return;
    capture(canvas, e.pointerId);
    clearTimeout(hintTimer);
    swipe = null;
    lastPt = canvasPt(e);
    rub(lastPt, lastPt);
  }

  function sandMove(e: PointerEvent) {
    if (!lastPt || phase !== 'dig' || sandGone) return;
    const p = canvasPt(e);
    rub(lastPt, p);
    lastPt = p;
    const now = performance.now();
    if (now - lastBrush > 320) {
      lastBrush = now;
      void playSfx('brush');
    }
    if (now - lastCheck > 250) {
      lastCheck = now;
      if (cleared() > CLEAR_AT) void digDone();
    }
  }

  function sandUp() {
    if (!lastPt) return;
    lastPt = null;
    if (phase === 'dig' && !sandGone) {
      if (cleared() > CLEAR_AT) void digDone();
      else scheduleHint();
    }
  }

  function rub(a: Pt, b: Pt) {
    rubSand(sandCtx()!, a, b, brushR());
  }

  /** How much of the sand is gone (0–1). */
  const cleared = () => (canvas ? clearedFraction(sandCtx()!, canvas.width, canvas.height) : 0);
  /** The sand is read back four times a second while she brushes: keep it in memory, not on the graphics chip. */
  const sandCtx = () => canvas?.getContext('2d', { willReadFrequently: true });

  async function digDone() {
    if (phase !== 'dig' || sandGone) return;
    sandGone = true;
    lastPt = null;
    clearTimeout(hintTimer);
    swipe = null;
    void playSfx('sparkle');
    const my = ++seq;
    const talk = speak(lines('xochi.digFound', xochi.digFound), true);
    await wait(1300);
    if (!alive || my !== seq) return;
    // The bones tumble out of place.
    void playSfx('pop');
    off = lay.rest.map((r) => [...r.off] as Pt);
    scattered = true;
    phase = 'build';
    if ((await talk) && my === seq && alive) scheduleHint();
  }

  // ---------- building ----------
  let drag: { i: number; sx: number; sy: number; ox: number; oy: number; k: number; moved: boolean } | null = $state(null);
  const drawOrder = $derived(fossil.pieces.map((_, i) => i).sort((a, b) => (a === drag?.i ? 1 : b === drag?.i ? -1 : 0)));

  function pieceDown(e: PointerEvent, i: number) {
    if (phase !== 'build' || placed[i] || !svg) return;
    e.stopPropagation();
    capture(svg, e.pointerId);
    clearTimeout(hintTimer);
    hand = null;
    glow = -1;
    drag = { i, sx: e.clientX, sy: e.clientY, ox: off[i][0], oy: off[i][1], k: unitsPerPx(), moved: false };
  }

  function svgMove(e: PointerEvent) {
    if (!drag) return;
    const ddx = e.clientX - drag.sx;
    const ddy = e.clientY - drag.sy;
    if (Math.hypot(ddx, ddy) > 10) drag.moved = true;
    // keep the piece's middle on the screen
    const b = lay.pb[drag.i];
    const [cx, cy] = centre(b);
    const v = lay.vb;
    const x = Math.min(Math.max(drag.ox + ddx * drag.k, v[0] - cx), v[0] + v[2] - cx);
    const y = Math.min(Math.max(drag.oy + ddy * drag.k, v[1] - cy), v[1] + v[3] - cy);
    off[drag.i] = [x, y];
  }

  function svgUp() {
    if (!drag) return;
    const { i, moved } = drag;
    drag = null;
    if (Math.hypot(off[i][0], off[i][1]) < lay.size * 0.17) {
      off[i] = [0, 0];
      placed[i] = true;
      void playSfx('success');
      if (placed.every(Boolean)) void complete();
      else scheduleHint();
    } else {
      // Not there yet: back to its waiting place, no harm done.
      off[i] = [...lay.rest[i].off];
      if (!moved) wiggle = { i, n: wiggle.n + 1 };
      scheduleHint();
    }
  }

  async function complete() {
    phase = 'alive';
    clearTimeout(hintTimer);
    hand = null;
    glow = -1;
    const my = ++seq;
    await wait(700);
    if (!alive || my !== seq) return;
    transformed = true;
    const ls = [
      ...lines('xochi.digDone', xochi.digDone),
      ...lines(`${fossil.id}.intro`, sp.kid.intro),
      ...(sp.kid.fossil ? lines(`${fossil.id}.fossil`, sp.kid.fossil) : [])
    ];
    const talk = speak(ls, true);
    await wait(1100);
    if (!alive || my !== seq) return;
    stomp++;
    void playSfx('stomp');
    if ((await talk) && my === seq && alive) phase = 'done';
  }

  function tapDino() {
    if (phase !== 'alive' && phase !== 'done') return;
    stomp++;
    void playSfx('stomp');
  }

  async function again() {
    void playSfx('pop');
    fossil = fossilById(nextId(ids))!;
    reset();
    await tick();
    drawSand();
    void say(lines('xochi.digIntro', xochi.digIntro));
  }

  // ---------- hints ----------
  function scheduleHint() {
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      if (paused || drag || lastPt || !alive) return;
      if (phase === 'dig' && !sandGone) {
        const [x, y] = centre(lay.slab);
        const [sx, sy] = toScreen(x, y);
        swipe = { x: sx, y: sy };
        void say(lines('xochi.digHint', xochi.digHint));
      } else if (phase === 'build') {
        const i = placed.findIndex((p) => !p);
        if (i < 0) return;
        hintLevel++;
        glow = i;
        wiggle = { i, n: wiggle.n + 1 };
        if (hintLevel >= 2) {
          const [tx, ty] = centre(lay.pb[i]);
          const [ax, ay] = toScreen(tx + off[i][0], ty + off[i][1]);
          const [bx, by] = toScreen(tx, ty);
          hand = { x: ax, y: ay, dx: bx - ax, dy: by - ay };
        }
        void say(lines('xochi.digBuildHint', xochi.digBuildHint));
      }
    }, 8000);
  }

  function tapXochi() {
    if (phase === 'dig') void say(lines('xochi.digHint', xochi.digHint));
    else if (phase === 'build') void say(lines('xochi.digBuildHint', xochi.digBuildHint));
  }

  onMount(async () => {
    await tick();
    drawSand();
    window.addEventListener('resize', placeSand);
    talk.mood = 'talk';
    if (!(await intro) || !alive) return;
    talk.mood = 'idle';
    scheduleHint();
  });

  onDestroy(() => {
    alive = false;
    seq++;
    clearTimeout(hintTimer);
    window.removeEventListener('resize', placeSand);
  });

  $effect(() => {
    if (paused) clearTimeout(hintTimer);
    else untrack(scheduleHint);
  });
</script>

<div class="game">
  <svg
    bind:this={svg}
    class="board"
    viewBox={lay.vb.join(' ')}
    preserveAspectRatio="xMidYMid meet"
    onpointermove={svgMove}
    onpointerup={svgUp}
    onpointercancel={svgUp}
    role="presentation"
  >
    <rect
      bind:this={slabEl}
      class="slab"
      class:faded={transformed}
      x={lay.slab[0]}
      y={lay.slab[1]}
      width={lay.slab[2]}
      height={lay.slab[3]}
      rx={lay.slab[2] * 0.045}
      stroke-width={fossil.ink * 2}
    />
    {#each lay.pebbles as p, k (k)}
      <circle class="pebble" class:faded={transformed} cx={p.x} cy={p.y} r={p.r} />
    {/each}

    <g class="skeleton" class:gone={transformed}>
      {#if scattered}
        {#each fossil.pieces as p, i (i)}
          <g class="ghost" class:glow={glow === i}><Bones els={p.els} ink={fossil.ink} ghost /></g>
        {/each}
      {/if}
      {#each drawOrder as i (i)}
        {@const p = fossil.pieces[i]}
        {@const c = centre(lay.pb[i])}
        {@const k = scattered && !placed[i] && drag?.i !== i ? lay.rest[i].scale : 1}
        <g
          class="piece"
          data-i={i}
          class:held={drag?.i === i}
          class:placed={placed[i]}
          style="transform: translate({off[i][0] + c[0]}px, {off[i][1] + c[1]}px) scale({k}) translate({-c[0]}px, {-c[1]}px)"
          onpointerdown={(e) => pieceDown(e, i)}
          role="presentation"
        >
          {#key wiggle.i === i ? wiggle.n : 0}
            <g class="inner" class:wiggle={wiggle.i === i && wiggle.n > 0}>
              <Bones els={p.els} ink={fossil.ink} />
              <!-- a bigger, invisible area to grab -->
              <rect
                class="grab"
                x={lay.pb[i][0] - lay.size * 0.03}
                y={lay.pb[i][1] - lay.size * 0.03}
                width={lay.pb[i][2] + lay.size * 0.06}
                height={lay.pb[i][3] + lay.size * 0.06}
              />
            </g>
          {/key}
        </g>
      {/each}
    </g>

    {#if transformed && Art}
      <g class="dino" onclick={tapDino} role="presentation">
        {#key stomp}
          <g class="dino-inner" class:stomp={stomp > 0}>
            <g transform={fossil.drawnFlip && settings.artStyle !== 'painted' ? 'scale(-1, 1)' : undefined}><Art id={fossil.id} /></g>
          </g>
        {/key}
      </g>
    {/if}
  </svg>

  <canvas
    bind:this={canvas}
    class="sand"
    class:gone={sandGone}
    style={sandRect
      ? `left:${sandRect.left}px; top:${sandRect.top}px; width:${sandRect.width}px; height:${sandRect.height}px; border-radius:${sandRect.radius}px`
      : 'visibility:hidden'}
    onpointerdown={sandDown}
    onpointermove={sandMove}
    onpointerup={sandUp}
    onpointercancel={sandUp}
  ></canvas>

  {#if swipe}
    <div class="hand swipe" style="left:{swipe.x}px; top:{swipe.y}px" aria-hidden="true"><Icon name="hand" emoji="👆" /></div>
  {/if}
  {#if hand && !drag}
    <div class="hand drag" style="left:{hand.x}px; top:{hand.y}px; --hx:{hand.dx}px; --hy:{hand.dy}px" aria-hidden="true">
      <Icon name="hand" emoji="👆" />
    </div>
  {/if}

  {#if phase === 'done'}
    <div class="actions">
      <RoundButton onclick={again} label="Nochmal / Otra vez" icon="again" emoji="🔁" size={110} />
      <RoundButton onclick={onback} label="Zurück / Regresar" icon="back" emoji="🏞️" size={110} />
    </div>
  {/if}

  <XochiButton mood={talk.mood} onclick={tapXochi} place="top-right" width="min(13vw, 20vh)" z={10} />
</div>

<style>
  .game {
    position: fixed;
    inset: 0;
    background: linear-gradient(#f6e3b8 0%, #e9cf98 100%);
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
  }
  .board {
    position: absolute;
    top: 13vh;
    left: 2vw;
    width: 96vw;
    height: 85vh;
    touch-action: none;
  }
  .slab {
    fill: #b9a283;
    stroke: #8c7558;
    transition: opacity 1s;
  }
  .pebble {
    fill: #a68d6c;
    transition: opacity 1s;
  }
  .faded {
    opacity: 0.25;
  }
  .skeleton {
    transition: opacity 1s;
  }
  .skeleton.gone {
    opacity: 0;
    pointer-events: none;
  }
  .ghost {
    opacity: 0.2;
    transition: opacity 0.4s;
  }
  .ghost.glow {
    animation: ghost-glow 1.1s ease-in-out infinite;
  }
  .piece {
    transform-origin: 0 0;
    transition: transform 0.6s cubic-bezier(0.3, 1.3, 0.5, 1);
    cursor: grab;
  }
  .piece.held {
    transition: none;
    filter: drop-shadow(0 6px 6px rgba(74, 52, 40, 0.35));
  }
  .piece.placed {
    pointer-events: none;
  }
  .inner {
    transform-box: fill-box;
    transform-origin: center;
  }
  .inner.wiggle {
    animation: wiggle 0.7s ease-in-out;
  }
  .grab {
    fill: transparent;
  }
  .dino {
    animation: appear 1s ease-out both;
  }
  .dino-inner {
    transform-box: fill-box;
    transform-origin: 50% 100%;
  }
  .dino-inner.stomp {
    animation: stomp 1.2s ease-in-out;
  }
  .sand {
    position: fixed;
    touch-action: none;
    transition: opacity 0.9s;
    box-shadow: inset 0 0 0 3px rgba(140, 117, 88, 0.5);
  }
  .sand.gone {
    opacity: 0;
    pointer-events: none;
  }
  .hand {
    position: fixed;
    z-index: 20;
    width: 72px;
    height: 72px;
    margin: -10px 0 0 -30px;
    font-size: 60px;
    display: grid;
    pointer-events: none;
  }
  .hand.swipe {
    animation: swipe 1.6s ease-in-out infinite;
  }
  .hand.drag {
    animation: show-drag 2.2s ease-in-out infinite;
  }
  .actions {
    position: absolute;
    top: 3vh;
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    gap: 5vw;
  }
  @keyframes ghost-glow {
    0%, 100% { opacity: 0.2; }
    50% { opacity: 0.55; }
  }
  @keyframes wiggle {
    0%, 100% { transform: rotate(0); }
    25% { transform: rotate(-6deg); }
    75% { transform: rotate(6deg); }
  }
  @keyframes appear {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  /* two heavy steps, in time with the stomp sound (as in SpeciesActor) */
  @keyframes stomp {
    0%, 100% { transform: translateY(0) rotate(0deg) scale(1, 1); }
    4% { transform: translateY(0) scale(1.04, 0.95); }
    22% { transform: translateY(-4%) rotate(-2deg) scale(0.99, 1.02); }
    46% { transform: translateY(0) rotate(0deg) scale(1.05, 0.94); }
    56% { transform: translateY(0) scale(1, 1); }
    74% { transform: translateY(-2.5%) rotate(1.5deg); }
    88% { transform: translateY(0) rotate(0deg) scale(1.03, 0.97); }
  }
  @keyframes swipe {
    0%, 100% { transform: translate(-90px, 0) rotate(-12deg); opacity: 0.2; }
    20%, 80% { opacity: 1; }
    50% { transform: translate(90px, 20px) rotate(12deg); }
  }
  @keyframes show-drag {
    0% { transform: translate(0, 0); opacity: 0; }
    15% { opacity: 1; }
    70% { transform: translate(var(--hx), var(--hy)); opacity: 1; }
    100% { transform: translate(var(--hx), var(--hy)); opacity: 0; }
  }
  /* painted look (app.css) */
  :global(html.painted) .game {
    background: var(--paper) var(--paper-img, none) center / cover no-repeat;
  }
</style>
