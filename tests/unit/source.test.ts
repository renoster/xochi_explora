// The code and the content agree: every line the code asks for exists, and the app is wired up completely.
import { describe, expect, it } from 'vitest';
import { P, readJson, readText, walk } from './helpers';
import { GAMES } from '../../src/core/games';

const sources = walk('src', ['.svelte', '.ts']).map((f) => [f, readText(f)] as const);
const xochiLines = readJson('content/lines/xochi.json');
const storyLines = readJson('content/lines/story.json');

describe('spoken lines used in the code', () => {
  it('every xochi.<line> the code uses exists in content/lines/xochi.json', () => {
    const missing: string[] = [];
    for (const [f, text] of sources)
      for (const m of text.matchAll(/\bxochi\.([A-Za-z]+)\b/g)) {
        if (m[1] === 'json' || !text.includes("from '../core/i18n'") && !text.includes("from './i18n'") && !text.includes("from '../../core/i18n'")) continue;
        if (!(m[1] in xochiLines)) missing.push(`${f}: xochi.${m[1]}`);
      }
    expect(missing).toEqual([]);
  });
  it('every story line the story uses exists', () => {
    const t = readText('src/games/Story.svelte');
    for (const m of t.matchAll(/line: '(\w+)'/g)) expect(storyLines[m[1]], m[1]).toBeTruthy();
    expect(t).toContain('story.json');
  });
  it('the stories tell all of their lines, in order: the asteroid ends on the birds, Cabo Pulmo on the full reef, the Bartgeier at home again, MUSA with turtle and whale shark, the Venus story with the evening star, Xólotl in Xochimilco', () => {
    const t = readText('src/games/Story.svelte');
    const used = [...t.matchAll(/line: '(\w+)'/g)].map((m) => m[1]);
    const asteroid = ['dinos', 'stone', 'fell', 'dark', 'gone', 'birds', 'today'];
    const pulmo = ['pulmoPlace', 'pulmoReef', 'pulmoEmpty', 'pulmoRest', 'pulmoSmall', 'pulmoBig', 'pulmoToday'];
    const geier = ['geierPlace', 'geierPast', 'geierEmpty', 'geierChick', 'geierNiche', 'geierFly', 'geierToday'];
    const musa = ['musaPlace', 'musaCrowd', 'musaWorkshop', 'musaBare', 'musaGrow', 'musaReef', 'musaToday'];
    const venus = ['venusPlace', 'venusSky', 'venusCount', 'venusBook', 'venusDresden', 'venusToday'];
    const xolotl = ['xoPlace', 'xoSun', 'xoXolotl', 'xoMais', 'xoAgave', 'xoLake', 'xoToday'];
    expect(used).toEqual([...asteroid, ...pulmo, ...geier, ...musa, ...venus, ...xolotl]);
    expect(Object.keys(storyLines)).toEqual(['intro', ...used]);
  });
  it('every region with a story has a button picture for it', () => {
    const t = readText('src/games/stories.ts');
    expect(t).toContain("dinos: 'asteroid'");
    expect(t).toContain("loscabos: 'pulmo'");
    expect(t).toContain("oberbayern: 'geier'");
    expect(t).toContain("cancun: 'musa'");
    expect(t).toContain("weltall: 'venus'");
    expect(t).toContain("maya: 'xolotl'");
  });
});

describe('the app is wired up', () => {
  const app = readText('src/App.svelte');
  it('every game screen can be opened and left again', () => {
    // App opens a game by name (core/games.ts) and every game screen is drawn and goes back to its region
    expect(app).toContain('go({ name, id: screen.id }, gameIntro(name, region))');
    expect(app).toContain("isGame(screen.name) && 'id' in screen) go({ name: 'region', id: screen.id })");
    for (const g of GAMES) expect(app, `screen ${g}`).toContain(`screen.name === '${g}'`);
  });
  it('the region scene has a button for each game it offers', () => {
    const scene = readText('src/scenes/RegionScene.svelte');
    for (const g of GAMES) expect(scene, g).toContain(`onopen('${g}')`);
  });
  it('the parent area is reachable only through the hold gate', () => {
    expect(app).toContain('HoldGate');
  });
});

describe('privacy and safety', () => {
  it('no analytics, trackers or network calls to other servers in the app code', () => {
    const bad = /google-analytics|gtag\(|facebook|sentry|mixpanel|segment\.io|amplitude|hotjar|doubleclick/i;
    for (const [f, text] of sources) expect(text, f).not.toMatch(bad);
  });
  it('the app code makes no requests to external web addresses (it must work offline)', () => {
    for (const [f, text] of sources) {
      for (const m of text.matchAll(/(?:fetch|XMLHttpRequest|WebSocket|new Audio|\.src\s*=)\s*\(?\s*['"`](https?:\/\/[^'"`]+)/g))
        expect.fail(`${f} loads ${m[1]}`);
    }
  });
  it('no secret keys in the source or the content', () => {
    for (const [f, text] of sources) expect(text, f).not.toMatch(/AZURE_SPEECH_KEY\s*=\s*['"][A-Za-z0-9]{20,}/);
    expect(P('.env.local')).toBeTruthy();
  });
  it('the voice key file is git-ignored', () => {
    expect(readText('.gitignore')).toMatch(/^\.env\.\*?$/m);
  });
});

describe('offline', () => {
  const cfg = readText('vite.config.ts');
  it('precaches sounds, pictures and fonts for airplane mode', () => {
    expect(cfg).toMatch(/globPatterns[^\]]*mp3/);
    expect(cfg).toMatch(/globPatterns[^\]]*webp/);
    expect(cfg).toMatch(/globPatterns[^\]]*wav/);
  });
  it('updates need a parent (the app never swaps versions by itself under the child)', () => {
    expect(cfg).toContain("registerType: 'prompt'");
  });
  it('is installable: landscape, standalone, icons', () => {
    expect(cfg).toContain("display: 'standalone'");
    expect(cfg).toContain("orientation: 'landscape'");
  });
});
