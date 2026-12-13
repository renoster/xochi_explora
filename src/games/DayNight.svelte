<script lang="ts">
  // Tag und Nacht (Weltall): the Earth with the real light of this moment. Xochi's three places sit on it;
  // a tap tells whether it is day or night there now. The spin button turns the Earth once (a whole day in a
  // few seconds) under the Sun, so she sees day and night travel round. Spec §6.5 "Day & night".
  import { onDestroy, onMount } from 'svelte';
  import Globe from '../ui/Globe.svelte';
  import XochiButton from '../ui/XochiButton.svelte';
  import RoundButton from '../ui/RoundButton.svelte';
  import { createTalker } from '../core/talker.svelte';
  import { playSfx } from '../core/audio.svelte';
  import { lines } from '../core/i18n';
  import { PLACES, isDay, project, subsolar, type PlaceId } from '../core/sun';
  import space from '../../content/lines/space.json';

  let { paused = false, intro }: { paused?: boolean; intro: Promise<boolean> } = $props();

  type Key = keyof typeof space;
  const say = (...ks: Key[]) => ks.flatMap((k) => lines(`space.${k}`, space[k]));
  const talk = createTalker();

  /** The view: centred between Mexico and Bavaria, so all three places are on the front. */
  const LAT0 = 24;
  const LON0 = -48;
  const SPIN_MS = 9000;

  let W = $state(1180);
  let H = $state(820);
  const size = $derived(Math.round(Math.min(H * 0.8, W * 0.58)));
  let now = $state(new Date());
  /** Hours added while the Earth spins (0 = now). */
  let extra = $state(0);
  let spinning = $state(false);
  let raf = 0;
  let clock: ReturnType<typeof setInterval> | undefined;
  let saidDifferent = false;

  const date = $derived(new Date(now.getTime() + extra * 3_600_000));
  // While spinning the camera follows the Sun, so the Sun stays put and the Earth turns under it.
  const lon0 = $derived(LON0 + (extra ? subsolar(date).lon - subsolar(now).lon : 0));
  const R = $derived(size / 2);

  const pins = $derived(
    (Object.keys(PLACES) as PlaceId[]).map((id) => {
      const p = PLACES[id];
      const v = project(p.lat, p.lon, LAT0, lon0);
      const [nx, ny] = nudge[id];
      return { id, ...p, x: v.x * R, y: v.y * R, bx: v.x * R + nx, by: v.y * R + ny, front: v.front, day: isDay(p.lat, p.lon, date) };
    })
  );
  // the Sun beside the globe, in the direction of the point where it stands overhead
  const sunAt = $derived.by(() => {
    const s = subsolar(date);
    const v = project(s.lat, s.lon, LAT0, lon0);
    const len = Math.hypot(v.x, v.y) || 1;
    return { x: (v.x / len) * R * 1.32, y: (v.y / len) * R * 1.32, behind: !v.front && len < 0.35 };
  });

  const names: Record<PlaceId, string> = { oberbayern: 'Oberbayern', cancun: 'Cancún', loscabos: 'Los Cabos' };
  /** Cancún and Los Cabos lie close together: their buttons sit a little apart, a line points to the real spot. */
  const nudge: Record<PlaceId, [number, number]> = { oberbayern: [0, -70], cancun: [70, 40], loscabos: [-80, -60] };

  function tapPlace(id: PlaceId) {
    if (spinning) return;
    void playSfx('pop');
    const pin = pins.find((p) => p.id === id)!;
    const k = `dn${pin.day ? 'Day' : 'Night'}${PLACES[id].line}` as Key;
    const extraLine: Key[] = [];
    const de = pins.find((p) => p.id === 'oberbayern')!;
    const mx = pins.find((p) => p.id === 'cancun')!;
    if (!saidDifferent && !de.day && mx.day) {
      saidDifferent = true;
      extraLine.push('dnDifferent');
    }
    void talk.speak(say(k, ...extraLine));
  }

  function spin() {
    if (spinning) return;
    spinning = true;
    void playSfx('whoosh');
    void talk.speak(say('dnSpin'));
    const t0 = performance.now();
    const step = (t: number) => {
      const f = Math.min(1, (t - t0) / SPIN_MS);
      extra = 24 * (f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2);
      if (f < 1) raf = requestAnimationFrame(step);
      else {
        extra = 0;
        spinning = false;
      }
    };
    raf = requestAnimationFrame(step);
  }

  function tapXochi() {
    void talk.speak(say('dnIntro', 'dnHint'));
  }

  onMount(async () => {
    talk.mood = 'talk';
    clock = setInterval(() => (now = new Date()), 60_000);
    if (await intro) void talk.speak(say('dnHint'));
  });

  onDestroy(() => {
    cancelAnimationFrame(raf);
    clearInterval(clock);
  });

  // The parent area stops the turn: back to now, so the spin button and the places work again afterwards.
  $effect(() => {
    if (!paused) return;
    cancelAnimationFrame(raf);
    extra = 0;
    spinning = false;
  });
</script>

<svelte:window bind:innerWidth={W} bind:innerHeight={H} />

<div class="daynight">
  <div class="stage" style="width:{size}px; height:{size}px">
    <div class="sun on-globe" class:gone={sunAt.behind} style="transform: translate({sunAt.x}px, {sunAt.y}px)" aria-hidden="true"></div>
    <Globe {date} lat0={LAT0} {lon0} {size} rough={spinning} />
    <svg class="links" viewBox="{-size / 2} {-size / 2} {size} {size}" aria-hidden="true">
      {#each pins as p (p.id)}
        {#if p.front}
          <line x1={p.x} y1={p.y} x2={p.bx} y2={p.by} stroke="#fff" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round" />
          <circle cx={p.x} cy={p.y} r="7" fill="#ffe14d" stroke="#fff" stroke-width="3" />
        {/if}
      {/each}
    </svg>
    <!-- on-globe: the places only fade out behind the Earth (removing them left white ghosts on the iPad) -->
    {#each pins as p (p.id)}
      <button
        class="pin on-globe"
        class:night={!p.day}
        class:gone={!p.front}
        data-place={p.id}
        style="transform: translate({p.bx}px, {p.by}px)"
        onclick={() => tapPlace(p.id)}
        aria-label={names[p.id]}
        aria-hidden={!p.front}
        tabindex={p.front ? 0 : -1}
      >
        <span class="sky" aria-hidden="true">{p.day ? '☀️' : '🌙'}</span>
        <span class="name">{p.flag} {names[p.id]}</span>
      </button>
    {/each}
  </div>

  <div class="spin">
    <RoundButton onclick={spin} label="Drehen / Girar" icon="again" emoji="🔄" size={110} />
  </div>
  <XochiButton mood={talk.mood} onclick={tapXochi} place="top-right" width="min(18vw, 26vh)" />
</div>

<style>
  .daynight {
    position: fixed;
    inset: 0;
    background: radial-gradient(circle at 30% 40%, #22346e 0%, #121b44 55%, #0b1130 100%);
    display: grid;
    place-items: center;
    overflow: hidden;
  }
  .stage {
    position: relative;
  }
  .sun {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 120px;
    height: 120px;
    margin: -60px 0 0 -60px;
    border-radius: 50%;
    background: radial-gradient(circle, #fff6c4 0 30%, #ffd23f 45%, rgba(255, 190, 60, 0.35) 62%, rgba(255, 190, 60, 0) 72%);
    pointer-events: none;
  }
  .pin {
    position: absolute;
    left: calc(50% - 46px);
    top: calc(50% - 46px);
    width: 92px;
    height: 92px;
    padding: 0;
    border: none;
    background: none;
  }
  .pin .sky {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 52px;
    background: rgba(255, 245, 200, 0.92);
    border: 5px solid #fff;
    box-shadow: 0 6px 0 rgba(0, 0, 0, 0.18);
  }
  .pin.night .sky {
    background: rgba(40, 60, 130, 0.92);
  }
  .pin .name {
    position: absolute;
    top: 96px;
    left: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
    padding: 2px 12px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.88);
    color: #22343a;
    font-size: 18px;
    pointer-events: none;
  }
  .pin:active .sky {
    transform: scale(0.94);
  }
  .links {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
  }
  .spin {
    position: fixed;
    right: calc(4vw + 70px);
    bottom: 4vh;
  }
</style>
