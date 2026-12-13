// "Do the tests really test anything?" – breaks the project on purpose, one small thing at a time, and
// checks that the unit tests notice. Every change is undone afterwards (also after Ctrl+C).
//   npm run test:mutation      -> tests/mutation-results.json (used by npm run test:report)
import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => join(root, ...p);

const mutations = [
  ['Ein Tier-Geräusch wird falsch geschrieben (wäre stumm)', 'content/species/trex.json', '"sound": "stomp"', '"sound": "stompp"'],
  ['Ein Fakt verliert seine Quelle', 'content/species/manta.json', '"manta.fact.1",', '"manta.fact.9",'],
  ['Eine Zeile der Geschichte bekommt einen falschen Namen', 'content/lines/story.json', '"fell"', '"fellx"'],
  ['Eine Sprachdatei fehlt im Verzeichnis', 'content/voice-manifest.json', '"de/trex.intro": "audio/voice/de/trex.intro.mp3",', ''],
  ['Ein Skelett verliert seine Beine', 'src/games/fossils.ts', "part: 'legs'", "part: 'tail'"],
  ['Puzzleteile passen nicht mehr zusammen', 'src/games/puzzle.ts', 'c === 0 ? 0 : -v[r][c - 1]', 'c === 0 ? 0 : v[r][c - 1]'],
  ['Das 6er-Puzzle hat plötzlich 9 Teile', 'src/games/puzzle.ts', '6: [3, 2]', '6: [3, 3]'],
  ['Ein Tracker (Analyse) schleicht sich ein', 'src/App.svelte', '<script lang="ts">', '<script lang="ts">\n  // gtag(1)'],
  ['Ein Dino steht außerhalb der Szene', 'content/regions/dinos.json', '"x": 330,', '"x": 3300,'],
  ['Lob heißt plötzlich „klug“ statt Anstrengung zu loben', 'content/lines/xochi.json', 'Super! Du hast genau hingeschaut!', 'Du bist so klug!'],
  ['Die Sitzungszeit startet auf 0 (Timer aus)', 'src/core/settings.svelte.ts', 'sessionMinutes: 15,', 'sessionMinutes: 0,'],
  ['Ein gemaltes Bild fehlt', 'content/painted.json', '"bg": "art/dinos.webp"', '"bg": "art/dinosX.webp"'],
  ['Eine spanische Zeile ist leer', 'content/lines/xochi.json', '"es": "¡Hola! Soy Xochi. ¿A dónde viajamos hoy? ¡Toca una isla!"', '"es": ""'],
  ['Updates würden sich selbst einspielen (statt Eltern fragen)', 'vite.config.ts', "registerType: 'prompt'", "registerType: 'autoUpdate'"],
  ['Der Geschichten-Bildschirm ist nicht mehr erreichbar', 'src/App.svelte', "{:else if screen.name === 'story' && region}", "{:else if screen.name === 'storyX' && region}"],
  ['Der Globus zeigt die Welt um 180° verdreht', 'src/core/globeRender.ts', '+ Math.PI; // 0', '; // 0'],
  ['Wer „als Xochi“ spricht, sagt plötzlich auch das Familien-Hallo', 'src/core/familyVoices.ts', '(!hello || !p.xochi)', 'true'],
  ['Die Tier-Fakten fehlen auf der Aufnahmeseite', 'src/core/spoken.ts', '...s.facts.map(', '...[].map('],
  ['Kaputte Einträge im Tagebuch werden nicht mehr aussortiert', 'src/core/stored.ts', "|| Number.isNaN(Date.parse(f.first))", ''],
  ['Ein Spiel öffnet mit dem falschen Satz', 'src/core/games.ts', "return lines('maya.cacaoIntro', maya.cacaoIntro);", "return lines('maya.pyIntro', maya.pyIntro);"],
  ['Ein Fakt hat keinen Schlüssel mehr', 'content/species/kolibri.json', '"key": "kolibri.fact.2"', '"key": "kolibri.fact.22"'],
  ['Der Offline-Speicher vergisst die Sprachdateien', 'vite.config.ts', 'webp,wav,mp3,m4a', 'webp,wav,m4a'],
  ['Die App lädt etwas aus dem Internet nach', 'src/games/Story.svelte', "const base = import.meta.env.BASE_URL;", "const base = import.meta.env.BASE_URL; fetch('https://example.com/x.json');"]
];

const originals = new Map();
const restore = () => { for (const [f, t] of originals) writeFileSync(P(f), t); originals.clear(); };
process.on('SIGINT', () => { restore(); process.exit(130); });
process.on('exit', restore);

const out = [];
for (const [name, file, from, to] of mutations) {
  const text = readFileSync(P(file), 'utf8');
  const crlf = text.includes('\r\n');
  const want = crlf ? from.replace(/\n/g, '\r\n') : from;
  if (!text.includes(want)) { out.push({ name, file, status: 'error', failed: [], note: `pattern not found: ${from.slice(0, 40)}` }); continue; }
  originals.set(file, text);
  writeFileSync(P(file), text.replace(want, crlf ? to.replace(/\n/g, '\r\n') : to));
  const json = P('tests', '.mut.json');
  const r = spawnSync(process.execPath, [P('node_modules/vitest/vitest.mjs'), 'run', '--reporter=json', `--outputFile=${json}`], { cwd: root, encoding: 'utf8' });
  restore();
  let failed = [];
  try {
    const j = JSON.parse(readFileSync(json, 'utf8'));
    failed = j.testResults.flatMap((f) => f.assertionResults.filter((a) => a.status === 'failed').map((a) => `${a.ancestorTitles.slice(-1)[0] ?? ''} › ${a.title}`.replace(/^ › /, '')));
  } catch { /* no json: count as unknown */ }
  const caught = failed.length > 0 || r.status !== 0;
  out.push({ name, file, status: caught ? 'caught' : 'MISSED', failed: failed.slice(0, 3), count: failed.length });
  console.log(`${caught ? '✓ gefunden' : '✗ NICHT gefunden'}  ${name}  (${failed.length} Tests schlagen an)`);
}
rmSync(P('tests', '.mut.json'), { force: true });
writeFileSync(P('tests', 'mutation-results.json'), JSON.stringify({ date: new Date().toISOString(), results: out }, null, 2));
const missed = out.filter((x) => x.status !== 'caught');
console.log(`\n${out.length - missed.length} von ${out.length} absichtlichen Fehlern wurden von den Tests gefunden.`);
process.exit(missed.length ? 1 : 0);
