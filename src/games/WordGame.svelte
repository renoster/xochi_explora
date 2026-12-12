<script lang="ts">
  // "Wörter von früher / Palabras de antes" (Maya & Azteken): Xochi says a word as the Aztecs said it in Nahuatl
  // (cacahuatl, tomatl, ahuacatl, coyotl, chilli, axolotl) and she finds the picture: they sound like the words she
  // knows. Every word once. A wrong tap says "listen again" and repeats the word; after two the right picture glows.
  // Soft adaptivity 'words': 2 to 4 pictures. "chocolate" is left out on purpose: its Nahuatl origin is disputed.
  import { onDestroy, onMount, untrack } from 'svelte';
  import RoundButton from '../ui/RoundButton.svelte';
  import XochiButton from '../ui/XochiButton.svelte';
  import StarDots from '../ui/StarDots.svelte';
  import Icon from '../ui/Icon.svelte';
  import Xochi from '../ui/Xochi.svelte';
  import { createTalker } from '../core/talker.svelte';
  import { playSfx } from '../core/audio.svelte';
  import { lines } from '../core/i18n';
  import { praise } from '../core/praise';
  import { choicesFor, recordRound } from '../core/adapt.svelte';
  import maya from '../../content/lines/maya.json';
  import { WORDS, type Word } from './words';

  let { paused = false, intro, onback }: { paused?: boolean; intro: Promise<boolean>; onback: () => void } = $props();

  type Key = keyof typeof maya;
  const say = (k: Key) => lines(`maya.${k}`, maya[k]);
  const cap = (id: string) => id[0].toUpperCase() + id.slice(1);
  const ask = (w: Word) => say(`ask${cap(w.id)}` as Key);
  const right = (w: Word) => say(`right${cap(w.id)}` as Key);
  const ROUNDS = WORDS.length;

  const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(([, v]) => v);

  let order: Word[] = [];
  let round = $state(0);
  let target = $state<Word | null>(null);
  let cards = $state<Word[]>([]);
  let phase = $state<'ask' | 'right' | 'done'>('ask');
  let wrong = $state<{ id: string; n: number } | null>(null);
  let glow = $state(false);
  let dealId = $state(0);
  let helped = false;
  let wrongs = 0;
  let idle = 0;
  const talk = createTalker();
  const speak = talk.speak;
  let hintTimer: ReturnType<typeof setTimeout> | undefined;
  let nextTimer: ReturnType<typeof setTimeout> | undefined;

  function scheduleHint() {
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      if (paused || phase !== 'ask' || !target) return;
      idle++;
      if (idle >= 2) {
        glow = true;
        helped = true;
      }
      void speak(ask(target)).then((d) => d && scheduleHint());
    }, 8000);
  }

  function newRound() {
    const w = order[round];
    const n = Math.min(choicesFor('words'), WORDS.length);
    const others = shuffle(WORDS.filter((x) => x.id !== w.id)).slice(0, n - 1);
    target = w;
    cards = shuffle([w, ...others]);
    phase = 'ask';
    wrong = null;
    glow = false;
    helped = false;
    wrongs = 0;
    idle = 0;
    dealId++;
    void speak(ask(w)).then((d) => d && scheduleHint());
  }

  function choose(w: Word) {
    if (phase !== 'ask' || !target) return;
    clearTimeout(hintTimer);
    if (w.id === target.id) {
      phase = 'right';
      round++;
      recordRound('words', helped);
      void playSfx('success');
      void speak([...praise(), ...right(w)], true).then((d) => {
        if (!d) return;
        nextTimer = setTimeout(() => {
          if (phase !== 'right') return;
          if (round >= ROUNDS) finish();
          else newRound();
        }, 1300);
      });
    } else {
      wrongs++;
      helped = true;
      if (wrongs >= 2) glow = true;
      wrong = { id: w.id, n: (wrong?.n ?? 0) + 1 };
      void playSfx('pop');
      void speak([...say('wordAgain'), ...ask(target)]).then((d) => d && scheduleHint());
    }
  }

  function finish() {
    phase = 'done';
    target = null;
    void playSfx('success');
    void speak(say('wordDone'), true);
  }

  function start() {
    order = shuffle(WORDS);
    round = 0;
    newRound();
  }

  function again() {
    void playSfx('pop');
    start();
  }

  function tapXochi() {
    if (phase === 'ask' && target) void speak(ask(target)).then((d) => d && scheduleHint());
  }

  onMount(async () => {
    talk.mood = 'talk';
    if (await intro) start();
  });

  onDestroy(() => {
    clearTimeout(hintTimer);
    clearTimeout(nextTimer);
  });

  $effect(() => {
    if (paused) clearTimeout(hintTimer);
    else if (untrack(() => phase === 'ask' && target)) untrack(scheduleHint);
  });
</script>

<div class="game" data-phase={phase} data-target={target?.id ?? ''}>
  <StarDots {round} total={ROUNDS} center />

  {#if phase === 'done'}
    <div class="done">
      <div class="words" aria-hidden="true">
        {#each WORDS as w (w.id)}<span>{w.nahuatl}</span>{/each}
      </div>
      <div class="actions">
        <RoundButton onclick={again} label="Nochmal / Otra vez" icon="again" emoji="🔁" size={120} />
        <RoundButton onclick={onback} label="Zurück / Regresar" icon="back" emoji="🌽" size={120} />
      </div>
    </div>
  {:else}
    <div class="cards" style:--n={cards.length}>
      {#each cards as w (w.id + dealId)}
        {@const hit = phase === 'right' && w.id === target?.id}
        <button
          class="card paper-btn"
          data-word={w.id}
          class:glow={glow && w.id === target?.id}
          class:right={hit}
          class:fade={phase === 'right' && !hit}
          onclick={() => choose(w)}
          aria-label={w.de}
        >
          {#key wrong?.id === w.id ? wrong.n : 0}
            <div class="pic" class:shake={wrong?.id === w.id}>
              {#if w.id === 'axolotl'}<div class="xochi"><Xochi mood={hit ? 'happy' : 'idle'} /></div>{:else}<Icon name={w.icon} emoji={w.emoji} />{/if}
            </div>
          {/key}
          {#if hit}<span class="label">{w.nahuatl}</span>{/if}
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
    background: radial-gradient(circle at 50% 35%, #fff4d6 0%, #f4d9a0 70%, #e7c07a 100%);
    display: grid;
    place-items: center;
  }
  :global(html.painted) .game {
    background: var(--paper) var(--paper-img, none) center / cover no-repeat;
  }
  .cards {
    display: flex;
    align-items: center;
    gap: 3vw;
    margin-top: 6vh;
  }
  .card {
    position: relative;
    width: min(calc(80vw / var(--n) - 3vw), 40vh);
    aspect-ratio: 1;
    border-radius: 18%;
    border: 6px solid #fff;
    background: #fffaf0;
    box-shadow: 0 6px 0 rgba(0, 0, 0, 0.14);
    padding: 6%;
    display: grid;
    place-items: center;
    font-size: min(calc(40vw / var(--n)), 20vh);
    animation: deal 0.45s ease-out both;
    transition: opacity 0.5s, transform 0.5s;
  }
  .pic {
    width: 100%;
    height: 100%;
    display: grid;
    place-items: center;
  }
  .xochi {
    width: 92%;
    pointer-events: none;
  }
  .card :global(img.icon) {
    width: min(calc(80vw / var(--n) - 9vw), 32vh);
    height: min(calc(80vw / var(--n) - 9vw), 32vh);
  }
  .card.right {
    transform: scale(1.12);
    filter: drop-shadow(0 0 18px #ffe27a);
  }
  .card.fade {
    opacity: 0.35;
  }
  .card.glow {
    animation: glow 1.4s ease-in-out infinite;
  }
  .pic.shake {
    animation: shake 0.5s ease-in-out;
  }
  .label {
    position: absolute;
    left: 50%;
    bottom: -0.2em;
    transform: translate(-50%, 50%);
    padding: 6px 18px;
    border-radius: 999px;
    background: #fff;
    color: #6a4a38;
    font-size: 30px;
    font-weight: 800;
    font-style: italic;
    white-space: nowrap;
    box-shadow: 0 3px 0 rgba(0, 0, 0, 0.12);
    animation: deal 0.4s ease-out both;
  }
  @keyframes deal {
    from { opacity: 0; translate: 0 30px; }
    to { opacity: 1; translate: 0 0; }
  }
  @keyframes glow {
    50% { filter: drop-shadow(0 0 24px #ffe27a); transform: scale(1.05); }
  }
  @keyframes shake {
    20%, 60% { transform: translateX(-12px) rotate(-3deg); }
    40%, 80% { transform: translateX(12px) rotate(3deg); }
  }
  .done {
    display: grid;
    justify-items: center;
    gap: 6vh;
  }
  .words {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 14px 22px;
    max-width: 70vw;
  }
  .words span {
    padding: 8px 20px;
    border-radius: 999px;
    background: #fff;
    color: #6a4a38;
    font-size: 34px;
    font-weight: 800;
    font-style: italic;
    box-shadow: 0 3px 0 rgba(0, 0, 0, 0.12);
    animation: deal 0.5s ease-out both;
  }
  .actions {
    display: flex;
    gap: 6vw;
  }
</style>
