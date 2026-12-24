// How long the page takes to appear, on this computer and on one six times slower.
//   node tests/speed.mjs [site folder]
import { open } from './browser.mjs';
const site = await open(process.argv[2] || '.');
for (const [w, h, dpr, slow] of [[1440, 800, 2, 1], [390, 844, 2, 1], [390, 844, 2, 6]]) {
  const runs = [];
  for (let i = 0; i < 4; i++) {
    const p = await site.page(w, h, { dpr, slow, settle: slow > 1 ? 9000 : 3500 });
    runs.push(await p.run(async () => { const l = await new Promise(r => { const a = []; new PerformanceObserver(e => a.push(...e.getEntries())).observe({ type: 'longtask', buffered: true }); setTimeout(() => r(a), 200); }); const n = performance.getEntriesByType('navigation')[0]; return [performance.getEntriesByName('first-contentful-paint')[0]?.startTime, n.loadEventEnd, Math.max(0, ...l.map(e => e.duration)), l.reduce((s, e) => s + e.duration, 0)].map(Math.round); })); await p.close();
  }
  const mid = i => runs.map(r => r[i]).sort((a, b) => a - b)[1];
  console.log(`${w}x${h}${slow > 1 ? ' slow device' : ''}: first text ${mid(0)} ms, loaded ${mid(1)} ms, longest freeze ${mid(2)} ms, all freezes ${mid(3)} ms`);
}
await site.close();
