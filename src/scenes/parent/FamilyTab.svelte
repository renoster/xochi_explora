<script lang="ts">
  // Family voices: people (Mama, Papa, Xochi spoken by a parent …), their languages, recording each line, backup.
  // Everything stays on the iPad (IndexedDB); the backup is a file the parents save themselves.
  import { onDestroy, tick } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import { settings, type Lang } from '../../core/settings.svelte';
  import { applyAudioSession, log, playRecording, stopAll } from '../../core/audio.svelte';
  import {
    addPerson,
    deleteRecording,
    exportBackup,
    family,
    importBackup,
    recordingCount,
    recordings,
    removePerson,
    saveRecording
  } from '../../core/family.svelte';
  import { groupsFor, recKey, type RecGroup } from '../../core/familyVoices';

  const T = {
    de: {
      intro: 'Nehmt eigene Sätze auf: jeden Satz, den das Spiel spricht. Eine Aufnahme ersetzt immer die Computerstimme. Haben mehrere denselben Satz aufgenommen, wechseln sie sich ab. Bei Familienstimmen erscheint beim Sprechen ihr Name, wer „spricht als Xochi“ ist, spricht ohne Namen (mit verstellter Stimme). Euer Hallo kommt am Anfang.',
      next: 'Nächster Satz ohne Aufnahme',
      allDone: 'Alle Sätze sind aufgenommen!',
      add: 'Person hinzufügen',
      newName: 'Name',
      name: 'Name',
      langs: 'Spricht',
      asXochi: 'Spricht als Xochi',
      yes: 'Ja',
      no: 'Nein',
      remove: 'Person löschen',
      removeConfirm: 'Mit allen Aufnahmen löschen? Nochmal tippen',
      rec: 'Aufnehmen',
      stop: 'Stopp',
      play: 'Anhören',
      del: 'Löschen',
      recording: 'Aufnahme läuft … sprich jetzt',
      recorded: 'aufgenommen',
      noMic: 'Kein Zugriff aufs Mikrofon. Auf dem iPad: Einstellungen › Datenschutz › Mikrofon erlauben, oder die Frage beim Aufnehmen mit „Erlauben“ beantworten.',
      noLang: 'Wähle oben mindestens eine Sprache.',
      helloHint: 'Den Hallo-Satz sagt ihr frei, mit eurem Namen.',
      backup: 'Sicherung',
      backupHint: 'Wird die App neu zum Home-Bildschirm hinzugefügt, sind die Aufnahmen weg. Sichert sie deshalb als Datei (z. B. in iCloud Drive) und holt sie bei Bedarf zurück.',
      save: 'Aufnahmen sichern',
      load: 'Zurückholen',
      saved: 'Sicherung erstellt',
      loaded: (n: number) => `${n} Aufnahmen zurückgeholt`,
      badFile: 'Das ist keine Xochi-Sicherung.',
      count: (n: number) => `${n} Aufnahmen`,
      took: (s: string, kb: string) => `Aufgenommen: ${s} s (${kb} KB)`,
      empty: 'Die Aufnahme ist leer. Bitte nochmal versuchen.'
    },
    es: {
      intro: 'Graben sus propias frases: cualquier frase que dice el juego. Una grabación siempre reemplaza la voz de la computadora. Si varios grabaron la misma frase, se turnan. Con las voces de la familia aparece su nombre al hablar; quien “habla como Xochi” habla sin nombre (con voz disfrazada). Su saludo suena al principio.',
      next: 'Siguiente frase sin grabar',
      allDone: '¡Todas las frases están grabadas!',
      add: 'Agregar persona',
      newName: 'Nombre',
      name: 'Nombre',
      langs: 'Habla',
      asXochi: 'Habla como Xochi',
      yes: 'Sí',
      no: 'No',
      remove: 'Borrar persona',
      removeConfirm: '¿Borrar con todas sus grabaciones? Toca otra vez',
      rec: 'Grabar',
      stop: 'Parar',
      play: 'Escuchar',
      del: 'Borrar',
      recording: 'Grabando … habla ahora',
      recorded: 'grabado',
      noMic: 'Sin acceso al micrófono. En el iPad: Ajustes › Privacidad › Micrófono, o responder “Permitir” cuando lo pregunte.',
      noLang: 'Elige arriba al menos un idioma.',
      helloHint: 'El saludo lo dicen libremente, con su nombre.',
      backup: 'Copia de seguridad',
      backupHint: 'Si la app se vuelve a agregar a la pantalla de inicio, las grabaciones se pierden. Guárdenlas como archivo (p. ej. en iCloud Drive) y recupérenlas cuando haga falta.',
      save: 'Guardar grabaciones',
      load: 'Recuperar',
      saved: 'Copia creada',
      loaded: (n: number) => `${n} grabaciones recuperadas`,
      badFile: 'Esto no es una copia de Xochi.',
      count: (n: number) => `${n} grabaciones`,
      took: (s: string, kb: string) => `Grabado: ${s} s (${kb} KB)`,
      empty: 'La grabación está vacía. Inténtalo otra vez.'
    }
  };
  const t = $derived(T[settings.parentLang]);
  const flag: Record<Lang, string> = { de: '🇩🇪', es: '🇲🇽' };
  const MAX_MS = 20000;

  let selId = $state(family.persons[0]?.id ?? '');
  const sel = $derived(family.persons.find((p) => p.id === selId));
  let newName = $state('');
  let confirmRemove = $state(false);
  let message = $state('');
  let fileInput: HTMLInputElement | undefined = $state();

  // ---------- the lines, grouped (about 750 per language: only open groups are drawn) ----------
  const groups = $derived.by(() => {
    const out: Partial<Record<Lang, RecGroup[]>> = {};
    if (sel) for (const l of sel.langs) out[l] = groupsFor(sel, l);
    return out;
  });
  const open = new SvelteSet<string>();
  const has = (lang: Lang, key: string) => !!sel && recordings.has(recKey(sel.id, lang, key));
  const doneIn = (lang: Lang, g: RecGroup) => g.lines.filter((l) => has(lang, l.key)).length;
  const lineId = (lang: Lang, key: string) => `rec-${lang}-${key.replace(/[^\w-]/g, '_')}`;
  let flash = $state('');

  /** Opens the group of the first line nobody recorded yet and scrolls to it. */
  async function nextFree(lang: Lang) {
    message = '';
    for (const g of groups[lang] ?? []) {
      const l = g.lines.find((x) => !has(lang, x.key));
      if (!l) continue;
      open.add(`${lang}|${g.id}`);
      await tick();
      flash = lineId(lang, l.key);
      document.getElementById(flash)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    message = t.allDone;
  }

  // ---------- recording ----------
  let rec = $state<{ key: string; secs: number } | null>(null);
  let mr: MediaRecorder | null = null;
  let stream: MediaStream | null = null;
  let stopTimer = 0;
  let tickTimer = 0;

  function pickMime(): string | undefined {
    if (typeof MediaRecorder === 'undefined') return undefined;
    return ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((m) => MediaRecorder.isTypeSupported(m));
  }

  async function startRec(key: string) {
    stopAll();
    if (rec) stopRec();
    message = '';
    applyAudioSession('play-and-record');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      log(`🎙 kein Mikrofon: ${e instanceof Error ? e.name : String(e)}`);
      applyAudioSession();
      message = t.noMic;
      return;
    }
    const mime = pickMime();
    const chunks: Blob[] = [];
    const r = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    mr = r;
    r.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    r.onstop = async () => {
      releaseMic();
      const blob = new Blob(chunks, { type: r.mimeType || mime || 'audio/mp4' });
      const secs = ((performance.now() - t0) / 1000).toFixed(1);
      const kb = (blob.size / 1024).toFixed(0);
      log(`🎙 Aufnahme: ${blob.type}, ${secs} s, ${kb} KB`);
      if (blob.size > 0) {
        await saveRecording(key, blob);
        message = t.took(secs, kb);
      } else message = t.empty;
    };
    const t0 = performance.now();
    r.start();
    rec = { key, secs: 0 };
    tickTimer = window.setInterval(() => rec && rec.secs++, 1000);
    stopTimer = window.setTimeout(stopRec, MAX_MS);
  }

  function stopRec() {
    clearTimeout(stopTimer);
    clearInterval(tickTimer);
    rec = null;
    if (mr && mr.state !== 'inactive') mr.stop();
    else releaseMic();
    mr = null;
  }

  /** Lets go of the microphone (iOS shows a red mic badge while it is held) and restores playback mode. */
  function releaseMic() {
    stream?.getTracks().forEach((tr) => tr.stop());
    stream = null;
    applyAudioSession();
  }

  onDestroy(() => {
    if (rec) stopRec();
  });

  // ---------- people ----------
  function add() {
    const name = newName.trim();
    if (!name) return;
    selId = addPerson(name).id;
    newName = '';
  }

  function toggleLang(l: Lang) {
    if (!sel) return;
    sel.langs = sel.langs.includes(l) ? sel.langs.filter((x) => x !== l) : [...sel.langs, l].sort();
  }

  async function remove() {
    if (!sel) return;
    if (!confirmRemove) {
      confirmRemove = true;
      return;
    }
    confirmRemove = false;
    await removePerson(sel.id);
    selId = family.persons[0]?.id ?? '';
  }

  // ---------- backup ----------
  async function save() {
    message = '';
    const blob = await exportBackup();
    const date = new Date().toISOString().slice(0, 10);
    const file = new File([blob], `xochi-stimmen-${date}.json`, { type: 'application/json' });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        message = t.saved;
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return; // share sheet closed
        // not allowed (e.g. the tap was too long ago): fall back to a download
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    message = t.saved;
  }

  async function load(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const f = input.files?.[0];
    input.value = '';
    if (!f) return;
    try {
      message = t.loaded(await importBackup(await f.text()));
    } catch {
      message = t.badFile;
    }
  }
</script>

<p class="note">🎙 {t.intro}</p>

<div class="chips persons">
  {#each family.persons as p (p.id)}
    <button
      class="chip"
      class:active={p.id === selId}
      onclick={() => {
        selId = p.id;
        confirmRemove = false;
      }}>{p.xochi ? '🦎' : '💛'} {p.name} <small>({recordingCount(p.id)})</small></button
    >
  {/each}
  <form
    class="add"
    onsubmit={(e) => {
      e.preventDefault();
      add();
    }}
  >
    <input bind:value={newName} placeholder={t.newName} maxlength="24" />
    <button class="btn" type="submit" disabled={!newName.trim()}>＋ {t.add}</button>
  </form>
</div>

{#if message}<p class="note msg">{message}</p>{/if}

{#if sel}
  <div class="person">
    <label class="row">
      <span>{t.name}</span>
      <input bind:value={sel.name} maxlength="24" />
    </label>
    <div class="row">
      <span>{t.langs}</span>
      <div class="seg">
        {#each ['de', 'es'] as const as l (l)}
          <button class:active={sel.langs.includes(l)} onclick={() => toggleLang(l)}>{flag[l]} {l === 'de' ? 'Deutsch' : 'Español'}</button>
        {/each}
      </div>
    </div>
    <div class="row">
      <span>{t.asXochi}</span>
      <div class="seg">
        <button class:active={sel.xochi} onclick={() => (sel.xochi = true)}>🦎 {t.yes}</button>
        <button class:active={!sel.xochi} onclick={() => (sel.xochi = false)}>💛 {t.no}</button>
      </div>
    </div>
  </div>

  {#if sel.langs.length === 0}
    <p class="note">⚠️ {t.noLang}</p>
  {/if}

  {#each sel.langs as lang (lang)}
    {@const gs = groups[lang] ?? []}
    {@const total = gs.reduce((n, g) => n + g.lines.length, 0)}
    {@const done = gs.reduce((n, g) => n + doneIn(lang, g), 0)}
    <h3>{flag[lang]} {sel.name} <small class="count">{done} / {total}</small></h3>
    <button class="btn next" onclick={() => nextFree(lang)}>⏭ {t.next}</button>
    {#each gs as g (g.id)}
      {@const gid = `${lang}|${g.id}`}
      {@const n = doneIn(lang, g)}
      <details class="group" data-group={g.id} open={open.has(gid)} ontoggle={(e) => (e.currentTarget.open ? open.add(gid) : open.delete(gid))}>
        <summary>{g.title[settings.parentLang]} <small class="count" class:full={n === g.lines.length}>{n} / {g.lines.length}</small></summary>
        {#if open.has(gid)}
          {#if g.id === 'hello'}<p class="note">{t.helloHint}</p>{/if}
          <ul class="lines">
            {#each g.lines as line (line.key)}
              {@const k = recKey(sel.id, lang, line.key)}
              {@const url = recordings.get(k)}
              {@const now = rec?.key === k}
              <li id={lineId(lang, line.key)} data-key={line.key} class:has={!!url} class:now class:flash={flash === lineId(lang, line.key)}>
                <span class="text">{#if line.about}<small class="about">{line.about}</small>{/if}{line.text}</span>
                {#if now}
                  <span class="live">● {t.recording} {rec?.secs}s</span>
                  <button class="btn stop" onclick={stopRec}>⏹ {t.stop}</button>
                {:else}
                  <button class="btn rec" onclick={() => startRec(k)} aria-label={t.rec}>🔴</button>
                  {#if url}
                    <button class="btn" onclick={() => playRecording(url)} aria-label={t.play}>▶</button>
                    <button class="btn" onclick={() => deleteRecording(k)} aria-label={t.del}>🗑</button>
                  {/if}
                {/if}
              </li>
            {/each}
          </ul>
        {/if}
      </details>
    {/each}
  {/each}

  <button class="btn danger" onclick={remove}>🗑 {confirmRemove ? t.removeConfirm : t.remove}</button>
{/if}

<h3>💾 {t.backup}</h3>
<p class="note">{t.backupHint}</p>
<div class="btn-row">
  <button class="btn" onclick={save} disabled={recordings.size === 0}>💾 {t.save} ({t.count(recordings.size)})</button>
  <button class="btn" onclick={() => fileInput?.click()}>📂 {t.load}</button>
  <input bind:this={fileInput} type="file" accept=".json,application/json" hidden onchange={load} />
</div>

<style>
  .persons {
    margin-top: 10px;
  }
  .add {
    display: flex;
    gap: 6px;
    margin-left: 8px;
  }
  .add input,
  .row input {
    font-size: 17px;
    padding: 8px 10px;
    border: 2px solid #cfe3e4;
    border-radius: 10px;
    min-height: 44px;
    width: 12em;
  }
  .person {
    display: grid;
    gap: 8px;
    margin: 10px 0;
    padding: 12px;
    border: 2px solid #e6eeee;
    border-radius: 14px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .row > span {
    width: 10em;
    font-weight: 700;
  }
  .lines {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  .lines li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-radius: 12px;
    background: #f4f8f8;
  }
  .lines li.has {
    background: #e3f5e8;
  }
  .lines li.now {
    background: #ffe6e1;
  }
  .text {
    flex: 1;
  }
  .about {
    display: block;
    font-size: 13px;
    color: #6a7d80;
  }
  .count {
    font-weight: 400;
    color: #6a7d80;
  }
  .count.full {
    color: #2e8b57;
    font-weight: 700;
  }
  .next {
    margin-bottom: 8px;
  }
  .group {
    margin: 6px 0;
    border: 2px solid #e6eeee;
    border-radius: 12px;
    padding: 4px 10px;
  }
  .group summary {
    min-height: 44px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 700;
    cursor: pointer;
  }
  .group[open] summary {
    margin-bottom: 6px;
  }
  .lines li.flash {
    outline: 3px solid #ffd34d;
  }
  .live {
    color: #c0392b;
    font-weight: 700;
  }
  .msg {
    font-weight: 700;
  }
  .danger {
    margin-top: 14px;
    color: #a33;
  }
</style>
