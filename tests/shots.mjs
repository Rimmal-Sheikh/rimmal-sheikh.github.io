// Pictures of the site for comparing before and after a change. The animation is held on its first frame.
//   node tests/shots.mjs take <site folder> <pictures folder>
//   node tests/shots.mjs compare <before folder> <after folder>
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { open, wait } from './browser.mjs';
const [, , job, a, b, part] = process.argv, SIZES = [[1440, 800, 2], [1920, 1080, 1], [1024, 768, 1], [768, 1024, 1], [844, 390, 2], [430, 932, 2], [390, 844, 2], [320, 568, 2]].filter((_, i) => !part || i % 2 === part - 1); // part: 1 or 2 takes half the sizes, so two can run side by side
if (job === 'take') {
  const site = await open(a); await mkdir(b, { recursive: true });
  for (const [w, h, dpr] of SIZES) { // one at a time: several kitchens at once can run Chrome out of picture memory
    const p = await site.page(w, h, { dpr, settle: 4000 }), save = async name => writeFile(path.join(b, `${w}x${h}-${name}.png`), await p.shot());
    await p.run(() => SB.live.show(0)); await wait(300); await save('1-landing');
    await p.go(1.3); await wait(2500); await save('2-gallery');
    await p.run(() => document.querySelector('.picture').click()); await wait(1200); await save('3-project');
    await p.run(() => document.querySelector('#close').click()); await wait(200);
    await p.go(3.4); await wait(400); await save('4-recipe'); await p.run(() => { const e = document.querySelector('#postcards'); if (e) scrollTo({ top: e.offsetTop, behavior: 'instant' }); }); await wait(600); await save('6-postcards'); await p.run(() => scrollTo({ top: document.querySelector('#contact').offsetTop, behavior: 'instant' })); await wait(400); await save('5-phone');
    if (p.errors.length) console.log(w, h, p.errors);
    await p.close();
  }
  await site.close(); console.log('saved', (await readdir(b)).length);
} else {
  const site = await open('.'), p = await site.page(400, 300, { at: 'robots.txt', settle: 0 });
  for (const f of (await readdir(a)).filter(f => f.endsWith('.png')).sort()) {
    const [x, y] = await Promise.all([a, b].map(async d => (await readFile(path.join(d, f))).toString('base64')));
    const r = await p.run(async (x, y) => {
      const px = async s => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()), c = new OffscreenCanvas(i.width, i.height), g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height); };
      const [m, n] = [await px(x), await px(y)]; if (m.width !== n.width || m.height !== n.height) return 'different size';
      let k = 0, box = [1e9, 1e9, 0, 0]; for (let i = 0; i < m.data.length; i += 4) if (Math.max(Math.abs(m.data[i] - n.data[i]), Math.abs(m.data[i + 1] - n.data[i + 1]), Math.abs(m.data[i + 2] - n.data[i + 2])) > 8) { k++; const q = i / 4, X = q % m.width, Y = (q / m.width) | 0; box = [Math.min(box[0], X), Math.min(box[1], Y), Math.max(box[2], X), Math.max(box[3], Y)]; }
      return k ? (k / (m.width * m.height) * 100).toFixed(3) + '% differs, inside ' + box : 'same';
    }, x, y); console.log(f.padEnd(28), r);
  }
  await site.close();
}
