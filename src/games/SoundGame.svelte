<script lang="ts">
  // "Wer macht dieses Geräusch? / ¿Quién hace este sonido?" (spec §8, Seedling: 2 choices).
  // Never fail, only hint: a wrong tap plays that animal's own call, then the riddle sound again.
  import { onDestroy, onMount, untrack } from 'svelte';
  import RoundButton from '../ui/RoundButton.svelte';
  import XochiButton from '../ui/XochiButton.svelte';
  import StarDots from '../ui/StarDots.svelte';
  import { createTalker } from '../core/talker.svelte';
  import Icon from '../ui/Icon.svelte';
  import Sticker from '../ui/Sticker.svelte';
  import { playCall, playSfx, sayAll, type Line } from '../core/audio.svelte';
  import { lines, xochi } from '../core/i18n';
  import { voicedOf, type Region, type Species } from '../core/content';
  import { isFound } from '../core/progress.svelte';
  import { choicesFor, pickTarget, recordRound } from '../core/adapt.svelte';
  import { praise } from '../core/praise';

  let {
    region,
    paused = false,
    intro,
    onback
  }: { region: Region; paused?: boolean; intro: Promise<boolean>; onback: () => void } = $props();

  const ROUNDS = 4;
  const pool = untrack(() => voicedOf(region.id));

  let round = $state(0);
  let target = $state<Species | null>(null);
  let choices = $state<Species[]>([]);
  let phase = $state<'ask' | 'right' | 'done'>('ask');
  let wrong = $state<{ id: string; n: number } | null>(null);
  let glowTarget = $state(false);
  let playing = $state<string | null>(null);
  const talk = createTalker();
  const speak = talk.speak;
  let hintTimer: ReturnType<typeof setTimeout> | undefined;
  let hintLevel = 0;
  let dealId = $state(0);
  let last: string | undefined;
  let choiceCount = $state(choicesFor('sound'));
  /** Animals asked in this game, so a due animal comes back only once. */
  const asked = new Set<string>();
  let alive = true;
  /** Every new speech/sound sequence bumps this; an older sequence stops at its next step. */
  let seq = 0;

  const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(([, v]) => v);

  async function sound(s: Species, my: number) {
    if (!alive || my !== seq) return false;
    playing = s.id;
    await playCall(s);
    if (playing === s.id) playing = null;
    return alive && my === seq;
  }

  /** Say `ls`, then play the riddle sound, then wait for a tap. */
  async function riddle(ls: Line[]) {
    if (!target) return;
    clearTimeout(hintTimer);
    const my = ++seq;
    const t = target;
    if (ls.length && !(await speak(ls))) return;
    if (await sound(t, my)) scheduleHint();
  }

  function scheduleHint() {
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      if (paused || phase !== 'ask' || !target) return;
      hintLevel++;
      if (hintLevel >= 2) glowTarget = true;
      void riddle(lines('xochi.soundAgain', xochi.soundAgain));
    }, 8000);
  }

  function newRound() {
    choiceCount = choicesFor('sound');
    const known = pool.filter((s) => isFound(s.id));
    const base = (known.length >= choiceCount ? known : pool).filter((s) => s.id !== last);
    const t = pickTarget(base.length ? base : pool, asked, shuffle);
    last = t.id;
    asked.add(t.id);
    target = t;
    // Distractors must sound different from the target (both hummingbirds hum).
    const others = shuffle(pool.filter((s) => s.id !== t.id && s.media.sound !== t.media.sound));
    choices = shuffle([t, ...others.slice(0, choiceCount - 1)]);
    phase = 'ask';
    glowTarget = false;
    hintLevel = 0;
    wrong = null;
    dealId++;
    void riddle(lines('xochi.soundAsk', xochi.soundAsk));
  }

  async function choose(s: Species) {
    if (phase !== 'ask' || !target) return;
    clearTimeout(hintTimer);
    if (s.id === target.id) {
      phase = 'right';
      round++;
      recordRound('sound', wrong !== null || hintLevel > 0);
      const my = ++seq;
      void playSfx('success');
      const done = await speak([...praise(), ...lines(`${s.id}.intro`, s.kid.intro, 'both')], true);
      if (!done || my !== seq || !alive) return;
      if (round >= ROUNDS) finish();
      else newRound();
    } else {
      // No buzzer: the tapped animal says who it is with its own call, then the riddle repeats.
      wrong = { id: s.id, n: (wrong?.n ?? 0) + 1 };
      const my = ++seq;
      if (!(await sound(s, my))) return;
      if (my !== seq) return;
      void riddle([...lines(`${s.id}.intro`, s.kid.intro), ...lines('xochi.soundAgain', xochi.soundAgain)]);
    }
  }

  function finish() {
    phase = 'done';
    void playSfx('success');
    void speak(lines('xochi.soundDone', xochi.soundDone), true);
  }

  function again() {
    round = 0;
    asked.clear();
    newRound();
  }

  function replay() {
    if (phase === 'ask' && target) void riddle([]);
  }

  function tapXochi() {
    if (phase === 'ask' && target) void riddle(lines('xochi.soundAsk', xochi.soundAsk));
  }

  onMount(async () => {
    talk.mood = 'talk';
    if ((await intro) && alive) newRound();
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
</script>

<div class="game">
  <StarDots {round} total={ROUNDS} off="rgba(255, 255, 255, 0.6)" />

  {#if phase === 'done'}
    <div class="done">
      <div class="big-stars" aria-hidden="true"><span class="bs"><Icon name="ear" emoji="👂" /></span><span class="bs"><Icon name="star" emoji="⭐" /></span></div>
      <div class="actions">
        <RoundButton onclick={again} label="Nochmal / Otra vez" icon="again" emoji="🔁" size={120} />
        <RoundButton onclick={onback} label="Zurück / Regresar" icon="back" emoji="🏞️" size={120} />
      </div>
    </div>
  {:else}
    <button
      class="ear paper-btn"
      class:playing={playing !== null && playing === target?.id}
      onclick={replay}
      aria-label="Nochmal hören / Escuchar otra vez"
    >
      <span class="wave w1"></span>
      <span class="wave w2"></span>
      <span class="icon"><Icon name="ear" emoji="🔊" /></span>
    </button>

    <div class="cards" class:many={choices.length >= 3}>
      {#each choices as s (s.id + dealId)}
        <button
          class="card"
          class:glow={glowTarget && s.id === target?.id}
          class:right={phase === 'right' && s.id === target?.id}
          class:dim={phase === 'right' && s.id !== target?.id}
          class:shake={wrong?.id === s.id}
          class:singing={playing === s.id && s.id !== target?.id}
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
    background: radial-gradient(circle at 50% 35%, #ffe9b8 0%, #ffc98a 55%, #f4a66a 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3vh;
  }
  .ear {
    position: relative;
    width: min(16vw, 22vh);
    height: min(16vw, 22vh);
    border-radius: 50%;
    border: 6px solid #fff;
    background: #ffd34d;
    box-shadow: 0 6px 0 rgba(0, 0, 0, 0.15);
    padding: 0;
    margin-top: 4vh;
  }
  .ear:active {
    transform: scale(0.94);
  }
  .icon {
    position: relative;
    font-size: min(8vw, 11vh);
    line-height: 1;
  }
  .ear.playing .icon {
    display: inline-block;
    animation: boom 0.5s ease-in-out infinite;
  }
  .wave {
    position: absolute;
    inset: -6px;
    border-radius: 50%;
    border: 5px solid rgba(255, 255, 255, 0.9);
    opacity: 0;
    pointer-events: none;
  }
  .ear.playing .wave {
    animation: ripple 1.2s ease-out infinite;
  }
  .ear.playing .w2 {
    animation-delay: 0.6s;
  }
  .cards {
    display: flex;
    gap: 6vw;
  }
  .cards.many {
    gap: 4vw;
  }
  .cards.many .card {
    width: min(22vw, 34vh);
  }
  .card {
    width: min(26vw, 38vh);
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
  .card.singing {
    animation: boom 0.5s ease-in-out infinite;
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
    0%, 100% { box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.95); transform: scale(1); }
    50% { box-shadow: 0 0 40px 18px rgba(255, 255, 255, 0.95); transform: scale(1.05); }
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
  @keyframes boom {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); }
  }
  @keyframes ripple {
    from { transform: scale(1); opacity: 0.9; }
    to { transform: scale(1.7); opacity: 0; }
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
  :global(html.painted) .ear.paper-btn {
    background: radial-gradient(circle at 40% 35%, var(--paper-light), var(--paper) 70%, #e8dcc3);
  }
</style>
