// Small browser-test toolkit: a static server for dist/, headless Chrome driven over the DevTools protocol,
// and a test registry that records every result for the test report (tests/e2e/results.json).
// No extra dependencies: Node's own fetch/WebSocket and the Chrome that is installed.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync, createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- static server ----------
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.ico': 'image/x-icon'
};

export async function serve(dir, port = 0) {
  const hits = { total: 0, byPath: new Map() };
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join(dir, path === '/' ? 'index.html' : path));
    if (!file.startsWith(dir) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404).end('not found');
      return;
    }
    hits.total++;
    hits.byPath.set(path, (hits.byPath.get(path) ?? 0) + 1);
    const size = statSync(file).size;
    const type = MIME[extname(file)] ?? 'application/octet-stream';
    const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '');
    if (range) {
      const start = range[1] ? +range[1] : 0;
      const end = range[2] ? Math.min(+range[2], size - 1) : size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
      createReadStream(file, { start, end }).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' });
      createReadStream(file).pipe(res);
    }
  });
  await new Promise((r) => server.listen(port, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/`;
  return { url, port: server.address().port, hits, close: () => new Promise((r) => { server.closeAllConnections?.(); server.close(r); }) };
}

// ---------- Chrome ----------
function chromePath() {
  const c = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  const f = c.find((x) => x && existsSync(x));
  if (!f) throw new Error('Chrome not found. Set CHROME_PATH.');
  return f;
}

export async function launch({ width = 1180, height = 820 } = {}) {
  const port = 9400 + Math.floor(Math.random() * 400);
  const profile = join(tmpdir(), `xochi-e2e-${process.pid}-${port}`);
  rmSync(profile, { recursive: true, force: true });
  mkdirSync(profile, { recursive: true });
  const proc = spawn(chromePath(), ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--autoplay-policy=no-user-gesture-required',
    // a fake microphone (a beep) for the family voice recordings, allowed without asking
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', 'about:blank'], { stdio: 'ignore' });
  let list;
  for (let i = 0; i < 100; i++) {
    try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (list.length) break; } catch { /* not up yet */ }
    await sleep(150);
  }
  const target = list?.find((t) => t.type === 'page');
  if (!target) throw new Error('Chrome did not start');
  const browser = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).Browser;
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
    else if (d.method) for (const l of listeners) l(d);
  };
  const send = (method, params = {}) => new Promise((r) => { const n = ++id; pending.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });

  const page = {
    browser,
    errors: [],
    /** Every spoken line key heard during the run (the app logs them in tests). */
    heard: new Set(),
    failed: [],
    send,
    width,
    height,
    async init() {
      await send('Page.enable');
      await send('Runtime.enable');
      await send('Network.enable');
      await send('Log.enable');
      listeners.push((d) => {
        if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'debug' && d.params.args[0]?.value === 'xochi-line') page.heard.add(d.params.args[1]?.value);
        else if (d.method === 'Runtime.exceptionThrown') page.errors.push('exception: ' + (d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 300));
        else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') page.errors.push('console.error: ' + d.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
        else if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') page.errors.push('log: ' + d.params.entry.text.slice(0, 200) + ' ' + (d.params.entry.url ?? ''));
        else if (d.method === 'Network.loadingFailed' && !d.params.canceled) page.failed.push(d.params.errorText + ' ' + d.params.requestId);
      });
      await page.viewport(width, height);
      // The spoken lines play for real, but fast (8x), so a whole game takes seconds instead of minutes.
      // A test that cares about the real pace sets  window.__audioRate = 1  (or run with E2E_REALTIME=1).
      const rate = process.env.E2E_REALTIME ? 1 : 8;
      await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__audioRate=${rate};{const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){try{this.defaultPlaybackRate=window.__audioRate;this.playbackRate=window.__audioRate}catch{}return p.apply(this,arguments)}}` });
    },
    async viewport(w, h) {
      page.width = w; page.height = h;
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    },
    async eval(expr) {
      const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.result?.exceptionDetails) throw new Error(`eval failed: ${r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text} in ${expr.slice(0, 80)}`);
      return r.result?.result?.value;
    },
    async goto(url) { await send('Page.navigate', { url }); await sleep(700); await page.waitFor('document.readyState === "complete"', 15000, 'page load'); },
    async waitFor(expr, ms = 8000, label = expr) {
      const t0 = Date.now();
      let last;
      while (Date.now() - t0 < ms) {
        try { if (await page.eval(expr)) return Date.now() - t0; } catch (e) { last = e; }
        await sleep(100);
      }
      throw new Error(`timeout (${ms} ms) waiting for: ${label}${last ? ' – ' + last.message : ''}`);
    },
    async click(sel) {
      const ok = await page.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;e.click();return true})()`);
      if (!ok) throw new Error(`nothing to click: ${sel}`);
    },
    async has(sel) { return page.eval(`!!document.querySelector(${JSON.stringify(sel)})`); },
    async count(sel) { return page.eval(`document.querySelectorAll(${JSON.stringify(sel)}).length`); },
    async shot(file) {
      const r = await send('Page.captureScreenshot', { format: 'png' });
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, Buffer.from(r.result.data, 'base64'));
    },
    close() { try { ws.close(); } catch { /* gone */ } proc.kill(); setTimeout(() => rmSync(profile, { recursive: true, force: true }), 800); }
  };
  await page.init();
  return page;
}

// ---------- test registry ----------
const registry = [];
export const group = (name, fn) => registry.push({ kind: 'group', name, fn });
export const test = (name, fn, opts = {}) => registry.push({ kind: 'test', name, fn, ...opts });

export async function runAll({ only, onResult, check }) {
  const results = [];
  let current = '';
  for (const item of registry) {
    if (item.kind === 'group') {
      current = item.name;
      continue;
    }
    if (only && !`${current} ${item.name}`.toLowerCase().includes(only.toLowerCase())) continue;
    const t0 = Date.now();
    const r = { group: current, name: item.name, status: 'passed', ms: 0, details: '' };
    try {
      const note = await Promise.race([item.fn(), sleep(item.timeout ?? 240000).then(() => { throw new Error('test timed out'); })]);
      if (typeof note === 'string') r.details = note;
      await check?.();
    } catch (e) {
      r.status = 'failed';
      r.details = String(e.message ?? e).slice(0, 800);
    }
    r.ms = Date.now() - t0;
    results.push(r);
    onResult?.(r);
  }
  return results;
}

export const readJson = (...p) => JSON.parse(readFileSync(join(root, ...p), 'utf8'));
