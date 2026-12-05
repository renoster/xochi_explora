<script lang="ts">
  /**
   * The painted Xochi: layers from scripts/xochi-export.mjs stacked on top of each other.
   * mood: idle (breathing, blinking, gills sway), talk (bobbing, mouth opens and closes),
   * happy (jump, fast gills), sleepy (eyes closed, slow breathing, z z).
   */
  import meta from '../../content/xochi.json';

  let { mood = 'idle' }: { mood?: 'idle' | 'talk' | 'happy' | 'sleepy' } = $props();
  const src = (part: string) => `${import.meta.env.BASE_URL}art/xochi-${part}.webp`;
</script>

<div
  class="xochi {mood}"
  style="aspect-ratio: {meta.w} / {meta.h}; --pl: {meta.pivotL[0]}% {meta.pivotL[1]}%; --pr: {meta.pivotR[0]}% {meta.pivotR[1]}%"
  role="img"
  aria-label="Xochi"
>
  <div class="body-all">
    <img class="gill-l" src={src('gill-l')} alt="" draggable="false" />
    <img class="gill-r" src={src('gill-r')} alt="" draggable="false" />
    <img class="body" src={src('body')} alt="" draggable="false" />
    <img class="eyes" src={src('eyes')} alt="" draggable="false" />
    <img class="mouth" src={src('mouth')} alt="" draggable="false" />
  </div>
  <div class="zzz" aria-hidden="true"><span>z</span><span>z</span></div>
</div>

<style>
  .xochi {
    position: relative;
    width: 100%;
    height: auto;
    display: block;
    pointer-events: none;
    container-type: inline-size;
  }
  .body-all {
    position: absolute;
    inset: 0;
    transform-origin: 50% 92%;
    animation: breathe 3.2s ease-in-out infinite;
  }
  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    -webkit-user-drag: none;
    user-select: none;
  }
  .gill-l {
    transform-origin: var(--pl);
    animation: sway-l 2.6s ease-in-out infinite;
  }
  .gill-r {
    transform-origin: var(--pr);
    animation: sway-r 2.6s ease-in-out infinite;
  }
  .eyes {
    opacity: 0;
    animation: blink 4.5s infinite;
  }
  .mouth {
    opacity: 0;
  }
  .talk .mouth {
    animation: chatter 0.34s steps(1, end) infinite;
  }
  .talk .body-all {
    animation: bob 0.9s ease-in-out infinite;
  }
  .happy .body-all {
    animation: jump 0.6s ease-out 2;
  }
  .happy .gill-l,
  .happy .gill-r {
    animation-duration: 0.5s;
  }
  .sleepy .eyes {
    animation: none;
    opacity: 1;
  }
  .sleepy .body-all {
    animation: breathe 5s ease-in-out infinite;
  }
  .sleepy .gill-l,
  .sleepy .gill-r {
    animation-duration: 6s;
  }
  .zzz {
    position: absolute;
    left: 72%;
    top: 4%;
    opacity: 0;
    color: #6b4a3a;
    font-family: 'Iowan Old Style', 'Palatino', Georgia, serif;
    font-style: italic;
    font-weight: 600;
    font-size: clamp(14px, 9cqw, 40px);
    line-height: 1;
  }
  .zzz span:last-child {
    display: inline-block;
    font-size: 1.35em;
    transform: translateY(-0.6em);
  }
  .sleepy .zzz {
    opacity: 1;
    animation: zzz 3s ease-in-out infinite;
  }

  @keyframes breathe {
    0%, 100% { transform: scale(1, 1); }
    50% { transform: scale(1.012, 0.988); }
  }
  @keyframes sway-l {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-5deg); }
  }
  @keyframes sway-r {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(5deg); }
  }
  @keyframes blink {
    0%, 94%, 98%, 100% { opacity: 0; }
    95%, 97% { opacity: 1; }
  }
  @keyframes chatter {
    0% { opacity: 1; }
    50% { opacity: 0; }
  }
  @keyframes bob {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    50% { transform: translateY(-1.5%) rotate(-1.2deg); }
  }
  @keyframes jump {
    0% { transform: translateY(0) scale(1, 1); }
    30% { transform: translateY(-14%) scale(0.97, 1.04); }
    60% { transform: translateY(0) scale(1.05, 0.95); }
    100% { transform: translateY(0) scale(1, 1); }
  }
  @keyframes zzz {
    0%, 100% { transform: translateY(0); opacity: 0.45; }
    50% { transform: translateY(-8px); opacity: 1; }
  }
</style>
