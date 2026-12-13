<script lang="ts" module>
  import type { Airport } from '../core/flight';
  /** Where the plane is parked: it stays there while the app is open, so the next flight starts from there. */
  let here: Airport = 'oberbayern';
</script>

<script lang="ts">
  // The family flight (Erdteile, M4): a plane flies over the turning globe from Munich to Cancún, back, and between
  // Cancún and Los Cabos, on the real great-circle path. She taps a glowing place to fly there; on the way a humpback
  // whale comes up in the Atlantic (or the plane crosses the mountains of Mexico), and the plane hums when tapped.
  import { onDestroy, onMount } from 'svelte';
  import Globe from '../ui/Globe.svelte';
  import XochiButton from '../ui/XochiButton.svelte';
  import RoundButton from '../ui/RoundButton.svelte';
  import { artOf, frame } from '../species/art';
  import { createTalker } from '../core/talker.svelte';
  import { playSfx, type Line } from '../core/audio.svelte';
  import { lines } from '../core/i18n';
  import { settings } from '../core/settings.svelte';
  import { project } from '../core/sun';
  import { AIRPORTS, SIGHT_FROM, SIGHT_TO, WHALE, along, destinationsFrom, ease, path, routeOf, type Route } from '../core/flight';
  import ui from '../../content/ui.json';
  import fl from '../../content/lines/flight.json';

  let { paused = false, onback }: { paused?: boolean; onback: () => void } = $props();

  type Key = keyof typeof fl;
  const say = (...ks: Key[]) => ks.flatMap((k) => lines(`flight.${k}`, fl[k]));
  const cap = (id: Airport) => (id[0].toUpperCase() + id.slice(1)) as Capitalize<Airport>;
  const talk = createTalker();
  const icons = ui.icons as Record<string, string>;
  const painted = $derived(settings.artStyle === 'painted' && !!icons.planeTop);

  const LABEL: Record<Airport, string> = { oberbayern: 'Oberbayern', cancun: 'Cancún', loscabos: 'Los Cabos' };
  /** The view while she picks: Munich, Cancún and Los Cabos all face us. */
  const PICK = { lat0: 36, lon0: -48 };

  let W = $state(1180);
  let H = $state(820);
  const size = $derived(Math.round(Math.min(H * 0.84, W * 0.6)));
  const R = $derived(size / 2);

  let lat0 = $state(PICK.lat0);
  let lon0 = $state(PICK.lon0);
  let rough = $state(false);
  let at = $state<Airport>(here);
  let route = $state<Route | null>(null);
  /** How far along the route the plane is (0 … 1, eased), and its heading on the screen in degrees. */
  let f = $state(0);
  let heading = $state(0);
  let sight = $state(false);
  let raf = 0;
  let alive = true;

  const pos = $derived(route ? along(AIRPORTS[route.from], AIRPORTS[route.to], f) : AIRPORTS[at]);
  const scr = (p: { lat: number; lon: number }) => {
    const v = project(p.lat, p.lon, lat0, lon0);
    return { x: v.x * R, y: v.y * R, front: v.front };
  };
  const plane = $derived(scr(pos));
  const targets = $derived(route ? [] : destinationsFrom(at));
  const pins = $derived((Object.keys(AIRPORTS) as Airport[]).map((id) => ({ id, ...scr(AIRPORTS[id]), goal: targets.includes(id) })));
  const Whale = artOf('buckelwal');
  const whale = $derived(route?.sight === 'whale' && sight ? scr(WHALE) : null);

  /** The dashed path: all of it faint, the part already flown strong; pieces on the back of the globe are left out. */
  const pts = $derived(route ? path(route, 80) : []);
  function segs(upTo: number) {
    const out: string[] = [];
    let cur = '';
    pts.forEach((p, i) => {
      if (i / (pts.length - 1) > upTo + 1e-9) return;
      const s = scr(p);
      if (!s.front) {
        if (cur) out.push(cur);
        cur = '';
        return;
      }
      cur += `${cur ? 'L' : 'M'}${(s.x + R).toFixed(1)} ${(s.y + R).toFixed(1)} `;
    });
    if (cur) out.push(cur);
    return out;
  }
  const flown = $derived(route ? segs(f) : []);
  const whole = $derived(route ? segs(1) : []);

  /** Turn the Earth smoothly to a view. */
  function turn(to: { lat0: number; lon0: number }, ms = 1000): Promise<void> {
    cancelAnimationFrame(raf);
    const a = { lat0, lon0 };
    const dl = ((((to.lon0 - a.lon0 + 180) % 360) + 360) % 360) - 180;
    const t0 = performance.now();
    rough = true;
    return new Promise((done) => {
      const step = (t: number) => {
        if (!alive) return;
        const e = ease(Math.min(1, (t - t0) / ms));
        lat0 = a.lat0 + (to.lat0 - a.lat0) * e;
        lon0 = a.lon0 + dl * e;
        if (e < 1) raf = requestAnimationFrame(step);
        else {
          rough = false;
          done();
        }
      };
      raf = requestAnimationFrame(step);
    });
  }

  const follow = (p: { lat: number; lon: number }) => ({ lat0: Math.max(-10, Math.min(50, p.lat)), lon0: p.lon });

  /** Lines one after another, so one never cuts off the other. */
  let speech: Promise<unknown> = Promise.resolve();
  const queue = (ls: Line[]) => (speech = speech.then(() => (alive ? talk.speak(ls) : false)));

  async function fly(to: Airport) {
    const r = routeOf(at, to);
    if (!r || route) return;
    route = r;
    f = 0;
    sight = false;
    heading = headingAt(r, 0);
    void playSfx('plane');
    await turn(follow(AIRPORTS[r.from]), 900);
    if (!alive) return;
    speech = Promise.resolve();
    queue(say(`go${cap(r.to)}From${cap(r.from)}` as Key, `hours${r.hours}` as Key));
    let told = false;
    let last = performance.now();
    let t = 0;
    rough = true;
    await new Promise<void>((done) => {
      const step = (now: number) => {
        if (!alive) return;
        if (!paused) t += now - last;
        last = now;
        const raw = Math.min(1, t / r.ms);
        f = ease(raw);
        heading = headingAt(r, f);
        const p = along(AIRPORTS[r.from], AIRPORTS[r.to], f);
        const v = follow(p);
        lat0 = v.lat0;
        lon0 = v.lon0;
        sight = r.sight === 'whale' && f >= SIGHT_FROM && f <= SIGHT_TO;
        if (!told && f >= (r.sight === 'whale' ? SIGHT_FROM : 0.4)) {
          told = true;
          if (r.sight === 'whale') void playSfx('splash');
          queue(say(r.sight));
        }
        if (raw < 1) raf = requestAnimationFrame(step);
        else done();
      };
      raf = requestAnimationFrame(step);
    });
    if (!alive) return;
    rough = false;
    sight = false;
    void playSfx('success');
    at = here = r.to;
    route = null;
    f = 0;
    await queue(say(`land${cap(r.to)}` as Key));
    if (!alive) return;
    await turn(PICK, 1200);
    if (alive) queue(say('pick'));
  }

  /** The plane's heading on the screen (degrees, 0 = up), from two points just behind and ahead of it. */
  function headingAt(r: Route, ff: number) {
    const a = along(AIRPORTS[r.from], AIRPORTS[r.to], Math.max(0, ff - 0.01));
    const b = along(AIRPORTS[r.from], AIRPORTS[r.to], Math.min(1, ff + 0.01));
    const v = follow(along(AIRPORTS[r.from], AIRPORTS[r.to], ff));
    const pa = project(a.lat, a.lon, v.lat0, v.lon0);
    const pb = project(b.lat, b.lon, v.lat0, v.lon0);
    return (Math.atan2(pb.x - pa.x, -(pb.y - pa.y)) * 180) / Math.PI;
  }

  function tapPlane(e: PointerEvent) {
    e.stopPropagation();
    void playSfx('plane');
    speech = Promise.resolve();
    void talk.speak(say('plane'));
  }

  function tapXochi() {
    if (!route) void talk.speak(say('pick'));
  }

  onMount(() => {
    talk.mood = 'talk';
    void talk.speak(say('pick'));
  });

  onDestroy(() => {
    alive = false;
    cancelAnimationFrame(raf);
  });
</script>

<svelte:window bind:innerWidth={W} bind:innerHeight={H} />

<div class="flight" data-at={at} data-flying={route ? `${route.from}-${route.to}` : ''}>
  <div class="stage" style="width:{size}px; height:{size}px" data-view="{lat0.toFixed(2)},{lon0.toFixed(2)}">
    <Globe continents {lat0} {lon0} {size} {rough} />

    {#if route}
      <svg class="trail" viewBox="0 0 {size} {size}" aria-hidden="true">
        {#each whole as d, i (i)}<path {d} class="todo" />{/each}
        {#each flown as d, i (i)}<path {d} class="done" />{/each}
      </svg>
    {/if}

    <!-- on-globe: places, whale and plane only fade out behind the Earth (removing them left ghosts on the iPad) -->
    {#each pins as p (p.id)}
      {#if p.goal}
        <button
          class="pin goal on-globe"
          class:gone={!p.front}
          data-goal={p.id}
          style="transform: translate({p.x}px, {p.y}px)"
          onclick={() => fly(p.id)}
          aria-label={LABEL[p.id]}
          aria-hidden={!p.front}
          tabindex={p.front ? 0 : -1}
        >
          <i></i><span>{LABEL[p.id]}</span>
        </button>
      {:else}
        <span class="pin on-globe" class:gone={!p.front} style="transform: translate({p.x}px, {p.y}px)" aria-hidden="true"><i></i><span>{LABEL[p.id]}</span></span>
      {/if}
    {/each}

    {#if whale && Whale}
      <span class="whale on-globe" class:gone={!whale.front} style="transform: translate({whale.x}px, {whale.y}px)" aria-hidden="true">
        <svg viewBox={frame('buckelwal', 0.04)}><Whale id="buckelwal" /></svg>
      </span>
    {/if}

    {#if plane}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <span class="plane on-globe" class:gone={!plane.front} class:parked={!route} style="transform: translate({plane.x}px, {plane.y - (route ? 0 : 34)}px) rotate({heading}deg)" onpointerdown={tapPlane}>
        {#if painted}
          <img src={import.meta.env.BASE_URL + icons.planeTop} alt="" draggable="false" />
        {:else}
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <path
              d="M50 4 C55 4 57 10 57 18 L57 38 L94 58 L94 66 L57 56 L56 80 L68 89 L68 95 L50 91 L32 95 L32 89 L44 80 L43 56 L6 66 L6 58 L43 38 L43 18 C43 10 45 4 50 4 Z"
              fill="#fff"
              stroke="#33475b"
              stroke-width="3"
              stroke-linejoin="round"
            />
            <path d="M47 14 H53" stroke="#4d8fd6" stroke-width="4" stroke-linecap="round" />
          </svg>
        {/if}
      </span>
    {/if}
  </div>

  {#if !route}
    <div class="back">
      <RoundButton onclick={onback} label="Zurück zur Erde / Regresar a la Tierra" icon="continents" emoji="🌍" size={110} />
    </div>
  {/if}

  <XochiButton mood={talk.mood} onclick={tapXochi} place="top-right" width="min(18vw, 26vh)" />
</div>

<style>
  .flight {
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
  .trail {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    overflow: visible;
  }
  .trail path {
    fill: none;
    stroke-linecap: round;
  }
  .trail .todo {
    stroke: rgba(255, 255, 255, 0.45);
    stroke-width: 3;
    stroke-dasharray: 2 10;
  }
  .trail .done {
    stroke: #fff;
    stroke-width: 5;
    stroke-dasharray: 14 10;
  }
  .pin {
    position: absolute;
    left: 50%;
    top: 50%;
    display: flex;
    align-items: center;
    gap: 6px;
    margin: -9px 0 0 -9px;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    font-size: 16px;
    color: #22343a;
    white-space: nowrap;
    text-shadow: 0 0 4px #fff, 0 0 4px #fff, 0 0 6px #fff;
    pointer-events: none;
  }
  .pin i {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #ff5d73;
    border: 4px solid #fff;
    box-sizing: border-box;
  }
  .pin.goal {
    pointer-events: auto;
    font-size: 22px;
    font-weight: 700;
  }
  /* a big invisible finger target around the glowing place */
  .pin.goal::before {
    content: '';
    position: absolute;
    left: -32px;
    top: -32px;
    width: 82px;
    height: 82px;
  }
  .pin.goal i {
    width: 30px;
    height: 30px;
    margin: -6px;
    background: #ffd34d;
    animation: glow 1.2s ease-in-out infinite;
  }
  @keyframes glow {
    50% { scale: 1.35; box-shadow: 0 0 18px 6px #ffe27a; }
  }
  .whale {
    position: absolute;
    left: 50%;
    top: 50%;
    width: min(12vw, 16vh);
    height: min(12vw, 16vh);
    margin-left: calc(min(12vw, 16vh) / -2);
    margin-top: calc(min(12vw, 16vh) / -2);
    pointer-events: none;
    animation: rise 0.8s cubic-bezier(0.3, 1.6, 0.5, 1);
    filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.35));
  }
  @keyframes rise {
    from { scale: 0.2; opacity: 0; }
    to { scale: 1; opacity: 1; }
  }
  .whale svg {
    width: 100%;
    height: 100%;
    display: block;
  }
  .plane {
    position: absolute;
    left: 50%;
    top: 50%;
    width: min(10vw, 13vh);
    height: min(10vw, 13vh);
    margin-left: calc(min(10vw, 13vh) / -2);
    margin-top: calc(min(10vw, 13vh) / -2);
    filter: drop-shadow(6px 12px 6px rgba(0, 0, 0, 0.4));
  }
  .plane.parked {
    width: min(7vw, 9vh);
    height: min(7vw, 9vh);
    margin-left: calc(min(7vw, 9vh) / -2);
    margin-top: calc(min(7vw, 9vh) / -2);
  }
  .plane img,
  .plane svg {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
    pointer-events: none;
  }
  .back {
    position: fixed;
    right: calc(4vw + 70px);
    bottom: 4vh;
  }
</style>
