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
// The pile on the window sill. Phones and tablets have no window in the first view, so the kitchen turns to it instead.
const near = (p, d) => p.run(async d => { scrollTo({ top: document.querySelector('#postcards').offsetTop + d * innerHeight, behavior: 'instant' }); await new Promise(r => setTimeout(r, 350)); const e = document.querySelector('#pile'), r = e.getBoundingClientRect(), s = getComputedStyle(e), mid = document.elementFromPoint(r.x + r.width * .4, r.y + r.height * .6); return { inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, shown: s.visibility !== 'hidden' && +s.opacity > .9, top: !!mid && e.contains(mid), width: r.width, x: r.x + r.width / 2, y: r.y + r.height / 2, on: document.querySelector('#cards').classList.contains('on') }; }, d);
at('the postcards title uses the same lettering as Work, About and Contact', 1440, 800, { at: '#postcards', calm: true }, async p => assert.deepEqual(await p.run(() => { const h = document.querySelector('#cards h2'), a = document.querySelector('nav a'), f = e => getComputedStyle(e).fontFamily, r = h.getBoundingClientRect(); return [h.textContent.trim(), f(h) === f(a), !h.querySelector('canvas:not(.sheet), .sr'), r.width > 100]; }), ['Postcards', true, true, true]));
for (const [w, h] of [[1920, 1080], [1440, 800], [844, 390]]) at(`the pile waits on the sill and pressing it goes to the cards (${w}x${h})`, w, h, { calm: true, settle: 4000 }, async p => {
  const r = await p.run(() => { const e = document.querySelector('#pile'), b = e.getBoundingClientRect(), v = e.querySelector('canvas'), t = document.elementFromPoint(b.x + b.width * .4, b.y + b.height * .6); return { seen: getComputedStyle(e).visibility === 'visible' && +getComputedStyle(e).opacity > .9, inside: b.left >= 0 && b.right < innerWidth * .3 && b.top > 0 && b.bottom < innerHeight * .6, painted: v.getContext('2d').getImageData(v.width * .45, v.height * .6, 1, 1).data[3] > 200, top: !!t && e.contains(t) }; });
  assert.deepEqual(r, { seen: true, inside: true, painted: true, top: true }); await p.run(() => document.querySelector('#pile').click()); await wait(900); await settled(p); assert.equal(await p.run(() => document.querySelector('#cards').classList.contains('on')), true); assert.equal(await p.run(() => location.hash), '#postcards');
});
for (const [w, h] of [[1024, 768], [390, 844]]) at(`the first view has no stray pile where there is no window (${w}x${h})`, w, h, { settle: 4000 }, async p => assert.equal(await p.run(() => getComputedStyle(document.querySelector('#pile')).visibility), 'hidden'));
for (const [w, h] of SIZES) at(`the pile is seen up close, then spreads and stacks again (${w}x${h})`, w, h, { settle: 4500 }, async p => {
  const pile = await near(p, -.8); assert.deepEqual([pile.inView, pile.shown, pile.top, pile.on], [true, true, true, false]); assert.ok(pile.width > Math.min(170, w * .4), 'big enough to see: ' + pile.width);
  await near(p, -.66); const first = await p.run(() => { const r = document.querySelector('#cards li:first-child button').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); assert.ok(Math.hypot(first[0] - pile.x, first[1] - pile.y) < pile.width * .4, 'the cards start from the pile');
  const out = await near(p, 0); assert.deepEqual([out.on, out.shown], [true, false]); const again = await near(p, .68); assert.deepEqual([again.on, again.shown, again.inView], [false, true, true]);
  await p.run(() => scrollTo({ top: document.querySelector('#contact').offsetTop, behavior: 'instant' })); await wait(300); assert.equal(await p.run(reachable, '#email'), true);
});
for (const [w, h] of [[1024, 768], [768, 1024], [390, 844], [320, 568]]) at(`the window picture fills the screen, unsqueezed, with no gap while turning (${w}x${h})`, w, h, { settle: 4500 }, async p => {
  await near(p, 0); assert.deepEqual(await p.run(() => { const e = document.querySelector('#window'), r = e.getBoundingClientRect(); return [r.left <= 0, r.right >= innerWidth + 100, Math.abs(r.width / r.height - e.width / e.height) < .01]; }), [true, true, true]);
  await near(p, -1.2); assert.ok(await p.run(() => document.querySelector('#window').getBoundingClientRect().right >= document.querySelector('#scene').getBoundingClientRect().left + 100));
});
// Closing goes back one step in the browser's history, which can take a moment. A press during that moment must still open the right thing.
const quick = (p, list, close, delay) => p.run(async (list, close, delay) => {
  const w = ms => new Promise(r => setTimeout(r, ms)), real = history.back.bind(history); if (delay) history.back = () => setTimeout(real, delay);
  const b = document.querySelectorAll(list); b[0].click(); await w(300); document.querySelector(close).click(); b[1].click(); await w(delay + 700);
  const d = document.querySelector('dialog[open]'), first = [d && d.querySelector('h2').textContent, location.hash]; document.querySelector(close).click(); await w(delay + 500); return [...first, !document.querySelector('dialog[open]'), location.hash];
}, list, close, delay);
for (const delay of [0, 500]) {
  at(`a quick press after closing a postcard opens the right one (browser ${delay} ms slow)`, 1440, 800, { at: '#postcards', calm: true, settle: 2000 }, async p => { const c = await p.run(() => SB.CONTENT.postcards[1]); assert.deepEqual(await quick(p, '#cards button', '#postcard-close', delay), [c.title, '#postcard-' + c.id, true, '#postcards']); });
  at(`a quick press after closing a project opens the right one (browser ${delay} ms slow)`, 1440, 800, { at: '#work', calm: true, settle: 2000 }, async p => { const want = await p.run(() => { const n = document.querySelectorAll('#gallery li button')[1].textContent; return SB.CONTENT.projects.find(q => n.includes(q.title)); }); assert.deepEqual(await quick(p, '#gallery li button', '#close', delay), [want.title, '#project-' + want.id, true, '#work']); });
}
