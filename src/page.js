// Fills the page from content.js and paints the artwork into it.
(function (SB) {
  const C = SB.CONTENT, $ = s => document.querySelector(s), P = SB.PAL;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const paint = (cv, name, stands) => {
    const [w, h, draw] = SB.ART[name], g = cv.getContext('2d');
    cv.width = Math.ceil(w * SB.RES); cv.height = Math.ceil(h * SB.RES); g.scale(SB.RES, SB.RES); draw(g, stands);
  };

  // Small pieces made from the kitchen's own artwork
  Object.assign(SB.ART, {
    contentsTitle: [Math.ceil(SB.letterWidth('contents', 50)) + 60, 110, c => SB.letter(c, 'contents', 30, 82, 50, 930, 6)],
    envelope: [200, 150, c => SB.things.letter(c, 100, 132, 1, 64)], bow: [190, 130, c => SB.bow(c, 95, 46, 1, 44, P.aqua)]
  });

  // Text
  $('#name').textContent = C.name; const bow = el('canvas'); bow.dataset.art = 'bow'; bow.setAttribute('aria-hidden', 'true'); $('#tagline').append(bow, el('span', '', C.tagline));
  if (!SB.canLetter(C.name.toLowerCase())) $('#name').classList.add('shown'); // letters we cannot draw by hand
  C.about.from.forEach(t => $('#from').append(el('span', '', t), ' '));
  C.about.ingredients.forEach(t => $('#ingredients').append(el('li', '', t)));
  C.about.method.forEach(t => $('#method').append(el('p', '', t)));
  $('#note').textContent = C.contact.note; const mail = $('#email'); mail.textContent = C.contact.email; mail.href = 'mailto:' + C.contact.email;
  C.contact.links.forEach(l => { const li = el('li'), a = el('a', '', l.label); a.href = l.url; li.append(a); $('#links').append(li); });
  $('#copy').addEventListener('click', async () => {
    const b = $('#copy'); clearTimeout(b.wait);
    try { await navigator.clipboard.writeText(C.contact.email); b.textContent = 'Copied!'; } catch { getSelection().selectAllChildren(mail); b.textContent = 'Selected, now copy'; }
    b.wait = setTimeout(() => { b.textContent = 'Copy email'; }, 2500);
  });

  // The résumé letter. Without a file, nothing points to it.
  const letter = $('#letter'), file = C.resume.file;
  if (file) { const li = el('li'), a = el('a', '', 'Résumé'); a.dataset.resume = ''; li.append(a); $('#links').append(li); $('#envelope').hidden = false; }
  $('#letter-note').textContent = C.resume.note; $('#read').href = $('#download').href = file;
  $('#letter-close').addEventListener('click', () => letter.close());
  letter.addEventListener('click', e => { if (e.target === letter) letter.close(); }); letter.addEventListener('close', () => document.body.classList.remove('reading'));

  // The contents page, numbered like a book
  const row = (list, name, note, page, url) => { const li = el('li'), a = el('a', '', name); if (url) a.href = url; else a.dataset.resume = ''; li.append(a); if (note) li.append(el('small', '', note)); li.append(el('i'), el('span', '', page)); $(list).append(li); return a; };
  let leafs = 0, back = null; // back: the contents line or postcard something was opened from, and how far down the page that was
  C.projects.forEach((p, i) => row('#index-work', p.title, p.subtitle, ++leafs, '#project-' + p.id).addEventListener('click', e => { e.preventDefault(); enter(address(i), () => open(i), e.currentTarget); }));
  row('#index-world', 'Postcards', 'rivers, air, trees and medals', ++leafs, '#postcards');
  row('#index-about', 'A small recipe', 'who I am', ++leafs, '#about'); if (file) row('#index-about', 'Résumé', 'one letter, folded', ++leafs);
  leafs++; row('#index-contact', 'Email', '', leafs, mail.href); C.contact.links.forEach(l => row('#index-contact', l.label, '', leafs, l.url));
  document.querySelectorAll('[data-resume]').forEach(a => { a.href = file; a.addEventListener('click', e => { e.preventDefault(); letter.showModal(); document.body.classList.add('reading'); }); });

  // Gallery and project pages
  const dlg = $('#book'), inside = $('.inside'); let at = 0;
  const show = i => {
    at = (i + C.projects.length) % C.projects.length; const p = C.projects[at], art = $('#book-art'); art.textContent = '';
    const picture = () => { const cv = el('canvas'); cv.setAttribute('aria-hidden', 'true'); paint(cv, 'pic-' + p.picture); return cv; };
    if (p.image) { const im = el('img'); im.alt = p.imageAlt || p.title; im.onerror = () => im.replaceWith(picture()); im.src = p.image; art.append(im); } else art.append(picture());
    $('#book-title').textContent = p.title; $('#book-meta').textContent = p.subtitle + ', ' + p.year; $('#book-story').textContent = p.story;
    const a = $('#book-link'); a.hidden = !p.link; $('#closer').hidden = !hasStory(p); if (p.link) { a.href = p.link; a.textContent = p.linkText || 'See the project'; a.append(el('span', 'sr', ' (opens in a new tab)')); }
    $('#book-count').textContent = 'Page ' + (at + 1) + ' of ' + C.projects.length; inside.scrollTop = 0;
  };
  // The second page: a project's full story. Anything not written yet is left out.
  const SECTIONS = [['problem', 'The problem'], ['design', 'How it works'], ['process', 'The process'], ['decisions', 'Why it\u2019s made this way'], ['challenges', 'The tricky parts'], ['results', 'How it did'], ['limitations', 'What it can\u2019t do yet'], ['learned', 'What I learned'], ['nextSteps', 'What\u2019s next']];
  const FACTS = [['users', 'Made for'], ['team', 'Team'], ['myRole', 'My part'], ['date', 'When'], ['category', 'Kind of work'], ['status', 'Where it is now'], ['technologies', 'Made with']];
  const hasStory = p => SECTIONS.some(([f]) => p[f]);
  const away = (label, url) => { const a = el('a', '', label); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.append(el('span', 'sr', ' (opens in a new tab)')); return a; };
  const tell = p => {
    const box = $('#story'); box.textContent = '';
    const title = el('h2', '', p.title); title.tabIndex = -1;
    const facts = el('dl', 'facts'), body = el('div', 'body'), columns = el('div', 'columns');
    FACTS.forEach(([f, name]) => { const v = Array.isArray(p[f]) ? p[f].join(', ') : p[f]; if (v) { const d = el('div'); d.append(el('dt', '', name), el('dd', '', v)); facts.append(d); } });
    const figures = el('div', 'figures');
    p.images.forEach(m => { const f = el('figure', m.wide ? 'wide' : ''), im = el('img'); im.alt = m.alt; im.src = m.src; f.append(im); if (m.caption) f.append(el('figcaption', '', m.caption)); figures.append(f); });
    let shown = !p.images.length;
    SECTIONS.forEach(([f, name]) => {
      if (!p[f]) return; const sec = el('section'); sec.append(el('h3', '', name)); p[f].split('\n\n').forEach(t => sec.append(el('p', '', t)));
      if (f === 'results' && p.criteria.length) {
        const t = el('table'), hr = el('tr'), tb = el('tbody'), th = el('thead'); ['Goal', 'Target', 'Result'].forEach(n => { const h = el('th', '', n); h.scope = 'col'; hr.append(h); }); th.append(hr);
        p.criteria.forEach(c => { const r = el('tr'), h = el('th', '', c.goal); h.scope = 'row'; r.append(h, el('td', '', c.target), el('td', c.result === 'Met' ? '' : 'no', c.result)); tb.append(r); }); t.append(th, tb); sec.append(t);
      }
      body.append(sec); if (!shown && (f === 'design' || !p.design)) { body.append(figures); shown = true; }
    });
    const more = [...p.documents, ...p.links]; if (more.length) { const sec = el('section'), ul = el('ul', 'more'); more.forEach(m => { const li = el('li'); li.append(away(m.label, m.url)); ul.append(li); }); sec.append(el('h3', '', 'More to see'), ul); body.append(sec); }
    if (facts.childElementCount) columns.append(facts); else columns.classList.add('single'); columns.append(body); box.append(el('p', 'count', 'A closer look'), title, columns);
  };
  // On a small screen, and always on the second page, the words scroll inside the paper and the buttons stay below them.
  const tight = matchMedia('(max-width:720px),(max-height:690px)');
  const arrange = () => { const on = tight.matches || dlg.classList.contains('closer'); dlg.classList.toggle('tight', on); (on ? $('.spread') : $('.text')).append($('.turn')); if (on) inside.tabIndex = 0; else inside.removeAttribute('tabindex'); };
  const look = closer => { if (closer) tell(C.projects[at]); dlg.classList.toggle('closer', closer); $('#story').hidden = $('#turn-back').hidden = !closer; $('#book-art').hidden = $('.text').hidden = closer; arrange(); inside.scrollTop = dlg.scrollTop = 0; };
  arrange(); tight.addEventListener('change', arrange);
  $('#closer').addEventListener('click', () => { look(true); $('#story h2').focus({ preventScroll: true }); });
  $('#turn-back').addEventListener('click', () => { look(false); $('#closer').focus(); });

  const frames = [];
  C.projects.forEach((p, i) => {
    if (!p.place) return; // no frame on the wall, but Previous and Next still reach it
    const li = el('li'), b = el('button', 'picture'), cv = el('canvas'), t = el('span', 'label'); b.type = 'button'; frames[i] = b;
    cv.dataset.art = 'pic-' + p.picture; cv.setAttribute('aria-hidden', 'true'); t.dataset.paper = 'label';
    t.append(el('strong', '', p.title), el('small', '', p.subtitle)); b.append(cv, t); li.dataset.place = p.place; if (p.place === 'shelf') { b.classList.add('stands'); cv.dataset.stands = 1; } li.append(b); $('#gallery').append(li);
    b.addEventListener('click', () => enter(address(i), () => open(i)));
  });

  // Opening something gives it an address; closing it goes back a step, which can take the browser a moment.
  // A press during that moment waits its turn. One made before the step back has begun takes the closing one's place.
  let leaving = false, waiting = null;
  const enter = (to, show, link) => {
    const go = () => { back = link ? { link, y: scrollY } : null; if (asked() === null && askedCard() === null) history.pushState({ fromWall: true }, '', to); else history.replaceState(history.state, '', to); show(); };
    if (leaving) waiting = go; else go();
  };
  const leave = () => { leaving = true; history.back(); };
  addEventListener('popstate', () => { leaving = false; follow(); const go = waiting; waiting = null; if (go) go(); });

  // Every project has its own address, #project-<id>. Back closes it, and a shared link opens it.
  const siteTitle = document.title, address = i => '#project-' + C.projects[i].id;
  const asked = () => { const m = location.hash.match(/^#project-(.*)$/); return m ? C.projects.findIndex(p => p.id === m[1]) : null; }; // null: not a project address. -1: no such project
  const open = i => { show(i); look(false); if (!dlg.open) dlg.showModal(); inside.scrollTop = dlg.scrollTop = 0; document.body.classList.add('reading'); document.title = C.projects[at].title + ' | ' + C.name; };
  const turnTo = i => { open((i + C.projects.length) % C.projects.length); history.replaceState(history.state, '', address(at)); };
  const follow = () => { const i = asked(); followCard(); if (i === null) { turnBook(); if (dlg.open) dlg.close(); if (back) { const { link, y } = back; back = null; requestAnimationFrame(() => requestAnimationFrame(() => { scrollTo({ top: y, behavior: 'instant' }); link.focus({ preventScroll: true }); })); } } else if (i < 0) history.replaceState(null, '', '#work'); else open(i); };
  $('#prev').addEventListener('click', () => turnTo(at - 1)); $('#next').addEventListener('click', () => turnTo(at + 1));
  $('#close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => {
    if (dlg.open || post.open) return; // something else has opened since
    document.body.classList.remove('reading'); document.title = siteTitle; if (asked() === null) return; // closed by Back
    if (history.state && history.state.fromWall) leave();
    else { history.replaceState(null, '', '#work'); if (frames[at]) frames[at].focus({ preventScroll: true }); } // came by a shared link
  });
  // The recipe book opens at the recipe, or at the contents when the address asks for them.
  let kitchen; const turnBook = () => { if (kitchen) kitchen.turn(location.hash === '#contents'); };
  document.querySelectorAll('a[href="#contents"], .index a[href="#about"]').forEach(a => a.addEventListener('click', () => setTimeout(() => { turnBook(); $(a.hash === '#contents' ? '#index-title' : '#first h2').focus({ preventScroll: true }); })));

  // Postcards. Each has its own address, #postcard-<id>, and works like a project: Back closes it.
  const post = $('#postcard'), posts = C.postcards; let up = 0;
  posts.forEach((c, i) => {
    const li = el('li'), b = el('button'), cv = el('canvas'), t = el('span', 'label', c.title); b.type = 'button'; [cv.width, cv.height] = SB.ART['card-' + c.picture]; cv.setAttribute('aria-hidden', 'true'); t.dataset.paper = 'label'; b.append(cv, t); li.append(b); $('#cards ul').append(li);
    b.addEventListener('click', () => enter(cardAddress(i), () => openCard(i), b));
  });
  const cardAddress = i => '#postcard-' + posts[i].id, askedCard = () => { const m = location.hash.match(/^#postcard-(.*)$/); return m ? posts.findIndex(c => c.id === m[1]) : null; };
  const flip = toBack => { $('#postcard-back').hidden = !toBack; $('#postcard-front').hidden = toBack; $('.message').scrollTop = 0; if ($('.message').scrollHeight > $('.message').clientHeight) $('.message').tabIndex = 0; else $('.message').removeAttribute('tabindex'); };
  const openCard = i => {
    up = i; const c = posts[i], front = $('#postcard-front'), sent = $('.sent'), words = $('.words'); post.querySelector('.count').textContent = 'Postcard ' + (i + 1) + ' of ' + posts.length;
    $('#postcard-title').textContent = c.title; words.textContent = sent.textContent = ''; c.text.split('\n\n').forEach(t => words.append(el('p', '', t)));
    [['Sent from', c.place], ['When', c.when], ['With', c.with]].forEach(([k, v]) => { if (v) { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); sent.append(d); } });
    paint(front, 'card-' + c.picture); front.setAttribute('aria-label', c.alt);
    if (!post.open) post.showModal(); flip(true); document.body.classList.add('reading'); document.title = c.title + ' | ' + C.name;
  };
  const followCard = () => { const i = askedCard(); if (i === null) { if (post.open) post.close(); } else if (i < 0) history.replaceState(null, '', '#postcards'); else openCard(i); };
  $('#postcard-flip').addEventListener('click', () => flip($('#postcard-back').hidden));
  $('#postcard-next').addEventListener('click', () => { openCard((up + 1) % posts.length); history.replaceState(history.state, '', cardAddress(up)); });
  $('#postcard-close').addEventListener('click', () => post.close()); post.addEventListener('click', e => { if (e.target === post) post.close(); });
  post.addEventListener('close', () => {
    if (dlg.open || post.open) return;
    document.body.classList.remove('reading'); document.title = siteTitle; if (askedCard() === null) return;
    if (history.state && history.state.fromWall) leave(); else { history.replaceState(null, '', '#postcards'); $('#cards li:nth-child(' + (up + 1) + ') button').focus({ preventScroll: true }); }
  });
  // Their pictures are painted one at a time once the kitchen is up, so they never hold it back. Then the pile is made from them.
  const pictures = [...document.querySelectorAll('#cards li canvas')], brush = i => {
    if (i < pictures.length) { paint(pictures[i], 'card-' + posts[i].picture); return setTimeout(brush, 80, i + 1); }
    SB.pile($('#pile canvas'), Object.fromEntries(posts.map((c, k) => [c.picture, pictures[k]]))); $('#pile').classList.add('ready');
  };
  setTimeout(brush, /^#postcard/.test(location.hash) ? 0 : 900, 0);

  // Art
  document.querySelectorAll('canvas[data-art]').forEach(cv => paint(cv, cv.dataset.art, cv.dataset.stands));

  // Paper panels are painted to fit their text, and repainted when that size changes.
  const panel = (box, kind) => {
    const w = box.clientWidth, h = box.clientHeight, m = 12; if (!w || !h) return;
    let cv = box.querySelector(':scope > canvas.sheet'); if (!cv) { cv = el('canvas', 'sheet'); cv.setAttribute('aria-hidden', 'true'); box.prepend(cv); }
    if (cv.dataset.size === w + 'x' + h) return; cv.dataset.size = w + 'x' + h;
    cv.width = (w + m * 2) * SB.RES; cv.height = (h + m * 2) * SB.RES; cv.style.width = w + m * 2 + 'px'; cv.style.height = h + m * 2 + 'px';
    const g = cv.getContext('2d'), sd = 60 + (w * 7 + h * 3) % 500; g.scale(SB.RES, SB.RES); g.translate(m, m);
    const k = (x, y) => [[x, y], [x, y], [x, y]], rect = i => SB.curve([...k(i, i + 1), ...k(w - i + 1, i), ...k(w - i, h - i), ...k(i - 1, h - i - 1)], true);
    const big = kind === 'card' || kind === 'book';
    SB.wash(g, rect(0), { color: kind === 'tag' ? P.pink : P.paper, seed: sd, cover: SB.shade(P.paper, .5), strength: kind === 'tag' ? .6 : .45, blooms: big ? 6 : 1, shift: [0, 0] });
    SB.ink(g, rect(0), { w: big ? 4 : 2.8, seed: sd + 1, closed: true, amp: 1.4 });
    if (big) { SB.ink(g, rect(13), { w: 1.6, seed: sd + 2, closed: true, amp: 1.2 }); [[13, 13, .78], [w - 13, 13, 2.36], [w - 13, h - 13, 3.93], [13, h - 13, 5.5]].forEach((q, i) => { SB.leaf(g, q[0], q[1], q[2] - .55, 30, sd + 10 + i); SB.leaf(g, q[0], q[1], q[2] + .55, 30, sd + 20 + i); SB.rose(g, q[0], q[1], 16, sd + 30 + i); }); }
  };
  const ro = new ResizeObserver(es => es.forEach(e => panel(e.target, e.target.dataset.paper)));
  document.querySelectorAll('[data-paper]').forEach(b => ro.observe(b, { box: 'border-box' })); // padding changes count too
  kitchen = SB.walk($); turnBook();
  if (askedCard() !== null) { if (performance.getEntriesByType('navigation')[0]?.type !== 'reload') $('#postcards').scrollIntoView({ behavior: 'instant' }); follow(); }
  if (asked() !== null) { if (performance.getEntriesByType('navigation')[0]?.type !== 'reload') $('#work').scrollIntoView({ behavior: 'instant' }); follow(); }
})(window.SB);
