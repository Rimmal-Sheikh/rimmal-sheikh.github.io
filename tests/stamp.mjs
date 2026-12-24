// Puts each file's version in the links to it, so browsers never mix old and new files. Run it last, before publishing:
//   node tests/stamp.mjs
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
for (const page of ['index.html', '404.html']) {
  const file = path.join(root, page), before = await readFile(file, 'utf8'); let html = before;
  for (const [all, start, name] of before.matchAll(/((?:src|href)="\/?)((?:src\/)?[\w-]+\.(?:js|css))(?:\?v=\w+)?"/g)) html = html.replace(all, `${start}${name}?v=${createHash('sha256').update(await readFile(path.join(root, name))).digest('hex').slice(0, 8)}"`);
  if (html !== before) await writeFile(file, html); console.log(page, html === before ? 'was up to date' : 'updated');
}
