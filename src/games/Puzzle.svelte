<script lang="ts" module>
  let nextPick = 0;
</script>

<script lang="ts">
  // Jigsaw puzzle (spec §8): 6–25 pieces (parent setting), drag a piece near its place and it snaps in.
  // No timer, no score; after a while without progress Xochi shows where one piece goes.
  import { onDestroy, onMount, untrack } from 'svelte';
  import Xochi from '../ui/Xochi.svelte';
  import Icon from '../ui/Icon.svelte';
  import PuzzlePicture from './PuzzlePicture.svelte';
  import { GRIDS, PIC_H, PIC_W, makeEdges, piecePath, type Edges } from './puzzle';
  import { playSfx, sayAll, type Line } from '../core/audio.svelte';
  import { lines, xochi } from '../core/i18n';
  import { speciesOf, type Region, type Species } from '../core/content';
  import { discover, isFound } from '../core/progress.svelte';
  import { praise } from '../core/praise';
  import { settings } from '../core/settings.svelte';
  import { showPeek } from '../core/together.svelte';

  let {
    region,
    paused = false,
    intro,
    onback
  }: { region: Region; paused?: boolean; intro: Promise<boolean>; onback: () => void } = $props();

  interface Piece {
    i: number;
    col: number;
    row: number;
    edges: Edges;
    path: string;
    /** body top-left, as a fraction of the play area */
    x: number;
    y: number;
    placed: boolean;
    z: number;
  }

  let W = $state(0);
  let H = $state(0);
  let sp = $state<Species | null>(null);
  let cols = $state(3);
  let rows = $state(2);
  let pieces = $state<Piece[]>([]);
  let phase = $state<'play' | 'done'>('play');
  let mood = $state<'idle' | 'talk' | 'happy'>('idle');
  let hintId = $state<number | null>(null);
  let drag: { i: number; dx: number; dy: number } | null = null;
  let zTop = 1;
  let hintTimer: ReturnType<typeof setTimeout> | undefined;

  // Layout (px): board on the right, pieces scattered on the left.
  const boardW = $derived(Math.min(W * 0.56, H * 0.74 * (PIC_W / PIC_H)));
  const boardH = $derived(boardW * (PIC_H / PIC_W));
  const boardX = $derived(W - boardW - W * 0.05);
  const boardY = $derived((H - boardH) / 2 + H * 0.04);
  const k = $derived(boardW / PIC_W); // px per picture unit
  const pw = $derived(PIC_W / cols);
  const ph = $derived(PIC_H / rows);
  const t = $derived(Math.min(pw, ph) * 0.24);
  const placedCount = $derived(pieces.filter((p) => p.placed).length);

  const target = (p: Piece) => ({ x: boardX + p.col * pw * k, y: boardY + p.row * ph * k });

  function setup() {
    const pool = speciesOf(region.id);
    const known = pool.filter((s) => isFound(s.id));
    const list = known.length ? known : pool;
    sp = list[nextPick++ % list.length];
    const n = GRIDS[settings.puzzlePieces] ? settings.puzzlePieces : 6;
    [cols, rows] = GRIDS[n];
    const edges = makeEdges(cols, rows);
    const cw = PIC_W / cols;
    const chh = PIC_H / rows;
    const tt = Math.min(cw, chh) * 0.24;
    // scatter in the tray left of the board (fractions; clamped so pieces stay on screen)
    const maxX = Math.max(0.04, (boardX - cw * k) / W - 0.03);
    pieces = edges
      .map((e, i) => ({
        i,
        col: i % cols,
        row: Math.floor(i / cols),
        edges: e,
        path: piecePath(cw, chh, tt, e),
        x: 0.03 + Math.random() * (maxX - 0.03),
        y: 0.17 + Math.random() * Math.max(0.05, 0.8 - (chh * k) / H - 0.17),
        placed: false,
        z: 0
      }))
      .map((p, idx, arr) => ({ ...p, z: Math.floor(Math.random() * arr.length) + 1 }));
    zTop = pieces.length + 1;
    phase = 'play';
    hintId = null;
    scheduleHint();
  }

  async function speak(ls: Line[], happy = false) {
    mood = happy ? 'happy' : 'talk';
    const done = await sayAll(ls);
    if (done) mood = 'idle';
    return done;
  }

  function scheduleHint() {
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      if (paused || phase !== 'play') return;
      const open = pieces.filter((p) => !p.placed);
      if (!open.length) return;
      const p = open[Math.floor(Math.random() * open.length)];
      hintId = p.i;
      p.z = ++zTop;
      void speak(lines('xochi.puzzleHint', xochi.puzzleHint));
      scheduleHint();
    }, 15000);
  }

  function down(e: PointerEvent, p: Piece) {
    if (p.placed || phase !== 'play') return;
    e.preventDefault();
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      /* pointer already gone: dragging still works while over the piece */
    }
    drag = { i: p.i, dx: e.clientX - p.x * W, dy: e.clientY - p.y * H };
    p.z = ++zTop;
  }

  function move(e: PointerEvent, p: Piece) {
    if (!drag || drag.i !== p.i) return;
    p.x = (e.clientX - drag.dx) / W;
    p.y = (e.clientY - drag.dy) / H;
  }

  function up(p: Piece) {
    if (!drag || drag.i !== p.i) return;
    drag = null;
    const tg = target(p);
    const dist = Math.hypot(p.x * W - tg.x, p.y * H - tg.y);
    // Generous snapping for small fingers.
    if (dist < Math.max(44, pw * k * 0.45)) {
      p.x = tg.x / W;
      p.y = tg.y / H;
      p.placed = true;
      p.z = 0;
      if (hintId === p.i) hintId = null;
      void playSfx('pop');
      scheduleHint();
      if (pieces.every((q) => q.placed)) finish();
    }
  }

  function finish() {
    if (!sp) return;
    clearTimeout(hintTimer);
    phase = 'done';
    void playSfx('success');
    const { tap } = discover(sp.id);
    const fact = sp.facts[tap % sp.facts.length];
    showPeek(sp.id, tap);
    void speak([...praise(), ...lines(`${sp.id}.intro`, sp.kid.intro, 'both'), ...lines(fact.key, fact)], true);
  }

  function tapXochi() {
    void playSfx('pop');
    if (phase === 'play') {
      const open = pieces.filter((p) => !p.placed);
      if (open[0]) {
        hintId = open[0].i;
        open[0].z = ++zTop;
      }
      void speak(lines('xochi.puzzleHint', xochi.puzzleHint));
    }
  }

  onMount(async () => {
    mood = 'talk';
    if (await intro) mood = 'idle';
  });

  // Build the puzzle once the play area is measured.
  $effect(() => {
    if (W > 0 && H > 0 && untrack(() => !sp)) untrack(setup);
  });

  onDestroy(() => clearTimeout(hintTimer));

  $effect(() => {
    if (paused) clearTimeout(hintTimer);
    else if (untrack(() => phase === 'play' && sp)) untrack(scheduleHint);
  });
</script>

<div class="puzzle" bind:clientWidth={W} bind:clientHeight={H}>
  {#if sp}
    <div class="board" class:done={phase === 'done'} style="left:{boardX}px; top:{boardY}px; width:{boardW}px; height:{boardH}px">
      <svg viewBox="0 0 {PIC_W} {PIC_H}" class="ghost" aria-hidden="true">
        <PuzzlePicture {sp} />
      </svg>
      <svg viewBox="0 0 {PIC_W} {PIC_H}" class="slots" aria-hidden="true">
        {#each pieces as p (p.i)}
          <path
            d={p.path}
            transform="translate({p.col * pw} {p.row * ph})"
            class:hint={hintId === p.i}
            fill="none"
            stroke="#9fc3c6"
            stroke-width="1.2"
            stroke-dasharray="4 4"
          />
        {/each}
      </svg>
      {#if phase === 'done'}
        <svg viewBox="0 0 {PIC_W} {PIC_H}" class="full" aria-label={sp.names.de}>
          <PuzzlePicture {sp} />
        </svg>
      {/if}
    </div>

    {#if phase === 'play'}
      {#each pieces as p (p.i)}
        <div
          class="piece"
          class:placed={p.placed}
          class:hint={hintId === p.i}
          style="left:{p.x * W - t * k}px; top:{p.y * H - t * k}px; width:{(pw + 2 * t) * k}px; height:{(ph + 2 * t) * k}px; z-index:{p.placed ? 1 : 10 + p.z}"
          onpointerdown={(e) => down(e, p)}
          onpointermove={(e) => move(e, p)}
          onpointerup={() => up(p)}
          onpointercancel={() => up(p)}
          role="presentation"
        >
          <svg viewBox="{p.col * pw - t} {p.row * ph - t} {pw + 2 * t} {ph + 2 * t}" aria-hidden="true">
            <defs>
              <clipPath id="pc-{p.i}">
                <path d={p.path} transform="translate({p.col * pw} {p.row * ph})" />
              </clipPath>
            </defs>
            <g clip-path="url(#pc-{p.i})"><PuzzlePicture {sp} /></g>
            <path d={p.path} transform="translate({p.col * pw} {p.row * ph})" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="1.6" />
          </svg>
        </div>
      {/each}
    {/if}

    <div class="count" aria-hidden="true">{placedCount} / {pieces.length}</div>

    {#if phase === 'done'}
      <div class="actions">
        <button class="round-btn paper-btn" onclick={setup} aria-label="Neues Puzzle / Otro rompecabezas"><Icon name="puzzle" emoji="🧩" /></button>
        <button class="round-btn paper-btn" onclick={onback} aria-label="Zurück / Regresar"><Icon name="back" emoji="🏞️" /></button>
      </div>
    {/if}
  {/if}

  <button class="xochi-btn" onclick={tapXochi} aria-label="Xochi">
    <Xochi {mood} />
  </button>
</div>

<style>
  .puzzle {
    position: fixed;
    inset: 0;
    background: radial-gradient(circle at 70% 50%, #fff4d6 0%, #f5d9a8 60%, #e7bf85 100%);
    overflow: hidden;
    touch-action: none;
  }
  .board {
    position: absolute;
    background: #fff;
    border-radius: 14px;
    box-shadow: 0 0 0 8px #fff, 0 12px 30px rgba(0, 0, 0, 0.18);
  }
  .board svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .ghost {
    opacity: 0.22;
    filter: grayscale(0.4);
  }
  .ghost :global(*),
  .piece :global(*) {
    animation: none !important;
  }
  .slots .hint {
    stroke: #ffcf3a;
    stroke-width: 4;
    stroke-dasharray: none;
    animation: blink 1s ease-in-out infinite;
  }
  .full {
    animation: reveal 0.8s ease-out;
    border-radius: 14px;
  }
  .board.done {
    animation: hooray 1s ease-out;
  }
  .piece {
    position: absolute;
    touch-action: none;
    cursor: grab;
    filter: drop-shadow(0 4px 4px rgba(0, 0, 0, 0.25));
  }
  .piece svg {
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
    pointer-events: none;
  }
  .piece.placed {
    filter: none;
    pointer-events: none;
    animation: snap 0.3s ease-out;
  }
  .piece.hint {
    animation: wiggle 0.9s ease-in-out infinite;
  }
  .count {
    position: absolute;
    right: 5vw;
    bottom: 3vh;
    font-size: 22px;
    font-weight: 800;
    color: #8a6a40;
  }
  .actions {
    position: absolute;
    left: 6vw;
    top: 40%;
    display: flex;
    gap: 4vw;
  }
  .round-btn {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    border: 6px solid #fff;
    background: #ffd34d;
    font-size: 60px;
    box-shadow: 0 6px 0 rgba(0, 0, 0, 0.15);
    animation: pop-in 0.4s ease-out;
  }
  .round-btn:active {
    transform: scale(0.93);
  }
  .xochi-btn {
    position: fixed;
    left: max(2vw, env(safe-area-inset-left));
    bottom: max(1vh, env(safe-area-inset-bottom));
    width: min(16vw, 24vh);
    border: none;
    background: none;
    padding: 0;
    z-index: 0;
  }
  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }
  @keyframes reveal {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes snap {
    0% { transform: scale(1.06); }
    100% { transform: scale(1); }
  }
  @keyframes wiggle {
    0%, 100% { transform: rotate(0deg) scale(1); }
    25% { transform: rotate(-6deg) scale(1.08); }
    75% { transform: rotate(6deg) scale(1.08); }
  }
  @keyframes hooray {
    0% { transform: scale(1); }
    40% { transform: scale(1.05) rotate(-1deg); }
    100% { transform: scale(1); }
  }
  @keyframes pop-in {
    from { transform: scale(0); }
    to { transform: scale(1); }
  }
  /* painted look (app.css) */
  :global(html.painted) .puzzle {
    background: var(--paper) var(--paper-img, none) center / cover no-repeat;
  }
</style>
