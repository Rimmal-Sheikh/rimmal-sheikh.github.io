// Project addresses, the closer look, and the version numbers on file links.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { open, wait } from './browser.mjs';
const ROOT = process.env.SITE || path.resolve(import.meta.dirname, '..');
let site; before(async () => { site = await open(ROOT); }); after(() => site.close());
const at = (name, w, h, opts, f) => test(name, async () => { const p = await site.page(w, h, opts); try { await f(p); assert.deepEqual(p.errors, []); } finally { await p.close(); } });
const state = p => p.run(() => ({ hash: location.hash, open: document.querySelector('#book').open, title: document.querySelector('#book-title').textContent }));
const pick = async (p, i) => { await p.run(i => document.querySelectorAll('.picture')[i].click(), i); await wait(300); }, press = async (p, id) => { await p.run(id => document.querySelector(id).click(), id); await wait(400); };
const back = async p => { await p.run(() => history.back()); await wait(500); };
const screens = p => p.run(() => +(scrollY / innerHeight).toFixed(1));

at('opening a project gives it its own address, and closing takes it away', 1440, 800, {}, async p => {
  await p.go(1.3); await pick(p, 0); assert.deepEqual(await state(p), { hash: '#project-balancing-on-rebar', open: true, title: 'Balancing on Rebar' });
  await press(p, '#close'); const s = await state(p); assert.equal(s.open, false); assert.equal(s.hash, ''); assert.equal(await screens(p), 1.3);
});
at('Back closes an open project without moving the kitchen, and Forward opens it again', 1440, 800, {}, async p => {
  await p.go(1.3); await pick(p, 2); await back(p); assert.equal((await state(p)).open, false); assert.equal(await screens(p), 1.3);
  await p.run(() => history.forward()); await wait(500); assert.deepEqual(await state(p), { hash: '#project-spin', open: true, title: 'SPIN' });
});
at('Next changes the address, and one Back still closes', 1440, 800, {}, async p => {
  await p.go(1.3); await pick(p, 0); await press(p, '#next'); assert.equal((await state(p)).hash, '#project-ledger'); await back(p); assert.equal((await state(p)).open, false);
});
at('Escape leaves no project address behind', 1440, 800, {}, async p => { await p.go(1.3); await pick(p, 0); await p.key('Escape'); await wait(300); assert.deepEqual([(await state(p)).open, (await state(p)).hash], [false, '']); });
at('a shared link opens its project over the gallery, and closing stays on the site', 1440, 800, { at: '#project-field-forecast' }, async p => {
  assert.deepEqual(await state(p), { hash: '#project-field-forecast', open: true, title: 'Field Forecast' }); assert.equal(await screens(p), 1.3);
  await press(p, '#close'); assert.deepEqual([(await state(p)).open, (await state(p)).hash, await screens(p)], [false, '#work', 1.3]);
  assert.ok(await p.run(() => document.activeElement.textContent.includes('Field Forecast')), 'focus goes to its frame');
});
at('refreshing keeps the same project open', 390, 844, {}, async p => { await p.go(1.3); await pick(p, 1); await p.cdp('Page.reload'); await wait(1800); const s = await state(p); assert.deepEqual([s.hash, s.open, s.title], ['#project-ledger', true, 'Ledger']); await press(p, '#close'); assert.equal((await state(p)).open, false); });
at('an unknown project address shows the gallery', 1440, 800, { at: '#project-nothing-here' }, async p => { assert.deepEqual([(await state(p)).open, (await state(p)).hash, await screens(p)], [false, '#work', 1.3]); });
at('the tab is named after the open project', 1440, 800, { at: '#project-spin' }, async p => { assert.equal(await p.run(() => document.title), 'SPIN | Rimmal Sheikh'); await press(p, '#close'); assert.equal(await p.run(() => document.title), 'Rimmal Sheikh | Engineering & Design Portfolio'); });
at('section links and Back still work', 1440, 800, { calm: true }, async p => {
  await p.run(() => document.querySelector('nav a[href="#about"]').click()); await wait(400); assert.equal(await screens(p), 3.4); await p.run(() => document.querySelector('nav a[href="#contact"]').click()); await wait(400); assert.equal(await screens(p), 5.1); await back(p); assert.equal(await screens(p), 3.4);
});

// The closer look
const shown = sel => { const e = document.querySelector(sel); return !!e && e.getClientRects().length > 0; };
at('a project with a story offers a closer look; one without does not', 1440, 800, {}, async p => {
  const want = await p.run(() => SB.CONTENT.projects.map(q => !!(q.problem || q.design || q.results))); assert.ok(want.includes(true) && want.includes(false));
  for (const [i, yes] of want.entries()) { if (i === 0) { await p.go(1.3); await pick(p, 0); } else await press(p, '#next'); assert.equal(await p.run(shown, '#closer'), yes, 'project ' + i); }
});
for (const [w, h] of [[1440, 800], [1280, 640], [768, 1024], [390, 844], [320, 568], [844, 390]]) at(`the closer look fits, scrolls and turns back (${w}x${h})`, w, h, { at: '#project-balancing-on-rebar' }, async p => {
  await press(p, '#closer'); assert.ok(await p.run(shown, '#story')); assert.ok(!await p.run(shown, '#book-title')); assert.ok(await p.run(() => document.querySelector('#story').contains(document.activeElement)));
  const r = await p.run(() => { const i = document.querySelector('.inside'), b = document.querySelector('.spread').getBoundingClientRect(), top = i.scrollTop; i.scrollTop = 1e6; const l = document.querySelector('#story').lastElementChild.getBoundingClientRect(), t = document.querySelector('.turn').getBoundingClientRect(), c = document.querySelector('#close').getBoundingClientRect();
    const u = document.querySelector('#turn-back').getBoundingClientRect(), x = document.elementFromPoint(u.x + u.width / 2, u.y + u.height / 2);
    return { turnBack: x?.id, top, inView: b.top >= 0 && b.bottom <= innerHeight && b.right <= innerWidth, sideways: i.scrollWidth - i.clientWidth, endClear: l.bottom <= t.top + 1, close: c.top >= 0 && c.bottom <= innerHeight, page: document.documentElement.scrollWidth - innerWidth, dialog: document.querySelector('#book').scrollHeight - document.querySelector('#book').clientHeight }; });
  assert.deepEqual(r, { turnBack: 'turn-back', top: 0, inView: true, sideways: 0, endClear: true, close: true, page: 0, dialog: 0 });
  await press(p, '#turn-back'); assert.ok(await p.run(shown, '#book-title')); assert.equal(await p.run(() => document.activeElement.id), 'closer');
});
at('Next from a closer look starts at the next project\u2019s first page', 1440, 800, { at: '#project-balancing-on-rebar' }, async p => { await press(p, '#closer'); await press(p, '#next'); assert.ok(await p.run(shown, '#book-title')); assert.ok(!await p.run(shown, '#story')); });
at('empty fields leave no empty headings', 1440, 800, {}, async p => {
  const bad = await p.run(async () => { const out = []; for (const q of SB.CONTENT.projects) { location.hash = 'project-' + q.id; await new Promise(r => setTimeout(r, 250)); const c = document.querySelector('#closer'); if (c.hidden) continue; c.click();
    document.querySelectorAll('#story h3, #story dt').forEach(e => { if (!e.textContent.trim() || !e.nextElementSibling?.textContent.trim()) out.push(q.id + ': ' + e.textContent); }); if (/undefined|null|TODO|TBD|\[object/.test(document.querySelector('#story').textContent)) out.push(q.id); } return out; }); assert.deepEqual(bad, []);
});
at('every goal shows its result in words', 1440, 800, { at: '#project-balancing-on-rebar' }, async p => {
  await press(p, '#closer'); const r = await p.run(() => [...document.querySelectorAll('#story tbody tr')].map(t => t.lastElementChild.textContent)); assert.equal(r.length, 8);
  assert.deepEqual(['Met', 'Not met', 'Not tested'].map(k => r.filter(x => x === k).length), [5, 2, 1]);
});
at('every story picture has a description and loads', 1440, 800, { at: '#project-balancing-on-rebar' }, async p => { await press(p, '#closer'); const r = await p.run(async () => { const a = [...document.querySelectorAll('#story img')]; for (const i of a) { i.loading = 'eager'; await i.decode(); } return a.map(i => [i.alt.length > 10, i.naturalWidth > 0]); }); assert.ok(r.length); assert.ok(r.every(x => x[0] && x[1])); });

test('file links carry the version of the file they point at', async () => {
  for (const f of ['index.html', '404.html']) { const links = [...(await readFile(path.join(ROOT, f), 'utf8')).matchAll(/(?:src|href)="\/?((?:src\/)?[\w-]+\.(?:js|css))(?:\?v=(\w+))?"/g)]; assert.ok(links.length);
    for (const [, name, v] of links) assert.equal(v, createHash('sha256').update(await readFile(path.join(ROOT, name))).digest('hex').slice(0, 8), `${f}: ${name}. Run: node tests/stamp.mjs`); }
});
