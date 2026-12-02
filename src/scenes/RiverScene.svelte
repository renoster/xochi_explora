<script lang="ts">
  // M0 scene: "An der Traun" – one tap-to-discover animal (Eisvogel), Xochi as guide.
  import { onDestroy, onMount, untrack } from 'svelte';
  import species from '../../content/species/eisvogel.json';
  import Xochi from '../ui/Xochi.svelte';
  import EisvogelArt from '../species/EisvogelArt.svelte';
  import { playSfx, sayAll, stopAll, type Line } from '../core/audio.svelte';
  import { lines, xochi } from '../core/i18n';

  /** intro: Xochi's greeting, already started by App inside the start tap (iOS gesture rule). */
  let { paused = false, intro }: { paused?: boolean; intro: Promise<boolean> } = $props();

  let found = $state(false);
  let hint = $state(false);
  let mood = $state<'idle' | 'talk' | 'happy'>('idle');
  let move = $state<'idle' | 'dive' | 'hop'>('idle');
  let moveId = $state(0);
  let diveId = $state(0);

  let factIdx = 0;
  let taps = 0;
  let hintTimer: ReturnType<typeof setTimeout> | undefined;
  let moodTimer: ReturnType<typeof setTimeout> | undefined;

  const HINT_AFTER_MS = 8000;

  async function speak(ls: Line[], opts: { delay?: number; happyFirst?: boolean } = {}) {
    clearTimeout(moodTimer);
    if (opts.happyFirst) {
      mood = 'happy';
      moodTimer = setTimeout(() => {
        if (mood === 'happy') mood = 'talk';
      }, 1200);
    } else {
      mood = 'talk';
    }
    const completed = await sayAll(ls, { delay: opts.delay });
    if (completed) {
      clearTimeout(moodTimer);
      mood = 'idle';
    }
    return completed;
  }

  function scheduleHint() {
    clearTimeout(hintTimer);
    if (found) return;
    hintTimer = setTimeout(() => {
      if (paused || found) return;
      hint = true;
      void speak(lines('eisvogel.hint', species.kid.hint, 'primary'));
    }, HINT_AFTER_MS);
  }

  function tapBird() {
    clearTimeout(hintTimer);
    hint = false;
    const first = !found;
    found = true;
    taps++;

    move = taps % 2 === 1 ? 'dive' : 'hop';
    moveId++;
    void playSfx('chirp');
    if (move === 'dive') {
      diveId++;
      setTimeout(() => void playSfx('splash'), 650);
    }

    const fact = species.facts[factIdx];
    factIdx = (factIdx + 1) % species.facts.length;
    void speak(
      [
        ...(first ? lines('xochi.praise', xochi.praise) : []),
        ...lines('eisvogel.intro', species.kid.intro, 'both'),
        ...lines(fact.key, fact)
      ],
      { delay: move === 'dive' ? 1500 : 800, happyFirst: true }
    );
  }

  function tapXochi() {
    void playSfx('pop');
    if (found) {
      void speak(lines('xochi.again', xochi.again));
    } else {
      void speak(lines('xochi.search', xochi.search)).then(scheduleHint);
    }
  }

  onMount(async () => {
    mood = 'talk';
    const completed = await intro;
    if (completed) mood = 'idle';
    scheduleHint();
  });

  onDestroy(() => {
    clearTimeout(hintTimer);
    clearTimeout(moodTimer);
    stopAll();
  });

  // Parent area open: pause hints and speech; resume hints when it closes.
  $effect(() => {
    if (paused) {
      clearTimeout(hintTimer);
      clearTimeout(moodTimer);
      mood = 'idle';
    } else {
      untrack(scheduleHint);
    }
  });

  // Decorative data
  const firs = [
    [90, 640, 1], [175, 655, 0.8], [250, 630, 1.1], [1390, 625, 1], [1470, 650, 0.8], [1545, 630, 1.1]
  ];
  const reeds = [
    [960, 455], [985, 520], [1010, 440], [1040, 545], [1070, 470], [1100, 520], [1125, 445], [1150, 560], [1180, 500]
  ];
  const wave = (y: number, amp: number) => {
    let d = `M-200 ${y}`;
    for (let x = -200; x < 1800; x += 100) d += ` q25 ${-amp} 50 0 t50 0`;
    return d;
  };
</script>

<div class="scene-wrap">
  <svg class="scene" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-label="An der Traun">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#9fd8f2" />
        <stop offset="1" stop-color="#e6f6f0" />
      </linearGradient>
      <linearGradient id="river" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#6cc3d6" />
        <stop offset="1" stop-color="#2a7f9e" />
      </linearGradient>
      <radialGradient id="glow">
        <stop offset="0" stop-color="#fff3a0" stop-opacity="0.95" />
        <stop offset="1" stop-color="#fff3a0" stop-opacity="0" />
      </radialGradient>
    </defs>

    <!-- sky, sun, clouds -->
    <rect width="1600" height="1000" fill="url(#sky)" />
    <circle cx="1290" cy="150" r="64" fill="#ffe58a" />
    <circle cx="1290" cy="150" r="88" fill="#ffe58a" opacity="0.25" />
    <g class="cloud c1">
      <ellipse cx="300" cy="150" rx="90" ry="34" fill="#fff" />
      <ellipse cx="360" cy="130" rx="60" ry="34" fill="#fff" />
      <ellipse cx="250" cy="140" rx="50" ry="28" fill="#fff" />
    </g>
    <g class="cloud c2">
      <ellipse cx="900" cy="100" rx="70" ry="26" fill="#fff" opacity="0.9" />
      <ellipse cx="945" cy="86" rx="46" ry="26" fill="#fff" opacity="0.9" />
    </g>

    <!-- Chiemgau Alps -->
    <path d="M0 540 L170 330 L320 450 L520 220 L700 430 L860 300 L1040 460 L1230 250 L1420 410 L1600 320 L1600 640 L0 640 Z" fill="#a3bcd3" />
    <path d="M520 220 L478 268 L505 262 L522 282 L546 258 L572 270 Z" fill="#fff" />
    <path d="M1230 250 L1190 296 L1215 290 L1232 308 L1255 286 L1278 298 Z" fill="#fff" />
    <path d="M170 330 L140 368 L160 364 L174 378 L190 362 L205 370 Z" fill="#fff" />
    <!-- hills & meadow -->
    <path d="M0 620 Q300 500 640 590 Q920 660 1220 570 Q1430 510 1600 570 L1600 740 L0 740 Z" fill="#86c46e" />
    {#each firs as [x, y, s] (x)}
      <g transform="translate({x} {y}) scale({s})">
        <rect x="-6" y="-10" width="12" height="22" fill="#6b4a2b" />
        <path d="M0 -110 L-38 -40 L38 -40 Z M0 -80 L-46 -6 L46 -6 Z" fill="#3f7f4a" />
      </g>
    {/each}

    <!-- river Traun -->
    <path d="M0 705 Q400 670 800 705 T1600 695 L1600 1000 L0 1000 Z" fill="url(#river)" />
    <g class="waves" fill="none" stroke="#ffffff" stroke-linecap="round">
      <path class="wave w1" d={wave(770, 10)} stroke-width="4" opacity="0.35" />
      <path class="wave w2" d={wave(850, 12)} stroke-width="5" opacity="0.3" />
      <path class="wave w3" d={wave(940, 14)} stroke-width="6" opacity="0.25" />
    </g>

    <!-- mossy stone (Xochi's spot, bottom-left) -->
    <ellipse cx="290" cy="925" rx="230" ry="70" fill="#7d8b8f" />
    <ellipse cx="270" cy="895" rx="190" ry="40" fill="#8fb36a" opacity="0.8" />

    <!-- branch over the water -->
    <path d="M1620 380 Q1320 420 980 478" fill="none" stroke="#6b4a2b" stroke-width="22" stroke-linecap="round" />
    <path d="M1300 418 Q1330 370 1380 352" fill="none" stroke="#6b4a2b" stroke-width="10" stroke-linecap="round" />
    <ellipse cx="1388" cy="348" rx="26" ry="12" fill="#5ea548" transform="rotate(-20 1388 348)" />
    <ellipse cx="1350" cy="372" rx="22" ry="10" fill="#6fb757" transform="rotate(25 1350 372)" />

    <!-- ripple where the bird dives -->
    {#if diveId > 0}
      {#key diveId}
        <g class="ripple" transform="translate(1020 735)">
          <ellipse rx="60" ry="14" fill="none" stroke="#fff" stroke-width="5" />
          <ellipse rx="30" ry="7" fill="none" stroke="#fff" stroke-width="4" />
        </g>
      {/key}
    {/if}

    <!-- the Eisvogel (tap target) -->
    <g
      class="bird-hit"
      transform="translate(1065 474) scale(1.35)"
      role="button"
      tabindex="0"
      aria-label={species.names.de + ' / ' + species.names.es}
      onclick={tapBird}
      onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && tapBird()}
    >
      <circle class="glow" class:on={hint} cx="10" cy="-50" r="120" fill="url(#glow)" />
      {#key moveId}
        <g class="bird-anim {move}">
          <EisvogelArt />
        </g>
      {/key}
      {#if found}
        <g class="sparkles" aria-hidden="true">
          <path d="M-60 -110 l6 14 l14 6 l-14 6 l-6 14 l-6 -14 l-14 -6 l14 -6 Z" fill="#ffe14d" />
          <path d="M80 -130 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 Z" fill="#ffe14d" />
        </g>
      {/if}
      <!-- generous invisible hit area (~120pt on iPad) -->
      <circle cx="10" cy="-50" r="105" fill="transparent" />
    </g>

    <!-- reeds in front of the bird (don't block taps) -->
    <g class="reeds" pointer-events="none">
      {#each reeds as [x, top], i (x)}
        <g class="reed" style="animation-delay:{(i % 4) * -0.7}s">
          <path d="M{x} 720 Q{x + 6} {(720 + top) / 2} {x + (i % 2 ? 10 : -6)} {top}" fill="none" stroke="#4f8f3a" stroke-width="7" stroke-linecap="round" />
          {#if i % 3 === 0}
            <rect x={x + (i % 2 ? 4 : -12)} y={top - 4} width="14" height="44" rx="7" fill="#7a4e2a" />
          {/if}
        </g>
      {/each}
    </g>
  </svg>

  <button class="xochi-btn" onclick={tapXochi} aria-label="Xochi">
    <Xochi {mood} />
  </button>
</div>

<style>
  .scene-wrap {
    position: fixed;
    inset: 0;
    background: #9fd8f2;
  }
  .scene {
    width: 100%;
    height: 100%;
    display: block;
  }
  .bird-hit {
    cursor: pointer;
    outline: none;
  }
  .glow {
    opacity: 0;
    transition: opacity 0.6s;
  }
  .glow.on {
    opacity: 1;
    animation: glow 1.4s ease-in-out infinite;
    transform-box: fill-box;
    transform-origin: center;
  }
  .bird-anim {
    transform-box: fill-box;
    transform-origin: 50% 100%;
  }
  .bird-anim.dive {
    animation: dive 1.6s ease-in-out;
  }
  .bird-anim.hop {
    animation: hop 0.7s ease-out;
  }
  .sparkles {
    animation: twinkle 1.6s ease-in-out infinite;
  }
  .ripple {
    animation: ripple 1.4s ease-out 0.55s both;
    transform-box: fill-box;
    transform-origin: center;
  }
  .reed {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: reed 4s ease-in-out infinite;
  }
  .wave {
    animation: flow 6s linear infinite;
  }
  .w2 {
    animation-duration: 8s;
  }
  .w3 {
    animation-duration: 10s;
  }
  .cloud {
    animation: drift 70s linear infinite alternate;
  }
  .c2 {
    animation-duration: 90s;
  }

  .xochi-btn {
    position: fixed;
    left: max(2vw, env(safe-area-inset-left));
    bottom: max(1vh, env(safe-area-inset-bottom));
    width: min(30vw, 46vh);
    border: none;
    background: none;
    padding: 0;
  }
  .xochi-btn:active {
    transform: scale(0.96);
  }

  @keyframes dive {
    0% { transform: translate(0, 0) rotate(0deg); }
    18% { transform: translate(10px, -40px) rotate(-12deg); }
    42% { transform: translate(-40px, 250px) rotate(70deg); opacity: 1; }
    50% { transform: translate(-45px, 275px) rotate(80deg); opacity: 0; }
    62% { transform: translate(-45px, 260px) rotate(-20deg); opacity: 0; }
    70% { transform: translate(-40px, 240px) rotate(-30deg); opacity: 1; }
    100% { transform: translate(0, 0) rotate(0deg); }
  }
  @keyframes hop {
    0%, 100% { transform: translateY(0) scale(1, 1); }
    35% { transform: translateY(-40px) scale(0.95, 1.06); }
    70% { transform: translateY(0) scale(1.06, 0.94); }
  }
  @keyframes glow {
    0%, 100% { transform: scale(0.9); }
    50% { transform: scale(1.1); }
  }
  @keyframes twinkle {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }
  @keyframes ripple {
    from { transform: scale(0.3); opacity: 1; }
    to { transform: scale(1.8); opacity: 0; }
  }
  @keyframes reed {
    0%, 100% { transform: rotate(-1.5deg); }
    50% { transform: rotate(1.5deg); }
  }
  @keyframes flow {
    from { transform: translateX(0); }
    to { transform: translateX(-100px); }
  }
  @keyframes drift {
    from { transform: translateX(-60px); }
    to { transform: translateX(140px); }
  }
</style>
