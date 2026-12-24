// The postcards: their own stop between the recipe and the telephone.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { open, wait } from './browser.mjs';
const ROOT = process.env.SITE || path.resolve(import.meta.dirname, '..');
let site; before(async () => { site = await open(ROOT); }); after(() => site.close());
const at = (name, w, h, opts, f) => test(name, async () => { const p = await site.page(w, h, opts); try { await f(p); assert.deepEqual(p.errors, []); } finally { await p.close(); } });
const reachable = sel => { const e = document.querySelector(sel); if (!e) return 'missing'; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth && !!t && e.contains(t); };
const state = p => p.run(() => ({ open: document.querySelector('#postcard').open, hash: location.hash, title: document.querySelector('#postcard-title').textContent, back: !document.querySelector('#postcard-back').hidden }));
const settled = p => p.run(async () => { for (let y = -1; y !== scrollY;) { y = scrollY; await new Promise(r => setTimeout(r, 250)); } });
const click = async (p, s, ms = 450) => { await p.run(s => { const e = document.querySelector(s); e.focus({ preventScroll: true }); e.click(); }, s); await wait(ms); };
const SIZES = [[1920, 1080], [1440, 800], [1024, 768], [768, 1024], [430, 932], [390, 844], [320, 568], [844, 390]];

for (const [w, h] of SIZES) at(`every postcard can be seen, read and pressed (${w}x${h})`, w, h, { at: '#postcards', calm: true, settle: 2600 }, async p => {
  const r = await p.run(() => {
    const cards = [...document.querySelectorAll('#cards button')], boxes = cards.map(e => e.getBoundingClientRect()), names = cards.map(e => e.querySelector('.label').getBoundingClientRect()), others = [...document.querySelectorAll('nav a, #motion, #cards h2')].map(e => e.getBoundingClientRect());
    const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top, all = [...boxes, ...names];
    return { n: cards.length === SB.CONTENT.postcards.length, inside: all.every(b => b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight), clear: !all.some(b => others.some(o => hit(b, o))), names: !names.some((a, i) => boxes.some((b, k) => k !== i && hit(a, b))), painted: cards.every(c => { const v = c.querySelector('canvas'), d = v.getContext('2d').getImageData(v.width / 2, v.height / 2, 1, 1).data; return d[3] > 200; }), top: cards.every((c, i) => c.contains(document.elementFromPoint(boxes[i].x + boxes[i].width / 2, boxes[i].y + boxes[i].height / 2))) };
  });
  assert.deepEqual(r, { n: true, inside: true, clear: true, names: true, painted: true, top: true });
});
for (const [w, h] of [[1440, 800], [390, 844], [320, 568], [844, 390]]) at(`a card turns over, fits and closes (${w}x${h})`, w, h, { at: '#postcards', calm: true, settle: 2000 }, async p => {
  await click(p, '#cards li:nth-child(3) button'); const want = await p.run(() => SB.CONTENT.postcards[2]); assert.deepEqual(await state(p), { open: true, hash: '#postcard-' + want.id, title: want.title, back: true });
  for (const s of ['#postcard-flip', '#postcard-next', '#postcard-close']) assert.equal(await p.run(reachable, s), true, s);
  assert.ok(await p.run(() => { const i = document.querySelector('.message'); i.scrollTop = 1e6; const l = document.querySelector('.sent').getBoundingClientRect(), t = document.querySelector('.message').getBoundingClientRect(); return l.bottom <= t.bottom + 1 && i.scrollWidth <= i.clientWidth; }), 'the last line can be reached');
  await click(p, '#postcard-flip'); assert.equal((await state(p)).back, false); assert.ok(await p.run(() => { const r = document.querySelector('#postcard-front').getBoundingClientRect(); return r.width > 150 && r.height > 90; })); assert.equal(await p.run(reachable, '#postcard-close'), true);
  await p.key('Escape'); await wait(500); assert.equal((await state(p)).open, false); assert.equal(await p.run(() => location.hash), '#postcards'); assert.ok(await p.run(() => document.activeElement.matches('#cards li:nth-child(3) button')), 'focus returns to the card');
});
at('Next goes through the cards and one Back closes, without moving the kitchen', 1440, 800, { at: '#postcards' }, async p => {
  await settled(p); const y = await p.run(() => scrollY); await click(p, '#cards li:first-child button'); const ids = await p.run(() => SB.CONTENT.postcards.map(c => c.id)); await click(p, '#postcard-next'); assert.equal((await state(p)).hash, '#postcard-' + ids[1]); for (let i = 1; i < ids.length; i++) await click(p, '#postcard-next', 150); assert.equal((await state(p)).hash, '#postcard-' + ids[0]);
  await p.run(() => history.back()); await wait(700); assert.equal((await state(p)).open, false); assert.equal(await p.run(() => scrollY), y);
});
at('a shared postcard link opens that card, and closing stays at the postcards', 390, 844, { at: '#postcard-medals', settle: 1800 }, async p => { assert.deepEqual([(await state(p)).open, await p.run(() => document.title)], [true, 'Gold and silver | Rimmal Sheikh']); await click(p, '#postcard-close', 900); assert.deepEqual([(await state(p)).open, (await state(p)).hash, await p.run(() => document.querySelector('#cards').classList.contains('on')), await p.run(() => document.title)], [false, '#postcards', true, 'Rimmal Sheikh | Engineering & Design Portfolio']); });
at('an unknown postcard address shows the postcards', 1440, 800, { at: '#postcard-nope', settle: 1800 }, async p => assert.deepEqual([(await state(p)).open, (await state(p)).hash], [false, '#postcards']));
at('the postcards are out of the way of the recipe and the telephone', 1440, 800, {}, async p => {
  const on = () => p.run(() => { const c = document.querySelector('#cards'); return [c.classList.contains('on'), +getComputedStyle(c).opacity]; });
  await p.run(() => scrollTo({ top: document.querySelector('#about').offsetTop, behavior: 'instant' })); await wait(250); assert.deepEqual(await on(), [false, 0]); await p.run(() => scrollTo({ top: document.querySelector('#contact').offsetTop, behavior: 'instant' })); await wait(250); assert.deepEqual(await on(), [false, 0]); assert.equal(await p.run(reachable, '#email'), true);
});
at('Tab brings the postcards into view', 1440, 800, {}, async p => { await p.go(1.3); await p.run(() => document.querySelector('.cover').focus({ preventScroll: true })); await p.key('Tab'); await wait(300); assert.ok(await p.run(() => document.activeElement.matches('#cards li:first-child button'))); assert.equal(await p.run(reachable, '#cards li:first-child button'), true); });
at('empty facts leave no empty lines', 1440, 800, { at: '#postcards', calm: true }, async p => { const n = await p.run(() => SB.CONTENT.postcards.length); await click(p, '#cards li:first-child button'); for (let i = 0; i < n; i++) { assert.ok(await p.run(() => [...document.querySelectorAll('.sent dd')].every(e => e.textContent.trim()) && !/undefined|null/.test(document.querySelector('#postcard').textContent))); await click(p, '#postcard-next', 150); } });
test('the postcards can be read without JavaScript', async () => { const html = await readFile(path.join(ROOT, 'index.html'), 'utf8'), plain = html.slice(html.indexOf('class="plain"'), html.lastIndexOf('</noscript>')).replaceAll('&amp;', '&'), box = {}; new Function('SB', await readFile(path.join(ROOT, 'src/content.js'), 'utf8').then(s => s.replaceAll('window.SB', 'SB')))(box); assert.ok(box.CONTENT.postcards.length); for (const c of box.CONTENT.postcards) for (const t of [c.title, ...c.text.split('\n\n')]) assert.ok(plain.includes(t), t); });
for (const [w, h] of [[1440, 800], [390, 844]]) at(`the recipe book fades behind the postcards and comes back (${w}x${h})`, w, h, {}, async p => {
  const seen = id => p.run(async id => { scrollTo({ top: document.querySelector(id).offsetTop, behavior: 'instant' }); await new Promise(r => setTimeout(r, 300)); const e = document.querySelector('#recipe'); return +getComputedStyle(e).opacity; }, id);
  assert.equal(await seen('#about'), 1); assert.ok(await seen('#postcards') < .4); assert.equal(await seen('#about'), 1);
});
at('on a sideways phone the whole back shows at once', 844, 390, { at: '#postcards', calm: true, settle: 2000 }, async p => { await click(p, '#cards li:first-child button'); assert.ok(await p.run(() => { const m = document.querySelector('.message'); return m.scrollHeight <= m.clientHeight + 1; })); });
at('the card count stays on one line on a small phone', 320, 568, { at: '#postcards', calm: true, settle: 2000 }, async p => { await click(p, '#cards li:first-child button'); assert.equal(await p.run(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('#postcard .count')); return new Set([...r.getClientRects()].map(q => Math.round(q.top))).size; }), 1); });
