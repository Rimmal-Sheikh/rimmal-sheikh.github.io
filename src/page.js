// Fills the page from content.js and paints the artwork into it.
(function (SB) {
  const C = SB.CONTENT, $ = s => document.querySelector(s), P = SB.PAL;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const paint = (cv, name) => {
    const [w, h, draw] = SB.ART[name], g = cv.getContext('2d');
    cv.width = Math.ceil(w * SB.RES); cv.height = Math.ceil(h * SB.RES); g.scale(SB.RES, SB.RES); draw(g);
  };

  // Text
  document.title = C.name + ' | Portfolio';
  $('#name').textContent = C.name; $('#tagline').textContent = C.tagline;
  if (!SB.canLetter(C.name.toLowerCase())) $('#name').classList.add('shown'); // letters we cannot draw by hand
  C.about.ingredients.forEach(t => $('#ingredients').append(el('li', '', t)));
  C.about.method.forEach(t => $('#method').append(el('p', '', t)));
  const mail = $('#email'); mail.textContent = C.contact.email; mail.href = 'mailto:' + C.contact.email;
  C.contact.links.forEach(l => { const li = el('li'), a = el('a', '', l.label); a.href = l.url; li.append(a); $('#links').append(li); });

  // Gallery and project pages
  const dlg = $('#book'); let at = 0;
  const show = i => {
    at = (i + C.projects.length) % C.projects.length; const p = C.projects[at], art = $('#book-art'); art.textContent = '';
    const picture = () => { const cv = el('canvas'); cv.setAttribute('aria-hidden', 'true'); paint(cv, 'pic-' + p.picture); return cv; };
    if (p.image) { const im = el('img'); im.alt = p.imageAlt || p.title; im.onerror = () => im.replaceWith(picture()); im.src = p.image; art.append(im); } else art.append(picture());
    $('#book-title').textContent = p.title; $('#book-meta').textContent = p.role + ', ' + p.year; $('#book-story').textContent = p.story;
    const a = $('#book-link'); a.hidden = !p.link; if (p.link) { a.href = p.link; a.textContent = p.linkText || 'See the project'; a.append(el('span', 'sr', ' (opens in a new tab)')); }
    $('#book-count').textContent = 'Page ' + (at + 1) + ' of ' + C.projects.length;
  };
  C.projects.forEach((p, i) => {
    const li = el('li'), b = el('button', 'picture'), cv = el('canvas'), t = el('span', 'label'); b.type = 'button';
    cv.dataset.art = 'pic-' + p.picture; cv.setAttribute('aria-hidden', 'true'); t.dataset.paper = 'label';
    t.append(el('strong', '', p.title), el('small', '', p.role)); b.append(cv, t); li.append(b); $('#gallery').append(li);
    b.addEventListener('click', () => { show(i); dlg.showModal(); });
  });
  $('#close').addEventListener('click', () => dlg.close());
  $('#prev').addEventListener('click', () => show(at - 1)); $('#next').addEventListener('click', () => show(at + 1));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  // Art
  const root = document.documentElement.style;
  ['boards', 'roses', 'swirls'].forEach(k => root.setProperty('--' + k, SB.tile(k)));
  document.querySelectorAll('canvas[data-art]').forEach(cv => paint(cv, cv.dataset.art));

  // Paper panels are painted to fit their text, and repainted when that size changes.
  const panel = (box, kind) => {
    const w = box.clientWidth, h = box.clientHeight, m = 12; if (!w || !h) return;
    let cv = box.querySelector(':scope > canvas.sheet'); if (!cv) { cv = el('canvas', 'sheet'); cv.setAttribute('aria-hidden', 'true'); box.prepend(cv); }
    if (cv.dataset.size === w + 'x' + h) return; cv.dataset.size = w + 'x' + h;
    cv.width = (w + m * 2) * SB.RES; cv.height = (h + m * 2) * SB.RES; cv.style.width = w + m * 2 + 'px'; cv.style.height = h + m * 2 + 'px';
    const g = cv.getContext('2d'), sd = 60 + (w * 7 + h * 3) % 500; g.scale(SB.RES, SB.RES); g.translate(m, m);
    const k = (x, y) => [[x, y], [x, y], [x, y]], rect = i => SB.curve([...k(i, i + 1), ...k(w - i + 1, i), ...k(w - i, h - i), ...k(i - 1, h - i - 1)], true);
    if (kind === 'frame') { // gilt picture frame with roses at the corners
      SB.wash(g, rect(0), { color: P.gold, to: SB.darker(P.gold), dir: [.6, .8], seed: sd, cover: true, blooms: 7, shift: [0, 0] });
      SB.ink(g, rect(0), { w: 4.4, seed: sd + 1, closed: true }); SB.ink(g, rect(8), { w: 1.5, seed: sd + 2, closed: true }); SB.ink(g, rect(20), { w: 3.6, seed: sd + 3, closed: true });
      [[11, 11, .78], [w - 11, 11, 2.36], [w - 11, h - 11, 3.93], [11, h - 11, 5.5]].forEach((q, i) => { SB.leaf(g, q[0], q[1], q[2] - .6, 36, sd + 10 + i); SB.leaf(g, q[0], q[1], q[2] + .6, 36, sd + 20 + i); SB.rose(g, q[0], q[1], 21, sd + 30 + i); });
      return;
    }
    const big = kind === 'card' || kind === 'book';
    SB.wash(g, rect(0), { color: kind === 'tag' ? P.pink : P.paper, seed: sd, cover: SB.shade(P.paper, .5), strength: kind === 'tag' ? .6 : .45, blooms: big ? 6 : 1, shift: [0, 0] });
    SB.ink(g, rect(0), { w: big ? 4 : 2.8, seed: sd + 1, closed: true, amp: 1.4 });
    if (big) { SB.ink(g, rect(13), { w: 1.6, seed: sd + 2, closed: true, amp: 1.2 }); [[13, 13, .78], [w - 13, 13, 2.36], [w - 13, h - 13, 3.93], [13, h - 13, 5.5]].forEach((q, i) => { SB.leaf(g, q[0], q[1], q[2] - .55, 30, sd + 10 + i); SB.leaf(g, q[0], q[1], q[2] + .55, 30, sd + 20 + i); SB.rose(g, q[0], q[1], 16, sd + 30 + i); }); }
  };
  const ro = new ResizeObserver(es => es.forEach(e => panel(e.target, e.target.dataset.paper)));
  document.querySelectorAll('[data-paper]').forEach(b => ro.observe(b));
  SB.live = SB.play($('#scene'), $('#motion'));

  // Pictures swing on their nails, and the phone rings, as each comes into view.
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('arrive'); seen.unobserve(e.target); } }), { threshold: .35 });
  document.querySelectorAll('.picture, .ringing, .pin').forEach((n, i) => { n.style.setProperty('--wait', (i % 3) * 120 + 'ms'); seen.observe(n); });
})(window.SB);
