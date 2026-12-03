<svelte:options namespace="svg" />

<script lang="ts">
  // Thorns on the trunk (young ceibas are spiny).
  const thorns = [[-22, -150], [18, -190], [-16, -240], [20, -280], [-18, -320], [14, -360], [-10, -400]];
</script>

<!-- Ceiba (Maya world tree): buttress roots, tall trunk, wide flat crown. (0,0) = base. ~460 x 570 -->
<g class="ceiba">
  <!-- crown layers -->
  <g class="crown">
    <ellipse cx="0" cy="-470" rx="220" ry="58" fill="#2f7a3a" />
    <ellipse cx="-90" cy="-500" rx="120" ry="48" fill="#3f8f3f" />
    <ellipse cx="90" cy="-505" rx="130" ry="50" fill="#3f8f3f" />
    <ellipse cx="0" cy="-530" rx="130" ry="42" fill="#5aa54a" />
    <ellipse cx="-150" cy="-462" rx="70" ry="30" fill="#4a9a44" />
    <ellipse cx="160" cy="-466" rx="70" ry="30" fill="#4a9a44" />
  </g>
  <!-- branches -->
  <path d="M0 -420 Q-60 -440 -150 -448 M0 -420 Q70 -446 160 -452 M0 -430 Q-20 -470 -60 -500 M0 -430 Q30 -470 70 -505" stroke="#8a957c" stroke-width="12" fill="none" stroke-linecap="round" />
  <!-- trunk -->
  <path d="M-30 -20 C-28 -160 -22 -330 -16 -430 L16 -430 C22 -330 28 -160 30 -20 Z" fill="#9aa58c" />
  <path d="M-8 -60 C-6 -200 -4 -330 -2 -420" stroke="#b7c0a6" stroke-width="8" fill="none" stroke-linecap="round" />
  <!-- buttress roots -->
  <path d="M-30 -110 C-50 -60 -100 -20 -150 0 L-40 0 Z" fill="#8a957c" />
  <path d="M30 -110 C50 -60 100 -20 150 0 L40 0 Z" fill="#8a957c" />
  <path d="M-12 -80 C-20 -40 -40 -14 -70 0 L-10 0 Z" fill="#a3ad95" />
  <path d="M12 -80 C24 -40 50 -14 86 0 L14 0 Z" fill="#a3ad95" />
  {#each thorns as [x, y] (y)}
    <path d="M{x} {y} l{x < 0 ? -10 : 10} -4 l{x < 0 ? 10 : -10} -4 Z" fill="#77826a" />
  {/each}
  <!-- kapok pods -->
  <ellipse cx="-120" cy="-440" rx="6" ry="12" fill="#8b7a4a" />
  <ellipse cx="130" cy="-446" rx="6" ry="12" fill="#8b7a4a" />
</g>

<style>
  .crown {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: rustle 7s ease-in-out infinite;
  }
  @keyframes rustle {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(0.8deg); }
  }
</style>
