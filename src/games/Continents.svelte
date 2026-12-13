<script lang="ts">
  // Erdteile (Weltall part 2): the Earth painted by continent. She turns it with a finger and taps a continent:
  // it lights up, its animal pops up and Xochi names both. The lens starts "Wo wohnt …?": five rounds, she
  // taps where the animal lives. Never fail: a wrong tap names that continent; after two, or after a while,
  // the Earth turns to the right one and it blinks. Soft adaptivity: at first the Earth turns there by itself.
  import { onDestroy, onMount, untrack } from 'svelte';
  import Globe, { continentAt } from '../ui/Globe.svelte';
  import XochiButton from '../ui/XochiButton.svelte';
  import RoundButton from '../ui/RoundButton.svelte';
  import StarDots from '../ui/StarDots.svelte';
  import Icon from '../ui/Icon.svelte';
  import Sticker from '../ui/Sticker.svelte';
  import Xochi from '../ui/Xochi.svelte';
  import Flight from './Flight.svelte';
  import EarthPuzzle from './EarthPuzzle.svelte';
  import { createTalker } from '../core/talker.svelte';
  import { playSfx } from '../core/audio.svelte';
  import { lines } from '../core/i18n';
  import { species } from '../core/content';
  import { discover } from '../core/progress.svelte';
  import { praise } from '../core/praise';
  import { choicesFor, recordRound } from '../core/adapt.svelte';
  import { PLACES, project, unproject } from '../core/sun';
  import { CONTINENTS, continentById, viewOf, type ContinentId } from '../core/continents';
  import cont from '../../content/lines/continents.json';

  let { paused = false, intro, onback }: { paused?: boolean; intro: Promise<boolean>; onback: () => void } = $props();

  type Key = keyof typeof cont;
  const say = (...ks: Key[]) => ks.flatMap((k) => lines(`continents.${k}`, cont[k]));
  const cap = (id: ContinentId) => (id[0].toUpperCase() + id.slice(1)) as Capitalize<ContinentId>;
  const talk = createTalker();
  const ROUNDS = 5;

  let W = $state(1180);
  let H = $state(820);
  const size = $derived(Math.round(Math.min(H * 0.84, W * 0.6)));
  const R = $derived(size / 2);

  // the view: Europe, Africa and the Americas in front to start with
  let lat0 = $state(18);
  let lon0 = $state(-30);
  let rough = $state(false);
  let lit = $state<ContinentId | null>(null);
  let blink = $state(false);
  let seen = $state<ContinentId[]>([]);
  let popped = $state<ContinentId | null>(null);

  // quiz
  let mode = $state<'explore' | 'quiz' | 'done' | 'fly' | 'puzzle'>('explore');
  let round = $state(0);
  let target = $state<ContinentId | null>(null);
  let wrongs = 0;
  let hintLevel = 0;
  let solved = $state(false);
  let asked = new Set<ContinentId>();
  let hintTimer: ReturnType<typeof setTimeout> | undefined;
  let nextTimer: ReturnType<typeof setTimeout> | undefined;
  let blinkTimer: ReturnType<typeof setInterval> | undefined;
  let raf = 0;

  const animalOf = (id: ContinentId) => continentById[id].animal;
  const spOf = (id: ContinentId) => species[animalOf(id)];

  /** The animal card: only the continent tapped last, until it is closed. */
  const marks = $derived(
    CONTINENTS.filter((c) => c.id === popped).map((c) => {
      const v = project(c.at.lat, c.at.lon, lat0, lon0);
      return { id: c.id, x: v.x * R, y: v.y * R, front: v.front };
    })
  );
  const homes = $derived(
    (['oberbayern', 'cancun'] as const).map((id) => {
      const p = PLACES[id];
      const v = project(p.lat, p.lon, lat0, lon0);
      return { id, x: v.x * R, y: v.y * R, front: v.front, label: id === 'oberbayern' ? 'Oberbayern' : 'Mexiko' };
    })
  );

  // ---- turning the Earth ----
  let drag: { x: number; y: number; lat0: number; lon0: number; moved: boolean } | null = null;
  let stage: HTMLDivElement | undefined = $state();
  const DEG = 180 / Math.PI;

  function down(e: PointerEvent) {
    cancelAnimationFrame(raf);
    drag = { x: e.clientX, y: e.clientY, lat0, lon0, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 12) return;
    drag.moved = true;
    rough = true;
    lon0 = drag.lon0 - (dx / R) * DEG;
    lat0 = Math.max(-62, Math.min(62, drag.lat0 + (dy / R) * DEG));
  }
  function up(e: PointerEvent) {
    if (!drag) return;
    const wasDrag = drag.moved;
    drag = null;
    rough = false;
    if (wasDrag || !stage) return;
    const r = stage.getBoundingClientRect();
    const p = unproject((e.clientX - r.left - R) / R, (e.clientY - r.top - R) / R, lat0, lon0);
    const id = p ? continentAt(p.lat, p.lon, 4) : null;
    if (id) tapContinent(id);
    else closeCard();
  }

  // ---- the animal card: a tap on it, on the sea or beside the Earth closes it, and it goes by itself after a while ----
  let cardTimer: ReturnType<typeof setTimeout> | undefined;
  const CARD_MS = 8000;
  function closeCard() {
    if (mode !== 'explore') return;
    clearTimeout(cardTimer);
    popped = null;
    lit = null;
  }
  function tapBackground(e: PointerEvent) {
    if (e.target === e.currentTarget) closeCard();
  }
  let cardPress: number | null = null;
  function cardDown(e: PointerEvent) {
    e.stopPropagation();
    cardPress = e.pointerId;
  }
  function cardUp(e: PointerEvent) {
    e.stopPropagation();
    if (cardPress !== e.pointerId) return;
    cardPress = null;
    closeCard();
  }

  /** Turn the Earth smoothly so a continent faces us. */
  function turnTo(id: ContinentId, ms = 1100): Promise<void> {
    cancelAnimationFrame(raf);
    const to = viewOf(id);
    const a = { lat0, lon0 };
    const dl = ((((to.lon0 - a.lon0 + 180) % 360) + 360) % 360) - 180;
    const t0 = performance.now();
    rough = true;
    return new Promise((done) => {
      const step = (t: number) => {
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

  function startBlink(id: ContinentId) {
    stopBlink();
    let on = true;
    lit = id;
    blink = true;
    blinkTimer = setInterval(() => {
      on = !on;
      lit = on ? id : null;
    }, 450);
  }
  function stopBlink() {
    clearInterval(blinkTimer);
    blink = false;
  }

  function show(id: ContinentId) {
    if (!seen.includes(id)) seen = [...seen, id];
    popped = id;
    clearTimeout(cardTimer);
    if (mode === 'explore') cardTimer = setTimeout(closeCard, CARD_MS);
    const a = animalOf(id);
    if (species[a]?.region === 'welt') discover(a);
  }

  // ---- explore ----
  function tapContinent(id: ContinentId) {
    if (mode === 'quiz') return answer(id);
    if (mode !== 'explore') return;
    void playSfx('pop');
    lit = id;
    const first = !seen.includes(id);
    show(id);
    const more: Key[] = first && seen.length === CONTINENTS.length ? ['allSeen'] : [];
    void talk.speak(say(id, ...more));
  }

  // ---- quiz ----
  const ask = () => (target === 'nordamerika' ? say('askXochi') : lines(`${animalOf(target!)}.where`, spOf(target!).kid.where));

  function startQuiz() {
    stopBlink();
    clearTimeout(hintTimer);
    mode = 'quiz';
    round = 0;
    asked = new Set();
    void nextRound();
  }

  async function nextRound() {
    const pool = CONTINENTS.map((c) => c.id).filter((id) => !asked.has(id));
    target = pool[Math.floor(Math.random() * pool.length)];
    asked.add(target);
    lit = null;
    popped = null;
    wrongs = 0;
    hintLevel = 0;
    solved = false;
    // easy level: the Earth turns to the continent first, so it is in front
    if (choicesFor('globe') <= 1) await turnTo(target, 900);
    if (mode !== 'quiz') return;
    void talk.speak(ask()).then((d) => d && scheduleHint());
  }

  function scheduleHint() {
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      if (paused || mode !== 'quiz' || solved || !target) return;
      hintLevel++;
      const front = project(continentById[target].at.lat, continentById[target].at.lon, lat0, lon0).front;
      if (hintLevel === 1) void talk.speak([...ask(), ...(front ? [] : say('turn'))]).then((d) => d && scheduleHint());
      else void help();
    }, 9000);
  }

  async function help() {
    if (!target) return;
    hintLevel = Math.max(hintLevel, 2);
    await turnTo(target);
    if (mode !== 'quiz' || solved) return;
    startBlink(target);
    void talk.speak(say('look')).then((d) => d && scheduleHint());
  }

  function answer(id: ContinentId) {
    if (!target || solved) return;
    clearTimeout(hintTimer);
    if (id === target) {
      solved = true;
      stopBlink();
      lit = id;
      show(id);
      round++;
      recordRound('globe', wrongs > 0 || hintLevel > 0);
      void playSfx('success');
      void talk.speak([...praise(), ...say(id)], true).then((d) => {
        if (!d || mode !== 'quiz') return;
        nextTimer = setTimeout(() => {
          if (mode !== 'quiz') return;
          if (round >= ROUNDS) finish();
          else void nextRound();
        }, 900);
      });
    } else {
      wrongs++;
      void playSfx('pop');
      if (!blink) lit = id;
      if (wrongs >= 2) void talk.speak(say(`name${cap(id)}` as Key)).then(() => help());
      else void talk.speak(say(`name${cap(id)}` as Key, 'tryAgain')).then((d) => d && scheduleHint());
    }
  }

  function finish() {
    mode = 'done';
    target = null;
    void playSfx('success');
    void talk.speak(say('done'), true);
  }

  function startFlight() {
    closeCard();
    void playSfx('pop');
    mode = 'fly';
  }

  function startPuzzle() {
    closeCard();
    void playSfx('pop');
    mode = 'puzzle';
  }

  function endFlight() {
    void playSfx('pop');
    mode = 'explore';
  }

  function tapXochi() {
    if (mode === 'quiz' && target && !solved) void talk.speak(ask()).then((d) => d && scheduleHint());
    else void talk.speak(say('intro'));
  }

  onMount(async () => {
    talk.mood = 'talk';
    await intro;
  });

  // the next round must not start on a screen she has already left
  onDestroy(() => {
    clearTimeout(nextTimer);
    clearTimeout(cardTimer);
    cancelAnimationFrame(raf);
    clearTimeout(hintTimer);
    stopBlink();
  });

  $effect(() => {
    if (paused) clearTimeout(hintTimer);
    else if (untrack(() => mode === 'quiz' && !solved)) untrack(scheduleHint);
  });
</script>

<svelte:window bind:innerWidth={W} bind:innerHeight={H} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="continents" onpointerdown={tapBackground}>
  {#if mode === 'quiz' || mode === 'done'}<StarDots {round} total={ROUNDS} />{/if}

  {#if mode === 'fly'}
    <Flight {paused} onback={endFlight} />
  {:else if mode === 'puzzle'}
    <EarthPuzzle {paused} onback={endFlight} />
  {:else if mode === 'done'}
    <div class="done">
      <div class="big-stars" aria-hidden="true">{#each [0, 1, 2] as i (i)}<span class="bs"><Icon name="star" emoji="⭐" /></span>{/each}</div>
      <div class="actions">
        <RoundButton onclick={startQuiz} label="Nochmal / Otra vez" icon="again" emoji="🔁" size={120} />
        <RoundButton onclick={onback} label="Zurück / Regresar" icon="back" emoji="🪐" size={120} />
      </div>
    </div>
  {:else}
    <div
      class="stage"
      bind:this={stage}
      style="width:{size}px; height:{size}px"
      data-view="{lat0.toFixed(2)},{lon0.toFixed(2)}"
      onpointerdown={down}
      onpointermove={move}
      onpointerup={up}
      onpointercancel={() => ((drag = null), (rough = false))}
      role="application"
      aria-label="Erde / Tierra"
    >
      <Globe continents {lat0} {lon0} {size} {lit} {rough} />
      {#each homes as h (h.id)}
        <span class="home on-globe" class:gone={!h.front} style="transform: translate({h.x}px, {h.y}px)" aria-hidden="true"><i></i>{h.label}</span>
      {/each}
      {#each marks as m (m.id)}
        <!-- A tap on the card closes it, but only a tap that also started on it: on the iPad the tap that opened
             the card is sent once more as a click to whatever lies under the finger, which is now the card. -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <span
          class="animal pop on-globe"
          class:gone={!m.front}
          data-animal={m.id}
          style="transform: translate({m.x}px, {m.y}px)"
          onpointerdown={cardDown}
          onpointerup={cardUp}
        >
          {#if animalOf(m.id) === 'xochi'}
            <Xochi mood="idle" />
          {:else if spOf(m.id)}
            <Sticker sp={spOf(m.id)} />
          {/if}
        </span>
      {/each}
    </div>

    {#if mode === 'quiz' && target && !solved}
      <div class="wanted" data-target={target} aria-hidden="true">
        {#if animalOf(target) === 'xochi'}
          <Xochi mood="idle" />
        {:else}
          <Sticker sp={spOf(target)} />
        {/if}
      </div>
    {/if}

    {#if mode === 'explore'}
      <div class="quiz" class:ready={seen.length === CONTINENTS.length}>
        <RoundButton onclick={startQuiz} label="Wo wohnt …? / ¿Dónde vive…?" icon="lens" emoji="🔍" size={110} />
      </div>
      <div class="earthpuzzle">
        <RoundButton onclick={startPuzzle} label="Erde zusammensetzen / Armar la Tierra" icon="puzzle" emoji="🧩" size={110} />
      </div>
      <div class="fly">
        <RoundButton onclick={startFlight} label="Fliegen / Volar" icon="plane" emoji="✈️" size={110} />
      </div>
    {/if}
  {/if}

  {#if mode !== 'fly' && mode !== 'puzzle'}<XochiButton mood={talk.mood} onclick={tapXochi} place="top-right" width="min(18vw, 26vh)" />{/if}
</div>

<style>
  .continents {
    position: fixed;
    inset: 0;
    background: radial-gradient(circle at 40% 45%, #22346e 0%, #121b44 55%, #0b1130 100%);
    display: grid;
    place-items: center;
    overflow: hidden;
  }
  .stage {
    position: relative;
    touch-action: none;
    border-radius: 50%;
  }
  .home {
    position: absolute;
    left: 50%;
    top: 50%;
    display: flex;
    align-items: center;
    gap: 6px;
    margin: -9px 0 0 -9px;
    font-size: 16px;
    color: #22343a;
    pointer-events: none;
    white-space: nowrap;
  }
  .home i {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #ff5d73;
    border: 4px solid #fff;
    box-sizing: border-box;
  }
  .home {
    text-shadow: 0 0 4px #fff, 0 0 4px #fff, 0 0 6px #fff;
  }
  .animal {
    position: absolute;
    left: 50%;
    top: 50%;
    width: min(11vw, 15vh);
    margin-left: calc(min(11vw, 15vh) / -2);
    margin-top: calc(min(11vw, 15vh) / -2);
    filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.35));
  }
  .animal.pop {
    animation: pop 0.5s cubic-bezier(0.3, 1.6, 0.5, 1);
  }
  @keyframes pop {
    from { scale: 0.2; }
    to { scale: 1; }
  }
  .wanted {
    position: fixed;
    left: 4vw;
    top: 50%;
    width: min(17vw, 26vh);
    translate: 0 -50%;
    filter: drop-shadow(0 0 16px rgba(255, 226, 122, 0.7));
    pointer-events: none;
  }
  .quiz {
    position: fixed;
    right: calc(4vw + 70px);
    bottom: 4vh;
  }
  .earthpuzzle {
    position: fixed;
    right: calc(4vw + 70px + 280px);
    bottom: 4vh;
  }
  .fly {
    position: fixed;
    right: calc(4vw + 70px + 140px);
    bottom: 4vh;
  }
  .quiz.ready {
    animation: ready 1.4s ease-in-out infinite;
  }
  @keyframes ready {
    50% { scale: 1.1; filter: drop-shadow(0 0 18px #ffe27a); }
  }
  .done {
    display: grid;
    justify-items: center;
    gap: 5vh;
  }
  .big-stars {
    display: flex;
    gap: 2vw;
    font-size: 12vh;
  }
  .bs {
    width: 1.1em;
    display: inline-grid;
  }
  .actions {
    display: flex;
    gap: 6vw;
  }
</style>
