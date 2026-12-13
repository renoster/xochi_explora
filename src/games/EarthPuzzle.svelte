<script lang="ts">
  // Erdteile-Puzzle (M4): the continents have fallen off the Earth. Each one lies beside the globe as a coloured piece,
  // cut from the real outlines exactly as it looks on the globe from its own side; on the globe only its pale shadow
  // is left. She drags a piece up (it grows to its real size and Xochi names it) and onto its shadow: it clicks in,
  // turns into land and its animal pops up. Never fail: a wrong place sends the piece softly home with a tip; after
  // two, the Earth turns to the place and the shadow blinks. Level 1 (soft adaptivity 'earth'): when she picks a piece
  // the Earth turns to its place and the shadow glows; level 2: she turns the Earth herself.
  // When the Earth is whole it spins once, and then she taps the blue and hears the names of the five oceans.
  import { onDestroy, onMount, untrack } from 'svelte';
  import Globe, { continentAt, continentPiece } from '../ui/Globe.svelte';
  import XochiButton from '../ui/XochiButton.svelte';
  import RoundButton from '../ui/RoundButton.svelte';
  import StarDots from '../ui/StarDots.svelte';
  import Sticker from '../ui/Sticker.svelte';
  import Xochi from '../ui/Xochi.svelte';
  import { createTalker } from '../core/talker.svelte';
  import { playSfx } from '../core/audio.svelte';
  import { lines } from '../core/i18n';
  import { species } from '../core/content';
  import { discover } from '../core/progress.svelte';
  import { praise } from '../core/praise';
  import { choicesFor, recordRound } from '../core/adapt.svelte';
  import { project, unproject } from '../core/sun';
  import { CONTINENTS, continentById, viewOf, type ContinentId } from '../core/continents';
  import { oceanAt, oceanById, type OceanId } from '../core/oceans';
  import cont from '../../content/lines/continents.json';

  let { paused = false, onback }: { paused?: boolean; onback: () => void } = $props();

  type Key = keyof typeof cont;
  const say = (...ks: Key[]) => ks.flatMap((k) => lines(`continents.${k}`, cont[k]));
  const cap = <T extends string>(id: T) => (id[0].toUpperCase() + id.slice(1)) as Capitalize<T>;
  const talk = createTalker();
  const TOTAL = CONTINENTS.length;
  /** Piece pictures are drawn a little sharper than the screen points (iPad retina). */
  const Q = 1.5;

  let W = $state(1180);
  let H = $state(820);
  const size = $derived(Math.round(Math.min(H * 0.78, W * 0.5)));
  const R = $derived(size / 2);

  let lat0 = $state(20);
  let lon0 = $state(10);
  let rough = $state(false);
  let placed = $state<ContinentId[]>([]);
  let glow = $state<ContinentId | null>(null);
  let mode = $state<'play' | 'oceans'>('play');
  let level = $state(1);
  let stage: HTMLDivElement | undefined = $state();

  interface Piece {
    id: ContinentId;
    url: string;
    /** size at the globe's scale and the animal point inside it, in screen points */
    w: number;
    h: number;
    ax: number;
    ay: number;
    /** its place beside the globe: top-left corner and scale */
    home: { x: number; y: number; s: number };
    /** where it is drawn now (top-left of the unscaled box), its scale and the scaling origin inside the box */
    left: number;
    top: number;
    s: number;
    ox: number;
    oy: number;
    state: 'tray' | 'drag' | 'fly' | 'snap' | 'gone';
  }
  let pieces = $state<Piece[]>([]);
  let held: { id: ContinentId; pointer: number } | null = null;
  let wiggle = $state<ContinentId | null>(null);

  // per piece: wrong drops, and whether the Earth had to help
  let wrongs = 0;
  let helpedAny = false;
  let wrongTotal = 0;
  let blinkTimer: ReturnType<typeof setInterval> | undefined;
  let nudgeTimer: ReturnType<typeof setTimeout> | undefined;
  let nudges = 0;
  let raf = 0;
  let alive = true;

  // the animal that pops up on a continent just placed
  let popped = $state<ContinentId | null>(null);
  let popTimer: ReturnType<typeof setTimeout> | undefined;
  const pop = $derived.by(() => {
    if (!popped) return null;
    const c = continentById[popped];
    const v = project(c.at.lat, c.at.lon, lat0, lon0);
    return { id: popped, x: v.x * R, y: v.y * R, front: v.front };
  });

  // ocean names at the end
  let bubble = $state<{ id: OceanId; x: number; y: number; n: number } | null>(null);
  let bubbleTimer: ReturnType<typeof setTimeout> | undefined;
  let heardOceans = $state<OceanId[]>([]);

  // ---- making the pieces ----
  function build() {
    const S = Math.round(size * Q);
    const order = shuffle(CONTINENTS.map((c) => c.id));
    const left = order.slice(0, 4);
    const right = order.slice(4);
    const gap = 18;
    const colW = (W - size) / 2 - 2 * gap;
    const out: Piece[] = [];
    const place = (ids: ContinentId[], x0: number, yTop: number, yBottom: number) => {
      const ch = (yBottom - yTop) / ids.length;
      ids.forEach((id, k) => {
        const v = viewOf(id);
        const p = continentPiece(id, v.lat0, v.lon0, S);
        const w = p.w / Q;
        const h = p.h / Q;
        const s = Math.min((colW * 0.9) / w, (ch * 0.86) / h, 0.62);
        const x = x0 + (colW - w * s) / 2;
        const y = yTop + k * ch + (ch - h * s) / 2;
        out.push({ id, url: p.url, w, h, ax: p.ax / Q, ay: p.ay / Q, home: { x, y, s }, left: x, top: y, s, ox: 0, oy: 0, state: 'tray' });
      });
    };
    place(left, gap, Math.min(130, H * 0.16), H - 16);
    place(right, W / 2 + size / 2 + gap, Math.min(190, H * 0.23), H - 96);
    pieces = out;
  }

  function shuffle<T>(a: T[]): T[] {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  }

  const pieceOf = (id: ContinentId) => pieces.find((p) => p.id === id)!;

  // ---- turning the Earth (by itself) ----
  function turnTo(to: { lat0: number; lon0: number }, ms = 1000, spins = 0): Promise<void> {
    cancelAnimationFrame(raf);
    const a = { lat0, lon0 };
    const dl = ((((to.lon0 - a.lon0 + 180) % 360) + 360) % 360) - 180 + 360 * spins;
    const t0 = performance.now();
    rough = true;
    return new Promise((done) => {
      const step = (t: number) => {
        if (!alive) return;
        const f = Math.min(1, (t - t0) / ms);
        const e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        lat0 = a.lat0 + (to.lat0 - a.lat0) * e;
        lon0 = a.lon0 + dl * e;
        if (f < 1) raf = requestAnimationFrame(step);
        else {
          rough = false;
          done();
        }
      };
      raf = requestAnimationFrame(step);
    });
  }

  // ---- turning the Earth with a finger (level 2, and when looking at the oceans) ----
  let drag: { x: number; y: number; lat0: number; lon0: number; moved: boolean } | null = null;
  const DEG = 180 / Math.PI;
  function gDown(e: PointerEvent) {
    if (held) return;
    cancelAnimationFrame(raf);
    drag = { x: e.clientX, y: e.clientY, lat0, lon0, moved: false };
    capture(e);
  }
  function gMove(e: PointerEvent) {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 12) return;
    drag.moved = true;
    rough = true;
    lon0 = drag.lon0 - (dx / R) * DEG;
    lat0 = Math.max(-62, Math.min(62, drag.lat0 + (dy / R) * DEG));
  }
  function gUp(e: PointerEvent) {
    if (!drag) return;
    const tap = !drag.moved;
    drag = null;
    rough = false;
    if (tap) tapGlobe(e.clientX, e.clientY);
    else poke();
  }

  /** A point on the screen as latitude and longitude on the globe (null beside it). */
  function geoAt(cx: number, cy: number) {
    if (!stage) return null;
    const r = stage.getBoundingClientRect();
    return unproject((cx - r.left - R) / R, (cy - r.top - R) / R, lat0, lon0);
  }

  function tapGlobe(cx: number, cy: number) {
    const p = geoAt(cx, cy);
    if (!p) return;
    const land = continentAt(p.lat, p.lon, 1);
    if (mode === 'play') {
      if (land && placed.includes(land)) void talk.speak(say(`name${cap(land)}` as Key));
      return;
    }
    if (land) {
      void playSfx('pop');
      void talk.speak(say(`name${cap(land)}` as Key));
      return;
    }
    const o = oceanAt(p.lat, p.lon);
    if (!o) return;
    void playSfx('splash');
    const r = stage!.getBoundingClientRect();
    bubble = { id: o, x: cx - r.left - R, y: cy - r.top - R, n: (bubble?.n ?? 0) + 1 };
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => (bubble = null), 5000);
    if (!heardOceans.includes(o)) heardOceans = [...heardOceans, o];
    void talk.speak(say(`ocean${cap(o)}` as Key));
  }

  // ---- dragging a piece ----
  function pDown(e: PointerEvent, id: ContinentId) {
    if (mode !== 'play' || held) return;
    const p = pieceOf(id);
    if (p.state !== 'tray' && p.state !== 'fly') return;
    e.stopPropagation();
    capture(e);
    // the point under the finger stays under it while the piece grows to its real size
    const gx = p.ox + (e.clientX - p.left - p.ox) / p.s;
    const gy = p.oy + (e.clientY - p.top - p.oy) / p.s;
    p.ox = gx;
    p.oy = gy;
    p.left = e.clientX - gx;
    p.top = e.clientY - gy;
    p.s = 1;
    p.state = 'drag';
    held = { id, pointer: e.pointerId };
    wiggle = null;
    clearTimeout(nudgeTimer);
    closePop();
    void playSfx('pop');
    if (lastPicked !== id) {
      wrongs = 0;
      stopBlink();
      lastPicked = id;
    }
    void talk.speak(say(`name${cap(id)}` as Key));
    if (level <= 1 || wrongs >= 2) {
      void turnTo(viewOf(id), 900);
      if (!blinkTimer) glow = id;
    }
  }
  let lastPicked: ContinentId | null = null;

  function pMove(e: PointerEvent) {
    if (!held || e.pointerId !== held.pointer) return;
    const p = pieceOf(held.id);
    p.left = e.clientX - p.ox;
    p.top = e.clientY - p.oy;
  }

  function pUp(e: PointerEvent) {
    if (!held || e.pointerId !== held.pointer) return;
    const p = pieceOf(held.id);
    held = null;
    if (!blinkTimer) glow = null;
    const A = { x: p.left + p.ax, y: p.top + p.ay };
    const c = continentById[p.id];
    const v = project(c.at.lat, c.at.lon, lat0, lon0);
    const r = stage!.getBoundingClientRect();
    const T = { x: r.left + R + v.x * R, y: r.top + R + v.y * R };
    const g = geoAt(A.x, A.y);
    const near = v.front && Math.hypot(A.x - T.x, A.y - T.y) < Math.max(0.17 * R, 56);
    const onIt = !!g && continentAt(g.lat, g.lon, 2) === p.id;
    if (near || onIt) void snap(p, T);
    else miss(p, !!g);
  }

  async function snap(p: Piece, T: { x: number; y: number }) {
    p.state = 'snap';
    p.left = T.x - p.ax;
    p.top = T.y - p.ay;
    stopBlink();
    if (wrongs > 0) wrongTotal += wrongs;
    void playSfx('success');
    await wait(380);
    if (!alive) return;
    placed = [...placed, p.id];
    p.state = 'gone';
    glow = null;
    lastPicked = null;
    wrongs = 0;
    const a = c(p.id).animal;
    if (species[a]?.region === 'welt') discover(a);
    popped = p.id;
    clearTimeout(popTimer);
    popTimer = setTimeout(closePop, 5000);
    const whole = placed.length === TOTAL;
    await talk.speak([...praise(), ...say(p.id)], true);
    if (!alive) return;
    if (whole) void finish();
    else poke();
  }
  const c = (id: ContinentId) => continentById[id];

  function miss(p: Piece, onGlobe: boolean) {
    p.state = 'fly';
    p.s = p.home.s;
    p.left = p.home.x - p.ox * (1 - p.s);
    p.top = p.home.y - p.oy * (1 - p.s);
    if (!onGlobe) {
      // dropped beside the Earth: no mistake, just back home
      poke();
      return;
    }
    wrongs++;
    void playSfx('pop');
    if (wrongs >= 2) void help(p.id);
    else void talk.speak(say('puzzleWrong'));
    poke();
  }

  async function help(id: ContinentId) {
    helpedAny = true;
    await turnTo(viewOf(id), 900);
    if (!alive || placed.includes(id)) return;
    startBlink(id);
    void talk.speak(say('look'));
  }

  function startBlink(id: ContinentId) {
    stopBlink();
    let on = true;
    glow = id;
    blinkTimer = setInterval(() => {
      on = !on;
      glow = on ? id : null;
    }, 450);
  }
  function stopBlink() {
    clearInterval(blinkTimer);
    blinkTimer = undefined;
  }

  function closePop() {
    clearTimeout(popTimer);
    popped = null;
  }

  /** After a while without a piece in her hand, Xochi asks again and one piece wiggles (twice at most). */
  function poke() {
    clearTimeout(nudgeTimer);
    if (mode !== 'play' || nudges >= 2) return;
    nudgeTimer = setTimeout(() => {
      if (paused || held || mode !== 'play' || !alive) return poke();
      const left = pieces.filter((p) => p.state === 'tray');
      if (!left.length) return;
      nudges++;
      wiggle = (blinkTimer ? lastPicked : null) ?? left[Math.floor(Math.random() * left.length)].id;
      void talk.speak(say('puzzleNudge'));
      poke();
    }, 14000);
  }

  async function finish() {
    clearTimeout(nudgeTimer);
    recordRound('earth', helpedAny || wrongTotal > 2);
    closePop();
    void playSfx('sparkle');
    await Promise.all([turnTo({ lat0: 15, lon0: lon0 }, 3200, 1), talk.speak(say('puzzleWhole'), true)]);
    if (!alive) return;
    mode = 'oceans';
    void talk.speak(say('oceans'));
  }

  function again() {
    void playSfx('pop');
    stopBlink();
    clearTimeout(bubbleTimer);
    bubble = null;
    heardOceans = [];
    placed = [];
    glow = null;
    wrongs = 0;
    wrongTotal = 0;
    helpedAny = false;
    nudges = 0;
    lastPicked = null;
    mode = 'play';
    level = choicesFor('earth');
    build();
    void talk.speak(say('puzzleIntro'));
    poke();
  }

  function tapXochi() {
    if (mode === 'oceans') void talk.speak(say('oceans'));
    else void talk.speak(say('puzzleIntro'));
  }

  /** Keep the finger's events on this element (a pointer that is already gone cannot be captured: ignore that). */
  function capture(e: PointerEvent) {
    try {
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    } catch {
      /* not a live pointer */
    }
  }

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  onMount(() => {
    level = choicesFor('earth');
    build();
    talk.mood = 'talk';
    void talk.speak(say('puzzleIntro'));
    poke();
  });

  onDestroy(() => {
    alive = false;
    cancelAnimationFrame(raf);
    stopBlink();
    clearTimeout(nudgeTimer);
    clearTimeout(popTimer);
    clearTimeout(bubbleTimer);
  });

  $effect(() => {
    if (paused) clearTimeout(nudgeTimer);
    else untrack(poke);
  });
</script>

<svelte:window bind:innerWidth={W} bind:innerHeight={H} />

<div class="earth" data-level={level} data-mode={mode} data-placed={placed.join(',')}>
  <StarDots round={placed.length} total={TOTAL} />

  <div
    class="stage"
    bind:this={stage}
    style="width:{size}px; height:{size}px"
    data-view="{lat0.toFixed(2)},{lon0.toFixed(2)}"
    onpointerdown={gDown}
    onpointermove={gMove}
    onpointerup={gUp}
    onpointercancel={() => ((drag = null), (rough = false))}
    role="application"
    aria-label="Erde / Tierra"
  >
    <Globe continents {lat0} {lon0} {size} {rough} {placed} {glow} />

    {#if pop}
      <span class="animal on-globe" class:gone={!pop.front} style="transform: translate({pop.x}px, {pop.y}px)" aria-hidden="true">
        {#if c(pop.id).animal === 'xochi'}
          <Xochi mood="happy" />
        {:else if species[c(pop.id).animal]}
          <Sticker sp={species[c(pop.id).animal]} />
        {/if}
      </span>
    {/if}

    {#if bubble}
      {#key bubble.n}
        <span class="bubble" data-ocean={bubble.id} style="transform: translate({bubble.x}px, {bubble.y}px)">{oceanById[bubble.id].label}</span>
      {/key}
    {/if}
  </div>

  {#each pieces as p (p.id)}
    {#if p.state !== 'gone'}
      <img
        class="piece {p.state}"
        class:wiggle={wiggle === p.id && p.state === 'tray'}
        src={p.url}
        alt={p.id}
        data-id={p.id}
        data-ax={p.ax}
        data-ay={p.ay}
        draggable="false"
        style="left:{p.left}px; top:{p.top}px; width:{p.w}px; height:{p.h}px; transform-origin:{p.ox}px {p.oy}px; scale:{p.s}"
        onpointerdown={(e) => pDown(e, p.id)}
        onpointermove={pMove}
        onpointerup={pUp}
        onpointercancel={pUp}
      />
    {/if}
  {/each}

  {#if mode === 'oceans'}
    <div class="actions">
      <RoundButton onclick={again} label="Nochmal / Otra vez" icon="again" emoji="🔁" size={100} />
      <RoundButton onclick={onback} label="Zurück zur Erde / Regresar a la Tierra" icon="continents" emoji="🌍" size={100} />
    </div>
  {/if}

  <XochiButton mood={talk.mood} onclick={tapXochi} place="top-right" width="min(18vw, 26vh)" />
</div>

<style>
  .earth {
    position: fixed;
    inset: 0;
    background: radial-gradient(circle at 50% 50%, #22346e 0%, #121b44 55%, #0b1130 100%);
    display: grid;
    place-items: center;
    overflow: hidden;
  }
  .stage {
    position: relative;
    touch-action: none;
    border-radius: 50%;
  }
  .piece {
    position: fixed;
    touch-action: none;
    cursor: grab;
    filter: drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff) drop-shadow(0 6px 8px rgba(0, 0, 0, 0.45));
    z-index: 5;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
  .piece.tray {
    transition: scale 0.25s ease-out;
  }
  .piece.drag {
    z-index: 8;
    cursor: grabbing;
    transition: scale 0.25s ease-out;
    filter: drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff) drop-shadow(10px 18px 12px rgba(0, 0, 0, 0.45));
  }
  .piece.fly {
    transition: left 0.45s cubic-bezier(0.3, 1.3, 0.5, 1), top 0.45s cubic-bezier(0.3, 1.3, 0.5, 1), scale 0.45s ease-out;
  }
  .piece.snap {
    pointer-events: none;
    transition: left 0.3s ease-out, top 0.3s ease-out, opacity 0.3s ease-in 0.12s;
    opacity: 0;
  }
  .piece.wiggle {
    animation: wiggle 0.9s ease-in-out 3;
  }
  @keyframes wiggle {
    25% { rotate: -6deg; }
    75% { rotate: 6deg; }
  }
  .animal {
    position: absolute;
    left: 50%;
    top: 50%;
    width: min(10vw, 14vh);
    margin-left: calc(min(10vw, 14vh) / -2);
    margin-top: calc(min(10vw, 14vh) / -2);
    filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.35));
    pointer-events: none;
    animation: popin 0.5s cubic-bezier(0.3, 1.6, 0.5, 1);
  }
  @keyframes popin {
    from { scale: 0.2; }
    to { scale: 1; }
  }
  .bubble {
    position: absolute;
    left: 50%;
    top: 50%;
    translate: -50% -50%;
    padding: 8px 16px;
    border-radius: 18px;
    background: #fffdf4;
    color: #22343a;
    font-size: 22px;
    font-weight: 700;
    white-space: nowrap;
    pointer-events: none;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
    animation: popin 0.4s cubic-bezier(0.3, 1.6, 0.5, 1);
  }
  .actions {
    position: fixed;
    right: calc(4vw + 70px);
    bottom: 4vh;
    display: flex;
    gap: 24px;
  }
</style>
