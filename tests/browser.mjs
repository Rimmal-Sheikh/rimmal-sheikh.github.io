// Serves a copy of the site and drives a private, windowless Chrome. Needs Node 22+ and Google Chrome; nothing to install.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', pdf: 'application/pdf', xml: 'application/xml', txt: 'text/plain' };
export const wait = ms => new Promise(r => setTimeout(r, ms));

export async function open(root) {
  root = path.resolve(root);
  const server = createServer(async (q, a) => {
    const name = decodeURIComponent(new URL(q.url, 'http://x').pathname), file = path.join(root, name.endsWith('/') ? name + 'index.html' : name);
    try { if (!file.startsWith(root)) throw 0; const body = await readFile(file); a.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] || 'application/octet-stream' }); a.end(body); }
    catch { a.writeHead(404, { 'content-type': TYPES.html }); a.end(await readFile(path.join(root, '404.html')).catch(() => 'missing')); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`, profile = await mkdtemp(path.join(tmpdir(), 'site-check-'));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((ok, no) => { let s = ''; chrome.stderr.on('data', d => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); chrome.on('exit', () => no(new Error('Chrome closed early: ' + s))); });
  const ws = new WebSocket(url); await new Promise(r => { ws.onopen = r; });
  let id = 0; const waiting = new Map(), listeners = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const [ok, no] = waiting.get(m.id); waiting.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); } else listeners.forEach(f => f(m)); };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId })); });

  // A fresh page at one screen size.
  async function page(width, height, { at = '', dpr = 1, calm = false, js = true, slow = 1, first = null, settle = 700 } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const cdp = (m, p) => send(m, p, sessionId), errors = [];
    listeners.push(m => { if (m.sessionId !== sessionId) return; if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value).join(' ')); });
    await cdp('Page.enable'); await cdp('Runtime.enable');
    await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: false });
    await cdp('Emulation.setFocusEmulationEnabled', { enabled: true });
    if (first) await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(${first})()` });
    if (calm) await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    if (!js) await cdp('Emulation.setScriptExecutionDisabled', { value: true });
    if (slow > 1) await cdp('Emulation.setCPUThrottlingRate', { rate: slow });
    const loaded = new Promise(r => listeners.push(m => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') r(); }));
    await cdp('Page.navigate', { url: base + at }); await loaded; await wait(settle);
    const run = async (f, ...args) => { // run a function inside the page
      const r = await cdp('Runtime.evaluate', { expression: `(${f})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value;
    };
    const KEYS = { Tab: 9, Enter: 13, Escape: 27 };
    return {
      run, errors, cdp,
      go: async t => { await run(t => scrollTo({ top: t * innerHeight, behavior: 'instant' }), t); await wait(200); },
      key: async (key, shift) => { const p = { key, code: key, windowsVirtualKeyCode: KEYS[key], modifiers: shift ? 8 : 0 }; await cdp('Input.dispatchKeyEvent', { type: 'keyDown', ...p, ...(key === 'Enter' ? { text: '\r' } : {}) }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); await wait(250); },
      wheel: async (x, y, by) => { await cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: by }); await wait(500); },
      shot: async () => Buffer.from((await cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'),
      close: () => send('Target.closeTarget', { targetId })
    };
  }
  return { page, base, close: async () => { const gone = new Promise(r => chrome.once('exit', r)), stuck = setTimeout(() => chrome.kill('SIGKILL'), 4000); send('Browser.close').catch(() => {}); await gone; clearTimeout(stuck); chrome.stderr.destroy(); // a leftover helper can hold this open and keep the checks from ending
    ws.close(); server.closeAllConnections(); server.close(); await rm(profile, { recursive: true, force: true, maxRetries: 5 }); } };
}
