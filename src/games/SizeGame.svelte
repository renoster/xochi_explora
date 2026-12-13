<script lang="ts">
  // "Wer ist größer? / ¿Quién es más grande?" (Weltall, spec §6.5 size game): two bodies on equal cards, she taps
  // the bigger one. Then the smaller one shrinks to its real size next to the other (Sun and Earth: a dot!).
  // Never fail: a tap on the smaller one says "Der ist kleiner" and asks again. Only pairs that clearly differ
  // (at least 1.5 times as wide), so Venus/Erde and Uranus/Neptun never meet.
  import { onDestroy, onMount, untrack } from 'svelte';
  import RoundButton from '../ui/RoundButton.svelte';
  import XochiButton from '../ui/XochiButton.svelte';
  import StarDots from '../ui/StarDots.svelte';
  import Icon from '../ui/Icon.svelte';
  import Sticker from '../ui/Sticker.svelte';
  import { createTalker } from '../core/talker.svelte';
  import { playSfx } from '../core/audio.svelte';
  import { lines } from '../core/i18n';
  import { speciesOf, type Region, type Species } from '../core/content';
  import { isFound } from '../core/progress.svelte';
  import { praise } from '../core/praise';
  import { sizePairs } from './size';
  import space from '../../content/lines/space.json';

  let { region, paused = false, intro, onback }: { region: Region; paused?: boolean; intro: Promise<boolean>; onback: () => void } = $props();

  type Key = keyof typeof space;
  const say = (k: Key) => lines(`space.${k}`, space[k]);
  const ROUNDS = 5;
  const all = untrack(() => speciesOf(region.id));
  const radius = (s: Species) => s.attributes?.radiusKm ?? 1;

  let round = $state(0);
  let pair = $state<[Species, Species] | null>(null);
  let phase = $state<'ask' | 'show' | 'done'>('ask');
  let wrong = $state<{ id: string; n: number } | null>(null);
  let glow = $state(false);
  let dealId = $state(0);
  const talk = createTalker();
  const speak = talk.speak;
  let hintTimer: ReturnType<typeof setTimeout> | undefined;
  let nextTimer: ReturnType<typeof setTimeout> | undefined;
  let hintLevel = 0;
  let used = new Set<string>();

  const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(([, v]) => v);
  const bigger = $derived(pair ? (radius(pair[0]) >= radius(pair[1]) ? pair[0] : pair[1]) : null);
  /** Size of the smaller card when shown to scale (never smaller than a visible dot). */
  const ratio = $derived(pair ? Math.max(0.05, Math.min(radius(pair[0]), radius(pair[1])) / Math.max(radius(pair[0]), radius(pair[1]))) : 1);

  function scheduleHint() {
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      if (paused || phase !== 'ask') return;
      hintLevel++;
      if (hintLevel >= 2) glow = true;
      void speak(say('sizeAsk')).then((d) => d && scheduleHint());
    }, 7000);
  }

  function newRound() {
    // the bodies she has found first; all of them if she knows fewer than three
    const known = all.filter((s) => isFound(s.id));
    const pool = known.length >= 3 ? known : all;
    const pairs = sizePairs(pool);
    const fresh = pairs.filter(([a, b]) => !used.has(a.id + b.id));
    const [a, b] = shuffle(fresh.length ? fresh : pairs)[0];
    used.add(a.id + b.id);
    pair = shuffle([a, b]) as [Species, Species];
    phase = 'ask';
    wrong = null;
    glow = false;
    hintLevel = 0;
    dealId++;
    void speak(say('sizeAsk')).then((d) => d && scheduleHint());
  }

  function choose(s: Species) {
    if (phase !== 'ask' || !pair || !bigger) return;
    clearTimeout(hintTimer);
    if (s.id === bigger.id) {
      phase = 'show';
      round++;
      void playSfx('success');
      void speak([...praise(), ...lines(`${s.id}.intro`, s.kid.intro), ...say('sizeShow')], true).then((d) => {
        if (!d) return;
        nextTimer = setTimeout(() => {
          if (phase !== 'show') return;
          if (round >= ROUNDS) finish();
          else newRound();
        }, 1400);
      });
    } else {
      wrong = { id: s.id, n: (wrong?.n ?? 0) + 1 };
      void playSfx('pop');
      void speak([...lines(`${s.id}.intro`, s.kid.intro), ...say('sizeSmaller')]).then((d) => d && scheduleHint());
    }
  }

  function finish() {
    phase = 'done';
    void playSfx('success');
    void speak(say('sizeDone'), true);
  }

  function again() {
    round = 0;
    used = new Set();
    newRound();
  }

  function tapXochi() {
    if (phase === 'ask') void speak(say('sizeAsk')).then((d) => d && scheduleHint());
  }

  onMount(async () => {
    talk.mood = 'talk';
    if (await intro) newRound();
  });

  // the next round must not start on a screen she has already left
  onDestroy(() => {
    clearTimeout(hintTimer);
    clearTimeout(nextTimer);
  });

  $effect(() => {
    if (paused) clearTimeout(hintTimer);
    else if (untrack(() => phase === 'ask' && pair)) untrack(scheduleHint);
  });
</script>

<div class="game">
  <StarDots {round} total={ROUNDS} />

  {#if phase === 'done'}
    <div class="done">
      <div class="big-stars" aria-hidden="true">{#each [0, 1, 2] as i (i)}<span class="bs"><Icon name="star" emoji="⭐" /></span>{/each}</div>
      <div class="actions">
        <RoundButton onclick={again} label="Nochmal / Otra vez" icon="again" emoji="🔁" size={120} />
        <RoundButton onclick={onback} label="Zurück / Regresar" icon="back" emoji="🪐" size={120} />
      </div>
    </div>
  {:else if pair}
    <div class="cards">
      {#each pair as s (s.id + dealId)}
        {@const small = phase === 'show' && s.id !== bigger?.id}
        <button
          class="card"
          class:glow={glow && s.id === bigger?.id}
          class:right={phase === 'show' && s.id === bigger?.id}
          class:shake={wrong?.id === s.id}
          style="--n:{wrong?.id === s.id ? wrong.n : 0}; --k:{small ? ratio : 1}"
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
    background: radial-gradient(circle at 50% 40%, #2b3d7a 0%, #17204d 60%, #0d1436 100%);
    display: grid;
    place-items: center;
  }
  .cards {
    display: flex;
    align-items: flex-end;
    gap: 6vw;
    margin-top: 4vh;
  }
  .card {
    width: min(30vw, 44vh);
    border: none;
    background: none;
    padding: 0;
    border-radius: 22%;
    transform-origin: 50% 100%;
    transform: scale(var(--k, 1));
    transition: transform 1.2s cubic-bezier(0.5, 0, 0.3, 1.2);
    animation: deal 0.45s ease-out both;
  }
  .card.right {
    filter: drop-shadow(0 0 18px #ffe27a);
  }
  .card.glow {
    animation: glow 1.4s ease-in-out infinite;
  }
  .card.shake .inner {
    animation: shake 0.5s ease-in-out;
  }
  @keyframes deal {
    from { opacity: 0; translate: 0 30px; }
    to { opacity: 1; translate: 0 0; }
  }
  @keyframes glow {
    50% { filter: drop-shadow(0 0 22px #ffe27a); }
  }
  @keyframes shake {
    20%, 60% { transform: translateX(-12px) rotate(-3deg); }
    40%, 80% { transform: translateX(12px) rotate(3deg); }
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
