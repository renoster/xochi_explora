<script lang="ts">
  /** Xochi the axolotl, drawn (the parents chose "Gezeichnet"). mood: idle (breathing, blinking), talk (bobbing, mouth moving), happy (jump), sleepy (eyes closed). */
  let { mood = 'idle' }: { mood?: 'idle' | 'talk' | 'happy' | 'sleepy' } = $props();
</script>

<svg class="xochi {mood}" viewBox="0 0 300 210" role="img" aria-label="Xochi">
  <g class="body-all">
    <!-- tail -->
    <path d="M70 160 Q20 150 18 118 Q45 140 98 142 Z" fill="#f39bbd" />
    <!-- body -->
    <ellipse cx="135" cy="160" rx="78" ry="34" fill="#f7a6c4" />
    <!-- legs -->
    <ellipse cx="92" cy="188" rx="16" ry="10" fill="#f39bbd" />
    <ellipse cx="178" cy="190" rx="16" ry="10" fill="#f39bbd" />
    <!-- backpack -->
    <rect x="96" y="120" width="50" height="36" rx="11" fill="#6bbf59" stroke="#4c9a3f" stroke-width="3" />
    <path d="M100 132 Q121 142 142 132" fill="none" stroke="#4c9a3f" stroke-width="3" />
    <circle cx="121" cy="146" r="4" fill="#ffd34d" />

    <g class="head">
      <!-- gills (left / right sway separately) -->
      <g class="gills gills-l" fill="none" stroke-linecap="round">
        <path d="M120 82 Q98 52 86 34" stroke="#f06fa0" stroke-width="18" stroke-dasharray="2 8" />
        <path d="M120 82 Q98 52 86 34" stroke="#e24a86" stroke-width="8" />
        <path d="M114 100 Q88 92 70 86" stroke="#f06fa0" stroke-width="18" stroke-dasharray="2 8" />
        <path d="M114 100 Q88 92 70 86" stroke="#e24a86" stroke-width="8" />
        <path d="M116 118 Q92 124 76 134" stroke="#f06fa0" stroke-width="18" stroke-dasharray="2 8" />
        <path d="M116 118 Q92 124 76 134" stroke="#e24a86" stroke-width="8" />
      </g>
      <g class="gills gills-r" fill="none" stroke-linecap="round">
        <path d="M240 82 Q262 52 274 34" stroke="#f06fa0" stroke-width="18" stroke-dasharray="2 8" />
        <path d="M240 82 Q262 52 274 34" stroke="#e24a86" stroke-width="8" />
        <path d="M246 100 Q272 92 290 86" stroke="#f06fa0" stroke-width="18" stroke-dasharray="2 8" />
        <path d="M246 100 Q272 92 290 86" stroke="#e24a86" stroke-width="8" />
        <path d="M244 118 Q268 124 284 134" stroke="#f06fa0" stroke-width="18" stroke-dasharray="2 8" />
        <path d="M244 118 Q268 124 284 134" stroke="#e24a86" stroke-width="8" />
      </g>
      <!-- head -->
      <ellipse cx="180" cy="108" rx="72" ry="56" fill="#fbb8d0" />
      <ellipse cx="180" cy="122" rx="58" ry="36" fill="#fcc6da" opacity="0.6" />
      <!-- eyes -->
      <g class="eyes">
        <circle cx="154" cy="104" r="9" fill="#2b1a24" />
        <circle cx="206" cy="104" r="9" fill="#2b1a24" />
        <circle cx="157" cy="100" r="3.2" fill="#fff" />
        <circle cx="209" cy="100" r="3.2" fill="#fff" />
      </g>
      <!-- cheeks -->
      <ellipse cx="138" cy="126" rx="13" ry="7" fill="#f47aa5" opacity="0.55" />
      <ellipse cx="222" cy="126" rx="13" ry="7" fill="#f47aa5" opacity="0.55" />
      <!-- mouth -->
      <path class="smile" d="M162 128 Q180 144 198 128" fill="none" stroke="#9b2c5a" stroke-width="4" stroke-linecap="round" />
      <ellipse class="mouth-open" cx="180" cy="134" rx="10" ry="7" fill="#9b2c5a" />
    </g>
  </g>
  <g class="zzz" fill="#fff3c4" font-weight="800" font-family="ui-rounded, system-ui, sans-serif">
    <text x="236" y="40" font-size="22">z</text>
    <text x="256" y="20" font-size="28">z</text>
  </g>
</svg>

<style>
  .xochi {
    width: 100%;
    height: auto;
    overflow: visible;
    display: block;
  }
  .body-all {
    transform-box: fill-box;
    transform-origin: 50% 100%;
    animation: breathe 3.2s ease-in-out infinite;
  }
  .gills {
    transform-box: fill-box;
  }
  .gills-l {
    transform-origin: 100% 50%;
    animation: sway-l 2.6s ease-in-out infinite;
  }
  .gills-r {
    transform-origin: 0% 50%;
    animation: sway-r 2.6s ease-in-out infinite;
  }
  .eyes {
    transform-box: fill-box;
    transform-origin: 50% 50%;
    animation: blink 4.5s infinite;
  }
  .mouth-open {
    opacity: 0;
    transform-box: fill-box;
    transform-origin: 50% 50%;
  }
  .talk .smile {
    opacity: 0;
  }
  .talk .mouth-open {
    opacity: 1;
    animation: chatter 0.32s ease-in-out infinite alternate;
  }
  .talk .body-all {
    animation: bob 0.9s ease-in-out infinite;
  }
  .happy .body-all {
    animation: jump 0.6s ease-out 2;
  }
  .zzz {
    opacity: 0;
  }
  .sleepy .zzz {
    opacity: 1;
    animation: zzz 3s ease-in-out infinite;
  }
  .sleepy .eyes {
    animation: none;
    transform: scaleY(0.12);
  }
  .sleepy .body-all {
    animation: breathe 5s ease-in-out infinite;
  }
  .sleepy .gills-l,
  .sleepy .gills-r {
    animation-duration: 6s;
  }
  .happy .gills-l,
  .happy .gills-r {
    animation-duration: 0.5s;
  }

  @keyframes zzz {
    0%, 100% { transform: translateY(0); opacity: 0.4; }
    50% { transform: translateY(-8px); opacity: 1; }
  }
  @keyframes breathe {
    0%, 100% { transform: scale(1, 1); }
    50% { transform: scale(1.015, 0.985); }
  }
  @keyframes sway-l {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-7deg); }
  }
  @keyframes sway-r {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(7deg); }
  }
  @keyframes blink {
    0%, 94%, 100% { transform: scaleY(1); }
    96% { transform: scaleY(0.1); }
  }
  @keyframes chatter {
    from { transform: scaleY(0.35); }
    to { transform: scaleY(1); }
  }
  @keyframes bob {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    50% { transform: translateY(-4px) rotate(-1.5deg); }
  }
  @keyframes jump {
    0% { transform: translateY(0) scale(1, 1); }
    30% { transform: translateY(-34px) scale(0.97, 1.05); }
    60% { transform: translateY(0) scale(1.06, 0.94); }
    100% { transform: translateY(0) scale(1, 1); }
  }
</style>
