// Browser tests: the built app (dist/) in a real headless Chrome, at iPad sizes.
//   npm run build && npm run test:e2e            (add  -- --only dig   to run a part)
// Every test is judged on two things: it does what a child would see, and the browser console stays clean.
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { group, launch, readJson, root, runAll, serve, sleep, test } from './lib.mjs';

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : undefined;
const updateLayout = args.includes('--update-layout');
const outFile = join(root, 'tests', 'e2e', 'results.json');
const baselineFile = join(root, 'tests', 'e2e', 'layout-baseline.json');
const shotDir = join(root, 'tests', 'e2e', 'shots');
rmSync(shotDir, { recursive: true, force: true });

const dist = join(root, 'dist');
const regions = readdirSync(join(root, 'content/regions')).map((f) => readJson('content/regions', f)).sort((a, b) => a.order - b.order);
const islands = regions.filter((r) => !r.onGlobe);
const species = Object.fromEntries(readdirSync(join(root, 'content/species')).map((f) => readJson('content/species', f)).map((s) => [s.id, s]));
const allIds = Object.keys(species);
const region = (id) => regions.find((r) => r.id === id);

const server = await serve(dist);
const page = await launch({ width: 1180, height: 820 });

// ---------- helpers ----------
/** A clean start: empty storage (or the given one), then the splash screen. */
async function fresh({ found = [], yesterday = [], adapt, settings = {}, size = [1180, 820], raw } = {}) {
  await page.viewport(...size);
  await page.goto(server.url);
  await page.eval('localStorage.clear()');
  await page.eval("new Promise((r)=>{const q=indexedDB.deleteDatabase('xochi-family');q.onsuccess=q.onerror=q.onblocked=()=>r(1)})");
  const prog = { found: Object.fromEntries(found.map((id) => [id, { first: '2026-12-07T10:00:00.000Z', taps: 1 }])), lastSpecies: null };
  // found yesterday: due for repetition today, so the games ask for it first
  for (const id of yesterday) prog.found[id] = { first: new Date(Date.now() - 86_400_000).toISOString(), taps: 1 };
  if (adapt) await page.eval(`localStorage.setItem('xochi.adapt.v1', ${JSON.stringify(JSON.stringify(adapt))})`);
  await page.eval(`localStorage.setItem('xochi.progress.v1', ${JSON.stringify(raw?.progress ?? JSON.stringify(prog))})`);
  await page.eval(`localStorage.setItem('xochi.settings.v1', ${JSON.stringify(raw?.settings ?? JSON.stringify({ sessionMinutes: 0, season: 'winter', ...settings }))})`);
  await page.goto(server.url);
  page.errors.length = 0;
  page.failed.length = 0;
  await page.waitFor("!!document.querySelector('.start')", 10000, 'splash screen');
}
async function toMap(opts) {
  await fresh(opts);
  await page.click('.start');
  await page.waitFor(`document.querySelectorAll('.island-btn').length === ${islands.length}`, 10000, 'all islands');
}
async function toRegion(id, opts) {
  await toMap(opts);
  await page.click(`.island-btn[aria-label="${region(id).names.de}"]`);
  await page.waitFor("document.querySelectorAll('.actor').length > 0", 10000, 'animals in the scene');
}
const back = async () => page.click('.nav-btn[aria-label^="Zur"]');
const press = async (sel) => page.waitFor(`!!document.querySelector(${JSON.stringify(sel)})`, 8000, `button ${sel}`).then(() => page.click(sel));
const dots = () => page.eval("document.querySelectorAll('.dots i.on').length");
const all = (id) => region(id).species.map((p) => p.id);
const shot = (name) => page.shot(join(shotDir, `${name}.png`));

/** Rounds of Find it / Sound game / Sort: try the answers in turn (a wrong one costs nothing) until five stars. */
async function playRounds(selector, label) {
  let tries = 0;
  let last = -1;
  const wrongBefore = { n: 0 };
  while (!(await page.has('.done'))) {
    if (++tries > 120) throw new Error(`${label}: stuck after ${tries} clicks at ${await dots()} stars`);
    const n = await dots();
    if (n !== last) { last = n; wrongBefore.n = 0; await sleep(350); }
    const k = wrongBefore.n++;
    await page.eval(`(()=>{const c=[...document.querySelectorAll(${JSON.stringify(selector)})];if(c.length)c[${k}%c.length].click()})()`);
    await sleep(450);
  }
  return `${tries} clicks`;
}

const PE = `window.pe=(el,type,x,y)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,clientX:x,clientY:y,pointerId:1,isPrimary:true}));`;
const DIG = `${PE}
window.wipe=(rows,frac)=>{const c=document.querySelector('canvas.sand');const r=c.getBoundingClientRect();for(let k=0;k<rows;k++){const y=r.top+r.height*(k+0.5)/rows;pe(c,'pointerdown',r.left,y);for(let x=0;x<=20;x++)pe(c,'pointermove',r.left+r.width*frac*x/20,y);pe(c,'pointerup',r.left+r.width*frac,y);}return 1};
window.fix=()=>{const svg=document.querySelector('svg.board');const g=document.querySelector('g.piece:not(.placed)');if(!g)return 0;const b=g.getBoundingClientRect();const x=b.left+b.width/2,y=b.top+b.height/2;const i=+g.dataset.i;const gb=document.querySelectorAll('g.ghost')[i].getBoundingClientRect();const t=[gb.left+gb.width/2,gb.top+gb.height/2];pe(g,'pointerdown',x,y);pe(svg,'pointermove',(x+t[0])/2,(y+t[1])/2);pe(svg,'pointermove',t[0]+8,t[1]+5);pe(svg,'pointerup',t[0]+8,t[1]+5);return 1};`;

/**
 * The layout snapshot: where the fixed parts of a screen (buttons, stars, boards, Xochi) sit, in pixels.
 * Compared with tests/e2e/layout-baseline.json, so a change to shared code cannot silently move things.
 * Update the baseline on purpose with:  npm run test:e2e -- --update-layout
 */
const snapshots = {};
const SNAP = '.nav-btn, .gate, .game-btn, .round-btn, .xochi-btn, .dots, .actions, .island-btn, .board, .home, .cards, .card, .big-stars, .count, .bye, .bubble';
async function snap(label) {
  await sleep(1700); // let the pop-in animations settle
  snapshots[label] = await page.eval(`(()=>{const out={},seen={};
    for(const e of document.querySelectorAll(${JSON.stringify(SNAP)})){const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;
      const k=(e.tagName.toLowerCase()+'.'+[...e.classList].filter(c=>!/^s-|svelte|glow|dim|right|shake|hint|on|bump|ready|hover|bottom-left|center/.test(c)).sort().join('.')+(e.getAttribute('aria-label')&&!e.classList.contains('card')?'['+e.getAttribute('aria-label').slice(0,14)+']':''));
      seen[k]=(seen[k]||0)+1;out[k+'#'+seen[k]]=[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]}
    const cards=Object.keys(out).filter(k=>k.startsWith('button.card')).sort((a,b)=>out[a][0]-out[b][0]||out[a][1]-out[b][1]);
    const moved=cards.map(k=>out[k]);cards.forEach(k=>delete out[k]);moved.forEach((v,i)=>out['button.card#'+(i+1)]=v);
    return out})()`);
}

/** One full dig: sand away, four bones back, the dinosaur stomps. Returns the picture shown. */
async function digOnce() {
  await page.waitFor("!!document.querySelector('canvas.sand')", 8000, 'sand');
  await page.eval(DIG);
  await sleep(600);
  for (let i = 0; i < 6 && !(await page.has('.sand.gone')); i++) { await page.eval('wipe(12,1)'); await sleep(400); }
  await page.waitFor("!!document.querySelector('.sand.gone')", 5000, 'sand cleared');
  await page.waitFor("document.querySelectorAll('g.ghost').length === 4", 8000, 'bones scattered');
  await sleep(800);
  for (let i = 0; i < 4; i++) { await page.eval('fix()'); await sleep(900); }
  await page.waitFor("document.querySelector('.dino')", 8000, 'the dinosaur comes alive');
  const pic = await page.eval("(document.querySelector('.dino image')||{getAttribute:()=>''}).getAttribute('href') || document.querySelector('.dino').innerHTML.slice(0,60)");
  await page.waitFor("!!document.querySelector('.actions')", 60000, 'buttons after the story');
  return pic;
}

/** How many different files the app's service worker keeps for offline use (from the built sw.js). */
const precacheCount = () => new Set(readFileSync(join(dist, 'sw.js'), 'utf8').match(/url:"[^"]+"/g)).size;

/** Layout checks of the screen as it is now: nothing sticks out, no tiny buttons. */
async function layoutProblems(name) {
  return page.eval(`(()=>{const W=innerWidth,H=innerHeight,bad=[];
    if(document.documentElement.scrollWidth>W+1)bad.push('${name}: sideways scrolling ('+document.documentElement.scrollWidth+' > '+W+')');
    if(document.documentElement.scrollHeight>H+1)bad.push('${name}: vertical scrolling ('+document.documentElement.scrollHeight+' > '+H+')');
    for(const b of document.querySelectorAll('button')){const r=b.getBoundingClientRect(),cs=getComputedStyle(b);
      if(!r.width||!r.height||cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)continue;
      const label=(b.getAttribute('aria-label')||b.className||b.textContent||'').slice(0,28);
      if(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1)bad.push('${name}: button "'+label+'" sticks out of the screen');
      if(Math.min(r.width,r.height)<44&&!b.closest('.panel'))bad.push('${name}: button "'+label+'" is only '+Math.round(r.width)+'x'+Math.round(r.height)+' px');}
    return bad})()`);
}

// =====================================================================================================
group('Start und Karte');
test('Der Startbildschirm erscheint und führt zur Karte mit 6 Inseln', async () => {
  await toMap();
  await snap('map');
  const labels = await page.eval("[...document.querySelectorAll('.island-btn')].map(b=>b.getAttribute('aria-label'))");
  if (labels.join('|') !== islands.map((r) => r.names.de).join('|')) throw new Error('islands: ' + labels);
  return labels.join(', ');
});
test('Die Karte ist aufgeräumt: gleich große Inseln in 2 Reihen, nichts überlappt, in vier iPad-Größen', async () => {
  const notes = [];
  for (const size of [[1180, 820], [1366, 1024], [1024, 768], [1210, 834]]) {
    await toMap({ size, found: all('cancun') });
    await sleep(600);
    const r = await page.eval(`(()=>{const box=(e)=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width}};
      const isl=[...document.querySelectorAll('.island-btn')].map(b=>({id:b.dataset.region,isle:box(b.querySelector('.isle,svg')),label:box(b.querySelector('.label')),stars:(()=>{const d=[...b.querySelectorAll('.stars i')].map(box);return d.length?{l:Math.min(...d.map(x=>x.l)),t:Math.min(...d.map(x=>x.t)),r:Math.max(...d.map(x=>x.r)),b:Math.max(...d.map(x=>x.b))}:null})(),dots:[...b.querySelectorAll('.stars i')].map(i=>box(i).t)}));
      const fixed=[...document.querySelectorAll('.bubble,.nav-btn,.gate')].map(box);return {isl,fixed,W:innerWidth,H:innerHeight}})()`);
    const W = size.join('x');
    const over = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
    const parts = r.isl.flatMap((i) => [['isle', i.isle], ['label', i.label], ...(i.stars ? [['dots', i.stars]] : [])].map(([k, b]) => ({ name: `${i.id} ${k}`, own: i.id, b })));
    for (const a of parts) {
      if (a.b.l < 0 || a.b.t < 0 || a.b.r > r.W || a.b.b > r.H) throw new Error(`${W}: ${a.name} sticks out of the screen`);
      for (const b of parts) if (a.own < b.own && over(a.b, b.b)) throw new Error(`${W}: ${a.name} overlaps ${b.name}`);
      for (const f of r.fixed) if (over(a.b, f)) throw new Error(`${W}: ${a.name} lies under a button`);
    }
    const widths = new Set(r.isl.map((i) => Math.round(i.isle.w)));
    if (widths.size !== 1) throw new Error(`${W}: islands of different sizes ${[...widths]}`);
    for (const i of r.isl) if (new Set(i.dots.map(Math.round)).size > 1) throw new Error(`${W}: the dots of ${i.id} wrap into a second row`);
    const tops = r.isl.map((i) => i.isle.t).sort((x, y) => x - y);
    const rows = { size: 1 + tops.filter((t, k) => k && t - tops[k - 1] > 80).length };
    if (rows.size !== 2) throw new Error(`${W}: islands in ${rows.size} rows`);
    notes.push(`${W} ok (Inseln ${[...widths][0]} px)`);
  }
  return notes.join(', ');
}, { timeout: 90000 });
test('Die Karte zeigt die Sterne für gefundene Tiere', async () => {
  await toMap({ found: all('oberbayern') });
  if (!(await page.has('.island-btn .stars, .island-btn .crown'))) throw new Error('no stars on the island');
});
test('Die Seite hat einen Titel, eine Sprache und ein Manifest für den Home-Bildschirm', async () => {
  await fresh();
  const m = await page.eval("({title:document.title,lang:document.documentElement.lang,manifest:!!document.querySelector('link[rel=manifest]'),icon:!!document.querySelector('link[rel=apple-touch-icon]'),vp:document.querySelector('meta[name=viewport]')?.content})");
  if (!m.title || !m.lang || !m.manifest) throw new Error(JSON.stringify(m));
  return JSON.stringify(m);
});

group('Regionen und Tiere entdecken');
for (const r of islands) {
  test(`${r.names.de}: alle ${r.species.length} Tiere erscheinen, lassen sich antippen und kommen ins Tagebuch`, async () => {
    await toRegion(r.id);
    // Regions with many animals have a second screen (page: 2) behind the arrow.
    const onFirst = r.species.filter((p) => (p.page ?? 1) === 1).length;
    const onSecond = r.species.length - onFirst;
    const n = r.species.length;
    for (const [screen, expected] of [[1, onFirst], [2, onSecond]]) {
      if (!expected) continue;
      if (screen === 2) {
        await press('.pager');
        await sleep(400);
      }
      const here = await page.count('.actor');
      if (here !== expected) throw new Error(`${here} animals on screen ${screen}, expected ${expected}`);
      for (let i = 0; i < here; i++) {
        await page.eval(`document.querySelectorAll('.actor')[${i}].dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
        await sleep(350);
      }
    }
    if (!!onSecond !== (await page.has('.pager'))) throw new Error(`arrow button: ${await page.has('.pager')}, second screen has ${onSecond} animals`);
    const found = await page.eval("Object.keys(JSON.parse(localStorage.getItem('xochi.progress.v1')).found).length");
    if (found !== n) throw new Error(`${found} animals saved, expected ${n}`);
    await shot(`region-${r.id}`);
    await press('.nav-btn.journal');
    await page.waitFor("document.querySelectorAll('.journal .cell').length >= " + n, 6000, 'journal stickers');
    if (r.id === 'oberbayern') await snap('journal');
    await shot(`journal-${r.id}`);
  }, { timeout: 120000 });
}
test('Gefundene Tiere bleiben nach dem Neuladen erhalten', async () => {
  await toRegion('cancun');
  await page.eval("document.querySelectorAll('.actor')[0].dispatchEvent(new MouseEvent('click',{bubbles:true}))");
  await sleep(400);
  await page.goto(server.url);
  await page.eval("localStorage.getItem('xochi.progress.v1')");
  const n = await page.eval("Object.keys(JSON.parse(localStorage.getItem('xochi.progress.v1')).found).length");
  if (n !== 1) throw new Error('progress lost');
});

group('Suchspiel');
for (const r of islands) {
  test(`${r.names.de}: fünf Runden bis zum Ende, dann „Zurück“`, async () => {
    await toRegion(r.id, { found: all(r.id) });
    await snap(`scene-${r.id}`);
    await press('.game-btn[aria-label^="Suchspiel"]');
    await page.waitFor("document.querySelectorAll('.card').length >= 2", 10000, 'cards');
    await snap(`find-${r.id}-ask`);
    const note = await playRounds('.card', 'find');
    await snap(`find-${r.id}-done`);
    await shot(`find-${r.id}`);
    await press('.done .round-btn[aria-label^="Zur"]');
    await page.waitFor("document.querySelectorAll('.actor').length > 0", 6000, 'back in the scene');
    return note;
  }, { timeout: 150000 });
}

group('Geräusch-Spiel');
for (const r of islands.filter((x) => x.id !== 'dinos' && x.id !== 'weltall')) {
  test(`${r.names.de}: fünf Runden bis zum Ende`, async () => {
    await toRegion(r.id, { found: all(r.id) });
    await press('.game-btn.sound');
    await page.waitFor("document.querySelectorAll('.card').length >= 2", 10000, 'cards');
    await snap(`sound-${r.id}-ask`);
    const note = await playRounds('.card', 'sound');
    await snap(`sound-${r.id}-done`);
    await shot(`sound-${r.id}`);
    return note;
  }, { timeout: 150000 });
}
test('Dino-Zeit hat (noch) kein Geräusch-Spiel, denn kein Dino hat eine echte Aufnahme', async () => {
  await toRegion('dinos', { found: all('dinos') });
  if (await page.has('.game-btn.sound')) throw new Error('a sound game is offered, but no dinosaur has a call');
});

group('„Wer wohnt wo?“');
for (const r of islands.filter((x) => x.sort !== 'none')) {
  test(`${r.names.de}: fünf Runden, falsche Antworten kosten nichts`, async () => {
    await toRegion(r.id, { found: all(r.id) });
    await press('.game-btn.sort');
    await page.waitFor("!!document.querySelector('.card') && document.querySelectorAll('.home').length >= 2", 45000, 'cards and homes');
    const homes = await page.count('.home');
    await snap(`sort-${r.id}-ask`);
    const note = await playRounds('.home', 'sort');
    await snap(`sort-${r.id}-done`);
    await shot(`sort-${r.id}`);
    return `${homes} Zuhause, ${note}`;
  }, { timeout: 180000 });
}

group('Puzzle');
test('6 Teile: ziehen, einrasten, Bild fertig, Xochi lobt', async () => {
  await toRegion('oberbayern', { found: ['eisvogel'], settings: { puzzlePieces: 6 } });
  await solvePuzzle(6);
  await snap('puzzle-6-done');
  await shot('puzzle-6');
});
test('25 Teile: das größte Puzzle lässt sich ebenfalls lösen', async () => {
  await toRegion('cancun', { found: ['kolibri'], settings: { puzzlePieces: 25 } });
  await solvePuzzle(25);
}, { timeout: 200000 });
test('Ein Puzzleteil, das zu weit weg losgelassen wird, rastet nicht ein', async () => {
  await toRegion('loscabos', { found: ['cardon'], settings: { puzzlePieces: 6 } });
  await press('.game-btn.puzzle');
  await page.waitFor("document.querySelectorAll('.piece').length === 6", 10000, 'pieces');
  await page.eval(PE);
  await page.eval(`(()=>{const p=document.querySelector('.piece');const b=p.getBoundingClientRect();const x=b.left+b.width/2,y=b.top+b.height/2;pe(p,'pointerdown',x,y);pe(p,'pointermove',x+3,y+3);pe(p,'pointerup',x+3,y+3)})()`);
  await sleep(300);
  if ((await page.count('.piece.placed')) !== 0) throw new Error('a piece snapped into place from the wrong spot');
});
async function solvePuzzle(n) {
  await press('.game-btn.puzzle');
  await page.waitFor(`document.querySelectorAll('.piece').length === ${n}`, 10000, `${n} pieces`);
  if (n === 6) await snap('puzzle-6-start');
  await page.eval(PE);
  for (let k = 0; k < n; k++) {
    const ok = await page.eval(`(()=>{const p=document.querySelectorAll('.piece')[${k}],s=document.querySelectorAll('.slots path')[${k}];if(!p||!s)return false;
      const a=p.getBoundingClientRect(),b=s.getBoundingClientRect();const x=a.left+a.width/2,y=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2;
      pe(p,'pointerdown',x,y);pe(p,'pointermove',(x+tx)/2,(y+ty)/2);pe(p,'pointermove',tx,ty);pe(p,'pointerup',tx,ty);return true})()`);
    if (!ok) throw new Error(`piece ${k} not found`);
    await sleep(120);
  }
  await page.waitFor("!!document.querySelector('.board.done')", 6000, 'the finished picture');
  await page.waitFor("!!document.querySelector('.actions')", 40000, 'buttons after the praise');
}

group('Fossilien ausgraben');
test('Alle 8 Dinos: Sand wegwischen, Knochen zusammensetzen, der Dino erwacht', async () => {
  await toRegion('dinos', { found: all('dinos') });
  await press('.game-btn.dig');
  const seen = new Set();
  for (let round = 0; round < 8; round++) {
    if (round === 0) await snap('dig-start');
    const pic = await digOnce();
    seen.add(pic);
    if (round === 0) { await snap('dig-done'); await shot('dig-done'); }
    if (round < 7) await press('.actions .round-btn:first-child');
  }
  if (seen.size !== 8) throw new Error(`only ${seen.size} different dinosaurs in 8 rounds`);
  return '8 verschiedene Dinos';
}, { timeout: 480000 });
test('Ein Knochen, der falsch losgelassen wird, geht an seinen Platz zurück (nichts geht kaputt)', async () => {
  await toRegion('dinos', { found: all('dinos') });
  await press('.game-btn.dig');
  await page.waitFor("!!document.querySelector('canvas.sand')", 8000);
  await page.eval(DIG);
  await sleep(500);
  for (let i = 0; i < 6 && !(await page.has('.sand.gone')); i++) { await page.eval('wipe(12,1)'); await sleep(400); }
  await page.waitFor("document.querySelectorAll('g.ghost').length === 4", 8000, 'bones scattered');
  await sleep(900);
  await page.eval(`(()=>{const svg=document.querySelector('svg.board');const g=document.querySelector('g.piece');const b=g.getBoundingClientRect();const x=b.left+b.width/2,y=b.top+b.height/2;pe(g,'pointerdown',x,y);pe(svg,'pointermove',x+30,y+30);pe(svg,'pointerup',x+30,y+30)})()`);
  await sleep(900);
  if ((await page.count('g.piece.placed')) !== 0) throw new Error('a bone was placed although it was dropped far away');
});
test('Das Sand-Wischen funktioniert nur im Sand-Feld und endet bei ungefähr der Hälfte', async () => {
  await toRegion('dinos', { found: all('dinos') });
  await press('.game-btn.dig');
  await page.waitFor("!!document.querySelector('canvas.sand')", 8000);
  await page.eval(DIG);
  await sleep(500);
  await page.eval('wipe(2,1)');
  await sleep(300);
  if (await page.has('.sand.gone')) throw new Error('the sand was gone after only two swipes');
  await page.eval('wipe(14,1)');
  await page.waitFor("!!document.querySelector('.sand.gone')", 5000, 'sand cleared');
});

group('Der Stein aus dem Weltall (Geschichte)');
test('Die Geschichte läuft durch alle 7 Bilder und bietet „Nochmal“ und „Zurück“ an', async () => {
  await toRegion('dinos', { found: all('dinos') });
  await page.eval('window.__audioRate = 1'); // this one runs at the real pace: how long does the story take?
  const t0 = Date.now();
  await press('.game-btn.story');
  await page.waitFor("document.querySelectorAll('.dots span').length === 7", 20000, '7 pages');
  await snap('story-first');
  await page.waitFor("document.querySelectorAll('.dots span.on').length === 7", 120000, 'all 7 pages told');
  const told = Math.round((Date.now() - t0) / 1000);
  await page.waitFor("!!document.querySelector('.actions')", 30000, 'final buttons');
  const broken = await page.eval("[...document.querySelectorAll('.pic img')].filter(i=>!i.naturalWidth).length");
  if (broken) throw new Error(`${broken} picture(s) did not load`);
  const birds = await page.count('.pic svg .actor');
  if (birds !== 3) throw new Error(`${birds} birds in the finale, expected 3`);
  await snap('story-done');
  await shot('story-end');
  await press('.actions .round-btn:first-child');
  await page.waitFor("document.querySelectorAll('.dots span.on').length <= 2 && !document.querySelector('.actions')", 8000, 'story restarts');
  await press('.nav-btn[aria-label^="Zur"]');
  await page.waitFor("document.querySelectorAll('.actor').length > 0", 6000, 'back in the scene');
  if (told < 30 || told > 150) throw new Error(`the story takes ${told} s at the real pace (wanted 30 to 150 s)`);
  return `dauert in Echtzeit ${told} Sekunden`;
}, { timeout: 250000 });
group('Das Meer ruht sich aus (Cabo Pulmo)');
test('Die Cabo-Pulmo-Geschichte läuft durch alle 7 Bilder und endet mit 3 Tieren am vollen Riff', async () => {
  await toRegion('loscabos');
  await press('.game-btn.story');
  await page.waitFor("document.querySelectorAll('.dots span').length === 7", 20000, '7 pages');
  await page.waitFor("document.querySelectorAll('.dots span.on').length === 7", 120000, 'all 7 pages told');
  await page.waitFor("!!document.querySelector('.actions')", 30000, 'final buttons');
  const broken = await page.eval("[...document.querySelectorAll('.pic img')].filter(i=>!i.naturalWidth).length");
  if (broken) throw new Error(`${broken} picture(s) did not load`);
  const animals = await page.count('.pic svg .actor');
  if (animals !== 3) throw new Error(`${animals} animals in the finale, expected 3`);
  await sleep(5000); // the last animal rises 3.6 s after the page starts; the test voice is faster than that
  await shot('pulmo-end');
  await press('.nav-btn[aria-label^="Zur"]');
  await page.waitFor("document.querySelectorAll('.actor').length > 0", 6000, 'back in the scene');
}, { timeout: 200000 });

group('Das Museum unter Wasser (Cancún)');
test('Die MUSA-Geschichte läuft durch alle 7 Bilder und endet mit Schildkröte und Walhai am neuen Riff', async () => {
  await toRegion('cancun');
  await press('.game-btn.story');
  await page.waitFor("document.querySelectorAll('.dots span').length === 7", 20000, '7 pages');
  await page.waitFor("document.querySelectorAll('.dots span.on').length === 7", 120000, 'all 7 pages told');
  await page.waitFor("!!document.querySelector('.actions')", 30000, 'final buttons');
  const broken = await page.eval("[...document.querySelectorAll('.pic img')].filter(i=>!i.naturalWidth).length");
  if (broken) throw new Error(`${broken} picture(s) did not load`);
  const animals = await page.count('.pic svg .actor');
  if (animals !== 2) throw new Error(`${animals} animals in the finale, expected 2`);
  await sleep(4000); // the whale shark rises 2.4 s after the page starts; the test voice is faster than that
  await shot('musa-end');
  await press('.nav-btn[aria-label^="Zur"]');
  await page.waitFor("document.querySelectorAll('.actor').length > 0", 6000, 'back in the scene');
}, { timeout: 200000 });

group('Der Bartgeier kommt zurück (Oberbayern)');
test('Die Bartgeier-Geschichte läuft durch alle 7 Bilder und endet mit 3 Tieren in den Bergen', async () => {
  await toRegion('oberbayern');
  await press('.game-btn.story');
  await page.waitFor("document.querySelectorAll('.dots span').length === 7", 20000, '7 pages');
  await page.waitFor("document.querySelectorAll('.dots span.on').length === 7", 120000, 'all 7 pages told');
  await page.waitFor("!!document.querySelector('.actions')", 30000, 'final buttons');
  const broken = await page.eval("[...document.querySelectorAll('.pic img')].filter(i=>!i.naturalWidth).length");
  if (broken) throw new Error(`${broken} picture(s) did not load`);
  const animals = await page.count('.pic svg .actor');
  if (animals !== 3) throw new Error(`${animals} animals in the finale, expected 3`);
  await sleep(5000); // the last animal rises 3.6 s after the page starts; the test voice is faster than that
  await shot('geier-end');
  await press('.nav-btn[aria-label^="Zur"]');
  await page.waitFor("document.querySelectorAll('.actor').length > 0", 6000, 'back in the scene');
}, { timeout: 200000 });

group('Weltall');
test('„Wer ist größer?“: fünf Runden, der kleinere schrumpft auf seine echte Größe', async () => {
  await toRegion('weltall', { found: all('weltall') });
  if (await page.has('.game-btn.sort')) throw new Error('the Weltall offers "Wer wohnt wo?"');
  if (await page.has('.game-btn.sound')) throw new Error('the Weltall offers the sound game');
  await press('.game-btn.size');
  await page.waitFor("document.querySelectorAll('.card').length === 2", 10000, 'two cards');
  await snap('size-ask');
  // tap the first card; if it is the smaller one, the game says so and asks again
  await page.eval("document.querySelectorAll('.card')[0].click()");
  await sleep(500);
  if (!(await page.has('.card.right'))) {
    await page.eval("document.querySelectorAll('.card')[1].click()");
    await page.waitFor("!!document.querySelector('.card.right')", 5000, 'the bigger one');
  }
  await sleep(1500);
  const k = await page.eval("[...document.querySelectorAll('.card')].map(c=>+getComputedStyle(c).getPropertyValue('--k'))");
  if (!(Math.min(...k) < 1 && Math.max(...k) === 1)) throw new Error(`card sizes after the answer: ${k}`);
  await shot('size-show');
  const note = await playRounds('.card', 'size');
  await shot('size-done');
  return note;
}, { timeout: 150000 });
test('Tag und Nacht: die Erde mit drei Orten, ein Tipp sagt Tag oder Nacht, die Erde dreht sich einmal', async () => {
  await toRegion('weltall');
  await press('.game-btn.daynight');
  await page.waitFor("document.querySelectorAll('.pin').length === 3", 10000, 'three places');
  await sleep(1500);
  const filled = await page.eval("(()=>{const c=document.querySelector('canvas.globe');const t=document.createElement('canvas');t.width=c.width;t.height=c.height;const g=t.getContext('2d');g.drawImage(c,0,0);const d=g.getImageData(c.width/2,c.height/2,1,1).data;return d[3]})()");
  if (filled !== 255) throw new Error('the globe is not drawn');
  await snap('daynight');
  await shot('daynight');
  await page.click('.pin[aria-label="Oberbayern"]');
  await sleep(600);
  const log = await spoken();
  if (!/space\.dn(Day|Night)Oberbayern/.test(log)) throw new Error('no day/night line for Oberbayern');
  const before = await page.eval("[...document.querySelectorAll('.pin')].map(p=>p.style.transform).join()");
  await page.click('.spin .round-btn');
  // while the Earth turns, the places that go behind it stay in the page and only fade out (iPad ghost bug)
  let sawGone = false;
  for (let i = 0; i < 30 && !sawGone; i++) {
    await sleep(100);
    const st = await page.eval("({n:document.querySelectorAll('.pin').length,gone:document.querySelectorAll('.pin.gone').length})");
    if (st.n !== 3) throw new Error(`a place was taken out of the page while turning (${st.n} left)`);
    sawGone = st.gone > 0;
  }
  if (!sawGone) throw new Error('no place went behind the Earth during the turn');
  await sleep(400);
  const faded = await page.eval("[...document.querySelectorAll('.pin.gone')].every(p=>getComputedStyle(p).opacity==='0'&&getComputedStyle(p).pointerEvents==='none')");
  if (!faded) throw new Error('a place behind the Earth is still visible or tappable');
  const during = await page.eval("[...document.querySelectorAll('.pin')].map(p=>p.style.transform).join()");
  if (during === before) throw new Error('the Earth does not turn');
  await page.waitFor(`[...document.querySelectorAll('.pin')].map(p=>p.style.transform).join() === ${JSON.stringify(before)}`, 15000, 'back to now after one turn');
}, { timeout: 60000 });
test('Die Venus-Geschichte läuft durch alle 6 Bilder', async () => {
  await toRegion('weltall');
  await press('.game-btn.story');
  await page.waitFor("document.querySelectorAll('.dots span').length === 6", 20000, '6 pages');
  await page.waitFor("document.querySelectorAll('.dots span.on').length === 6", 120000, 'all 6 pages told');
  await page.waitFor("!!document.querySelector('.actions')", 30000, 'final buttons');
  const broken = await page.eval("[...document.querySelectorAll('.pic img')].filter(i=>!i.naturalWidth).length");
  if (broken) throw new Error(`${broken} picture(s) did not load`);
  await shot('venus-end');
}, { timeout: 200000 });

group('Erdteile');
// Where a point of the globe is on screen right now (the same orthographic view as src/core/sun.ts).
async function globeTap(lat, lon) {
  return page.eval(`(()=>{const st=document.querySelector('.continents .stage');const [la0,lo0]=st.dataset.view.split(',').map(Number);
    const R=Math.PI/180,r=st.getBoundingClientRect(),h=r.width/2,dl=(${lon}-lo0)*R,p=${lat}*R,p0=la0*R;
    const x=Math.cos(p)*Math.sin(dl),y=Math.cos(p0)*Math.sin(p)-Math.sin(p0)*Math.cos(p)*Math.cos(dl);
    const cx=r.left+h+x*h,cy=r.top+h-y*h,o={bubbles:true,pointerId:1,clientX:cx,clientY:cy};
    st.dispatchEvent(new PointerEvent('pointerdown',o));st.dispatchEvent(new PointerEvent('pointerup',o));return [Math.round(cx),Math.round(cy)]})()`);
}
const AT = { europa: [52, 22], asien: [44, 95], afrika: [6, 21], nordamerika: [42, -100], suedamerika: [-12, -60], australien: [-25, 134], antarktis: [-78, 20] };
test('Erdteile: die Erde in sieben Farben, ein Tipp auf Afrika zeigt die Giraffe, die Karte schließt sich wieder, die Erde dreht sich mit dem Finger', async () => {
  await toRegion('weltall');
  await press('.game-btn.continents');
  await page.waitFor("!!document.querySelector('.continents .stage canvas.globe')", 10000, 'the globe');
  await sleep(1500);
  const colours = await page.eval("(()=>{const c=document.querySelector('canvas.globe');const t=document.createElement('canvas');t.width=c.width;t.height=c.height;const g=t.getContext('2d');g.drawImage(c,0,0);const d=g.getImageData(0,0,c.width,c.height).data;const s=new Set();for(let i=0;i<d.length;i+=4*37)if(d[i+3]===255)s.add((d[i]>>5)+','+(d[i+1]>>5)+','+(d[i+2]>>5));return s.size})()");
  if (colours < 6) throw new Error(`only ${colours} colours on the globe`);
  await globeTap(...AT.afrika);
  await page.waitFor("document.querySelectorAll('.continents .animal').length === 1", 5000, 'the giraffe on Africa');
  await snap('continents');
  await shot('continents');
  const log = await spoken();
  if (!/continents\.afrika/.test(log)) throw new Error('Africa was not named');
  const found = await page.eval("JSON.parse(localStorage.getItem('xochi.progress.v1')||'{}').found?.giraffe !== undefined");
  if (!found) throw new Error('the giraffe did not go into the journal');
  // iPad: the tap that opened the card arrives once more as a click on the card now under the finger; it must stay
  await page.click('.continents .animal');
  await sleep(500);
  if ((await page.count('.continents .animal')) !== 1) throw new Error('the card closed itself (the click of the opening tap)');
  // the card closes: a real tap on it (finger down and up on the card), a tap on the sea
  await page.eval(`(()=>{const a=document.querySelector('.continents .animal');const r=a.getBoundingClientRect();const o={bubbles:true,pointerId:2,clientX:r.left+r.width/2,clientY:r.top+r.height/2};
    a.dispatchEvent(new PointerEvent('pointerdown',o));a.dispatchEvent(new PointerEvent('pointerup',o));a.click()})()`);
  await page.waitFor("document.querySelectorAll('.continents .animal').length === 0", 3000, 'card closed by a tap on it');
  await globeTap(...AT.afrika);
  await page.waitFor("document.querySelectorAll('.continents .animal').length === 1", 5000, 'the giraffe again');
  await globeTap(30, -40);
  await page.waitFor("document.querySelectorAll('.continents .animal').length === 0", 3000, 'card closed by a tap on the sea');
  await globeTap(...AT.afrika);
  await page.waitFor("document.querySelectorAll('.continents .animal').length === 1", 5000, 'the giraffe once more');
  await page.waitFor("document.querySelectorAll('.continents .animal').length === 0", 12000, 'card closes by itself');
  const before = await page.eval("document.querySelector('.continents .stage').dataset.view");
  await page.eval(`(()=>{const st=document.querySelector('.continents .stage');const r=st.getBoundingClientRect();const o=(x)=>({bubbles:true,pointerId:1,clientX:r.left+x,clientY:r.top+r.height/2});
    st.dispatchEvent(new PointerEvent('pointerdown',o(200)));st.dispatchEvent(new PointerEvent('pointermove',o(260)));st.dispatchEvent(new PointerEvent('pointermove',o(380)));st.dispatchEvent(new PointerEvent('pointerup',o(380)))})()`);
  const after = await page.eval("document.querySelector('.continents .stage').dataset.view");
  if (after === before) throw new Error('the Earth did not turn with the finger');
  if (await page.count('.continents .animal')) throw new Error('turning counted as a tap');
}, { timeout: 60000 });
test('Erdteile „Wo wohnt …?“: fünf Runden, die Erde dreht sich zum Erdteil, dann die Sterne', async () => {
  // without soft adaptivity the Earth always turns to the asked continent (with it, after three clean rounds she turns it herself)
  await toRegion('weltall', { settings: { adaptive: false } });
  await press('.game-btn.continents');
  await page.waitFor("!!document.querySelector('.continents .stage')", 10000, 'the globe');
  await press('.quiz .round-btn');
  for (let i = 0; i < 5; i++) {
    await page.waitFor("!!document.querySelector('.wanted')", 15000, `round ${i + 1}`);
    const t = await page.eval("document.querySelector('.wanted').dataset.target");
    if (i === 0) {
      await shot('continents-quiz');
      const wrong = Object.keys(AT).find((k) => k !== t && k !== 'antarktis');
      await sleep(1200);
      await globeTap(...AT[wrong]);
      await sleep(400);
      if (!(await page.has('.wanted'))) throw new Error('a wrong continent counted');
    }
    await sleep(1300); // the Earth turns to it (easy level)
    const at = await globeTap(...AT[t]);
    await page.waitFor(`document.querySelectorAll('.dots i.on').length === ${i + 1}`, 15000, `star ${i + 1} (${t} tapped at ${at})`);
  }
  await page.waitFor("!!document.querySelector('.continents .done')", 20000, 'the end');
}, { timeout: 120000 });
test('Erdteile-Puzzle: sieben Teile an ihren Platz ziehen (einer erst falsch), dann die Meere antippen', async () => {
  await toRegion('weltall', { settings: { adaptive: false } });
  await press('.game-btn.continents');
  await page.waitFor("!!document.querySelector('.continents .stage')", 10000, 'the globe');
  await press('.earthpuzzle .round-btn');
  await page.waitFor("document.querySelectorAll('.earth img.piece').length === 7", 10000, 'seven pieces');
  await sleep(1500);
  await snap('earth-puzzle');
  await shot('earth-puzzle');
  // a point on the globe on screen, as in globeTap
  const onGlobe = (lat, lon) => page.eval(`(()=>{const st=document.querySelector('.earth .stage');const [la0,lo0]=st.dataset.view.split(',').map(Number);
    const R=Math.PI/180,r=st.getBoundingClientRect(),h=r.width/2,dl=(${lon}-lo0)*R,p=${lat}*R,p0=la0*R;
    const x=Math.cos(p)*Math.sin(dl),y=Math.cos(p0)*Math.sin(p)-Math.sin(p0)*Math.cos(p)*Math.cos(dl);
    const f=Math.sin(p0)*Math.sin(p)+Math.cos(p0)*Math.cos(p)*Math.cos(dl)>0;return [r.left+h+x*h,r.top+h-y*h,f,r.left+h,r.top+h,h]})()`);
  const ev = (sel, type, x, y) => page.eval(`document.querySelector(${JSON.stringify(sel)}).dispatchEvent(new PointerEvent('${type}',{bubbles:true,pointerId:1,clientX:${x},clientY:${y}}))`);
  const ids = await page.eval("[...document.querySelectorAll('.earth img.piece')].map(i=>i.dataset.id)");
  for (let k = 0; k < ids.length; k++) {
    const id = ids[k];
    const sel = `.earth img.piece[data-id="${id}"]`;
    // grab the piece at its animal point: that point then stays under the finger
    const [gx, gy] = await page.eval(`(()=>{const i=document.querySelector('${sel}');const r=i.getBoundingClientRect();const s=r.width/i.offsetWidth;return [r.left+(+i.dataset.ax)*s,r.top+(+i.dataset.ay)*s]})()`);
    await ev(sel, 'pointerdown', gx, gy);
    await sleep(1300); // the Earth turns to its place (level 1)
    const at = AT[id];
    if (k === 0) {
      // first a wrong place: the opposite edge of the globe from the right one
      const [tx, ty, , cx, cy, h] = await onGlobe(...at);
      const wx = cx - (tx - cx) * 0.2 - h * 0.6, wy = cy + h * 0.55;
      await ev(sel, 'pointermove', wx, wy);
      await ev(sel, 'pointerup', wx, wy);
      await sleep(900);
      if ((await page.eval("document.querySelector('.earth').dataset.placed")) !== '') throw new Error('a wrong place counted');
      if (!(await page.has(sel))) throw new Error('the piece did not come back');
      const [hx, hy] = await page.eval(`(()=>{const i=document.querySelector('${sel}');const r=i.getBoundingClientRect();const s=r.width/i.offsetWidth;return [r.left+(+i.dataset.ax)*s,r.top+(+i.dataset.ay)*s]})()`);
      await ev(sel, 'pointerdown', hx, hy);
      await sleep(1300);
    }
    const [tx, ty, front] = await onGlobe(...at);
    if (!front) throw new Error(`${id}: its place is on the back of the Earth`);
    await ev(sel, 'pointermove', tx, ty);
    if (k === 0) await shot('earth-drag');
    await ev(sel, 'pointerup', tx, ty);
    await page.waitFor(`document.querySelector('.earth').dataset.placed.split(',').includes('${id}')`, 4000, `${id} clicks in`);
    await sleep(500);
  }
  const log = await spoken();
  for (const k of ['puzzleIntro', 'puzzleWrong', 'nameAfrika', 'puzzleWhole']) if (!log.includes(`continents.${k}`)) throw new Error(`not said: ${k}`);
  await page.waitFor("document.querySelector('.earth').dataset.mode === 'oceans'", 30000, 'the Earth is whole');
  await sleep(800);
  for (const [lat, lon, o] of [[0, -30, 'atlantik'], [-20, 70, 'indik'], [0, -150, 'pazifik'], [0, 160, 'pazifik']]) {
    const [x, y, front] = await onGlobe(lat, lon);
    if (!front) continue;
    await ev('.earth .stage', 'pointerdown', x, y);
    await ev('.earth .stage', 'pointerup', x, y);
    await page.waitFor(`document.querySelector('.earth .bubble')?.dataset.ocean === '${o}'`, 3000, `the ${o} named`);
    await shot('earth-oceans');
    break;
  }
  await press('.earth .actions .round-btn');
  await page.waitFor("document.querySelector('.earth')?.dataset.mode === 'play' && document.querySelectorAll('.earth img.piece').length === 7", 5000, 'again');
}, { timeout: 180000 });
test('Familienflug: München → Cancún mit dem Wal, weiter nach Los Cabos, zurück nach Cancún und heim nach München', async () => {
  await toRegion('weltall');
  await press('.game-btn.continents');
  await page.waitFor("!!document.querySelector('.continents .stage')", 10000, 'the globe');
  await press('.fly .round-btn');
  await page.waitFor("document.querySelector('.flight')?.dataset.at === 'oberbayern'", 10000, 'the plane in Munich');
  await sleep(1200);
  await snap('flight');
  await shot('flight-pick');
  const goals = async () => page.eval("[...document.querySelectorAll('.flight .pin.goal')].map(p=>p.dataset.goal).sort().join()");
  if ((await goals()) !== 'cancun') throw new Error(`from Munich: ${await goals()}`);
  // a tap on the parked plane hums
  await page.eval("document.querySelector('.flight .plane').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}))");
  await sleep(300);
  if (!/flight\.plane/.test(await spoken())) throw new Error('the plane said nothing');
  async function flyTo(to, from, sight) {
    await page.click(`.flight .pin.goal[data-goal="${to}"]`);
    await page.waitFor(`document.querySelector('.flight').dataset.flying === '${from}-${to}'`, 3000, `flying ${from}-${to}`);
    await sleep(3000);
    const a = await page.eval("document.querySelector('.flight .plane')?.style.transform + document.querySelector('.flight .stage').dataset.view");
    await sleep(1500);
    const b = await page.eval("document.querySelector('.flight .plane')?.style.transform + document.querySelector('.flight .stage').dataset.view");
    if (a === b) throw new Error(`nothing moves on ${from}-${to}`);
    if (!(await page.count('.flight .trail .done'))) throw new Error('no path behind the plane');
    if (sight === 'whale') {
      await page.waitFor("!!document.querySelector('.flight .whale')", 20000, 'the whale over the Atlantic');
      await shot('flight-whale');
    }
    await page.waitFor(`document.querySelector('.flight').dataset.at === '${to}' && !document.querySelector('.flight').dataset.flying`, 40000, `landed in ${to}`);
    const log = await spoken();
    for (const k of [`go${to[0].toUpperCase() + to.slice(1)}From${from[0].toUpperCase() + from.slice(1)}`, sight, `land${to[0].toUpperCase() + to.slice(1)}`])
      if (!log.includes(`flight.${k}`)) throw new Error(`not said: flight.${k}`);
    await page.waitFor("document.querySelectorAll('.flight .pin.goal').length > 0", 40000, `next goals after ${to}`);
  }
  await flyTo('cancun', 'oberbayern', 'whale');
  if ((await goals()) !== 'loscabos,oberbayern') throw new Error(`from Cancún: ${await goals()}`);
  await flyTo('loscabos', 'cancun', 'mexico');
  await flyTo('cancun', 'loscabos', 'mexico');
  await flyTo('oberbayern', 'cancun', 'whale');
  await press('.flight .back .round-btn');
  await page.waitFor("!document.querySelector('.flight') && !!document.querySelector('.continents .stage')", 5000, 'back to the Earth');
}, { timeout: 300000 });

group('Maya & Azteken');
const TAP = `${PE}window.tap=(sel)=>{const e=document.querySelector(sel);if(!e)return 0;const r=e.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;pe(e,'pointerdown',x,y);pe(e,'pointerup',x,y);return 1};`;
test('Wörter von früher: sechs Nahuatl-Wörter (eins erst falsch), dann alle Wörter auf einen Blick', async () => {
  await toRegion('maya', { found: all('maya'), settings: { adaptive: false } });
  await snap('scene-maya-games');
  await press('.game-btn.words');
  await page.waitFor("document.querySelector('.game')?.dataset.target", 15000, 'first word');
  await snap('words-ask');
  await shot('maya-words-ask');
  let wrongDone = false;
  for (let k = 0; k < 6; k++) {
    await page.waitFor("document.querySelector('.game')?.dataset.phase === 'ask' && document.querySelector('.game').dataset.target", 20000, `word ${k + 1}`);
    const target = await page.eval("document.querySelector('.game').dataset.target");
    if (!wrongDone) {
      await page.eval(`[...document.querySelectorAll('.card[data-word]')].find(c=>c.dataset.word!=='${target}').click()`);
      await sleep(500);
      if ((await dots()) !== 0) throw new Error('a wrong picture counted');
      wrongDone = true;
    }
    await page.eval(`document.querySelector('.card[data-word="${target}"]').click()`);
    await page.waitFor(`document.querySelectorAll('.dots i.on').length === ${k + 1}`, 15000, `star ${k + 1}`);
  }
  await page.waitFor("!!document.querySelector('.done')", 30000, 'end');
  const words = await page.eval("[...document.querySelectorAll('.done .words span')].map(s=>s.textContent).join(', ')");
  if (!words.includes('ahuacatl') || !words.includes('axolotl')) throw new Error('words: ' + words);
  await snap('words-done');
  await shot('maya-words');
  return words;
}, { timeout: 180000 });
test('Vom Kakao zum Getränk: ein Bild zu früh fliegt zurück, vier Bilder in die Reihe, dann dreimal schäumen', async () => {
  await toRegion('maya', { found: all('maya') });
  await press('.game-btn.cacao');
  await page.waitFor("document.querySelectorAll('.card[data-step]').length === 4", 15000, 'four pictures');
  await page.eval(TAP);
  await snap('cacao-order');
  await page.waitFor("document.querySelector('.game').dataset.busy === 'false'", 15000, 'ready');
  await page.eval("tap('.card[data-step=\"drink\"]')");
  await sleep(500);
  if ((await page.eval("document.querySelector('.game').dataset.placed")) !== '0') throw new Error('the drink was accepted first');
  for (const [i, step] of ['tree', 'pod', 'beans', 'drink'].entries()) {
    await page.waitFor("document.querySelector('.game').dataset.busy === 'false'", 20000, `ready for ${step}`);
    await page.eval(`tap('.card[data-step="${step}"]')`);
    await page.waitFor(`document.querySelector('.game').dataset.placed === '${i + 1}'`, 8000, `${step} placed`);
    if (i === 2) await shot('maya-cacao-row');
  }
  await page.waitFor("document.querySelector('.game').dataset.mode === 'pour'", 30000, 'pouring');
  await snap('cacao-pour');
  for (let i = 1; i <= 3; i++) {
    await page.click('.pourer');
    await page.waitFor(`document.querySelector('.game').dataset.pours === '${i}'`, 8000, `pour ${i}`);
    await sleep(300);
  }
  await page.waitFor("document.querySelector('.game').dataset.mode === 'done' && !!document.querySelector('.actions')", 20000, 'done');
  const foam = await page.count('.foam i');
  if (foam < 20) throw new Error(`only ${foam} foam bubbles`);
  await shot('maya-cacao-done');
  return `${foam} Schaumblasen`;
}, { timeout: 150000 });
test('Pyramide bauen: neun Stufen mit Maya-Zahlen, der Tempel, die Treppe, die Lichtschlange und Kukulcán', async () => {
  await toRegion('maya', { found: all('maya') });
  await press('.game-btn.pyramid');
  await page.waitFor("!!document.querySelector('g.tray')", 15000, 'first stone');
  await page.eval(TAP);
  await snap('pyramid-build');
  for (let i = 1; i <= 10; i++) {
    await page.waitFor("document.querySelector('.game').dataset.busy === 'false' && !!document.querySelector('g.tray')", 20000, `stone ${i} ready`);
    await page.eval("tap('g.tray')");
    await page.waitFor(`document.querySelector('.game').dataset.built === '${i}'`, 8000, `stone ${i} placed`);
    if (i === 5) await shot('maya-pyramid-half');
  }
  const terraces = await page.count('g.terrace[data-terrace]');
  if (terraces !== 9) throw new Error(`${terraces} terraces`);
  const digits = await page.eval("[...document.querySelectorAll('g.terrace[data-terrace] .digit')].map(g=>g.querySelectorAll('rect').length*5+g.querySelectorAll('circle').length).join(',')");
  if (digits !== '1,2,3,4,5,6,7,8,9') throw new Error('Maya numbers: ' + digits);
  await page.waitFor("document.querySelector('.game').dataset.lit === '8' && document.querySelector('.game').dataset.busy === 'false'", 60000, 'the serpent of light');
  const lit = await page.count('.light.on');
  if (lit !== 7) throw new Error(`${lit} triangles of light`);
  await shot('maya-pyramid-serpent');
  await page.eval("document.querySelector('g.head').dispatchEvent(new MouseEvent('click',{bubbles:true}))");
  await page.waitFor("document.querySelector('.game').dataset.mode === 'done' && !!document.querySelector('.actions')", 30000, 'done');
  await snap('pyramid-done');
  return `Zahlen ${digits}`;
}, { timeout: 200000 });
test('Die Xólotl-Geschichte läuft durch alle 7 Bilder, der Xolo spielt mit', async () => {
  await toRegion('maya');
  await press('.game-btn.story');
  await page.waitFor("document.querySelectorAll('.dots span').length === 7", 20000, '7 pages');
  let actors = 0;
  for (let i = 0; i < 400 && (await page.count('.dots span.on')) < 7; i++) {
    actors = Math.max(actors, await page.count('.pic .actor'));
    await sleep(300);
  }
  await page.waitFor("!!document.querySelector('.actions')", 60000, 'final buttons');
  const broken = await page.eval("[...document.querySelectorAll('.pic img')].filter(i=>!i.naturalWidth).length");
  if (broken) throw new Error(`${broken} picture(s) did not load`);
  if (!actors) throw new Error('the Xolo never appeared');
  await shot('xolotl-end');
}, { timeout: 200000 });

group('Elternbereich');
test('Der Zugang braucht 3 Sekunden Halten: ein kurzes Tippen öffnet nichts', async () => {
  await toMap();
  await page.eval(`(()=>{const g=document.querySelector('.gate');g.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}));setTimeout(()=>g.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:1})),400)})()`);
  await sleep(3500);
  if (await page.has('[role=dialog]')) throw new Error('opened without holding');
});
test('Nach 3 Sekunden Halten öffnet sich der Bereich; alle Reiter und beide Sprachen funktionieren', async () => {
  await toRegion('cancun', { found: all('cancun') });
  await page.eval("document.querySelector('.gate').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}))");
  await page.waitFor("!!document.querySelector('[role=dialog]')", 6000, 'parent panel');
  const tabs = await page.count('.panel nav button');
  if (tabs !== 6) throw new Error(`${tabs} tabs, expected 6`);
  for (let i = 0; i < tabs; i++) { await page.eval(`document.querySelectorAll('.panel nav button')[${i}].click()`); await sleep(250); }
  await page.eval("document.querySelectorAll('.lang-switch button')[1].click()");
  await sleep(250);
  const es = await page.eval("document.querySelector('.panel h1').textContent");
  await page.eval("document.querySelectorAll('.lang-switch button')[0].click()");
  await page.eval("document.querySelectorAll('.panel nav button')[0].click()");
  await sleep(250);
  const de = await page.eval("document.querySelector('.panel h1').textContent");
  if (es === de) throw new Error('language did not change: ' + es);
  await shot('parent-panel');
  await page.eval("document.querySelector('.panel .close').click()");
  await page.waitFor("!document.querySelector('[role=dialog]')", 3000, 'panel closes');
  return `${de} / ${es}`;
});
test(`Die Elternkarte zeigt für jedes Tier Fakten und Quellen (alle ${allIds.length}, in beiden Sprachen)`, async () => {
  await toRegion('oberbayern');
  await page.eval("document.querySelector('.gate').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}))");
  await page.waitFor("!!document.querySelector('[role=dialog]')", 6000, 'parent panel');
  const chips = await page.count('.chip');
  if (chips !== allIds.length) throw new Error(`${chips} chips, expected ${allIds.length}`);
  for (const lang of [0, 1]) {
    await page.eval(`document.querySelectorAll('.lang-switch button')[${lang}].click()`);
    for (let i = 0; i < chips; i++) {
      await page.eval(`document.querySelectorAll('.chip')[${i}].click()`);
      const ok = await page.eval("document.querySelectorAll('.facts li').length >= 2 && !!document.querySelector('.sources')");
      if (!ok) throw new Error(`card ${i} (${lang ? 'es' : 'de'}) is incomplete`);
    }
  }
}, { timeout: 120000 });
test('Die Spracheinstellung (Spanisch) wird gespeichert und überlebt das Neuladen', async () => {
  await toMap();
  await page.eval("document.querySelector('.gate').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}))");
  await page.waitFor("!!document.querySelector('[role=dialog]')", 6000);
  await page.eval("document.querySelectorAll('.lang-switch button')[1].click()");
  await sleep(400);
  await page.goto(server.url);
  const s = await page.eval("JSON.parse(localStorage.getItem('xochi.settings.v1')).parentLang");
  if (s !== 'es') throw new Error('parentLang = ' + s);
});

group('Familienstimmen');
const openFamily = async () => {
  await page.eval("document.querySelector('.gate').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}))");
  await page.waitFor("!!document.querySelector('[role=dialog]')", 6000, 'parent panel');
  await page.eval("[...document.querySelectorAll('.panel nav button')].find(b=>b.textContent.includes('Familien')).click()");
  await page.waitFor("!!document.querySelector('.persons')", 3000, 'family tab');
};
const chipNames = () => page.eval("[...document.querySelectorAll('.persons .chip')].map(c=>c.textContent.trim())");
/** Records one line of the selected person's first language (the fake microphone beeps); opens its group first. */
async function recordLine(group, key) {
  const li = `.group[data-group="${group}"] li[data-key="${key}"]`;
  await page.eval(`(()=>{const d=document.querySelector('.group[data-group="${group}"]');if(!d.open){d.open=true;d.dispatchEvent(new Event('toggle'))}})()`);
  await page.waitFor(`!!document.querySelector(${JSON.stringify(li)})`, 3000, `line ${key} shown`);
  await page.click(`${li} .rec`);
  await page.waitFor("!!document.querySelector('.lines li.now')", 5000, 'recording starts');
  await sleep(1300);
  await page.click('.lines li.now .stop');
  await page.waitFor(`document.querySelector(${JSON.stringify(li)}).classList.contains('has')`, 5000, 'recording saved');
}
test('Am Anfang gibt es Mama, Papa, Xochi (DE) und Xochi (MX); neue Personen lassen sich hinzufügen', async () => {
  await toMap();
  await openFamily();
  const names = await chipNames();
  if (!/Mama/.test(names[0]) || !/Papa/.test(names[1]) || !/Xochi \(DE\)/.test(names[2]) || !/Xochi \(MX\)/.test(names[3]) || names.length !== 4)
    throw new Error('people: ' + names.join(', '));
  await page.eval("(()=>{const i=document.querySelector('.add input');i.value='Oma';i.dispatchEvent(new Event('input',{bubbles:true}))})()");
  await sleep(100);
  await page.click('.add button');
  await sleep(200);
  const after = await chipNames();
  if (after.length !== 5 || !/Oma/.test(after[4])) throw new Error('after adding: ' + after.join(', '));
  // Xochi (MX) only offers Spanish lines, all of Xochi's
  await page.eval("document.querySelectorAll('.persons .chip')[3].click()");
  await sleep(200);
  const lists = await page.eval("[...document.querySelectorAll('.panel h3')].map(h=>h.textContent).filter(t=>t.includes('Xochi (MX)'))");
  const lines = +(/\/\s*(\d+)/.exec(lists[0] ?? '')?.[1] ?? 0);
  if (lists.length !== 1 || !lists[0].includes('🇲🇽') || lines < 500) throw new Error(`Xochi (MX): ${lists.join(' / ')}, ${lines} lines`);
  // groups start closed (hundreds of lines), the first is Xochi's own, then the regions; no hello for a Xochi voice
  const groups = await page.eval("[...document.querySelectorAll('.group')].map(g=>g.dataset.group)");
  if (groups[0] !== 'xochi' || !groups.includes('region.oberbayern') || !groups.includes('story') || groups.includes('hello')) throw new Error('groups: ' + groups.join(', '));
  if (await page.count('.lines li')) throw new Error('closed groups draw their lines');
  await shot('family-tab');
  return `${after.length} Personen, Xochi (MX) ${lines} Sätze`;
});
test('Aufnehmen, neu laden: die Aufnahmen bleiben, und Mama sagt nach Xochis Begrüßung Hallo', async () => {
  await toMap();
  await openFamily();
  await recordLine('hello', 'family.hello'); // Mama, Deutsch
  await recordLine('xochi', 'xochi.wow');
  const n = await page.eval("document.querySelectorAll('.persons .chip')[0].textContent");
  if (!n.includes('(2)')) throw new Error('Mama chip: ' + n);
  await page.goto(server.url);
  await page.waitFor("!!document.querySelector('.start')", 10000, 'splash screen');
  await page.click('.start');
  const ms = await page.waitFor("document.querySelector('.family-who')?.textContent.includes('Mama')", 30000, 'Mama badge after the greeting');
  await page.waitFor("!document.querySelector('.family-who')", 10000, 'badge goes away');
  return `Mama nach ${(ms / 1000).toFixed(1)} s`;
}, { timeout: 90000 });
test('Sichern und Zurückholen: gelöschte Aufnahmen kommen aus der Sicherungsdatei wieder', async () => {
  await toMap();
  await openFamily();
  await recordLine('xochi', 'xochi.praise');
  await recordLine('xochi', 'xochi.yes');
  // catch the download instead of saving it
  await page.eval("HTMLAnchorElement.prototype.click=function(){window.__backup=this.href}");
  await page.eval("[...document.querySelectorAll('.btn-row .btn')].find(b=>b.textContent.includes('sichern')).click()");
  await page.waitFor('!!window.__backup', 5000, 'backup file');
  const size = await page.eval("fetch(window.__backup).then(r=>r.text()).then(t=>{window.__text=t;return t.length})");
  await page.eval("[...document.querySelectorAll('.lines li.has button')].filter(b=>b.textContent.includes('🗑')).forEach(b=>b.click())");
  await page.waitFor("document.querySelectorAll('.lines li.has').length === 0", 5000, 'recordings deleted');
  await page.eval("(()=>{const i=document.querySelector('input[type=file]');const dt=new DataTransfer();dt.items.add(new File([window.__text],'b.json',{type:'application/json'}));i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}))})()");
  await page.waitFor("document.querySelectorAll('.lines li.has').length === 2", 5000, 'recordings restored');
  const msg = await page.eval("document.querySelector('.msg')?.textContent ?? ''");
  if (!msg.includes('2')) throw new Error('message: ' + msg);
  return `Sicherung ${(size / 1024).toFixed(0)} KB`;
});

test('Mama spricht einen Tier-Satz ein: im Spiel spricht dann sie (mit Namen), „Nächster Satz“ findet den ersten freien', async () => {
  await toMap();
  await openFamily();
  await page.eval("[...document.querySelectorAll('.btn.next')][0].click()");
  await page.waitFor("!!document.querySelector('.group[data-group=hello][open] li.flash[data-key=\"family.hello\"]')", 4000, 'next free line = the hello');
  await recordLine('region.oberbayern', 'eisvogel.intro');
  const count = await page.eval("document.querySelector('.group[data-group=\"region.oberbayern\"] summary .count').textContent");
  if (!count.startsWith('1 /')) throw new Error('group count: ' + count);
  await page.eval("document.querySelector('.panel .close').click()");
  await sleep(300);
  await page.click(`.island-btn[aria-label="${region('oberbayern').names.de}"]`);
  await page.waitFor("document.querySelectorAll('.actor').length > 0", 10000, 'animals in the scene');
  await sleep(2500);
  if (!(await tapActor('eisvogel'))) throw new Error('no kingfisher in the scene');
  const ms = await page.waitFor("document.querySelector('.family-who')?.textContent.includes('Mama')", 15000, 'Mama speaks about the kingfisher');
  return `Mama nach ${(ms / 1000).toFixed(1)} s`;
}, { timeout: 90000 });

group('Jahreszeiten');
/** What Xochi said so far (the speech log in the parent tech check), then closes the parent area again. */
async function spoken() {
  await page.eval("document.querySelector('.gate').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}))");
  await page.waitFor("!!document.querySelector('[role=dialog]')", 6000, 'parent panel');
  await page.eval("[...document.querySelectorAll('.panel nav button')].find(b=>b.textContent.includes('Technik')).click()");
  await sleep(300);
  const log = await page.eval("document.querySelector('pre.log')?.textContent ?? ''");
  await page.eval("document.querySelector('.panel .close').click()");
  await sleep(200);
  return log;
}
const tapActor = (id) => page.eval(`(()=>{const a=document.querySelector('.actor[aria-label^="${species[id].names.de} /"]');if(!a)return false;a.dispatchEvent(new MouseEvent('click',{bubbles:true}));return true})()`);
test('Winter: Schnee in Oberbayern, das Murmeltier schläft (Zzz) und sagt es, Xochi erzählt es nur einmal', async () => {
  await toRegion('oberbayern', { settings: { season: 'winter' } });
  if (!(await page.has('.snow'))) throw new Error('no snow');
  const bg = await page.eval("document.querySelector('svg.scene image').getAttribute('href')");
  if (!bg.includes('winter')) throw new Error('background: ' + bg);
  await shot('season-winter-oberbayern');
  await press('.pager');
  await page.waitFor("!!document.querySelector('.zzz')", 5000, 'sleeping marmot');
  const bg2 = await page.eval("document.querySelector('svg.scene image').getAttribute('href')");
  if (!bg2.includes('2-winter')) throw new Error('second screen background: ' + bg2);
  await sleep(2000); // the new background picture loads
  await shot('season-winter-oberbayern-2');
  await sleep(6000);
  if (!(await tapActor('murmeltier'))) throw new Error('marmot not found');
  await sleep(4000);
  const log = await spoken();
  for (const k of ['season.winterOberbayern', 'season.winterMurmeltier']) if (!log.includes(k)) throw new Error(`${k} not said`);
  // a second visit in the same season: no news again
  await back();
  await page.waitFor(`document.querySelectorAll('.island-btn').length === ${islands.length}`, 10000, 'map');
  await page.click(`.island-btn[aria-label="${region('oberbayern').names.de}"]`);
  await page.waitFor("document.querySelectorAll('.actor').length > 0", 10000, 'scene');
  await sleep(1500);
  const again = (await spoken()).split('season.winterOberbayern').length - 1;
  if (again !== 1) throw new Error(`winter news said ${again} times`);
}, { timeout: 90000 });
test('Winter: in Los Cabos schwimmen zwei Walbabys neben Buckelwal und Grauwal', async () => {
  await toRegion('loscabos', { settings: { season: 'winter' } });
  const n = await page.count('.extra.young');
  if (n !== 2) throw new Error(`${n} calves`);
  await shot('season-winter-loscabos');
});
test('Frühling: kein Schnee, der Auerhahn singt (Noten)', async () => {
  await toRegion('oberbayern', { settings: { season: 'spring' } });
  if (await page.has('.snow')) throw new Error('snow in spring');
  if (!(await page.has('.note'))) throw new Error('no music notes');
  await shot('season-spring-oberbayern');
});
test('Sommer: in Cancún ein zweiter Walhai und Schildkrötenbabys am Strand', async () => {
  await toRegion('cancun', { settings: { season: 'summer' } });
  const n = await page.count('.extra.young');
  if (n !== 4) throw new Error(`${n} extras (expected a second whale shark and three hatchlings)`);
  await shot('season-summer-cancun');
});
test('Herbst: Monarchfalter fliegen über die Karte, Cempasúchil in Cancún', async () => {
  await toMap({ settings: { season: 'autumn' } });
  const n = await page.count('.monarchs .fly');
  if (n !== 6) throw new Error(`${n} butterflies`);
  await sleep(1500);
  await shot('season-autumn-map');
  await page.click(`.island-btn[aria-label="${region('cancun').names.de}"]`);
  await page.waitFor("document.querySelectorAll('.actor').length > 0", 10000, 'scene');
  const pics = await page.count('image.extra');
  if (pics !== 2) throw new Error(`${pics} marigolds`);
  await sleep(1200);
  await shot('season-autumn-cancun');
  const log = await spoken();
  if (!log.includes('season.autumnMonarchs')) throw new Error('monarch line not said');
}, { timeout: 60000 });
test('„Bewegung reduzieren“ am iPad: Falter, Noten und Schnee bleiben sichtbar stehen', async () => {
  const reduce = (on) => page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: on ? 'reduce' : '' }] });
  await reduce(true);
  try {
    const inView = (sel) => page.eval(`[...document.querySelectorAll(${JSON.stringify(sel)})].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&+getComputedStyle(e).opacity>0.5}).length`);
    await toMap({ settings: { season: 'autumn' } });
    await sleep(800);
    const flyers = await inView('.monarchs .fly');
    if (flyers !== 6) throw new Error(`only ${flyers} of 6 butterflies on the screen`);
    await toRegion('oberbayern', { settings: { season: 'spring' } });
    await sleep(800);
    const notes = await inView('.z.note');
    if (notes !== 3) throw new Error(`${notes} of 3 notes visible`);
    await toRegion('oberbayern', { settings: { season: 'winter' } });
    await sleep(800);
    const flakes = await inView('.snow i');
    if (flakes < 30) throw new Error(`only ${flakes} snowflakes on the screen`);
  } finally {
    await reduce(false);
  }
}, { timeout: 60000 });
test('Gezeichneter Stil im Winter: Schnee und Walbabys gibt es auch dort, ohne Fehler', async () => {
  await toRegion('loscabos', { settings: { season: 'winter', artStyle: 'drawn' } });
  if ((await page.count('.extra.young')) !== 2) throw new Error('no calves in the drawn look');
  await back();
  await page.waitFor(`document.querySelectorAll('.island-btn').length === ${islands.length}`, 10000, 'map');
  await page.click(`.island-btn[aria-label="${region('oberbayern').names.de}"]`);
  await page.waitFor("document.querySelectorAll('.actor').length > 0", 10000, 'scene');
  if (!(await page.has('.snow'))) throw new Error('no snow in the drawn look');
});

group('Sanfte Anpassung');
const adaptOf = (g) => page.eval(`JSON.parse(localStorage.getItem('xochi.adapt.v1')||'{}').${g}?.choices ?? null`);
const cardCount = () => page.eval("document.querySelectorAll('.card').length");
/** Answer the first round (the animal found yesterday, due today), optionally with one wrong tap first. */
async function answerDue(id, { wrongFirst = false } = {}) {
  const name = species[id].names.de;
  await sleep(600);
  if (wrongFirst) {
    await page.eval(`[...document.querySelectorAll('.card')].find(c=>c.getAttribute('aria-label')!==${JSON.stringify(name)}).click()`);
    await sleep(800);
  }
  await page.click(`.card[aria-label="${name}"]`);
  await page.waitFor("!!document.querySelector('.card.right')", 6000, 'the right card');
  await page.waitFor("!document.querySelector('.card.right')", 30000, 'the next round');
  await sleep(800);
}
const GENERIC = ['sparkle', 'pop', 'splash', 'whoosh', 'bubbles', 'stomp'];
const cancunVoiced = all('cancun').find((id) => species[id].media.call || !GENERIC.includes(species[id].media.sound));
test('Wo ist …? Ohne Hilfe zum dritten Mal: die nächste Runde hat 4 Bilder, alles passt auf den Bildschirm', async () => {
  await toRegion('cancun', { found: all('cancun'), yesterday: ['walhai'], adapt: { find: { choices: 3, streak: 2, helped: 0 } } });
  await press('.game-btn[aria-label^="Suchspiel"]');
  await page.waitFor("document.querySelectorAll('.card').length === 3", 10000, '3 cards');
  await answerDue('walhai'); // the animal found yesterday comes first
  const n = await cardCount();
  if (n !== 4) throw new Error(`${n} cards after 3 rounds without help`);
  if ((await adaptOf('find')) !== 4) throw new Error('not stored');
  const bad = await layoutProblems('find with 4');
  if (bad.length) throw new Error(bad.join('; '));
  await shot('adapt-find-4');
}, { timeout: 90000 });
test('Wo ist …? Zweimal hintereinander Hilfe gebraucht: die nächste Runde hat ein Bild weniger', async () => {
  await toRegion('cancun', { found: all('cancun'), yesterday: ['walhai'], adapt: { find: { choices: 3, streak: 0, helped: 1 } } });
  await press('.game-btn[aria-label^="Suchspiel"]');
  await page.waitFor("document.querySelectorAll('.card').length === 3", 10000, '3 cards');
  await answerDue('walhai', { wrongFirst: true });
  const n = await cardCount();
  if (n !== 2) throw new Error(`${n} cards after needing help twice`);
}, { timeout: 90000 });
test('Geräusche: ohne Hilfe zum dritten Mal gibt es 3 Bilder, alles passt auf den Bildschirm', async () => {
  await toRegion('cancun', { found: all('cancun'), yesterday: [cancunVoiced], adapt: { sound: { choices: 2, streak: 2, helped: 0 } } });
  await press('.game-btn.sound');
  await page.waitFor("document.querySelectorAll('.card').length === 2", 10000, '2 cards');
  await answerDue(cancunVoiced);
  const n = await cardCount();
  if (n !== 3) throw new Error(`${n} cards after 3 rounds without help`);
  const bad = await layoutProblems('sound with 3');
  if (bad.length) throw new Error(bad.join('; '));
  await shot('adapt-sound-3');
}, { timeout: 90000 });
test('Elternbereich: zeigt den Stand, „Zurück auf Anfang“ und der Schalter „Aus“ wirken', async () => {
  await toRegion('cancun', { found: all('cancun'), adapt: { find: { choices: 4, streak: 0, helped: 0 }, sound: { choices: 3, streak: 0, helped: 0 } } });
  const openPlay = async () => {
    await page.eval("document.querySelector('.gate').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}))");
    await page.waitFor("!!document.querySelector('[role=dialog]')", 6000, 'parent panel');
    await page.eval("[...document.querySelectorAll('.panel nav button')].find(b=>b.textContent.includes('Spiel')).click()");
    await sleep(300);
    return page.eval("document.querySelector('.adapt-now').textContent");
  };
  let now = await openPlay();
  if (!now.includes('Wo ist …?: 4 Bilder') || !now.includes('Geräusche: 3 Bilder')) throw new Error(`shows "${now}"`);
  await page.click('.adapt-reset');
  await sleep(200);
  now = await page.eval("document.querySelector('.adapt-now').textContent");
  if (!now.includes('Wo ist …?: 3 Bilder') || !now.includes('Geräusche: 2 Bilder')) throw new Error(`after reset "${now}"`);
  await page.eval("document.querySelector('.panel .close').click()");
  // switched off: the start number, even with a higher stored level
  await toRegion('cancun', { found: all('cancun'), settings: { adaptive: false }, adapt: { find: { choices: 4, streak: 0, helped: 0 } } });
  await press('.game-btn[aria-label^="Suchspiel"]');
  await page.waitFor("document.querySelectorAll('.card').length >= 2", 10000, 'cards');
  await sleep(500);
  const n = await cardCount();
  if (n !== 3) throw new Error(`switched off, but ${n} cards`);
}, { timeout: 90000 });

group('Gemalt und Gezeichnet');
for (const style of ['painted', 'drawn']) {
  test(`${style === 'painted' ? 'Gemalter' : 'Gezeichneter'} Stil: jede Region, jedes Spiel öffnet sich ohne Fehler`, async () => {
    for (const r of islands) {
      await toRegion(r.id, { found: all(r.id), settings: { artStyle: style } });
      const btns = await page.eval("[...document.querySelectorAll('.game-btn:not(.pager)')].map(b=>b.className.replace(/game-btn|paper-btn|ready/g,'').trim()||'find')");
      for (let i = 0; i < btns.length; i++) {
        await page.eval(`document.querySelectorAll('.game-btn:not(.pager)')[${i}].click()`);
        await sleep(1800);
        const bad = await page.eval("document.querySelectorAll('.nav-btn').length === 0 ? 'no nav' : ''");
        if (bad) throw new Error(`${r.id}/${btns[i]}: ${bad}`);
        await back();
        await page.waitFor("document.querySelectorAll('.actor').length > 0", 6000, `back in ${r.id}`);
      }
    }
  }, { timeout: 300000 });
}
test('Gezeichnet: das Ausgraben funktioniert auch hier (der Stegosaurus schaut richtig herum)', async () => {
  await toRegion('dinos', { found: all('dinos'), settings: { artStyle: 'drawn' } });
  await press('.game-btn.dig');
  await digOnce();
  await shot('dig-drawn');
}, { timeout: 120000 });

group('Bildschirmgrößen (iPad)');
const SIZES = [[1024, 768, 'iPad 9'], [1180, 820, 'iPad 10 / Air'], [1194, 834, 'iPad Pro 11'], [1366, 1024, 'iPad Pro 12,9']];
for (const [w, h, name] of SIZES) {
  test(`${name} (${w}×${h}): nichts ragt heraus, keine zu kleinen Knöpfe, auf Karte, Szenen und allen Spielen`, async () => {
    const problems = [];
    const look = async (label) => { problems.push(...(await layoutProblems(label))); };
    await toMap({ found: allIds, size: [w, h] });
    await look('Karte');
    for (const r of islands) {
      await page.click(`.island-btn[aria-label="${r.names.de}"]`);
      await page.waitFor("document.querySelectorAll('.actor').length > 0", 8000);
      await sleep(900); // the game buttons pop in
      await look(r.names.de);
      const kinds = await page.eval("[...document.querySelectorAll('.game-btn:not(.pager)')].length");
      for (let i = 0; i < kinds; i++) {
        await page.eval(`document.querySelectorAll('.game-btn:not(.pager)')[${i}].click()`);
        await sleep(i === 0 ? 2500 : 2500);
        const cls = (await page.eval(`document.querySelector('.game, .puzzle, .story') ? (document.querySelector('.puzzle')?'puzzle':document.querySelector('.story')?'geschichte':'spiel') : 'szene'`));
        await look(`${r.names.de}/${cls}${i}`);
        if (i === 0 && r.id === 'dinos') await shot(`size-${w}x${h}`);
        await back();
        await page.waitFor("document.querySelectorAll('.actor').length > 0", 8000);
      }
      await back();
      await page.waitFor(`document.querySelectorAll('.island-btn').length === ${islands.length}`, 8000);
    }
    await page.click('.nav-btn.journal');
    await sleep(800);
    await look('Tagebuch');
    // keep the list readable: the same problem in many places is reported once
    const uniq = [...new Set(problems)];
    if (uniq.length) throw new Error(uniq.slice(0, 12).join('\n') + (uniq.length > 12 ? `\n… und ${uniq.length - 12} weitere` : ''));
  }, { timeout: 300000 });
}
test('Hochformat (iPad gedreht): die App stürzt nicht ab und bleibt bedienbar', async () => {
  await toRegion('oberbayern', { size: [820, 1180] });
  const n = await page.count('.actor');
  if (!n) throw new Error('scene empty in portrait');
  await page.viewport(1180, 820);
});

group('Ohne Internet (Flugzeugmodus)');
test('Nach dem ersten Laden steckt alles im Zwischenspeicher: Seite, Bilder, Stimmen, Geräusche', async () => {
  await fresh();
  await page.waitFor("navigator.serviceWorker && navigator.serviceWorker.controller !== undefined", 15000, 'service worker');
  const manifest = precacheCount();
  await page.waitFor(`caches.keys().then(async k=>{let n=0;for(const x of k)n+=(await (await caches.open(x)).keys()).length;return n>=${manifest}})`, 120000, `${manifest} files cached`);
  return `${manifest} Dateien vorgehalten`;
}, { timeout: 180000 });
test('Server aus, Internet weg: die App startet trotzdem und alle Spiele laufen mit Bild und Ton', async () => {
  // a second server on the same address would be different origin; so reuse this one and switch it off for real
  const off = await serve(dist);
  const bg = await launch();
  try {
    await bg.goto(off.url);
    await bg.waitFor("!!document.querySelector('.start')", 15000, 'splash');
    await bg.waitFor("navigator.serviceWorker.getRegistration().then(r=>!!r&&!!r.active)", 30000, 'service worker active');
    const manifest = precacheCount();
    await bg.waitFor(`caches.keys().then(async k=>{let n=0;for(const x of k)n+=(await (await caches.open(x)).keys()).length;return n>=${manifest}})`, 120000, 'precache complete');
    await bg.eval("localStorage.setItem('xochi.settings.v1', JSON.stringify({sessionMinutes:0}))");
    await off.close();
    await bg.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
    await bg.goto(off.url);
    bg.errors.length = 0;
    await bg.waitFor("!!document.querySelector('.start')", 15000, 'offline splash');
    await bg.click('.start');
    await bg.waitFor(`document.querySelectorAll('.island-btn').length === ${islands.length}`, 10000, 'offline map');
    for (const r of islands) {
      await bg.click(`.island-btn[aria-label="${r.names.de}"]`);
      await bg.waitFor("document.querySelectorAll('.actor').length > 0", 10000, `offline ${r.id}`);
      // pictures may still be decoding a moment after the scene shows up: give them a few seconds before calling one missing
      const countBroken = "[...document.images].filter(i=>!i.complete||!i.naturalWidth).length";
      await bg.waitFor(`${countBroken} === 0`, 5000, 'pictures loaded').catch(() => {});
      const broken = await bg.eval(countBroken);
      if (broken) throw new Error(`${r.id}: ${broken} picture(s) missing offline`);
      const voice = await bg.eval(`fetch('./audio/voice/de/${all(r.id)[0]}.intro.mp3').then(x=>x.ok&&x.headers.get('content-type'))`);
      if (!voice) throw new Error(`${r.id}: voice file not available offline`);
      await bg.click('.nav-btn[aria-label^="Zur"]');
      await bg.waitFor(`document.querySelectorAll('.island-btn').length === ${islands.length}`, 8000);
    }
    const bad = bg.errors.filter((e) => !/Failed to load resource.*(ERR_INTERNET|net::)/.test(e));
    if (bad.length) throw new Error('errors offline: ' + bad.slice(0, 3).join(' | '));
    return `${manifest} Dateien offline verfügbar`;
  } finally {
    bg.close();
    await off.close().catch(() => {});
  }
}, { timeout: 300000 });

group('Robustheit');
test('Kaputter Speicher (ungültige Daten) lässt die App nicht abstürzen', async () => {
  await fresh({ raw: { progress: '{kaputt', settings: '[1,2' } });
  await page.click('.start');
  await page.waitFor(`document.querySelectorAll('.island-btn').length === ${islands.length}`, 10000, 'map after corrupt storage');
});
test('Falsch aufgebauter Speicher (gültiges JSON, falsche Typen) lässt die App nicht abstürzen, Tiere lassen sich entdecken', async () => {
  await fresh({ raw: { progress: '{"found":null,"seasonHeard":[1]}', settings: '{"narration":"fr","sessionMinutes":"viel","voiceURI":3}' } });
  await page.eval("localStorage.setItem('xochi.adapt.v1','{\"find\":\"x\"}');localStorage.setItem('xochi.family.v1','[{\"id\":1}]')");
  await page.goto(server.url);
  await page.waitFor("!!document.querySelector('.start')", 10000, 'splash screen');
  await page.click('.start');
  await page.waitFor(`document.querySelectorAll('.island-btn').length === ${islands.length}`, 10000, 'map');
  await page.click(`.island-btn[aria-label="${region('oberbayern').names.de}"]`);
  await page.waitFor("document.querySelectorAll('.actor').length > 0", 10000, 'animals');
  await sleep(1500);
  await tapActor('eisvogel');
  await page.waitFor("JSON.parse(localStorage.getItem('xochi.progress.v1')).found.eisvogel?.taps === 1", 5000, 'the kingfisher is saved');
  const st = await page.eval("JSON.parse(localStorage.getItem('xochi.settings.v1'))");
  if (st.narration !== 'de' || st.sessionMinutes !== 15) throw new Error('settings not repaired: ' + JSON.stringify(st));
});
test('Wildes Drauftippen: 60 schnelle Tipps auf Tiere, Knöpfe und Xochi', async () => {
  await toRegion('oberbayern', { found: all('oberbayern') });
  for (let i = 0; i < 60; i++) {
    await page.eval(`(()=>{const a=[...document.querySelectorAll('.actor,button.xochi-btn')];a[${i}%a.length].dispatchEvent(new MouseEvent('click',{bubbles:true}))})()`);
    await sleep(40);
  }
  await sleep(600);
  if (!(await page.count('.actor'))) throw new Error('scene gone after tapping');
});
test('Mitten im Spiel zurück und gleich wieder hinein: keine hängenden Stimmen, keine Fehler', async () => {
  await toRegion('dinos', { found: all('dinos') });
  for (const sel of ['.game-btn.dig', '.game-btn.story', '.game-btn.sort', '.game-btn.puzzle']) {
    for (let i = 0; i < 3; i++) {
      await page.click(sel);
      await sleep(250);
      await back();
      await page.waitFor("document.querySelectorAll('.actor').length > 0", 6000);
    }
  }
});
test('Der Elternbereich lässt sich mitten in einer Geschichte öffnen und schließen', async () => {
  await toRegion('dinos', { found: all('dinos') });
  await press('.game-btn.story');
  await sleep(2000);
  await page.eval("document.querySelector('.gate').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}))");
  await page.waitFor("!!document.querySelector('[role=dialog]')", 6000);
  await page.eval("document.querySelector('.panel .close').click()");
  await page.waitFor("!document.querySelector('[role=dialog]')", 3000);
});
test('Die Sitzungszeit: nach Ablauf kommt Xochis Abschied, nur Eltern können weiterspielen', async () => {
  await fresh({ settings: { sessionMinutes: 1 } });
  await page.click('.start');
  await page.waitFor(`document.querySelectorAll('.island-btn').length === ${islands.length}`, 10000);
  await page.waitFor("!!document.querySelector('.night')", 120000, 'goodbye screen after 1 minute');
  const kidButtons = await page.eval("[...document.querySelectorAll('button')].filter(b=>!b.classList.contains('gate')).length");
  if (kidButtons) throw new Error(`${kidButtons} button(s) on the goodbye screen: the child could skip it`);
  await snap('goodbye');
  await shot('goodbye');
  await page.eval("document.querySelector('.gate').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1}))");
  await page.waitFor("!!document.querySelector('[role=dialog]')", 6000, 'parent panel');
  await page.click('.btn.update');
  await page.waitFor(`document.querySelectorAll('.island-btn').length === ${islands.length}`, 8000, 'back on the map after the parent continues');
}, { timeout: 200000 });

group('Layout-Vergleich');
test('Alle Knöpfe, Sterne und Bretter sitzen wie im Referenzstand (±3 Pixel)', async () => {
  const labels = Object.keys(snapshots);
  if (!labels.length) return 'übersprungen (Teilmenge der Tests)';
  if (only) return 'übersprungen (nur ein Teil der Tests läuft)';
  if (updateLayout) {
    writeFileSync(baselineFile, JSON.stringify(snapshots, null, 1));
    return `Referenzstand neu geschrieben (${labels.length} Bildschirme)`;
  }
  let base;
  try { base = JSON.parse(readFileSync(baselineFile, 'utf8')); } catch { throw new Error('Kein Referenzstand. Einmal mit  npm run test:e2e -- --update-layout  anlegen.'); }
  const diffs = [];
  let compared = 0;
  for (const [label, now] of Object.entries(snapshots)) {
    const was = base[label];
    if (!was) { diffs.push(`${label}: neuer Bildschirm ohne Referenz`); continue; }
    for (const [k, r] of Object.entries(now)) {
      const b = was[k];
      if (!b) { diffs.push(`${label}: neu ${k}`); continue; }
      compared++;
      if (r.some((v, i) => Math.abs(v - b[i]) > 3)) diffs.push(`${label}: ${k} war ${b.join(',')} ist ${r.join(',')}`);
    }
    for (const k of Object.keys(was)) if (!(k in now)) diffs.push(`${label}: fehlt ${k}`);
  }
  if (diffs.length) throw new Error(`${diffs.length} Abweichungen:` + String.fromCharCode(10) + diffs.slice(0, 15).join(String.fromCharCode(10)));
  return `${compared} Elemente auf ${labels.length} Bildschirmen`;
});

group('Kennzahlen');
test('Größe und Ladezeit sind im Rahmen', async () => {
  const files = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); e.isDirectory() ? walk(p) : files.push(p); } };
  walk(dist);
  const size = (f) => statSync(f).size;
  const total = files.filter((f) => !f.includes('voice-samples')).reduce((s, f) => s + size(f), 0);
  const js = files.filter((f) => f.endsWith('.js') && f.includes('assets'));
  const jsGz = js.reduce((s, f) => s + gzipSync(readFileSync(f)).length, 0);
  // the code read at start (the entry file): the games and the parent area load when they are opened
  const entry = js.find((f) => /[\\/]index-[^\\/]+\.js$/.test(f));
  const startGz = entry ? gzipSync(readFileSync(entry)).length : jsGz;
  await fresh();
  const t0 = Date.now();
  await page.goto(server.url);
  await page.waitFor("!!document.querySelector('.start')", 10000);
  const load = Date.now() - t0;
  const mb = (n) => (n / 1048576).toFixed(1);
  const info = `App ${mb(total)} MB (Offline-Paket), Programm ${(jsGz / 1024).toFixed(0)} kB gepackt (davon beim Start ${(startGz / 1024).toFixed(0)} kB), Start nach ${load} ms`;
  // a guard, not an iOS limit (home-screen apps may store far more): raised from 60 MB with the family flight (61 MB)
  if (total > 80 * 1048576) throw new Error('offline package over 80 MB: ' + info);
  if (jsGz > 400 * 1024) throw new Error('program code over 400 kB gzipped: ' + info);
  if (startGz > 320 * 1024) throw new Error('start code over 320 kB gzipped (games should load when opened): ' + info);
  if (js.length < 10) throw new Error('the games are not split from the start code: ' + js.length + ' files');
  if (load > 4000) throw new Error('start slower than 4 s: ' + info);
  writeFileSync(join(root, 'tests', 'e2e', 'metrics.json'), JSON.stringify({ totalBytes: total, jsGzBytes: jsGz, startJsGzBytes: startGz, loadMs: load, files: files.length }, null, 2));
  return info;
});

group('Familienstimmen: alles einsprechbar');
test('Jeder Satz, der in diesem Testlauf gesprochen wurde, hat eine Sprachdatei und steht auf der Aufnahmeseite', async () => {
  // the app logs every spoken key in tests (audio.svelte.ts playLine); the manifest lists exactly the recordable lines
  const manifest = readJson('content', 'voice-manifest.json');
  const heard = [...page.heard].filter(Boolean);
  const missing = heard.filter((k) => !manifest[`de/${k}`] && !manifest[`es/${k}`] && k !== 'family.hello');
  if (missing.length) throw new Error('gesprochen, aber nicht einsprechbar: ' + missing.join(', '));
  if (!only && heard.length < 150) throw new Error(`nur ${heard.length} verschiedene Sätze gehört: wird noch mitgeschrieben?`);
  return `${heard.length} verschiedene Sätze gehört, alle einsprechbar`;
});

// ---------- run ----------
let failed = 0;
let results;
try {
  // every test also fails if the browser console shows an error
  const raw = await runAll({
    only,
    check: () => { if (page.errors.length) throw new Error('Die Browser-Konsole zeigt Fehler: ' + [...new Set(page.errors)].slice(0, 3).join(' | ')); },
    onResult: (r) => {
      if (r.status === 'failed') failed++;
      console.log(`${r.status === 'passed' ? '✓' : '✗'} [${r.group}] ${r.name} (${(r.ms / 1000).toFixed(1)} s)${r.details && r.status === 'failed' ? '\n    ' + r.details.replace(/\n/g, '\n    ') : ''}`);
    }
  });
  results = raw;
} finally {
  page.close();
  await server.close();
}
writeFileSync(outFile, JSON.stringify({ date: new Date().toISOString(), browser: page.browser, node: process.version, results }, null, 2));
console.log(`\n${results.length - failed} of ${results.length} browser tests passed`);
process.exit(failed ? 1 : 0);
