<script lang="ts">
  // "Wo ist …? / ¿Dónde está …?" (spec §8 "Find it!", Seedling: 3 big choices, never fail, only hint).
  import { onDestroy, onMount, untrack } from 'svelte';
  import RoundButton from '../ui/RoundButton.svelte';
  import XochiButton from '../ui/XochiButton.svelte';
  import StarDots from '../ui/StarDots.svelte';
  import { createTalker } from '../core/talker.svelte';
  import Icon from '../ui/Icon.svelte';
  import Sticker from '../ui/Sticker.svelte';
  import { playCall, playSfx, sayAll, type Line } from '../core/audio.svelte';
  import { lines, xochi } from '../core/i18n';
  import { speciesOf, type Region, type Species } from '../core/content';
  import { isFound } from '../core/progress.svelte';
  import { choicesFor, pickTarget, recordRound } from '../core/adapt.svelte';
  import { praise } from '../core/praise';

  let {
    region,
    paused = false,
    intro,
    onback
  }: { region: Region; paused?: boolean; intro: Promise<boolean>; onback: () => void } = $props();

  const ROUNDS = 5;
  const pool = untrack(() => speciesOf(region.id));

  let round = $state(0);
  let target = $state<Species | null>(null);
  let choices = $state<Species[]>([]);
  let phase = $state<'ask' | 'right' | 'done'>('ask');
  let wrong = $state<{ id: string; n: number } | null>(null);
  let glowTarget = $state(false);
  const talk = createTalker();
  const speak = talk.speak;
  let hintTimer: ReturnType<typeof setTimeout> | undefined;
  let hintLevel = 0;
  let dealId = $state(0);
  let last: string | undefined;
  let choiceCount = $state(choicesFor('find'));
  /** Animals asked in this game, so a due animal comes back only once. */
  const asked = new Set<string>();

  const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(([, v]) => v);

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
    choiceCount = choicesFor('find');
    const known = pool.filter((s) => isFound(s.id));
    const base = (known.length >= choiceCount ? known : pool).filter((s) => s.id !== last);
    const t = pickTarget(base.length ? base : pool, asked, shuffle);
    last = t.id;
    asked.add(t.id);
    target = t;
    choices = shuffle([t, ...shuffle(pool.filter((s) => s.id !== t.id)).slice(0, choiceCount - 1)]);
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
      recordRound('find', wrong !== null || hintLevel > 0);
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
    asked.clear();
    newRound();
  }

  function tapXochi() {
    if (phase === 'ask' && target) void speak(lines(`${target.id}.where`, target.kid.where)).then((d) => d && scheduleHint());
  }

  onMount(async () => {
    talk.mood = 'talk';
    if (await intro) newRound();
  });

  onDestroy(() => clearTimeout(hintTimer));

  $effect(() => {
    if (paused) clearTimeout(hintTimer);
    else if (untrack(() => phase === 'ask' && target)) untrack(scheduleHint);
  });
</script>

<div class="game">
  <StarDots {round} total={ROUNDS} />

  {#if phase === 'done'}
    <div class="done">
      <div class="big-stars" aria-hidden="true">{#each [0, 1, 2] as i (i)}<span class="bs"><Icon name="star" emoji="⭐" /></span>{/each}</div>
      <div class="actions">
        <RoundButton onclick={again} label="Nochmal / Otra vez" icon="again" emoji="🔁" size={120} />
        <RoundButton onclick={onback} label="Zurück / Regresar" icon="back" emoji="🏞️" size={120} />
      </div>
    </div>
  {:else}
    <div class="cards" class:many={choices.length >= 4}>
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

  <XochiButton mood={talk.mood} onclick={tapXochi} place="bottom-left" width="min(20vw, 30vh)" />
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
  .cards {
    display: flex;
    gap: 4vw;
    margin-top: 4vh;
  }
  .cards.many {
    gap: 2.5vw;
  }
  .cards.many .card {
    width: min(20vw, 34vh);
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
  .bs {
    display: inline-grid;
    width: 1.1em;
    height: 1.1em;
  }
</style>
