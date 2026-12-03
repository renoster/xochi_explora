<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Gelbbauchunke: small toad facing us, yellow belly, heart-shaped pupils. (0,0) = ground. ~120 x 75 -->
<g class="unke">
  <!-- back legs -->
  <ellipse cx="-42" cy="-10" rx="20" ry="10" fill="#6c6849" />
  <ellipse cx="42" cy="-10" rx="20" ry="10" fill="#6c6849" />
  <!-- body -->
  <ellipse cx="0" cy="-30" rx="46" ry="30" fill="#7a7553" />
  <g fill="#605c41">
    <circle cx="-30" cy="-42" r="3" /><circle cx="-20" cy="-50" r="2.4" /><circle cx="28" cy="-44" r="3" />
    <circle cx="20" cy="-52" r="2.4" /><circle cx="-36" cy="-28" r="2.4" /><circle cx="36" cy="-30" r="2.6" />
  </g>
  <!-- yellow belly / throat with dark blotches -->
  <g class="belly">
    <ellipse cx="0" cy="-15" rx="31" ry="16" fill="#ffc61a" />
    <path d="M-20 -20 q6 -6 12 0 q-4 6 -12 0 Z M6 -12 q8 -5 14 2 q-8 5 -14 -2 Z M-6 -4 q5 -3 9 1 q-5 3 -9 -1 Z" fill="#2f3644" />
  </g>
  <!-- front legs with yellow toes -->
  <ellipse cx="-24" cy="-4" rx="10" ry="6" fill="#7a7553" />
  <ellipse cx="24" cy="-4" rx="10" ry="6" fill="#7a7553" />
  <circle cx="-31" cy="-1" r="2.6" fill="#ffc61a" /><circle cx="-25" cy="1" r="2.6" fill="#ffc61a" />
  <circle cx="31" cy="-1" r="2.6" fill="#ffc61a" /><circle cx="25" cy="1" r="2.6" fill="#ffc61a" />
  <!-- mouth -->
  <path d="M-24 -34 Q0 -26 24 -34" stroke="#4d4a33" stroke-width="2.4" fill="none" stroke-linecap="round" />
  <!-- eyes with heart pupils -->
  {#each [-18, 18] as x (x)}
    <circle cx={x} cy="-52" r="12.5" fill="#7a7553" />
    <circle cx={x} cy="-53" r="8.5" fill="#e2b43c" />
    <path
      d="M{x} -49 l-5 -5 a2.9 2.9 0 0 1 5 -3.2 a2.9 2.9 0 0 1 5 3.2 Z"
      fill="#141414"
    />
    <circle cx={x + 3.5} cy="-57" r="1.6" fill="#fff" />
  {/each}
</g>

<style>
  .belly {
    transform-box: fill-box;
    transform-origin: 50% 0%;
    animation: throat 1.8s ease-in-out infinite;
  }
  @keyframes throat {
    0%, 100% { transform: scale(1, 1); }
    50% { transform: scale(1.04, 1.1); }
  }
</style>
