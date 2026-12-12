<script lang="ts">
  // "Vom Kakao zum Getränk / Del cacao a la bebida" (Maya & Azteken): four pictures (tree, opened pod, beans drying,
  // the drink) lie mixed up below; she drags them (or taps them) into the row above, left to right. The next place
  // glows; a picture that comes later flies back with "das kommt erst später". Then the Aztec way to make foam:
  // she taps the cup and the cacao is poured from high up, three times, until the foam is thick.
  import { onDestroy, onMount } from 'svelte';
  import RoundButton from '../ui/RoundButton.svelte';
  import XochiButton from '../ui/XochiButton.svelte';
  import StarDots from '../ui/StarDots.svelte';
  import Icon from '../ui/Icon.svelte';
  import { createTalker } from '../core/talker.svelte';
  import { playSfx } from '../core/audio.svelte';
  import { lines } from '../core/i18n';
  import { praise } from '../core/praise';
  import maya from '../../content/lines/maya.json';

  let { paused = false, intro, onback }: { paused?: boolean; intro: Promise<boolean>; onback: () => void } = $props();

  type Key = keyof typeof maya;
  const say = (k: Key) => lines(`maya.${k}`, maya[k]);

  type Step = { id: 'tree' | 'pod' | 'beans' | 'drink'; icon: string; emoji: string; line: Key; label: string };
  const STEPS: Step[] = [
    { id: 'tree', icon: 'cacaoTree', emoji: '🌳', line: 'cacaoTree', label: 'Kakaobaum / Árbol de cacao' },
    { id: 'pod', icon: 'cacaoOpen', emoji: '🥥', line: 'cacaoPod', label: 'Frucht / Fruto' },
    { id: 'beans', icon: 'cacaoBeans', emoji: '🫘', line: 'cacaoBeans', label: 'Bohnen / Semillas' },
    { id: 'drink', icon: 'cacaoCup', emoji: '☕', line: 'cacaoDrink', label: 'Kakao / Cacao' }
  ];
  const POURS = 3;

  const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(([, v]) => v);
  /** Never the right order from the start (that would be no game). */
  function mixed(): Step[] {
    for (;;) {
      const s = shuffle(STEPS);
      if (s.some((x, i) => x.id !== STEPS[i].id)) return s;
    }
  }

  let tray = $state<Step[]>(mixed());
  let placed = $state(0);
  let mode = $state<'order' | 'pour' | 'done'>('order');
  let drag = $state<{ id: string; x: number; y: number; dx: number; dy: number; w: number; moved: boolean } | null>(null);
  let back = $state<{ id: string; n: number } | null>(null);
  let pours = $state(0);
  let pouring = $state(false);
  let busy = $state(false);
  const talk = createTalker();
  const speak = talk.speak;
  let nudgeTimer: ReturnType<typeof setTimeout> | undefined;
  let alive = true;

  const isPlaced = (s: Step) => STEPS.findIndex((x) => x.id === s.id) < placed;

  function nudge() {
    clearTimeout(nudgeTimer);
    if (!alive) return;
    nudgeTimer = setTimeout(() => {
      if (paused || busy) return nudge();
      if (mode === 'order') void speak(say('cacaoWrong')).then((d) => d && nudge());
      else if (mode === 'pour') void speak(say('cacaoPour')).then((d) => d && nudge());
    }, 14000);
  }

  function capture(e: PointerEvent) {
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      /* synthetic pointers (tests) cannot be captured */
    }
  }

  function down(e: PointerEvent, s: Step) {
    if (mode !== 'order' || busy || isPlaced(s)) return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    capture(e);
    drag = { id: s.id, x: r.left, y: r.top, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, moved: false };
  }

  function move(e: PointerEvent) {
    if (!drag) return;
    const x = e.clientX - drag.dx;
    const y = e.clientY - drag.dy;
    drag = { ...drag, x, y, moved: drag.moved || Math.hypot(x - drag.x, y - drag.y) > 6 };
  }

  function up(e: PointerEvent, s: Step) {
    if (!drag || drag.id !== s.id) return;
    const was = drag;
    drag = null;
    // A tap counts like a drop on the row; a drag must end in the upper half (where the row is).
    const onRow = !was.moved || e.clientY < window.innerHeight * 0.55;
    if (onRow) put(s);
  }

  function put(s: Step) {
    const want = STEPS[placed];
    if (s.id === want.id) {
      busy = true;
      placed++;
      void playSfx('pop');
      const last = placed === STEPS.length;
      void speak([...(placed === 1 || last ? praise() : []), ...say(want.line)], true).then((d) => {
        busy = false;
        if (!d) return;
        if (last) startPour();
        else nudge();
      });
    } else {
      back = { id: s.id, n: (back?.n ?? 0) + 1 };
      void playSfx('pop');
      void speak(say('cacaoWrong')).then((d) => d && nudge());
    }
  }

  function startPour() {
    mode = 'pour';
    pours = 0;
    void speak(say('cacaoPour')).then((d) => d && nudge());
  }

  function pour() {
    if (mode !== 'pour' || pouring) return;
    clearTimeout(nudgeTimer);
    pouring = true;
    void playSfx('bubbles');
    setTimeout(() => {
      if (!alive) return;
      pouring = false;
      pours++;
      if (pours >= POURS) {
        mode = 'done';
        void playSfx('success');
        void speak([...praise(), ...say('cacaoDone')], true);
      } else {
        void speak(say('cacaoMore')).then((d) => d && nudge());
      }
    }, 1500);
  }

  function again() {
    void playSfx('pop');
    tray = mixed();
    placed = 0;
    pours = 0;
    mode = 'order';
    back = null;
    void speak(say('cacaoIntro')).then((d) => d && nudge());
  }

  function tapXochi() {
    if (mode === 'order') void speak(say('cacaoIntro')).then((d) => d && nudge());
    else if (mode === 'pour') void speak(say('cacaoPour')).then((d) => d && nudge());
  }

  onMount(async () => {
    talk.mood = 'talk';
    if (await intro) nudge();
  });

  onDestroy(() => {
    alive = false;
    clearTimeout(nudgeTimer);
  });
</script>

<div class="game" data-mode={mode} data-placed={placed} data-pours={pours} data-busy={busy}>
  <StarDots round={mode === 'order' ? placed : STEPS.length} total={STEPS.length} center />

  {#if mode === 'order'}
    <div class="row">
      {#each STEPS as s, i (s.id)}
        <div class="slot" class:next={i === placed} class:filled={i < placed}>
          {#if i < placed}
            <div class="pic in"><Icon name={s.icon} emoji={s.emoji} /></div>
          {/if}
        </div>
        {#if i < STEPS.length - 1}<span class="arrow" aria-hidden="true">➜</span>{/if}
      {/each}
    </div>

    <div class="tray">
      {#each tray as s (s.id)}
        {@const dragging = drag?.id === s.id}
        <button
          class="card paper-btn"
          class:gone={isPlaced(s)}
          class:dragging
          data-step={s.id}
          style={dragging && drag ? `position: fixed; left: ${drag.x}px; top: ${drag.y}px; width: ${drag.w}px; margin: 0; z-index: 30` : ''}
          onpointerdown={(e) => down(e, s)}
          onpointermove={move}
          onpointerup={(e) => up(e, s)}
          onpointercancel={() => (drag = null)}
          aria-label={s.label}
        >
          {#key back?.id === s.id ? back.n : 0}
            <div class="pic" class:shake={back?.id === s.id}><Icon name={s.icon} emoji={s.emoji} /></div>
          {/key}
        </button>
      {/each}
    </div>
  {:else}
    <button class="pourer" class:pouring onclick={pour} aria-label="Gießen / Verter" disabled={mode === 'done'}>
      {#if mode !== 'done'}<div class="cup high"><Icon name="cacaoCup" emoji="☕" /></div>{/if}
      <div class="stream" aria-hidden="true"></div>
      <div class="cup low">
        <div class="foam" style:--f={pours} aria-hidden="true">
          {#each Array(5 + pours * 6) as _, i (i)}
            <i style="left: {8 + ((i * 37) % 84)}%; bottom: {(i % 3) * 14 + Math.floor(i / 6) * 10}%; --s: {0.6 + ((i * 13) % 7) / 10}"></i>
          {/each}
        </div>
        <Icon name="cacaoCup" emoji="☕" />
      </div>
    </button>
    {#if mode === 'done'}
      <div class="actions">
        <RoundButton onclick={again} label="Nochmal / Otra vez" icon="again" emoji="🔁" size={110} />
        <RoundButton onclick={onback} label="Zurück / Regresar" icon="back" emoji="🌽" size={110} />
      </div>
    {/if}
  {/if}

  <XochiButton mood={talk.mood} onclick={tapXochi} place="bottom-left" width="min(18vw, 27vh)" />
</div>

<style>
  .game {
    position: fixed;
    inset: 0;
    background: radial-gradient(circle at 50% 30%, #fff3d9 0%, #f1d5a2 65%, #d9a96c 100%);
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
  }
  :global(html.painted) .game {
    background: var(--paper) var(--paper-img, none) center / cover no-repeat;
  }
  .row {
    position: absolute;
    top: 15vh;
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 1.2vw;
  }
  .slot {
    width: min(17vw, 27vh);
    aspect-ratio: 1;
    border-radius: 18%;
    border: 5px dashed rgba(106, 74, 56, 0.35);
    background: rgba(255, 255, 255, 0.35);
    display: grid;
    place-items: center;
    padding: 5%;
    font-size: min(9vw, 14vh);
  }
  .slot.next {
    border-color: #f2b632;
    animation: glow 1.4s ease-in-out infinite;
  }
  .slot.filled {
    border: 5px solid #fff;
    background: #fffaf0;
    box-shadow: 0 5px 0 rgba(0, 0, 0, 0.12);
  }
  .arrow {
    font-size: 40px;
    color: rgba(106, 74, 56, 0.5);
  }
  .pic {
    width: 100%;
    height: 100%;
    display: grid;
    place-items: center;
  }
  /* the painted picture fills the card (a % size inside the centring grid would shrink it to a stamp) */
  .pic :global(img.icon),
  .cup :global(img.icon) {
    width: 100%;
    height: 100%;
  }
  .slot,
  .card {
    position: relative;
  }
  .slot .pic,
  .card .pic {
    position: absolute;
    inset: 9%;
    width: auto;
    height: auto;
  }
  .card {
    box-sizing: border-box;
    height: min(15vw, 25vh);
    border-radius: 18%;
  }
  .slot {
    box-sizing: border-box;
    height: min(17vw, 27vh);
  }
  .tray {
    align-items: flex-start;
  }
  .pic.in {
    animation: snap 0.4s cubic-bezier(0.3, 1.5, 0.5, 1) both;
  }
  .pic.shake {
    animation: shake 0.5s ease-in-out;
  }
  .tray {
    position: absolute;
    bottom: 8vh;
    left: 22vw;
    right: 4vw;
    display: flex;
    justify-content: center;
    gap: 2.5vw;
  }
  .card {
    width: min(15vw, 25vh);
    aspect-ratio: 1;
    border-radius: 18%;
    border: 5px solid #fff;
    background: #fffaf0;
    box-shadow: 0 6px 0 rgba(0, 0, 0, 0.14);
    padding: 5%;
    font-size: min(8vw, 13vh);
    touch-action: none;
    animation: deal 0.45s ease-out both;
  }
  .card.gone {
    visibility: hidden;
  }
  .card.dragging {
    transform: scale(1.08);
    box-shadow: 0 14px 18px rgba(0, 0, 0, 0.2);
  }
  .pourer {
    position: absolute;
    inset: 0;
    border: none;
    background: none;
    padding: 0;
  }
  .cup {
    position: absolute;
    width: min(22vw, 34vh);
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    font-size: min(14vw, 22vh);
  }
  .cup.low {
    left: 50%;
    bottom: 10vh;
    transform: translateX(-50%);
  }
  .cup.high {
    left: 56%;
    top: 6vh;
    width: min(15vw, 24vh);
    transform: rotate(-20deg);
    transition: transform 0.5s ease-in-out;
    transform-origin: 20% 70%;
  }
  .pouring .cup.high {
    transform: rotate(-105deg) translate(-4vh, -2vw);
  }
  .stream {
    position: absolute;
    left: calc(50% + 0.5vw);
    top: 22vh;
    width: 1.4vw;
    height: 0;
    border-radius: 1vw;
    background: linear-gradient(#6b3d22, #8a5534);
    opacity: 0;
  }
  .pouring .stream {
    animation: stream 1.4s ease-in-out;
  }
  /* sits on the rim of the painted clay bowl (the bowl fills the lower left of its picture) */
  .foam {
    position: absolute;
    left: 10%;
    right: 30%;
    bottom: 47%;
    height: calc(8% + var(--f) * 6%);
    z-index: 1;
    transition: height 0.6s;
  }
  .foam i {
    position: absolute;
    width: calc(22% * var(--s));
    aspect-ratio: 1;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #fffaf0, #e8cfae 70%);
    box-shadow: 0 1px 2px rgba(80, 50, 30, 0.25);
    animation: bubble 0.6s ease-out both;
  }
  .actions {
    position: absolute;
    top: 18vh;
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    gap: 5vw;
  }
  @keyframes stream {
    0% { opacity: 0; height: 0; }
    25% { opacity: 1; height: 50vh; }
    75% { opacity: 1; height: 50vh; top: 22vh; }
    100% { opacity: 0; height: 0; top: 72vh; }
  }
  @keyframes bubble {
    from { transform: scale(0); }
    to { transform: scale(1); }
  }
  @keyframes deal {
    from { opacity: 0; translate: 0 30px; }
    to { opacity: 1; translate: 0 0; }
  }
  @keyframes snap {
    from { transform: scale(1.3); }
    to { transform: scale(1); }
  }
  @keyframes glow {
    50% { box-shadow: 0 0 26px 6px rgba(255, 226, 122, 0.9); }
  }
  @keyframes shake {
    20%, 60% { transform: translateX(-12px) rotate(-3deg); }
    40%, 80% { transform: translateX(12px) rotate(3deg); }
  }
</style>
