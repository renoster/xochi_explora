<script lang="ts">
  // "Wer wohnt wo? / ¿Quién vive dónde?" – habitat sorting (spec §8, Seedling: simple drag, snap ~60 px).
  // Never fail, only hint: a wrong home sends the card back and Xochi plays the species' own hint
  // ("Tief im Meer …"), which names its habitat. After a while the right home glows and a hand shows the drag.
  import Icon from '../ui/Icon.svelte';
  import ui from '../../content/ui.json';
  import { settings } from '../core/settings.svelte';
  import { onDestroy, onMount, untrack } from 'svelte';
  import Xochi from '../ui/Xochi.svelte';
  import Sticker from '../ui/Sticker.svelte';
  import { playSfx, sayAll, type Line } from '../core/audio.svelte';
  import { lines, xochi } from '../core/i18n';
  import { homesOf, sortingOf, type Home, type Region, type Species } from '../core/content';
  import { isFound } from '../core/progress.svelte';
  import { praise } from '../core/praise';

  let {
    region,
    paused = false,
    intro,
    onback
  }: { region: Region; paused?: boolean; intro: Promise<boolean>; onback: () => void } = $props();

  const { pool, homes } = untrack(() => sortingOf(region.id));
  const ROUNDS = Math.min(5, pool.length);
  const SNAP = 60;

  const homeLook: Record<Home, { icon: string; line: keyof typeof xochi; label: string }> = {
    water: { icon: '🌊', line: 'homeWater', label: 'Wasser / Agua' },
    forest: { icon: '🌲', line: 'homeForest', label: 'Wald / Bosque' },
    jungle: { icon: '🌴', line: 'homeJungle', label: 'Dschungel / Selva' },
    mountain: { icon: '🏔️', line: 'homeMountain', label: 'Berge / Montañas' },
    desert: { icon: '🌵', line: 'homeDesert', label: 'Wüste / Desierto' },
    beach: { icon: '🏖️', line: 'homeBeach', label: 'Strand / Playa' },
    plants: { icon: '🌿', line: 'homePlants', label: 'Pflanzenfresser / Comen plantas' },
    hunters: { icon: '🦷', line: 'homeHunters', label: 'Jäger / Cazadores' }
  };
  // Dinosaurs: "who eats plants, who hunts?" (region.sort = 'diet'), with its own question and ending.
  const diet = untrack(() => region.sort === 'diet');
  const askLine = () => (diet ? lines('xochi.sortAskDiet', xochi.sortAskDiet) : lines('xochi.sortAsk', xochi.sortAsk));

  let queue: Species[] = [];
  let round = $state(0);
  let target = $state<Species | null>(null);
  let phase = $state<'intro' | 'ask' | 'right' | 'done'>('intro');
  let placed = $state<Record<string, Species[]>>({});
  let mood = $state<'idle' | 'talk' | 'happy'>('idle');
  let glowHome = $state<Home | null>(null);
  let wrongHome = $state<{ h: Home; n: number } | null>(null);
  let hand = $state<{ x: number; y: number } | null>(null);
  let wiggle = $state(0);
  let dealId = $state(0);

  // drag state
  let dx = $state(0);
  let dy = $state(0);
  let dragging = $state(false);
  let flying = $state(false);
  let hover = $state<Home | null>(null);
  let startX = 0;
  let startY = 0;
  let moved = false;

  let cardEl = $state<HTMLButtonElement>();
  const homeEls: Partial<Record<Home, HTMLElement>> = {};

  let hintTimer: ReturnType<typeof setTimeout> | undefined;
  let hintLevel = 0;
  let alive = true;
  /** Every new speech sequence bumps this; an older sequence stops at its next step. */
  let seq = 0;

  const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(([, v]) => v);
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const homeLine = (h: Home) => lines(`xochi.${homeLook[h].line}`, xochi[homeLook[h].line]);

  async function speak(ls: Line[], happy = false) {
    mood = happy ? 'happy' : 'talk';
    const done = await sayAll(ls);
    if (done) mood = 'idle';
    return done;
  }

  /** Deal: species she already found first, so the game repeats what she knows. */
  function deal() {
    const known = shuffle(pool.filter((s) => isFound(s.id)));
    const rest = shuffle(pool.filter((s) => !isFound(s.id)));
    queue = [...known, ...rest].slice(0, ROUNDS);
    round = 0;
    placed = Object.fromEntries(homes.map((h) => [h, []]));
  }

  async function introduceHomes() {
    const my = ++seq;
    for (const h of homes) {
      glowHome = h;
      if (!(await speak(homeLine(h))) || my !== seq || !alive) return false;
    }
    glowHome = null;
    return true;
  }

  async function ask(ls: Line[]) {
    clearTimeout(hintTimer);
    const my = ++seq;
    if ((await speak(ls)) && my === seq && alive) scheduleHint();
  }

  function newRound() {
    const t = queue[round];
    target = t;
    phase = 'ask';
    dx = dy = 0;
    flying = false;
    glowHome = null;
    hand = null;
    wrongHome = null;
    hintLevel = 0;
    dealId++;
    void ask([...lines(`${t.id}.intro`, t.kid.intro, 'both'), ...askLine()]);
  }

  function scheduleHint() {
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      if (paused || phase !== 'ask' || !target || dragging) return;
      hintLevel++;
      wiggle++;
      if (hintLevel >= 2) showHand();
      void ask(lines('xochi.sortAgain', xochi.sortAgain));
    }, 9000);
  }

  /** Glow the right home and let a hand slide from the card to it. */
  function showHand() {
    if (!target || !cardEl) return;
    const h = homes.find((x) => homesOf(target!).includes(x));
    const el = h && homeEls[h];
    if (!h || !el) return;
    glowHome = h;
    const c = cardEl.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    hand = { x: r.left + r.width / 2 - (c.left + c.width / 2), y: r.top + r.height / 2 - (c.top + c.height / 2) };
  }

  function cardCenter() {
    const c = cardEl!.getBoundingClientRect();
    return { x: c.left + c.width / 2, y: c.top + c.height / 2 };
  }

  /** The home under the card's centre, or within SNAP px of it. */
  function homeAt(): Home | null {
    if (!cardEl) return null;
    const p = cardCenter();
    let best: Home | null = null;
    let bestD = SNAP;
    for (const h of homes) {
      const r = homeEls[h]?.getBoundingClientRect();
      if (!r) continue;
      const ddx = Math.max(r.left - p.x, 0, p.x - r.right);
      const ddy = Math.max(r.top - p.y, 0, p.y - r.bottom);
      const d = Math.hypot(ddx, ddy);
      if (d <= bestD) {
        best = h;
        bestD = d;
      }
    }
    return best;
  }

  function down(e: PointerEvent) {
    if (phase !== 'ask' || flying) return;
    cardEl?.setPointerCapture(e.pointerId);
    dragging = true;
    moved = false;
    startX = e.clientX - dx;
    startY = e.clientY - dy;
    clearTimeout(hintTimer);
    hand = null;
  }

  function move(e: PointerEvent) {
    if (!dragging) return;
    dx = e.clientX - startX;
    dy = e.clientY - startY;
    if (Math.hypot(dx, dy) > 14) moved = true;
    hover = homeAt();
  }

  function up() {
    if (!dragging) return;
    dragging = false;
    hover = null;
    if (!moved) {
      // A plain tap on the card: say again who it is.
      dx = dy = 0;
      if (target) void ask([...lines(`${target.id}.intro`, target.kid.intro), ...askLine()]);
      return;
    }
    const h = homeAt();
    if (h) void drop(h);
    else {
      dx = dy = 0;
      scheduleHint();
    }
  }

  /** Card lands in home `h` (by drag, or by tapping the home). */
  async function drop(h: Home) {
    if (phase !== 'ask' || !target || flying) return;
    clearTimeout(hintTimer);
    const t = target;
    if (homesOf(t).includes(h)) {
      phase = 'right';
      glowHome = null;
      hand = null;
      // Fly into the home, then become a small sticker there.
      const el = homeEls[h];
      if (el && cardEl) {
        const r = el.getBoundingClientRect();
        const p = cardCenter();
        flying = true;
        dx += r.left + r.width / 2 - p.x;
        dy += r.top + r.height / 2 - p.y;
      }
      void playSfx('success');
      const my = ++seq;
      await wait(420);
      if (!alive || my !== seq) return;
      placed[h] = [...placed[h], t];
      target = null;
      round++;
      const done = await speak([...praise(), ...homeLine(h)], true);
      if (!done || my !== seq || !alive) return;
      if (round >= ROUNDS) finish();
      else newRound();
    } else {
      // No buzzer: the card floats back and Xochi tells where it really lives.
      wrongHome = { h, n: (wrongHome?.n ?? 0) + 1 };
      dx = dy = 0;
      void playSfx('pop');
      const why = diet && t.kid.eats ? lines(`${t.id}.eats`, t.kid.eats) : lines(`${t.id}.hint`, t.kid.hint);
      void ask([...lines('xochi.sortWrong', xochi.sortWrong), ...why]);
    }
  }

  function finish() {
    phase = 'done';
    void playSfx('success');
    void speak(diet ? lines('xochi.sortDoneDiet', xochi.sortDoneDiet) : lines('xochi.sortDone', xochi.sortDone), true);
  }

  function again() {
    deal();
    newRound();
  }

  function tapXochi() {
    if (phase === 'ask' && target) void ask(askLine());
  }

  onMount(async () => {
    deal();
    mood = 'talk';
    if (!(await intro) || !alive) return;
    if ((await introduceHomes()) && alive) newRound();
  });

  onDestroy(() => {
    alive = false;
    seq++;
    clearTimeout(hintTimer);
  });

  $effect(() => {
    if (paused) clearTimeout(hintTimer);
    else if (untrack(() => phase === 'ask' && target)) untrack(scheduleHint);
  });
  /** Painted habitat pictures (art/ui/homes-*), in the painted look. */
  const pics = $derived(settings.artStyle === 'painted' ? (ui.homes as Record<string, string>) : {});
</script>

<div class="game">
  <div class="dots" aria-hidden="true">
    {#each Array(ROUNDS) as _, i (i)}<i class:on={i < round}>★</i>{/each}
  </div>

  {#if phase === 'done'}
    <div class="done">
      <div class="actions">
        <button class="round-btn paper-btn" onclick={again} aria-label="Nochmal / Otra vez"><Icon name="again" emoji="🔁" /></button>
        <button class="round-btn paper-btn" onclick={onback} aria-label="Zurück / Regresar"><Icon name="back" emoji="🏞️" /></button>
      </div>
    </div>
  {:else if target}
    {#key dealId}
      <button
        bind:this={cardEl}
        class="card"
        class:dragging
        class:flying
        style="--dx:{dx}px; --dy:{dy}px"
        onpointerdown={down}
        onpointermove={move}
        onpointerup={up}
        onpointercancel={up}
        aria-label={target.names.de}
      >
        {#key wiggle}
          <div class="inner" class:wiggle={wiggle > 0}><Sticker sp={target} /></div>
        {/key}
      </button>
      {#if hand && !dragging}
        <div class="hand" style="--hx:{hand.x}px; --hy:{hand.y}px" aria-hidden="true"><Icon name="hand" emoji="👆" /></div>
      {/if}
    {/key}
  {/if}

  <div class="homes" style="--n:{homes.length}">
    {#each homes as h (h)}
      <button
        bind:this={homeEls[h]}
        class="home {h}"
        class:glow={glowHome === h}
        class:hover={hover === h}
        onclick={() => drop(h)}
        aria-label={homeLook[h].label}
      >
        {#key wrongHome?.h === h ? wrongHome.n : 0}
          {#if pics[h]}
            <img class="pic" class:shake={wrongHome?.h === h} src={import.meta.env.BASE_URL + pics[h]} alt="" draggable="false" />
          {:else}
            <span class="icon" class:shake={wrongHome?.h === h}>{homeLook[h].icon}</span>
          {/if}
        {/key}
        <span class="residents">
          {#each placed[h] ?? [] as s (s.id)}
            <span class="resident"><Sticker sp={s} /></span>
          {/each}
        </span>
      </button>
    {/each}
  </div>

  <button class="xochi-btn" onclick={tapXochi} aria-label="Xochi">
    <Xochi {mood} />
  </button>
</div>

<style>
  .game {
    position: fixed;
    inset: 0;
    background: linear-gradient(#bfe8fb 0%, #e6f6fd 55%, #fff6dc 100%);
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
  }
  .dots {
    position: absolute;
    top: max(3vh, var(--safe-top, env(safe-area-inset-top)));
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    gap: 10px;
    font-size: 36px;
  }
  .dots i {
    font-style: normal;
    color: rgba(255, 255, 255, 0.85);
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
    transition: color 0.3s, transform 0.3s;
  }
  .dots i.on {
    color: #ffd34d;
    transform: scale(1.15);
  }
  .card {
    position: absolute;
    z-index: 10;
    top: 12vh;
    left: calc(50% - min(11vw, 15vh));
    width: min(22vw, 30vh);
    border: none;
    background: none;
    padding: 0;
    border-radius: 22%;
    touch-action: none;
    /* translate/scale, not transform: the deal animation owns transform. */
    translate: var(--dx) var(--dy);
    transition: translate 0.4s cubic-bezier(0.3, 1.4, 0.5, 1);
    animation: deal 0.45s ease-out both;
  }
  .card.dragging {
    transition: none;
    scale: 1.08;
    filter: drop-shadow(0 14px 12px rgba(0, 0, 0, 0.25));
  }
  .card.flying {
    scale: 0.35;
    opacity: 0;
    transition: translate 0.42s ease-in, scale 0.42s ease-in, opacity 0.42s ease-in;
  }
  .inner {
    pointer-events: none;
  }
  .inner.wiggle {
    animation: wiggle 0.7s ease-in-out;
  }
  .hand {
    position: absolute;
    z-index: 11;
    top: calc(12vh + min(11vw, 15vh));
    left: calc(50% - 30px);
    font-size: 64px;
    pointer-events: none;
    animation: show-drag 2.2s ease-in-out infinite;
  }
  .homes {
    position: absolute;
    left: max(2vw, env(safe-area-inset-left));
    right: max(2vw, env(safe-area-inset-right));
    bottom: max(2vh, env(safe-area-inset-bottom));
    height: 44vh;
    display: grid;
    grid-template-columns: repeat(var(--n), 1fr);
    gap: 2vw;
  }
  .home {
    position: relative;
    border: 6px solid #fff;
    border-radius: 36px;
    padding: 1.5vh 1vw;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1vh;
    overflow: hidden;
    box-shadow: 0 6px 0 rgba(0, 0, 0, 0.12);
    transition: transform 0.2s;
  }
  .home.water { background: linear-gradient(#8fdaf5, #2f8fcb); }
  .home.forest { background: linear-gradient(#cdeab3, #4f9a4c); }
  .home.jungle { background: linear-gradient(#b6eba8, #22864a); }
  .home.mountain { background: linear-gradient(#f4f8fc 0%, #c9d6e3 45%, #8c9db0 100%); }
  .home.desert { background: linear-gradient(#ffe9b5, #e3a258); }
  .home.beach { background: linear-gradient(#a9e2f7 0 38%, #f4dca8 38% 100%); }
  .home.hover {
    transform: scale(1.04);
    border-color: #ffd34d;
  }
  .home.glow {
    animation: glow 1.2s ease-in-out infinite;
  }
  .icon {
    font-size: min(9vw, 12vh);
    line-height: 1;
    filter: drop-shadow(0 3px 2px rgba(0, 0, 0, 0.15));
  }
  .pic {
    width: min(15vw, 21vh);
    aspect-ratio: 1;
    object-fit: contain;
    pointer-events: none;
  }
  .pic.shake,
  .icon.shake {
    animation: shake 0.5s ease-in-out;
  }
  .residents {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 1vw;
  }
  .resident {
    width: min(9vw, 13vh);
    animation: land 0.45s ease-out both;
  }
  .done {
    position: absolute;
    top: 14vh;
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
  }
  .actions {
    display: flex;
    gap: 5vw;
  }
  .round-btn {
    display: grid;
    place-items: center;
    padding: 0;
    width: 120px;
    height: 120px;
    border-radius: 50%;
    border: 6px solid #fff;
    background: #ffd34d;
    font-size: 60px;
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
    width: min(15vw, 24vh);
    border: none;
    background: none;
    padding: 0;
  }
  @keyframes deal {
    from { transform: translateY(40px) scale(0.8); opacity: 0; }
    to { transform: translateY(0) scale(1); opacity: 1; }
  }
  @keyframes land {
    0% { transform: scale(0.2); }
    60% { transform: scale(1.2); }
    100% { transform: scale(1); }
  }
  @keyframes glow {
    0%, 100% { box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.95); transform: scale(1); }
    50% { box-shadow: 0 0 40px 18px rgba(255, 255, 255, 0.95); transform: scale(1.03); }
  }
  @keyframes wiggle {
    0%, 100% { transform: rotate(0); }
    25% { transform: rotate(-7deg); }
    75% { transform: rotate(7deg); }
  }
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-10px) rotate(-6deg); }
    75% { transform: translateX(10px) rotate(6deg); }
  }
  @keyframes show-drag {
    0% { transform: translate(0, 0); opacity: 0; }
    15% { opacity: 1; }
    70% { transform: translate(var(--hx), var(--hy)); opacity: 1; }
    100% { transform: translate(var(--hx), var(--hy)); opacity: 0; }
  }
  /* painted look (app.css) */
  :global(html.painted) .home {
    background: radial-gradient(circle at 50% 30%, var(--paper-light), var(--paper) 75%);
    border: 3px solid var(--ink-soft);
    border-radius: 28px 34px 30px 36px;
    box-shadow: 0 4px 0 rgba(74, 52, 40, 0.2);
  }
  :global(html.painted) .home.hover {
    border-color: var(--ochre);
  }
  :global(html.painted) .game {
    background: var(--paper) var(--paper-img, none) center / cover no-repeat;
  }
  :global(html.painted) .dots i {
    color: rgba(74, 52, 40, 0.18);
  }
  :global(html.painted) .dots i.on {
    color: var(--ochre);
    text-shadow: none;
  }
</style>
