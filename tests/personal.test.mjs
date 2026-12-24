// The landing label, the contents page, the résumé letter and the contact card.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { open, wait } from './browser.mjs';
const ROOT = process.env.SITE || path.resolve(import.meta.dirname, '..');
let site; before(async () => { site = await open(ROOT); }); after(() => site.close());
const at = (name, w, h, opts, f) => test(name, async () => { const p = await site.page(w, h, opts); try { await f(p); assert.deepEqual(p.errors, []); } finally { await p.close(); } });
const reachable = sel => { const e = document.querySelector(sel); if (!e) return 'missing'; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth && !!t && e.contains(t); };
const click = async (p, sel, ms = 500) => { await p.run(s => document.querySelector(s).click(), sel); await wait(ms); };
const SIZES = [[1920, 1080], [1440, 800], [1280, 600], [1180, 820], [1024, 768], [1000, 1000], [820, 1180], [768, 1024], [430, 932], [390, 844], [375, 667], [320, 568], [844, 390]];

// The label. Painted things are given as boxes in the room's own units, measured from the artwork.
for (const [w, h] of SIZES) at(`the landing label is readable and covers nothing (${w}x${h})`, w, h, {}, async p => {
  const r = await p.run(() => {
    const e = document.querySelector('#tagline'), b = e.getBoundingClientRect(), v = SB.layout(innerWidth, innerHeight), k = Math.max(innerWidth / v.W, innerHeight / v.H), ox = (v.W - innerWidth / k) / 2, oy = v.H - innerHeight / k;
    const s = v.wall.shelf, things = { stove: [0, v.dy + 545, 312, v.dy + 1020], kettle: [30, v.dy + 478, 215, v.dy + 560], phone: [v.dx + 215, v.dy + 660, v.dx + 540, v.dy + 1080], baker: [v.dx + 685, v.dy + 160, v.dx + 1060, v.dy + 1080], wreath: [v.nail.x - 390 * v.nail.s, v.nail.y, v.nail.x + 390 * v.nail.s, v.nail.y + 640 * v.nail.s], ledge: [s.x - 225 * s.g, s.y - 220 * s.g, s.x + 225 * s.g, s.y + 50 * s.g] };
    if (v.shelf) things.shelves = [v.sx + 1130, v.sy + 240, v.sx + 1430, v.sy + 580]; if (v.window) things.window = [40, v.dy + 80, 460, v.dy + 420];
    const hit = Object.entries(things).filter(([, q]) => (q[0] - ox) * k < b.right && (q[2] - ox) * k > b.left && (q[1] - oy) * k < b.bottom && (q[3] - oy) * k > b.top).map(q => q[0]);
    document.querySelectorAll('nav a, #hint, #to-contents, #motion, .picture > canvas').forEach(x => { const q = x.getBoundingClientRect(); if (q.width && q.left < b.right && q.right > b.left && q.top < b.bottom && q.bottom > b.top) hit.push(x.id || x.textContent || 'frame'); });
    return { text: e.textContent.trim(), inside: b.left >= 4 && b.right <= innerWidth - 4 && b.top >= 0 && b.bottom <= innerHeight, big: parseFloat(getComputedStyle(e).fontSize) * b.width / e.offsetWidth >= 14.5, shown: b.width > 60 && getComputedStyle(e).clipPath === 'none', hit };
  });
  assert.deepEqual(r, { text: 'Engineering, design, and the space where they align', inside: true, big: true, shown: true, hit: [] });
});

at('on a computer the label is two lines of good-sized words, with a clear gap around it', 1440, 800, {}, async p => assert.ok(await p.run(() => { const e = document.querySelector('#tagline'), b = e.getBoundingClientRect(), s = b.width / e.offsetWidth, g = document.createRange(); g.selectNodeContents(e.querySelector('span')); return parseFloat(getComputedStyle(e).fontSize) * s >= 20 && new Set([...g.getClientRects()].map(r => Math.round(r.top / 8))).size >= 1 && b.height > 60; })));

for (const [w, h, shape] of [[1440, 800, .893], [1024, 768, .893], [768, 1024, .8], [390, 844, .8], [320, 568, .8]]) for (const hash of ['', '#contents']) at(`the closed recipe book keeps its shape on the shelf (${w}x${h}${hash})`, w, h, { at: hash }, async p => {
  await p.go(0); const got = await p.run(() => { const b = document.querySelector('.cover').getBoundingClientRect(); return b.width / b.height; }); assert.ok(Math.abs(got - shape) < .01, `${got.toFixed(3)}, not ${shape}`);
});

// Contents
at('the landing page has a way straight to the contents', 1440, 800, { calm: true }, async p => {
  assert.equal(await p.run(reachable, '#to-contents'), true); await click(p, '#to-contents', 900);
  assert.equal(await p.run(() => location.hash), '#contents'); assert.equal(await p.run(reachable, '#index-title'), true); assert.ok(await p.run(() => !document.querySelector('#ingredients').getClientRects().length), 'the recipe is put away');
});
at('the contents list every project, the recipe and every contact link', 1440, 800, { at: '#contents' }, async p => {
  const r = await p.run(() => { const C = SB.CONTENT, a = [...document.querySelectorAll('.index a')].filter(x => x.getClientRects().length).map(x => x.getAttribute('href')); return [a, [...C.projects.map(q => '#project-' + q.id), '#postcards', '#about', ...(C.resume.file ? [C.resume.file] : []), 'mailto:' + C.contact.email, ...C.contact.links.map(l => l.url)]]; });
  assert.deepEqual(r[0], r[1]);
});
at('a project opened from the contents closes back to the contents', 1440, 800, { at: '#contents' }, async p => {
  await p.run(async () => { for (let y = -1; y !== scrollY;) { y = scrollY; await new Promise(r => setTimeout(r, 250)); } }); // let the page finish gliding to the contents
  await p.run(() => document.querySelector('.index a[href="#project-spin"]').focus({ preventScroll: true })); await p.key('Enter'); await wait(300); assert.deepEqual(await p.run(() => [document.querySelector('#book').open, location.hash]), [true, '#project-spin']);
  await click(p, '#close', 700); assert.deepEqual(await p.run(() => [document.querySelector('#book').open, location.hash, document.activeElement.getAttribute('href'), +(scrollY / innerHeight).toFixed(1)]), [false, '#contents', '#project-spin', 3.4]);
});
at('the recipe and the contents link to each other', 390, 844, { at: '#about', calm: true }, async p => {
  await click(p, '#right a[href="#contents"]'); assert.ok(await p.run(() => document.querySelector('#index-title').getClientRects().length > 0));
  await click(p, '.index a[href="#about"]'); assert.ok(await p.run(() => document.querySelector('#ingredients').getClientRects().length > 0 && !document.querySelector('#index-title').getClientRects().length));
});
for (const [w, h] of [[320, 568], [390, 844], [844, 390], [768, 1024], [1440, 800]]) for (const calm of [false, true]) at(`everything in the book can be scrolled to (${w}x${h}${calm ? ', reduced motion' : ''})`, w, h, { calm }, async p => {
  for (const hash of ['about', 'contents']) assert.deepEqual(await p.run(async hash => {
    location.hash = hash; await new Promise(r => setTimeout(r, 400)); const from = document.querySelector('#about').offsetTop, to = document.querySelector('#postcards').offsetTop, all = [...document.querySelectorAll('.page li, .page p, .page h3, .page a')].filter(e => e.getClientRects().length), seen = new Set();
    for (let y = from; y < to; y += 40) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); if (!document.querySelector('#recipe').classList.contains('open')) continue; const top = Math.max(...[...document.querySelectorAll('nav a')].map(e => e.getBoundingClientRect().bottom)); all.forEach(e => { const r = e.lastChild?.nodeType === 3 ? (() => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()]; })() : [e.getBoundingClientRect()]; r.forEach((q, i) => { if (q.top >= top && q.bottom <= innerHeight) seen.add(e.textContent + i); }); e.lines = r.length; }); }
    return all.flatMap(e => Array.from({ length: e.lines }, (_, i) => e.textContent + i)).filter(t => !seen.has(t));
  }, hash), [], hash);
});
at('Tab never lands inside the closed book', 1440, 800, {}, async p => {
  await p.run(() => document.querySelector('.cover').focus({ preventScroll: true })); await p.go(1.3); await p.key('Tab'); assert.ok(await p.run(() => document.activeElement.matches('#cards li:first-child button')));
});

// Résumé. The poster stands in for it, so these run whether or not there is one yet.
const withResume = () => { let sb; Object.defineProperty(window, 'SB', { get: () => sb, set: x => { let c; sb = x; Object.defineProperty(sb, 'CONTENT', { get: () => c, set: q => { c = q; if (c.resume) c.resume.file = 'work/balancing-on-rebar-poster.pdf'; } }); } }); };
const withoutResume = () => { let sb; Object.defineProperty(window, 'SB', { get: () => sb, set: x => { let c; sb = x; Object.defineProperty(sb, 'CONTENT', { get: () => c, set: q => { c = q; if (c.resume) c.resume.file = ''; } }); } }); };
at('without a résumé file nothing on the site mentions one', 1440, 800, { first: withoutResume }, async p => assert.deepEqual(await p.run(() => [!!document.querySelector('#letter'), [...document.querySelectorAll('a, button')].filter(e => /résumé/i.test(e.textContent) && !e.closest('[hidden], dialog')).length]), [true, 0]));
at('the résumé is offered in the recipe, the contents and the contact card', 1440, 800, { first: withResume }, async p => assert.equal(await p.run(() => [...document.querySelectorAll('[data-resume]')].filter(e => !e.closest('[hidden]') && /résumé/i.test(e.textContent)).length), 3));
for (const [w, h] of [[1440, 800], [390, 844], [320, 568], [844, 390]]) at(`the letter opens, fits and closes (${w}x${h})`, w, h, { first: withResume, at: '#contact', settle: 1500 }, async p => {
  await p.run(() => document.querySelector('#links [data-resume]').focus({ preventScroll: true })); await p.key('Enter');
  assert.ok(await p.run(() => document.querySelector('#letter').open)); for (const s of ['#read', '#download', '#letter-close']) assert.equal(await p.run(reachable, s), true, s);
  assert.deepEqual(await p.run(() => [document.querySelector('#read').target, document.querySelector('#download').hasAttribute('download'), document.querySelector('#read').getAttribute('href')]), ['_blank', true, 'work/balancing-on-rebar-poster.pdf']);
  await p.key('Escape'); assert.ok(await p.run(() => !document.querySelector('#letter').open && document.activeElement.matches('#links [data-resume]')));
});

// Contact
for (const [w, h] of [[1440, 800], [768, 1024], [390, 844], [320, 568], [844, 390]]) at(`everything on the contact card can be used (${w}x${h})`, w, h, { first: withResume, at: '#contact', settle: 1500 }, async p => {
  for (const s of ['#email', '#copy', '#links li:last-child a']) assert.equal(await p.run(reachable, s), true, s);
  assert.ok(await p.run(() => { const c = document.querySelector('#card').getBoundingClientRect(), n = document.querySelector('nav').getBoundingClientRect(); return c.bottom <= innerHeight && (c.top >= n.bottom - 1 || c.right <= n.left || c.left >= n.right); }), 'clear of the menu');
});
const clip = works => `() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async t => { ${works ? 'window.copied = t' : 'throw new Error("no")'} } } })`;
at('Copy email copies the address and says so', 1440, 800, { first: clip(true), at: '#contact' }, async p => { await click(p, '#copy', 200); assert.deepEqual(await p.run(() => [window.copied, document.querySelector('#copy').textContent]), ['rimmal.sheikh@duke.edu', 'Copied!']); await wait(2600); assert.equal(await p.run(() => document.querySelector('#copy').textContent), 'Copy email'); });
at('if copying is blocked, the address is selected instead', 1440, 800, { first: clip(false), at: '#contact' }, async p => { await click(p, '#copy', 200); assert.equal(await p.run(() => String(getSelection())), 'rimmal.sheikh@duke.edu'); });
