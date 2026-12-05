<script lang="ts">
  // Goodbye ritual (spec §15): Xochi yawns, says goodbye and sleeps in her bubble. Calm end screen,
  // deliberately without a "play more" button for the child (parents continue via the parent area).
  import { onMount } from 'svelte';
  import Xochi from '../ui/Xochi.svelte';
  import { sayAll } from '../core/audio.svelte';
  import { lines, xochi } from '../core/i18n';

  let mood = $state<'talk' | 'sleepy'>('talk');

  onMount(async () => {
    await sayAll(lines('xochi.goodbye', xochi.goodbye, 'both'));
    mood = 'sleepy';
  });

  const stars = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 37) % 100,
    y: (i * 53) % 60,
    d: (i % 5) * 0.6,
    s: 2 + (i % 3)
  }));
</script>

<div class="night">
  {#each stars as st, i (i)}
    <span class="star" style="left:{st.x}%; top:{st.y}%; width:{st.s}px; height:{st.s}px; animation-delay:{st.d}s"></span>
  {/each}
  <div class="moon"></div>
  <div class="bubble"><div class="in"><Xochi {mood} /></div></div>
  <p class="bye">Bis bald! · ¡Hasta pronto!</p>
</div>

<style>
  .night {
    position: fixed;
    inset: 0;
    background: linear-gradient(#14284a, #24496e 70%, #2f6a7f);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4vh;
    overflow: hidden;
  }
  .star {
    position: absolute;
    border-radius: 50%;
    background: #fff;
    animation: twinkle 3s ease-in-out infinite;
  }
  .moon {
    position: absolute;
    top: 8vh;
    right: 12vw;
    width: 12vh;
    height: 12vh;
    border-radius: 50%;
    box-shadow: -2.4vh 1.4vh 0 0 #fff3c4;
  }
  .bubble {
    width: min(34vw, 50vh);
    aspect-ratio: 1;
    border-radius: 50%;
    border: 4px solid rgba(255, 255, 255, 0.6);
    background: radial-gradient(circle at 35% 30%, rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0.08) 50%, rgba(120, 220, 230, 0.2));
    display: grid;
    place-items: center;
    animation: float 5s ease-in-out infinite;
  }
  .in {
    width: 78%;
  }
  .bye {
    color: #fff3c4;
    font-size: min(4vw, 6vh);
    font-weight: 800;
    margin: 0;
    opacity: 0.9;
  }
  @keyframes twinkle {
    0%, 100% { opacity: 0.9; }
    50% { opacity: 0.25; }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-14px); }
  }
  /* painted look (app.css) */
  :global(html.painted) .night {
    background: #1d2c45 var(--night-img, none) center / cover no-repeat;
  }
  :global(html.painted) .moon {
    display: none;
  }
  :global(html.painted) .star {
    opacity: 0.6;
  }
  :global(html.painted) .bubble {
    border-color: rgba(251, 247, 238, 0.45);
    background: radial-gradient(circle at 40% 35%, rgba(251, 247, 238, 0.32), rgba(251, 247, 238, 0.08) 60%);
  }
  :global(html.painted) .bye {
    font-family: var(--serif);
    font-style: italic;
    font-weight: 600;
    color: #f6ecd2;
    text-shadow: 0 1px 3px rgba(10, 20, 40, 0.8), 0 0 18px rgba(10, 20, 40, 0.6);
  }
  /* the sleeping "z z" reads light on the night sky */
  :global(html.painted) .night :global(.zzz) {
    color: #f6ecd2;
  }
</style>
