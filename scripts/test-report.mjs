// Runs every test and writes the test report: docs/test-report.md (in German, for the family).
//   npm run test:report                 all: unit tests + coverage, deliberate-mistake check, build, browser tests
//   npm run test:report -- --quick      only the unit tests and the coverage (about 10 seconds)
//   npm run test:report -- --reuse      do not run anything, write the report from the last results
// Results of the parts are kept in tests/unit/results.json, tests/mutation-results.json and tests/e2e/*.json (git-ignored).
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => join(root, ...p);
const args = process.argv.slice(2);
const quick = args.includes('--quick');
const reuse = args.includes('--reuse');
const node = process.execPath;
const run = (label, cmd, a, opts = {}) => {
  console.log(`\n▶ ${label}`);
  const r = spawnSync(cmd, a, { cwd: root, stdio: 'inherit', ...opts });
  return r.status === 0;
};
const readJson = (f) => (existsSync(P(f)) ? JSON.parse(readFileSync(P(f), 'utf8')) : null);

if (!reuse) {
  run('Unit- und Inhaltstests mit Code-Abdeckung', node, [P('node_modules/vitest/vitest.mjs'), 'run', '--coverage', '--reporter=json', '--outputFile=tests/unit/results.json']);
  if (!quick) {
    run('Absichtliche Fehler (Haben die Tests Zähne?)', node, [P('tests/mutation.mjs')]);
    run('App bauen', process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build'], { shell: process.platform === 'win32' });
    run('Browser-Tests', node, [P('tests/e2e/run.mjs')]);
  }
}

const unit = readJson('tests/unit/results.json');
const cov = readJson('coverage/coverage-summary.json');
const mut = readJson('tests/mutation-results.json');
const e2e = readJson('tests/e2e/results.json');
const metrics = readJson('tests/e2e/metrics.json');
if (!unit) {
  console.error('Keine Testergebnisse gefunden. Zuerst die Tests ausführen.');
  process.exit(1);
}

// ---------- unit results ----------
const AREAS = {
  'content.test.ts': ['Inhalte', 'Jede Tier- und Pflanzendatei ist vollständig: Namen, Texte und Fakten auf Deutsch und Spanisch, Quellen für jeden Fakt, Elternkarte, richtige Region, Platz in der Szene; die Spiele haben genug Tiere.'],
  'voice.test.ts': ['Stimmen', 'Jeder gesprochene Satz hat eine Sprachdatei auf Deutsch und Spanisch; keine alten oder fehlenden Dateien; keine zu langen Sätze für ein 3-jähriges Kind.'],
  'assets.test.ts': ['Bilder und Töne', 'Alle Fotos, Aufnahmen, Geräusche, Gemälde, gezeichneten Bilder und Symbole, auf die die Inhalte zeigen, sind wirklich vorhanden.'],
  'puzzle.test.ts': ['Puzzle', 'Die Puzzleteile passen an allen Kanten zusammen (je 40 zufällige Bretter pro Größe), alle 6 Größen, saubere Umrisse.'],
  'dig.test.ts': ['Ausgraben: Brett und Sand', 'Das Brett fasst jeden Dino samt der vier verstreuten Knochen, nichts überdeckt sich; der Sand wird gemalt, weggewischt und gemessen (fertig bei gut der Hälfte).'],
  'fossils.test.ts': ['Ausgraben', 'Alle 8 Skelette: genau 4 Teile, passen auf den Dino, stehen auf dem Boden, verdecken sich nicht, keine fehlerhaften Zahlen.'],
  'state.test.ts': ['Sprache, Fortschritt, Einstellungen', 'Sprachwahl (nur Deutsch, nur Spanisch, beide), gefundene Tiere, Sitzungszeit, Lob ohne „klug“, Umschalten zwischen Gemalt und Gezeichnet.'],
  'source.test.ts': ['Verdrahtung, Datenschutz, Offline', 'Der Code und die Inhalte passen zusammen; alle Spiele erreichbar; keine Tracker, keine Internet-Aufrufe, keine Schlüssel im Code; Offline-Speicher und Eltern-Update eingestellt.']
};
const files = unit.testResults.map((f) => {
  const name = f.name.replace(/\\/g, '/').split('/').pop();
  const tests = f.assertionResults;
  return { name, tests, passed: tests.filter((t) => t.status === 'passed').length, failed: tests.filter((t) => t.status === 'failed'), ms: tests.reduce((s, t) => s + (t.duration ?? 0), 0) };
});
const unitTotal = files.reduce((s, f) => s + f.tests.length, 0);
const unitPassed = files.reduce((s, f) => s + f.passed, 0);

const e2eRes = e2e?.results ?? [];
const e2ePassed = e2eRes.filter((r) => r.status === 'passed').length;
const mutRes = mut?.results ?? [];
const mutCaught = mutRes.filter((r) => r.status === 'caught').length;

// ---------- helpers ----------
const ok = (b) => (b ? '✅' : '❌');
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
const sec = (ms) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);
const pct = (n) => `${n.toFixed(0)} %`;
const sh = (c) => spawnSync(c[0], c.slice(1), { cwd: root, encoding: 'utf8' }).stdout?.trim() ?? '';
const commit = sh(['git', 'rev-parse', '--short', 'HEAD']);
const dirty = sh(['git', 'status', '--porcelain']).split('\n').filter((l) => l && !/^\?\?/.test(l)).length > 0;
const allGreen = unitPassed === unitTotal && (!e2e || e2ePassed === e2eRes.length) && (!mut || mutCaught === mutRes.length);
const date = new Date().toLocaleString('de-DE', { dateStyle: 'long', timeStyle: 'short' });

// ---------- report ----------
const L = [];
L.push('# Testbericht · Xochi Explora', '');
L.push(`**Stand:** ${date} · **Version:** ${commit}${dirty ? ' (mit noch nicht gespeicherten Änderungen)' : ''}`, '');
L.push(`**Gesamtergebnis: ${allGreen ? '✅ alles bestanden' : '❌ es gibt Fehler (siehe unten)'}**`, '');

L.push('## Auf einen Blick', '');
L.push('| Bereich | Tests | Bestanden | Fehlgeschlagen | Dauer |', '|---|---:|---:|---:|---:|');
L.push(`| Inhalte, Stimmen, Bilder, Logik (automatisch, ohne Browser) | ${unitTotal} | ${unitPassed} | ${unitTotal - unitPassed} | ${sec(files.reduce((s, f) => s + f.ms, 0))} |`);
if (e2e) L.push(`| Echter Browser, iPad-Größen, ohne Internet | ${e2eRes.length} | ${e2ePassed} | ${e2eRes.length - e2ePassed} | ${sec(e2eRes.reduce((s, r) => s + r.ms, 0))} |`);
if (mut) L.push(`| Absichtlich eingebaute Fehler, die die Tests finden müssen | ${mutRes.length} | ${mutCaught} | ${mutRes.length - mutCaught} | – |`);
L.push('', 'Zwei Dinge werden in jedem Browser-Test geprüft: Es passiert, was ein Kind sieht, **und** die Fehlerkonsole des Browsers bleibt leer.', '');

if (!allGreen) {
  L.push('## ❌ Fehlgeschlagen', '');
  for (const f of files) for (const t of f.failed) L.push(`- **${f.name}** · ${t.ancestorTitles.join(' › ')} › ${t.title}`);
  for (const r of e2eRes.filter((x) => x.status !== 'passed')) L.push(`- **Browser** · ${r.group} › ${r.name}\n  ${cell(r.details)}`);
  for (const r of mutRes.filter((x) => x.status !== 'caught')) L.push(`- **Nicht gefunden:** ${r.name}`);
  L.push('');
}

L.push('## 1. Automatische Tests (Inhalte und Logik)', '');
L.push('Laufen in unter einer Sekunde, ohne Browser, und bei jedem Hochladen (siehe unten).', '');
L.push('| Bereich | Was geprüft wird | Tests | Ergebnis |', '|---|---|---:|:---:|');
for (const f of files) {
  const [title, what] = AREAS[f.name] ?? [f.name, ''];
  L.push(`| **${title}** | ${cell(what)} | ${f.tests.length} | ${ok(!f.failed.length)} |`);
}
L.push('');

if (cov) {
  L.push('### Code-Abdeckung', '', 'Wie viel vom geprüften Code läuft in den Tests tatsächlich mit. Geprüft wird die Logik, nicht die Bildschirm-Dateien: Die laufen im Browser-Test.', '');
  L.push('| Datei | Zeilen | Zweige | Funktionen |', '|---|---:|---:|---:|');
  for (const [file, v] of Object.entries(cov)) {
    if (file === 'total') continue;
    L.push(`| \`${file.replace(/\\/g, '/').replace(/^.*\/(src\/)/, '$1')}\` | ${pct(v.lines.pct)} | ${pct(v.branches.pct)} | ${pct(v.functions.pct)} |`);
  }
  L.push(`| **Gesamt** | **${pct(cov.total.lines.pct)}** | **${pct(cov.total.branches.pct)}** | **${pct(cov.total.functions.pct)}** |`, '');
}

if (e2e) {
  L.push('## 2. Browser-Tests', '');
  L.push(`Die fertig gebaute App läuft in einem echten Chrome${e2e.browser ? ` (${e2e.browser})` : ''}, im iPad-Format, und wird wie von einem Kind bedient: antippen, wischen, ziehen. Die Seite wird von einem eigenen kleinen Server ausgeliefert; im Offline-Test wird dieser Server abgeschaltet.`, '');
  let g = '';
  for (const r of e2eRes) {
    if (r.group !== g) {
      g = r.group;
      L.push('', `### ${g}`, '', '| | Test | Dauer | Anmerkung |', '|:-:|---|---:|---|');
    }
    L.push(`| ${ok(r.status === 'passed')} | ${cell(r.name)} | ${sec(r.ms)} | ${cell(r.details)} |`);
  }
  L.push('');
}

if (metrics) {
  L.push('## 3. Kennzahlen', '');
  L.push('| Was | Wert | Grenze im Test |', '|---|---:|---:|');
  L.push(`| Offline-Paket (alles, was aufs iPad geladen wird) | ${(metrics.totalBytes / 1048576).toFixed(1)} MB | 60 MB |`);
  L.push(`| Programmcode, gepackt | ${(metrics.jsGzBytes / 1024).toFixed(0)} kB | 400 kB |`);
  L.push(`| Start bis zum Startbildschirm | ${metrics.loadMs} ms | 4000 ms |`);
  L.push(`| Dateien im Paket | ${metrics.files} | – |`, '');
}

if (mut) {
  L.push('## 4. Haben die Tests Zähne?', '');
  L.push('Ein Test, der nie fehlschlägt, beweist nichts. Deshalb baut `npm run test:mutation` der Reihe nach absichtlich Fehler ein, lässt die Tests laufen und macht jeden Fehler wieder rückgängig. Ein Fehler gilt nur als „gefunden“, wenn mindestens ein Test anschlägt.', '');
  L.push('| | Eingebauter Fehler | Anschlagende Tests |', '|:-:|---|---:|');
  for (const r of mutRes) L.push(`| ${ok(r.status === 'caught')} | ${cell(r.name)} | ${r.count ?? 0} |`);
  L.push('');
}

const findings = existsSync(P('tests/FINDINGS.md')) ? readFileSync(P('tests/FINDINGS.md'), 'utf8').trim() : '';
if (findings) L.push(findings, '');

L.push('## So führst du die Tests aus', '');
L.push('| Befehl | Was passiert | Dauer |', '|---|---|---|');
L.push('| `npm test` | Inhalte, Stimmen, Bilder, Logik | 1 Sekunde |');
L.push('| `npm run test:coverage` | wie oben, mit Code-Abdeckung | 5 Sekunden |');
L.push('| `npm run build` danach `npm run test:e2e` | Browser-Tests mit der gebauten App | etwa 15 Minuten |');
L.push('| `npm run test:e2e -- --only dig` | nur ein Teil der Browser-Tests (hier: Ausgraben) | je nach Teil |');
L.push('| `npm run test:mutation` | absichtliche Fehler einbauen | 1 Minute |');
L.push('| `npm run test:report` | alles zusammen, schreibt diesen Bericht neu | etwa 20 Minuten |');
L.push('| `npm run test:report -- --quick` | nur Unit-Tests, schreibt den Bericht | 10 Sekunden |', '');
L.push('Beim Hochladen (GitHub) laufen die automatischen Tests mit. Schlägt einer an, wird die App **nicht** veröffentlicht.', '');

writeFileSync(P('docs/test-report.md'), L.join('\n'));
console.log(`\nBericht geschrieben: docs/test-report.md  (${allGreen ? 'alles bestanden' : 'MIT FEHLERN'})`);
process.exit(allGreen ? 0 : 1);
