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
  import Xochi from '../ui/Xochi.svelte';
  import Icon from '../ui/Icon.svelte';
  import Bones from './Bones.svelte';
  import { fossilById, fossils, pieceBox, type Fossil } from './fossils';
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

  type Box = [number, number, number, number];
  type Pt = [number, number];

  const ids = untrack(() => fossils.map((f) => f.id).filter((id) => region.species.some((p) => p.id === id)));

  let fossil = $state<Fossil>(fossilById(nextId(ids))!);
  const sp = $derived(species[fossil.id]);
  const Art = $derived(artOf(fossil.id));

  const union = (a: Box, b: Box): Box => {
    const x = Math.min(a[0], b[0]);
    const y = Math.min(a[1], b[1]);
    return [x, y, Math.max(a[0] + a[2], b[0] + b[2]) - x, Math.max(a[1] + a[3], b[1] + b[3]) - y];
  };

  /** Shuffled order of the four places beside the slab where the pieces wait. */
  let slotOrder = $state([0, 1, 2, 3]);

  /**
   * Slab around the dinosaur; four waiting places, two on each side of it, where the tumbled pieces
   * lie shrunk to fit; all in species units.
   */
  const lay = $derived.by(() => {
    const box = boxOf(fossil.id);
    const size = Math.max(box[2], box[3]);
    const pad = size * 0.07;
    const slab: Box = [box[0] - pad, box[1] - pad, box[2] + 2 * pad, box[3] + 2 * pad];
    const pb = fossil.pieces.map(pieceBox);
    const colW = Math.max(slab[2] * 0.3, slab[3] * 0.42);
    const gap = slab[2] * 0.03;
    const slotH = slab[3] * 0.55; // a little taller than half the slab: the pieces may stick out above and below
    const slots: Box[] = [
      [slab[0] - gap - colW, slab[1] + slab[3] / 2 - slotH, colW, slotH],
      [slab[0] - gap - colW, slab[1] + slab[3] / 2, colW, slotH],
      [slab[0] + slab[2] + gap, slab[1] + slab[3] / 2 - slotH, colW, slotH],
      [slab[0] + slab[2] + gap, slab[1] + slab[3] / 2, colW, slotH]
    ];
    const rest = pb.map((b, i) => {
      const s = slots[slotOrder[i] % 4];
      const scale = Math.min(1, (0.9 * s[2]) / b[2], (0.9 * s[3]) / b[3]);
      const [cx, cy] = centre(b);
      return { off: [s[0] + s[2] / 2 - cx, s[1] + s[3] / 2 - cy] as Pt, scale };
    });
    const all: Box = [slab[0] - gap - colW, slab[1] + slab[3] / 2 - slotH, slab[2] + 2 * (gap + colW), 2 * slotH];
    const m = Math.max(all[2], all[3]) * 0.03;
    // a few pebbles in the stone, always the same ones
    const pebbles = Array.from({ length: 14 }, (_, k) => ({
      x: slab[0] + slab[2] * ((k * 0.618 + 0.11) % 1),
      y: slab[1] + slab[3] * ((k * 0.377 + 0.23) % 1),
      r: size * (0.006 + ((k * 7) % 5) * 0.003)
    }));
    return { slab, pb, rest, size, vb: [all[0] - m, all[1] - m, all[2] + 2 * m, all[3] + 2 * m] as Box, pebbles };
  });

  let phase = $state<'dig' | 'build' | 'alive' | 'done'>('dig');
  let off = $state<Pt[]>([]);
  let placed = $state<boolean[]>([]);
  let scattered = $state(false);
  let transformed = $state(false);
  let stomp = $state(0);
  let mood = $state<'idle' | 'talk' | 'happy'>('idle');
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

  async function speak(ls: Line[], happy = false) {
    mood = happy ? 'happy' : 'talk';
    const done = await sayAll(ls);
    if (done) mood = 'idle';
    return done;
  }

  async function say(ls: Line[], happy = false) {
    clearTimeout(hintTimer);
    const my = ++seq;
    if ((await speak(ls, happy)) && my === seq && alive) scheduleHint();
  }

  function reset() {
    phase = 'dig';
    slotOrder = [0, 1, 2, 3].map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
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
  const centre = (b: Box): Pt => [b[0] + b[2] / 2, b[1] + b[3] / 2];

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
    const g = canvas.getContext('2d')!;
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#e4c58e';
    g.fillRect(0, 0, w, h);
    const tones = ['#d2ad70', '#f1dcae', '#bf9a5f', '#ead0a0', '#c9a46a'];
    for (let k = 0; k < (w * h) / 90; k++) {
      g.fillStyle = tones[k % tones.length];
      g.globalAlpha = 0.35 + Math.random() * 0.5;
      g.beginPath();
      g.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 1.8, 0, Math.PI * 2);
      g.fill();
    }
    for (let k = 0; k < 26; k++) {
      g.fillStyle = tones[(k * 3) % tones.length];
      g.globalAlpha = 0.6;
      g.beginPath();
      g.ellipse(Math.random() * w, Math.random() * h, 3 + Math.random() * 6, 2 + Math.random() * 4, Math.random() * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    // A bone peeks out already: the skull.
    const head = fossil.pieces.findIndex((p) => p.part === 'head');
    const [hx, hy] = centre(lay.pb[Math.max(0, head)]);
    const [cx, cy] = toCanvas(hx, hy);
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.arc(cx, cy, brushR() * 0.75, 0, Math.PI * 2);
    g.fill();
  }

  function toCanvas(x: number, y: number): Pt {
    const [sx, sy] = toScreen(x, y);
    const r = slabEl!.getBoundingClientRect();
    const k = canvas!.width / r.width;
    return [(sx - r.left) * k, (sy - r.top) * k];
  }
  const brushR = () => (canvas ? Math.max(28, canvas.width * 0.06) : 30);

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
      if (cleared() > 0.55) void digDone();
    }
  }

  function sandUp() {
    if (!lastPt) return;
    lastPt = null;
    if (phase === 'dig' && !sandGone) {
      if (cleared() > 0.55) void digDone();
      else scheduleHint();
    }
  }

  function rub(a: Pt, b: Pt) {
    const g = canvas!.getContext('2d')!;
    g.globalCompositeOperation = 'destination-out';
    g.lineCap = 'round';
    g.lineWidth = brushR() * 2;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0] + 0.01, b[1]);
    g.stroke();
  }

  /** How much of the sand is gone (0–1), from every 12th pixel. */
  function cleared() {
    if (!canvas) return 0;
    const d = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let gone = 0;
    let n = 0;
    for (let i = 3; i < d.length; i += 4 * 12) {
      n++;
      if (d[i] < 60) gone++;
    }
    return n ? gone / n : 0;
  }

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
    mood = 'talk';
    if (!(await intro) || !alive) return;
    mood = 'idle';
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
      <button class="round-btn paper-btn" onclick={again} aria-label="Nochmal / Otra vez"><Icon name="again" emoji="🔁" /></button>
      <button class="round-btn paper-btn" onclick={onback} aria-label="Zurück / Regresar"><Icon name="back" emoji="🏞️" /></button>
    </div>
  {/if}

  <button class="xochi-btn" onclick={tapXochi} aria-label="Xochi">
    <Xochi {mood} />
  </button>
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
  .round-btn {
    display: grid;
    place-items: center;
    padding: 0;
    width: 110px;
    height: 110px;
    border-radius: 50%;
    border: 6px solid #fff;
    background: #ffd34d;
    font-size: 56px;
    box-shadow: 0 6px 0 rgba(0, 0, 0, 0.15);
    animation: deal 0.45s ease-out both;
  }
  .round-btn:active {
    transform: scale(0.93);
  }
  .xochi-btn {
    position: absolute;
    right: max(2vw, env(safe-area-inset-right));
    top: max(1vh, var(--safe-top, env(safe-area-inset-top)));
    width: min(13vw, 20vh);
    border: none;
    background: none;
    padding: 0;
    z-index: 10;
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
  @keyframes deal {
    from { transform: translateY(40px) scale(0.8); opacity: 0; }
    to { transform: translateY(0) scale(1); opacity: 1; }
  }
  /* painted look (app.css) */
  :global(html.painted) .game {
    background: var(--paper) var(--paper-img, none) center / cover no-repeat;
  }
</style>
