<script lang="ts">
  // The big round button at the end of a game ("again", "back"): a paper button with a picture, 44 px or more.
  import Icon from './Icon.svelte';

  let {
    onclick,
    label,
    icon,
    emoji,
    size = 120
  }: { onclick: () => void; label: string; icon: string; emoji: string; size?: number } = $props();
</script>

<button class="round-btn paper-btn" style:--size="{size}px" {onclick} aria-label={label}><Icon name={icon} {emoji} /></button>

<style>
  .round-btn {
    display: grid;
    place-items: center;
    padding: 0;
    width: var(--size);
    height: var(--size);
    border-radius: 50%;
    border: 6px solid #fff;
    background: #ffd34d;
    font-size: calc(var(--size) / 2);
    box-shadow: 0 6px 0 rgba(0, 0, 0, 0.15);
    animation: deal 0.45s ease-out both;
  }
  .round-btn:active {
    transform: scale(0.93);
  }
  @keyframes deal {
    from { transform: translateY(40px) scale(0.8); opacity: 0; }
    to { transform: translateY(0) scale(1); opacity: 1; }
  }
</style>
