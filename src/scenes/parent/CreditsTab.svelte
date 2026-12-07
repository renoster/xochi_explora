<script lang="ts">
  // Who made the photos and recordings, and under which licence.
  import { settings } from '../../core/settings.svelte';
  import { ui } from '../../core/i18n';
  import { credited } from '../../core/content';
  import CreditLine from '../../ui/CreditLine.svelte';

  const t = $derived(ui[settings.parentLang]);
  const L = $derived(settings.parentLang);
</script>

<p class="hint">{t.creditsHint}</p>
<ul class="credit-list">
  {#each credited() as s (s.id)}
    <li>
      <b>{s.names[L]}</b> <i>({s.names.sci})</i><br />
      {#if s.media.photoCredit}<CreditLine label={t.photo} c={s.media.photoCredit} /><br />{/if}
      {#if s.media.callCredit}<CreditLine label={t.sound} c={s.media.callCredit} />{/if}
    </li>
  {/each}
</ul>
<p class="hint">{t.creditsOwn}</p>
