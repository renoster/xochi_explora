<script lang="ts">
  // "Wo ist …? / ¿Dónde está …?" (spec §8 "Find it!", Seedling: 3 big choices, never fail, only hint).
  import { onDestroy, onMount, untrack } from 'svelte';
  import Xochi from '../ui/Xochi.svelte';
  import Icon from '../ui/Icon.svelte';
  import Sticker from '../ui/Sticker.svelte';
  import { playCall, playSfx, sayAll, type Line } from '../core/audio.svelte';
  import { lines, xochi } from '../core/i18n';
  import { speciesOf, type Region, type Species } from '../core/content';
  import { isFound } from '../core/progress.svelte';
  import { praise } from '../core/praise';

  let {
    region,
    paused = false,
    intro,
    onback
  }: { region: Region; paused?: boolean; intro: Promise<boolean>; onback: () => void } = $props();

  const ROUNDS = 5;
  const CHOICES = 3;
  const pool = untrack(() => speciesOf(region.id));

  let round = $state(0);
  let target = $state<Species | null>(null);
  let choices = $state<Species[]>([]);
  let phase = $state<'ask' | 'right' | 'done'>('ask');
  let wrong = $state<{ id: string; n: number } | null>(null);
  let glowTarget = $state(false);
  let mood = $state<'idle' | 'talk' | 'happy'>('idle');
  let hintTimer: ReturnType<typeof setTimeout> | undefined;
  let hintLevel = 0;
  let dealId = $state(0);
  let last: string | undefined;

  const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(([, v]) => v);

  async function speak(ls: Line[], happy = false) {
    mood = happy ? 'happy' : 'talk';
    const done = await sayAll(ls);
    if (done) mood = 'idle';
    return done;
  }

  function scheduleHint() {
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      if (paused || phase !== 'ask' || !target) return;
      hintLevel++;
      if (hintLevel >= 2) glowTarget = true;
      void speak(lines(`${target.id}.where`, target.kid.where)).then((d) => d && scheduleHint());
    }, 7000);
  }

  function newRound() {
    const known = pool.filter((s) => isFound(s.id));
    const base = (known.length >= CHOICES ? known : pool).filter((s) => s.id !== last);
    const t = shuffle(base)[0];
    last = t.id;
    target = t;
    choices = shuffle([t, ...shuffle(pool.filter((s) => s.id !== t.id)).slice(0, CHOICES - 1)]);
    phase = 'ask';
    glowTarget = false;
    hintLevel = 0;
    wrong = null;
    dealId++;
    void speak(lines(`${t.id}.where`, t.kid.where)).then((d) => d && scheduleHint());
  }

  function choose(s: Species) {
    if (phase !== 'ask' || !target) return;
    clearTimeout(hintTimer);
    if (s.id === target.id) {
      phase = 'right';
      round++;
      void playSfx('success');
      void speak([...praise(), ...lines(`${s.id}.intro`, s.kid.intro, 'both')], true).then((d) => {
        if (!d) return;
        if (round >= ROUNDS) finish();
        else newRound();
      });
    } else {
      // No buzzer: the tapped species simply says who it is, then Xochi asks again.
      wrong = { id: s.id, n: (wrong?.n ?? 0) + 1 };
      void playCall(s);
      void speak([
        ...lines(`${s.id}.intro`, s.kid.intro),
        ...lines('xochi.tryAgain', xochi.tryAgain),
        ...lines(`${target.id}.where`, target.kid.where)
      ]).then((d) => d && scheduleHint());
    }
  }

  function finish() {
    phase = 'done';
    void playSfx('success');
    void speak(lines('xochi.findDone', xochi.findDone), true);
  }

  function again() {
    round = 0;
    newRound();
  }

  function tapXochi() {
    if (phase === 'ask' && target) void speak(lines(`${target.id}.where`, target.kid.where)).then((d) => d && scheduleHint());
  }

  onMount(async () => {
    mood = 'talk';
    if (await intro) newRound();
  });

  onDestroy(() => clearTimeout(hintTimer));

  $effect(() => {
    if (paused) clearTimeout(hintTimer);
    else if (untrack(() => phase === 'ask' && target)) untrack(scheduleHint);
  });
</script>

<div class="game">
  <div class="dots" aria-hidden="true">
    {#each Array(ROUNDS) as _, i (i)}<i class:on={i < round}>★</i>{/each}
  </div>

  {#if phase === 'done'}
    <div class="done">
      <div class="big-stars" aria-hidden="true">{#each [0, 1, 2] as i (i)}<span class="bs"><Icon name="star" emoji="⭐" /></span>{/each}</div>
      <div class="actions">
        <button class="round-btn paper-btn" onclick={again} aria-label="Nochmal / Otra vez"><Icon name="again" emoji="🔁" /></button>
        <button class="round-btn paper-btn" onclick={onback} aria-label="Zurück / Regresar"><Icon name="back" emoji="🏞️" /></button>
      </div>
    </div>
  {:else}
    <div class="cards">
      {#each choices as s (s.id + dealId)}
        <button
          class="card"
          class:glow={glowTarget && s.id === target?.id}
          class:right={phase === 'right' && s.id === target?.id}
          class:dim={phase === 'right' && s.id !== target?.id}
          class:shake={wrong?.id === s.id}
          style={wrong?.id === s.id ? `--n:${wrong.n}` : ''}
          onclick={() => choose(s)}
          aria-label={s.names.de}
        >
          {#key wrong?.id === s.id ? wrong.n : 0}
            <div class="inner"><Sticker sp={s} /></div>
          {/key}
        </button>
      {/each}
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
    background: radial-gradient(circle at 50% 40%, #bff0e6 0%, #7fd3c9 60%, #4fb8b0 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .dots {
    position: absolute;
    top: max(3vh, var(--safe-top, env(safe-area-inset-top)));
    display: flex;
    gap: 10px;
    font-size: 36px;
    font-style: normal;
  }
  .dots i {
    font-style: normal;
    color: rgba(255, 255, 255, 0.55);
    transition: color 0.3s, transform 0.3s;
  }
  .dots i.on {
    color: #ffd34d;
    transform: scale(1.15);
    text-shadow: 0 2px 0 rgba(0, 0, 0, 0.1);
  }
  .cards {
    display: flex;
    gap: 4vw;
    margin-top: 4vh;
  }
  .card {
    width: min(26vw, 40vh);
    border: none;
    background: none;
    padding: 0;
    border-radius: 22%;
    transition: transform 0.3s, opacity 0.3s;
    animation: deal 0.45s ease-out both;
  }
  .card:nth-child(2) {
    animation-delay: 0.08s;
  }
  .card:nth-child(3) {
    animation-delay: 0.16s;
  }
  .card:active {
    transform: scale(0.95);
  }
  .card.glow {
    animation: glow 1.2s ease-in-out infinite;
  }
  .card.right {
    transform: scale(1.12);
    animation: hooray 0.8s ease-out;
  }
  .card.dim {
    animation: none;
    opacity: 0.35;
  }
  .card.shake .inner {
    animation: shake 0.5s ease-in-out;
  }
  .done {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4vh;
  }
  .big-stars {
    font-size: min(14vw, 20vh);
    animation: hooray 1s ease-out;
  }
  .actions {
    display: flex;
    gap: 5vw;
  }
  .round-btn {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    border: 6px solid #fff;
    background: #ffd34d;
    font-size: 60px;
    box-shadow: 0 6px 0 rgba(0, 0, 0, 0.15);
  }
  .round-btn:active {
    transform: scale(0.93);
  }
  .xochi-btn {
    position: fixed;
    left: max(2vw, env(safe-area-inset-left));
    bottom: max(1vh, env(safe-area-inset-bottom));
    width: min(20vw, 30vh);
    border: none;
    background: none;
    padding: 0;
  }
  @keyframes deal {
    from { transform: translateY(40px) scale(0.8); opacity: 0; }
    to { transform: translateY(0) scale(1); opacity: 1; }
  }
  @keyframes glow {
    0%, 100% { box-shadow: 0 0 0 0 rgba(255, 240, 120, 0.9); transform: scale(1); }
    50% { box-shadow: 0 0 40px 18px rgba(255, 240, 120, 0.9); transform: scale(1.05); }
  }
  @keyframes hooray {
    0% { transform: scale(1); }
    40% { transform: scale(1.22) rotate(-4deg); }
    70% { transform: scale(1.08) rotate(3deg); }
    100% { transform: scale(1.12); }
  }
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-10px) rotate(-3deg); }
    75% { transform: translateX(10px) rotate(3deg); }
  }
  /* painted look (app.css) */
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
  .bs {
    display: inline-grid;
    width: 1.1em;
    height: 1.1em;
  }
</style>
