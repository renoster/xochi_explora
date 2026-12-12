<script lang="ts">
  // "Pyramide bauen / Construir la pirámide" (Maya & Azteken): she builds the pyramid of Chichén Itzá terrace by
  // terrace: the next stone waits on the right, she drags it up (or taps it) and it drops into place while Xochi
  // counts. Each terrace carries its number in Maya dots and bars (a bar is five). Nine terraces like the real
  // El Castillo, then the temple on top, then the stairs with the stone serpent head at their foot. The sun goes
  // down and, as around the equinoxes, triangles of light crawl down the balustrade to the head: Kukulcán.
  import { onDestroy, onMount } from 'svelte';
  import RoundButton from '../ui/RoundButton.svelte';
  import XochiButton from '../ui/XochiButton.svelte';
  import { createTalker } from '../core/talker.svelte';
  import { playSfx } from '../core/audio.svelte';
  import { lines } from '../core/i18n';
  import { praise } from '../core/praise';
  import maya from '../../content/lines/maya.json';
  import ui from '../../content/ui.json';
  import { TERRACES, terrace, mayaDigits, TEMPLE, GROUND, STAIR_W, CX } from './pyramid';

  let { paused = false, intro, onback }: { paused?: boolean; intro: Promise<boolean>; onback: () => void } = $props();

  type Key = keyof typeof maya;
  const say = (k: Key) => lines(`maya.${k}`, maya[k]);
  const base = import.meta.env.BASE_URL;
  const bg = (ui.bg as Record<string, string>)['pyramid-plaza'];

  /** 0..9 terraces placed, 10 = with the temple. */
  let built = $state(0);
  let mode = $state<'build' | 'stairs' | 'evening' | 'serpent' | 'done'>('build');
  let lit = $state(0);
  let drag = $state<{ x: number; y: number; moved: boolean } | null>(null);
  let headTapped = $state(false);
  let busy = $state(false);
  let alive = true;
  let svg: SVGSVGElement | undefined = $state();
  let nudgeTimer: ReturnType<typeof setTimeout> | undefined;
  const talk = createTalker();
  const speak = talk.speak;
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const TRAY = { x: 1330, y: 380 };
  /** The waiting stone: the next terrace (or the temple), shown small on the right. */
  const next = $derived(built < TERRACES ? terrace(built) : built === TERRACES ? TEMPLE : null);
  const trayScale = $derived(next ? Math.min(1, 200 / next.w) : 1);

  function toSvg(e: PointerEvent) {
    const m = svg?.getScreenCTM();
    if (!svg || !m) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }

  function nudge() {
    clearTimeout(nudgeTimer);
    if (!alive) return;
    nudgeTimer = setTimeout(() => {
      if (paused || busy || mode !== 'build') return nudge();
      void speak(say('pyNudge')).then((d) => d && nudge());
    }, 12000);
  }

  function capture(e: PointerEvent) {
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {
      /* synthetic pointers (tests) cannot be captured */
    }
  }

  function down(e: PointerEvent) {
    if (mode !== 'build' || busy || !next) return;
    capture(e);
    const p = toSvg(e);
    drag = { ...p, moved: false };
  }

  function move(e: PointerEvent) {
    if (!drag) return;
    const p = toSvg(e);
    drag = { ...p, moved: drag.moved || Math.hypot(p.x - TRAY.x, p.y - TRAY.y) > 40 };
  }

  function up() {
    if (!drag) return;
    const d = drag;
    drag = null;
    // a tap places it too; a drag must leave the tray corner
    if (!d.moved || Math.hypot(d.x - TRAY.x, d.y - TRAY.y) > 120) void place();
  }

  async function place() {
    if (busy || !next) return;
    busy = true;
    clearTimeout(nudgeTimer);
    built++;
    void playSfx('stomp');
    if (built <= TERRACES) {
      await speak(say(`py${built}` as Key), built === TERRACES);
      busy = false;
      if (built === TERRACES) void speak(say('pyTemple')).then((d) => d && nudge());
      else nudge();
      return;
    }
    // the temple is on: stairs, evening, the serpent of light
    await speak([...praise(), ...say('pyStairs')], true);
    if (!alive) return;
    mode = 'stairs';
    void playSfx('sparkle');
    await wait(1800);
    if (!alive) return;
    mode = 'evening';
    await speak(say('pyEvening'));
    if (!alive) return;
    mode = 'serpent';
    for (lit = 1; lit <= 7; lit++) {
      void playSfx('sparkle');
      await wait(650);
      if (!alive) return;
    }
    await speak(say('pySerpent'));
    busy = false;
  }

  function tapHead() {
    if (mode !== 'serpent' && mode !== 'done') return;
    headTapped = true;
    void playSfx('success');
    void speak(say('pyKukulkan'), true).then(() => {
      if (alive) mode = 'done';
    });
  }

  function again() {
    void playSfx('pop');
    built = 0;
    lit = 0;
    headTapped = false;
    mode = 'build';
    busy = false;
    void speak(say('pyIntro')).then((d) => d && nudge());
  }

  function tapXochi() {
    if (mode === 'build' && !busy) void speak(say('pyNudge')).then((d) => d && nudge());
    else if (mode === 'serpent' && !busy) void speak(say('pySerpent'));
  }

  onMount(async () => {
    talk.mood = 'talk';
    if (await intro) nudge();
  });

  onDestroy(() => {
    alive = false;
    clearTimeout(nudgeTimer);
  });

  const stairTop = GROUND - TERRACES * terrace(0).h;
  const evening = $derived(mode === 'evening' || mode === 'serpent' || mode === 'done');
</script>

<div class="game" data-mode={mode} data-built={built} data-lit={lit} data-busy={busy}>
  <img class="bg" class:evening src={base + bg} alt="" draggable="false" />
  <div class="sky" class:evening aria-hidden="true"></div>

  <svg bind:this={svg} viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-label="Pyramide / Pirámide">
    <defs>
      <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ddd2b6" />
        <stop offset="1" stop-color="#bcae8c" />
      </linearGradient>
      <linearGradient id="stoneSide" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#b3a37f" />
        <stop offset="1" stop-color="#9a8a68" />
      </linearGradient>
      <radialGradient id="sunlight">
        <stop offset="0" stop-color="#fff3a0" stop-opacity="1" />
        <stop offset="1" stop-color="#ffcf4a" stop-opacity="0.85" />
      </radialGradient>
    </defs>

    <ellipse cx={CX} cy={GROUND + 10} rx="600" ry="40" fill="#5d6b3a" opacity="0.25" />

    {#each Array(Math.min(built, TERRACES)) as _, i (i)}
      {@const t = terrace(i)}
      <g class="terrace" data-terrace={i + 1}>
        <path d="M{t.x} {t.y + t.h} L{t.x + 10} {t.y} L{t.x + t.w - 10} {t.y} L{t.x + t.w} {t.y + t.h} Z" fill="url(#stone)" stroke="#5a4a3a" stroke-width="3" stroke-linejoin="round" />
        <path d="M{t.x + 6} {t.y + 16} H{t.x + t.w - 6}" stroke="#a89878" stroke-width="3" />
        <path d="M{t.x + t.w - 10} {t.y} L{t.x + t.w} {t.y + t.h}" stroke="#7d6d52" stroke-width="6" opacity={evening ? 0.9 : 0.4} />
        <!-- its number in Maya dots and bars -->
        <g transform="translate({t.x + 46} {t.y + t.h - 10})" class="digit">
          {#each mayaDigits(i + 1).bars as _, b (b)}
            <rect x="-20" y={-8 - b * 12} width="40" height="8" rx="3" fill="#3f6f8f" />
          {/each}
          {#each Array(mayaDigits(i + 1).dots) as _, d (d)}
            {@const n = mayaDigits(i + 1).dots}
            <circle cx={(d - (n - 1) / 2) * 12} cy={-14 - mayaDigits(i + 1).bars.length * 12} r="4.5" fill="#3f6f8f" />
          {/each}
        </g>
      </g>
    {/each}

    {#if built > TERRACES}
      <g class="terrace temple">
        <rect x={TEMPLE.x} y={TEMPLE.y} width={TEMPLE.w} height={TEMPLE.h} fill="url(#stone)" stroke="#5a4a3a" stroke-width="3" />
        <rect x={TEMPLE.x - 10} y={TEMPLE.y - 14} width={TEMPLE.w + 20} height="18" fill="#cbbf9f" stroke="#5a4a3a" stroke-width="3" />
        <rect x={CX - 26} y={TEMPLE.y + 34} width="52" height={TEMPLE.h - 34} rx="4" fill="#3d3328" />
      </g>
    {/if}

    {#if mode !== 'build'}
      <g class="stairs">
        <rect x={CX - STAIR_W / 2} y={stairTop} width={STAIR_W} height={GROUND - stairTop} fill="#c9bc9a" stroke="#5a4a3a" stroke-width="3" />
        {#each Array(30) as _, k (k)}
          <path d="M{CX - STAIR_W / 2} {stairTop + (k + 1) * ((GROUND - stairTop) / 30)} h{STAIR_W}" stroke="#9c8d6c" stroke-width="2" />
        {/each}
        <!-- the balustrades -->
        <rect x={CX - STAIR_W / 2 - 22} y={stairTop} width="22" height={GROUND - stairTop} fill="#b8aa86" stroke="#5a4a3a" stroke-width="3" />
        <rect x={CX + STAIR_W / 2} y={stairTop} width="22" height={GROUND - stairTop} fill="#b8aa86" stroke="#5a4a3a" stroke-width="3" />
      </g>
      <!-- the serpent of light: seven triangles crawl down the left balustrade -->
      {#each Array(7) as _, k (k)}
        {@const h = (GROUND - stairTop - 20) / 7}
        {@const y0 = stairTop + 10 + k * h}
        {@const x0 = CX - STAIR_W / 2 - 22}
        <path class="light" class:on={lit > k} d="M{x0} {y0} L{x0 + 22} {y0 + h / 2} L{x0} {y0 + h} Z" fill="url(#sunlight)" />
      {/each}
      <!-- the stone serpent head at the foot of the stairs -->
      <g
        class="head"
        class:glow={mode === 'serpent' || headTapped}
        role="button"
        tabindex="-1"
        aria-label="Kukulcán"
        onclick={tapHead}
        onkeydown={() => {}}
        transform="translate({CX - STAIR_W / 2 - 11} {GROUND - 6})"
      >
        <circle r="70" fill="transparent" />
        <path d="M-44 0 C-48 -30 -30 -46 -4 -46 C22 -46 38 -34 40 -18 L52 -12 L40 -4 L40 0 Z" fill="#cdbf9a" stroke="#5a4a3a" stroke-width="3" stroke-linejoin="round" />
        <path d="M-40 -10 C-20 -4 10 -4 40 -8" stroke="#5a4a3a" stroke-width="3" fill="none" />
        <circle cx="12" cy="-30" r="6" fill="#3d3328" />
        <path d="M-30 -42 C-26 -56 -14 -60 -4 -50 M-16 -46 C-10 -62 6 -62 10 -48" stroke="#5a8f5a" stroke-width="5" fill="none" stroke-linecap="round" />
      </g>
      <g transform="translate({CX + STAIR_W / 2 + 11} {GROUND - 6}) scale(-1 1)">
        <path d="M-44 0 C-48 -30 -30 -46 -4 -46 C22 -46 38 -34 40 -18 L52 -12 L40 -4 L40 0 Z" fill="#cdbf9a" stroke="#5a4a3a" stroke-width="3" stroke-linejoin="round" />
        <circle cx="12" cy="-30" r="6" fill="#3d3328" />
      </g>
    {/if}

    {#if next && mode === 'build'}
      {@const at = drag ?? TRAY}
      <g
        class="tray"
        class:dragging={!!drag}
        role="button"
        tabindex="-1"
        aria-label="Stein / Piedra"
        transform="translate({at.x} {at.y}) scale({drag ? Math.min(1, trayScale * 1.6) : trayScale})"
        onpointerdown={down}
        onpointermove={move}
        onpointerup={up}
        onpointercancel={() => (drag = null)}
      >
        <rect x={-next.w / 2 - 30} y={-next.h - 30} width={next.w + 60} height={next.h + 60} fill="transparent" />
        <g class="bob">
          <rect x={-next.w / 2} y={-next.h} width={next.w} height={next.h} rx="4" fill="url(#stone)" stroke="#5a4a3a" stroke-width="4" />
          <path d="M{-next.w / 2 + 6} {-next.h + 16} H{next.w / 2 - 6}" stroke="#a89878" stroke-width="3" />
        </g>
      </g>
    {/if}
  </svg>

  {#if mode === 'done'}
    <div class="actions">
      <RoundButton onclick={again} label="Nochmal / Otra vez" icon="again" emoji="🔁" size={110} />
      <RoundButton onclick={onback} label="Zurück / Regresar" icon="back" emoji="🌽" size={110} />
    </div>
  {/if}

  <XochiButton mood={talk.mood} onclick={tapXochi} place="bottom-left" width="min(18vw, 27vh)" />
</div>

<style>
  .game {
    position: fixed;
    inset: 0;
    overflow: hidden;
    background: linear-gradient(#9fd3f0, #d7eef7 55%, #8fbf6a 56%, #6fa04f);
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
  }
  .bg,
  .sky,
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .bg {
    object-fit: cover;
    transition: filter 3s ease-in-out;
  }
  .bg.evening {
    filter: brightness(0.72) saturate(1.2) sepia(0.35) hue-rotate(-12deg);
  }
  .sky {
    background: linear-gradient(rgba(120, 70, 150, 0.55), rgba(255, 140, 60, 0.45) 45%, rgba(255, 140, 60, 0) 70%);
    opacity: 0;
    transition: opacity 3s ease-in-out;
    pointer-events: none;
  }
  .sky.evening {
    opacity: 1;
  }
  .terrace {
    animation: drop 0.55s cubic-bezier(0.4, 1.6, 0.6, 1) both;
  }
  .stairs {
    animation: rise 1.6s ease-out both;
    transform-box: fill-box;
    transform-origin: 50% 100%;
  }
  .light {
    opacity: 0;
    transition: opacity 0.6s;
  }
  .light.on {
    opacity: 1;
    filter: drop-shadow(0 0 8px #ffd35a);
  }
  .head {
    cursor: pointer;
  }
  .head.glow {
    animation: headglow 1.4s ease-in-out infinite;
  }
  .tray {
    cursor: grab;
    touch-action: none;
  }
  .tray .bob {
    animation: bob 1.6s ease-in-out infinite alternate;
  }
  .tray.dragging .bob {
    animation: none;
  }
  .actions {
    position: absolute;
    top: max(3vh, var(--safe-top, env(safe-area-inset-top)));
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    gap: 5vw;
  }
  @keyframes drop {
    from { transform: translateY(-160px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  @keyframes rise {
    from { transform: scaleY(0); }
    to { transform: scaleY(1); }
  }
  @keyframes bob {
    from { transform: translateY(0); }
    to { transform: translateY(-14px); }
  }
  @keyframes headglow {
    50% { filter: drop-shadow(0 0 16px #ffd35a) brightness(1.15); }
  }
</style>
