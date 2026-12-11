<svelte:options namespace="svg" />

<script lang="ts">
  // One tappable species in a scene: artwork + tap animation + sound + hint glow.
  import type { Anim, Placement, Species } from '../core/content';
  import { playCall, playSfx } from '../core/audio.svelte';
  import { artOf, boxOf } from './art';
  import { paintedSpecies } from './painted';

  let {
    sp,
    at,
    glow = false,
    found = false,
    artId,
    mark,
    ontap
  }: {
    sp: Species;
    at: Placement;
    glow?: boolean;
    found?: boolean;
    /** Another picture this season (painted look only, e.g. the displaying capercaillie). */
    artId?: string;
    /** Season marks: 'zzz' = winter sleep (no jumping about), 'notes' = singing (courtship). */
    mark?: 'zzz' | 'notes';
    ontap: (anim: Anim) => void;
  } = $props();

  const sleeping = $derived(mark === 'zzz');
  const showId = $derived(artId && artOf(artId) ? artId : sp.id);
  const Art = $derived(artOf(showId));
  const box = $derived(boxOf(showId));
  const shadow = $derived(paintedSpecies(sp.id)?.shadow);
  const cx = $derived(box[0] + box[2] / 2);
  const cy = $derived(box[1] + box[3] / 2);
  // Generous hit area (toddler fingers): at least ~ 2 cm on an iPad.
  // Capped so giant artwork (a ceiba) doesn't swallow taps meant for its neighbours.
  const r = $derived(Math.min(200, Math.max(85, Math.max(box[2], box[3]) * 0.55)));

  let move = $state<Anim | 'idle'>('idle');
  let moveId = $state(0);
  let splashId = $state(0);
  let n = 0;

  function tap() {
    const anim = sleeping ? 'wiggle' : (sp.anim[n % sp.anim.length] ?? 'hop');
    n++;
    move = anim;
    moveId++;
    void playCall(sp);
    if (anim === 'dive') {
      splashId++;
      setTimeout(() => void playSfx('splash'), 650);
    }
    ontap(anim);
  }
</script>

<g
  class="actor"
  transform="translate({at.x} {at.y}) scale({at.scale})"
  role="button"
  tabindex="0"
  aria-label="{sp.names.de} / {sp.names.es}"
  onclick={tap}
  onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && tap()}
>
  <circle class="glow" class:on={glow} {cx} {cy} r={r * 1.15} fill="url(#glow)" />
  {#if splashId > 0}
    {#key splashId}
      <g class="ripple" transform="translate(-30 80)">
        <ellipse rx="56" ry="13" fill="none" stroke="#fff" stroke-width="5" />
        <ellipse rx="28" ry="7" fill="none" stroke="#fff" stroke-width="4" />
      </g>
    {/key}
  {/if}
  {#if shadow}
    <!-- a painting has no ground of its own: a soft shadow puts it in the scene (it stays put when the animal hops) -->
    <ellipse class="shadow" cx={cx} cy="-2" rx={box[2] * 0.42} ry={Math.max(7, box[2] * 0.07)} fill="url(#shadow)" />
  {/if}
  {#key moveId}
    <g class="anim {move}">
      {#if Art}<Art id={showId} />{/if}
    </g>
  {/key}
  {#if mark}
    <g class="zzz" aria-hidden="true" transform="translate({box[0] + box[2] * 0.75} {box[1] - 4})">
      {#if mark === 'zzz'}
        <text class="z z1" x="0" y="0">z</text>
        <text class="z z2" x="16" y="-22">z</text>
        <text class="z z3" x="34" y="-48">Z</text>
      {:else}
        <text class="z note z1" x="0" y="0">♪</text>
        <text class="z note z2" x="22" y="-24">♫</text>
        <text class="z note z3" x="6" y="-52">♪</text>
      {/if}
    </g>
  {/if}
  {#if found}
    <g class="sparkles" aria-hidden="true" transform="translate({box[0] + box[2] * 0.15} {box[1] - 6})">
      <path d="M0 -12 l5 12 l12 5 l-12 5 l-5 12 l-5 -12 l-12 -5 l12 -5 Z" fill="#ffe14d" />
    </g>
  {/if}
  <circle {cx} {cy} {r} fill="transparent" />
</g>

<style>
  .zzz {
    pointer-events: none;
  }
  .z {
    font: 900 36px/1 system-ui, sans-serif;
    fill: #2f5596;
    stroke: #fff;
    stroke-width: 8px;
    paint-order: stroke;
    opacity: 0;
    animation: zzz 3.6s ease-in-out infinite;
  }
  .note {
    fill: #c2402e;
  }
  .z2 { font-size: 44px; animation-delay: 0.6s; }
  .z3 { font-size: 54px; animation-delay: 1.2s; }
  @keyframes zzz {
    0% { opacity: 0.15; transform: translateY(8px); }
    25%, 70% { opacity: 1; }
    100% { opacity: 0; transform: translateY(-14px); }
  }
  /* "Reduce motion" on the iPad: the animation would stop at its invisible end, so show the marks still */
  @media (prefers-reduced-motion: reduce) {
    .z {
      animation: none !important;
      opacity: 1;
    }
  }
  .actor {
    cursor: pointer;
    outline: none;
  }
  .shadow {
    pointer-events: none;
  }
  .glow {
    opacity: 0;
    transition: opacity 0.6s;
    pointer-events: none;
  }
  .glow.on {
    opacity: 1;
    animation: glow 1.4s ease-in-out infinite;
    transform-box: fill-box;
    transform-origin: center;
  }
  .anim {
    transform-box: fill-box;
    transform-origin: 50% 100%;
  }
  .dive { animation: dive 1.6s ease-in-out; }
  .hop { animation: hop 0.7s ease-out; }
  .wiggle { animation: wiggle 1.2s ease-in-out; }
  .flip { animation: flip 1.4s ease-in-out; }
  .puff { animation: puff 1.4s ease-in-out; }
  .sway { animation: sway 1.4s ease-in-out; }
  .sparkle { animation: sparkle 1.2s ease-in-out; }
  .swoop { animation: swoop 2.2s ease-in-out; }
  .swim { animation: swim 2.4s ease-in-out; }
  .zip { animation: zip 1.6s ease-in-out; }
  .stomp { animation: stomp 1.2s ease-in-out; }
  .sparkles {
    animation: twinkle 1.6s ease-in-out infinite;
    pointer-events: none;
  }
  .ripple {
    animation: ripple 1.4s ease-out 0.55s both;
    transform-box: fill-box;
    transform-origin: center;
    pointer-events: none;
  }

  @keyframes dive {
    0% { transform: translate(0, 0) rotate(0deg); }
    18% { transform: translate(10px, -36px) rotate(-12deg); }
    42% { transform: translate(-30px, 90px) rotate(70deg); opacity: 1; }
    50% { transform: translate(-32px, 100px) rotate(80deg); opacity: 0; }
    62% { transform: translate(-32px, 95px) rotate(-20deg); opacity: 0; }
    70% { transform: translate(-28px, 80px) rotate(-30deg); opacity: 1; }
    100% { transform: translate(0, 0) rotate(0deg); }
  }
  @keyframes hop {
    0%, 100% { transform: translateY(0) scale(1, 1); }
    35% { transform: translateY(-40px) scale(0.95, 1.06); }
    70% { transform: translateY(0) scale(1.06, 0.94); }
  }
  @keyframes wiggle {
    0%, 100% { transform: translateX(0) rotate(0deg); }
    20% { transform: translateX(14px) rotate(-3deg); }
    40% { transform: translateX(28px) rotate(3deg); }
    60% { transform: translateX(40px) rotate(-2deg); }
    80% { transform: translateX(20px) rotate(1deg); }
  }
  @keyframes flip {
    0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
    30% { transform: translateY(-30px) rotate(-8deg) scale(1.15); }
    60% { transform: translateY(-10px) rotate(6deg) scale(1.2); }
  }
  @keyframes puff {
    0%, 100% { transform: scale(1); }
    25% { transform: scale(1.18, 1.12); }
    45% { transform: scale(1.12, 1.18) rotate(-3deg); }
    65% { transform: scale(1.18, 1.12) rotate(3deg); }
  }
  @keyframes sway {
    0%, 100% { transform: rotate(0deg) scale(1); }
    25% { transform: rotate(-8deg) scale(1.08); }
    50% { transform: rotate(7deg) scale(1.1); }
    75% { transform: rotate(-4deg) scale(1.05); }
  }
  @keyframes sparkle {
    0%, 100% { transform: scale(1); filter: brightness(1); }
    40% { transform: scale(1.25); filter: brightness(1.35); }
  }
  @keyframes swoop {
    0% { transform: translate(0, 0) rotate(0deg); }
    30% { transform: translate(180px, 90px) rotate(12deg); }
    60% { transform: translate(-120px, 60px) rotate(-10deg) scaleX(-1); }
    85% { transform: translate(-40px, -20px) rotate(-4deg) scaleX(-1); }
    100% { transform: translate(0, 0) rotate(0deg); }
  }
  @keyframes swim {
    0%, 100% { transform: translate(0, 0) rotate(0deg); }
    30% { transform: translate(70px, -14px) rotate(-4deg); }
    60% { transform: translate(110px, 6px) rotate(3deg); }
  }
  @keyframes zip {
    0%, 100% { transform: translate(0, 0); }
    20% { transform: translate(60px, -30px); }
    40% { transform: translate(-50px, -50px) scaleX(-1); }
    60% { transform: translate(-70px, 20px) scaleX(-1); }
    80% { transform: translate(30px, 30px); }
  }
  /* two heavy steps, in time with the stomp sound (thuds at 0 s and 0.55 s) */
  @keyframes stomp {
    0%, 100% { transform: translateY(0) rotate(0deg) scale(1, 1); }
    4% { transform: translateY(0) scale(1.04, 0.95); }
    22% { transform: translateY(-14px) rotate(-2deg) scale(0.99, 1.02); }
    46% { transform: translateY(0) rotate(0deg) scale(1.05, 0.94); }
    56% { transform: translateY(0) scale(1, 1); }
    74% { transform: translateY(-8px) rotate(1.5deg); }
    88% { transform: translateY(0) rotate(0deg) scale(1.03, 0.97); }
  }
  @keyframes glow {
    0%, 100% { transform: scale(0.9); }
    50% { transform: scale(1.1); }
  }
  @keyframes twinkle {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }
  @keyframes ripple {
    from { transform: scale(0.3); opacity: 1; }
    to { transform: scale(1.8); opacity: 0; }
  }
</style>
