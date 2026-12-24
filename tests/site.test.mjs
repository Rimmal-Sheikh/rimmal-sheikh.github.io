// node --test tests/site.test.mjs          checks this folder
// SITE=/other/copy node --test tests/site.test.mjs   checks another copy of the site
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { open, wait } from './browser.mjs';

const ROOT = process.env.SITE || path.resolve(import.meta.dirname, '..'), HOME = 'https://rimmal-sheikh.github.io/';
const read = f => readFile(path.join(ROOT, f), 'utf8'), there = f => stat(path.join(ROOT, f)).then(s => s.size, () => 0);
const box = { window: {} }; vm.createContext(box); vm.runInContext('var SB={}', box); vm.runInContext(await read('src/content.js'), box);
const C = JSON.parse(JSON.stringify(box.SB.CONTENT));
let site; before(async () => { site = await open(ROOT); }); after(() => site.close());
const at = (name, w, h, opts, f) => test(name, async () => { const p = await site.page(w, h, opts); try { await f(p); assert.deepEqual(p.errors, []); } finally { await p.close(); } });
const openProject = async (p, i = 0) => { await p.go(1.3); await p.run(i => document.querySelectorAll('.picture')[i].click(), i); await wait(400); };
// On screen, and not underneath anything else.
const reachable = sel => { const e = document.querySelector(sel), r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && !!t && e.contains(t); };

// Content
const FIELDS = { id: 'string', title: 'string', subtitle: 'string', year: 'string', date: 'string', category: 'string', status: 'string', place: 'string', picture: 'string', story: 'string', image: 'string', imageAlt: 'string', link: 'string', linkText: 'string', myRole: 'string', users: 'string', problem: 'string', process: 'string', decisions: 'string', challenges: 'string', results: 'string', limitations: 'string', learned: 'string', nextSteps: 'string', team: 'string', design: 'string', criteria: 'array', technologies: 'array', images: 'array', documents: 'array', links: 'array' };
test('every project has every field, so nothing is missing by accident', () => {
  for (const p of C.projects) for (const [f, kind] of Object.entries(FIELDS)) assert.equal(Array.isArray(p[f]) ? 'array' : typeof p[f], kind, `${p.title}: ${f}`);
});
test('project ids are unique and work in a web address', () => {
  const ids = C.projects.map(p => p.id); assert.equal(new Set(ids).size, ids.length); ids.forEach(i => assert.match(String(i), /^[a-z0-9]+(-[a-z0-9]+)*$/));
});
test('no two projects share a place on the wall', () => {
  const used = C.projects.map(p => p.place).filter(Boolean); assert.ok(used.length); assert.equal(new Set(used).size, used.length); used.forEach(p => assert.match(p, /^(wall-[1-4]|shelf)$/));
});
const addSixth = () => { let sb; Object.defineProperty(window, 'SB', { get: () => sb, set: x => { let c; sb = x; Object.defineProperty(sb, 'CONTENT', { get: () => c, set: q => { c = q; c.projects.push({ ...c.projects[0], id: 'sixth', title: 'Sixth', place: '' }); } }); } }); };
at('a sixth project never covers another frame, and can still be opened', 1440, 800, { first: addSixth }, async p => {
  assert.equal(await p.run(() => document.querySelectorAll('.picture').length), 5); await openProject(p); await p.run(() => document.querySelector('#prev').click()); await wait(200);
  assert.deepEqual(await p.run(() => [document.querySelector('#book-title').textContent, location.hash]), ['Sixth', '#project-sixth']); await p.run(() => document.querySelector('#close').click()); await wait(300);
});

// Project overlay
for (const [w, h] of [[320, 568], [390, 844], [844, 390]]) {
  at(`a project opens at its beginning (${w}x${h})`, w, h, {}, async p => { await openProject(p); assert.ok(await p.run(() => { const t = document.querySelector('#book-title').getBoundingClientRect(), a = document.querySelector('#book-art').getBoundingClientRect(); return Math.min(t.top, a.top) >= 0; })); });
  at(`Close stays in reach at the start and end of a project (${w}x${h})`, w, h, {}, async p => {
    await openProject(p); assert.ok(await p.run(reachable, '#close'), 'at the start');
    await p.run(() => document.querySelectorAll('dialog, dialog *').forEach(e => { e.scrollTop = 1e6; })); assert.ok(await p.run(reachable, '#close'), 'at the end');
    assert.ok(await p.run(() => { const a = document.querySelector('#book-link').getBoundingClientRect(), c = document.querySelector('.turn').getBoundingClientRect(); return a.top >= 0 && a.bottom <= c.top + 1; }), 'the link can be scrolled clear of the buttons');
  });
}
at('turning to another project starts at its beginning', 320, 568, {}, async p => {
  await openProject(p); await p.run(() => { document.querySelectorAll('dialog, dialog *').forEach(e => { e.scrollTop = 1e6; }); document.querySelector('#next').click(); }); await wait(200);
  assert.ok(await p.run(() => document.querySelector('#book-art').getBoundingClientRect().top >= 0));
});
at('the kitchen holds still behind an open project', 1440, 800, {}, async p => {
  await openProject(p); const y = await p.run(() => scrollY); await p.wheel(60, 600, 600); assert.equal(await p.run(() => scrollY), y);
  await p.key('Escape'); await wait(200); assert.equal(await p.run(() => scrollY), y); await p.wheel(60, 600, 300); assert.notEqual(await p.run(() => scrollY), y, 'scrolls again once closed');
});
at('Escape closes a project and returns to its frame', 1440, 800, {}, async p => {
  await p.go(1.3); await p.run(() => document.querySelectorAll('.picture')[2].focus()); await p.key('Enter'); assert.ok(await p.run(() => document.querySelector('#book').open));
  await p.key('Escape'); assert.ok(await p.run(() => !document.querySelector('#book').open && document.activeElement === document.querySelectorAll('.picture')[2]));
});
at('Tab reaches the link and every button in a project', 390, 844, {}, async p => {
  await openProject(p); const seen = []; for (let i = 0; i < 8; i++) { await p.key('Tab'); seen.push(await p.run(() => document.activeElement.id)); }
  for (const id of ['book-link', 'prev', 'next', 'close']) assert.ok(seen.includes(id), `${id} in ${seen}`);
});

// Recipe book
at('opening the recipe book by keyboard keeps your place', 1440, 800, {}, async p => {
  await p.go(1.3); await p.run(() => document.querySelector('.cover').focus()); await p.key('Enter'); await wait(1500);
  assert.ok(await p.run(() => document.querySelector('#recipe').contains(document.activeElement)), 'focus is in the book');
  await p.key('Tab'); assert.equal(await p.run(() => document.activeElement.hash), '#contents');
});
at('tabbing back to the closed recipe book brings it into view', 1440, 800, {}, async p => {
  await p.go(7.6); await p.run(() => document.querySelector('#cards li:first-child button').focus({ preventScroll: true })); await p.key('Tab', true); await wait(300);
  assert.ok(await p.run(() => document.activeElement.matches('.cover'))); assert.ok(await p.run(reachable, '.cover'));
});
for (const [w, h] of [[1440, 800], [390, 844]]) at(`Ingredients are read before Method (${w}x${h})`, w, h, {}, async p => assert.ok(await p.run(() => !!(document.querySelector('#ingredients').compareDocumentPosition(document.querySelector('#method')) & 4))));
for (const [w, h] of [[320, 568], [360, 640], [390, 844], [844, 390], [768, 1024]]) at(`every line of the recipe can be read clear of the menu and Pause (${w}x${h})`, w, h, {}, async p => {
  const hidden = await p.run(async () => {
    const lines = []; document.querySelectorAll('#ingredients li, #method p, #recipe h3').forEach(e => { const r = document.createRange(); r.selectNodeContents(e); [...r.getClientRects()].forEach((_, i) => lines.push([e, i])); });
    const clear = new Set(); for (let y = document.querySelector('#about').offsetTop - innerHeight * .1; y <= document.querySelector('#postcards').offsetTop - innerHeight * .94; y += innerHeight * .05) {
      scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const walls = [...document.querySelectorAll('nav a, #motion')].map(e => e.getBoundingClientRect());
      lines.forEach(([e, i], n) => { const g = document.createRange(); g.selectNodeContents(e); const r = [...g.getClientRects()][i]; if (r && r.top >= 0 && r.bottom <= innerHeight && !walls.some(q => q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top)) clear.add(n); });
    } return lines.filter((_, n) => !clear.has(n)).map(([e, i]) => e.textContent.slice(0, 20) + ' line ' + (i + 1));
  }); assert.deepEqual(hidden, []);
});

for (const [w, h] of [[320, 568], [360, 640], [390, 844], [844, 390], [768, 1024], [1440, 800]]) at(`Pause never sits on top of the recipe (${w}x${h})`, w, h, {}, async p => {
  assert.deepEqual(await p.run(async () => {
    const hit = new Set(); for (let y = document.querySelector('#about').offsetTop - innerHeight * .1; y <= document.querySelector('#postcards').offsetTop - innerHeight * .94; y += innerHeight * .05) {
      scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const q = document.querySelector('#motion').getBoundingClientRect(); if (q.width < 44 || q.height < 44 || q.right > innerWidth || q.bottom > innerHeight) hit.add('button too small or off screen');
      document.querySelectorAll('#ingredients li, #method p, #recipe h3').forEach(e => { const g = document.createRange(); g.selectNodeContents(e); [...g.getClientRects()].forEach(r => { if (q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top) hit.add(e.textContent.slice(0, 24)); }); });
    } return [...hit];
  }), []);
});

// Search and sharing
const html = await read('index.html'), tag = (k, v) => html.match(new RegExp(`<meta ${k}="${v}" content="([^"]*)"`))?.[1];
test('the title and description are in the page itself', () => { assert.ok(html.includes('<title>Rimmal Sheikh | Engineering &amp; Design Portfolio</title>')); assert.equal(tag('name', 'description'), 'Rimmal Sheikh is an Electrical and Computer Engineering student at Duke University exploring software, hardware, environmental technology, and human-centered design.'); });
at('the title stays the same once the page has loaded', 1440, 800, {}, async p => assert.equal(await p.run(() => document.title), 'Rimmal Sheikh | Engineering & Design Portfolio'));
test('sharing tags point at a real 1200x630 picture', async () => {
  for (const k of ['og:title', 'og:description', 'og:type', 'og:image:alt']) assert.ok(tag('property', k), k); assert.equal(tag('property', 'og:url'), HOME); assert.equal(tag('name', 'twitter:card'), 'summary_large_image');
  const url = tag('property', 'og:image'); assert.ok(url?.startsWith(HOME)); const b = await readFile(path.join(ROOT, url.slice(HOME.length))); let i = 2; while (b[i + 1] < 0xc0 || b[i + 1] > 0xc3) i += 2 + b.readUInt16BE(i + 2); assert.deepEqual([b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)], [1200, 630]);
});
test('there is a canonical address, a robots file, a sitemap and a page for wrong addresses', async () => {
  assert.ok(html.includes(`<link rel="canonical" href="${HOME}">`)); assert.ok((await read('robots.txt')).includes(HOME + 'sitemap.xml')); assert.ok((await read('sitemap.xml')).includes(`<loc>${HOME}</loc>`)); const lost = await read('404.html'); assert.ok(lost.includes('href="/"')); assert.ok(lost.includes('noindex'));
});
at('without JavaScript, the name, projects and contact links can still be read', 390, 844, { js: false }, async p => {
  const seen = (await p.cdp('Runtime.evaluate', { expression: 'document.body.innerText', returnByValue: true })).result.value;
  for (const t of [C.name, C.contact.email, ...C.projects.map(p => p.title), ...C.about.ingredients]) assert.ok(seen.includes(t), t);
  for (const l of [...C.projects.map(p => p.link), ...C.contact.links.map(l => l.url)]) assert.ok(html.includes(`href="${l}"`), l);
});

// Weight
test('the poster preview is light and the originals are kept', async () => {
  const size = await there(C.projects[0].image); assert.ok(size && size <= 260e3, `${size} bytes`); assert.equal(await there('work/balancing-on-rebar-poster.jpg'), 667241); assert.equal(await there('work/balancing-on-rebar-poster.pdf'), 10009283);
});
at('all pictures and links to files on this site exist', 1440, 800, {}, async p => assert.deepEqual(await p.run(async files => { const bad = []; for (const f of files) if (f && !/^https?:/.test(f) && !(await fetch(f)).ok) bad.push(f); return bad; }, C.projects.flatMap(p => [p.image, p.link, ...p.images.map(i => i.src), ...p.documents.map(d => d.url)])), []));
