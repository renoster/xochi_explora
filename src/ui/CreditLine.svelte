<script lang="ts">
  /** One attribution line (author, license, source, changes), as CC BY asks for. Parent area only. */
  import type { Credit } from '../core/content';

  let { label, c }: { label: string; c: Credit } = $props();
</script>

<span class="credit">
  {label}: {c.author} ·
  {#if c.licenseUrl}<a href={c.licenseUrl} target="_blank" rel="noopener">{c.license}</a>{:else}{c.license}{/if}
  · <a href={c.source} target="_blank" rel="noopener">Wikimedia Commons</a>
  {#if c.changes}<span class="changes">({c.changes})</span>{/if}
</span>

<style>
  .credit {
    font-size: 13px;
    color: #5c7378;
    line-height: 1.4;
  }
  a {
    color: #1d8fa3;
  }
  .changes {
    color: #8a9ea2;
  }
</style>
