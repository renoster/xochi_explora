<svelte:options namespace="svg" />

<script lang="ts">
  // Pure artwork, no props.
</script>

<!-- Kubaflamingo standing on one leg, facing right. (0,0) = foot. ~130 x 270 -->
<g class="flamingo">
  <!-- standing leg with backward "knee" (ankle) -->
  <path d="M0 0 L2 -60 L-2 -122" stroke="#e57f93" stroke-width="5" fill="none" stroke-linecap="round" />
  <path d="M0 0 l-10 2 M0 0 l10 2" stroke="#e57f93" stroke-width="4" stroke-linecap="round" />
  <!-- folded leg -->
  <path d="M-2 -122 L14 -98 L-8 -104" stroke="#e57f93" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
  <!-- body -->
  <ellipse cx="-6" cy="-140" rx="46" ry="27" fill="#f48aa6" />
  <path d="M-52 -142 Q-62 -130 -48 -124 L-30 -132 Z" fill="#e0607f" />
  <path d="M-40 -150 Q-10 -162 20 -150 Q0 -136 -36 -136 Z" fill="#f26d8f" />
  <path d="M-48 -136 l-12 4 l12 2 Z" fill="#2b2b2b" />
  <!-- neck -->
  <g class="neck">
    <path d="M28 -148 C62 -170 4 -200 34 -238" stroke="#f6a0b6" stroke-width="12" fill="none" stroke-linecap="round" />
    <circle cx="38" cy="-244" r="12" fill="#f6a0b6" />
    <circle cx="42" cy="-247" r="2.6" fill="#f5d33d" />
    <circle cx="42.3" cy="-247" r="1.2" fill="#1a1a1a" />
    <!-- bent beak with black tip -->
    <path d="M46 -250 Q64 -250 68 -238 Q66 -230 60 -226 Q60 -236 46 -238 Z" fill="#f3e3e3" />
    <path d="M66 -236 Q66 -230 60 -226 Q60 -232 62 -236 Z" fill="#1d1d1d" />
  </g>
</g>

<style>
  .neck {
    transform-box: fill-box;
    transform-origin: 0% 100%;
    animation: preen 6s ease-in-out infinite;
  }
  @keyframes preen {
    0%, 75%, 100% { transform: rotate(0deg); }
    82%, 92% { transform: rotate(-6deg); }
  }
</style>
