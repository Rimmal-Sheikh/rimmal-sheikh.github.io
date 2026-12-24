// Scrolling walks a camera around the kitchen: the whole room, the gallery wall, the recipe book, the phone.
// Distances below are in screens scrolled.
(function (SB) {
  const STOPS = { top: 0, work: 1.3, about: 3.4, contact: 5.1 }, END = 5.1;
  const ease = (t, a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;

  SB.walk = function ($) {
    const walk = $('#walk'), wall = $('#wall'), book = $('#recipe'), leaf = $('#leaf'), card = $('#card'), frames = [...document.querySelectorAll('#gallery li')], calm = matchMedia('(prefers-reduced-motion: reduce)');
    const left = $('#left'), right = $('#right'), first = $('#first');
    let v, w, h, cams, page, narrow, live, at = -1;
    walk.style.height = (END + 1) * 100 + 'svh';
    Object.keys(STOPS).forEach(id => { const s = document.getElementById(id); if (s) s.style.top = STOPS[id] * 100 + 'svh'; });

    // A camera that puts world point (x, y) at screen point (sx, sy), kept inside the room.
    const aim = (k, x, y, sx, sy) => { k = Math.max(k, cams ? cams.room.k : 0); return { k, x: Math.min(v.W - w / k, Math.max(0, x - sx / k)), y: Math.min(v.H - h / k, Math.max(0, y - sy / k)) }; };
    // Between two cameras: zoom evenly, and move in step with the zoom.
    const between = (a, b, u) => {
      const k = a.k * Math.pow(b.k / a.k, u), s = Math.abs(a.k / b.k - 1) < .02 ? u : (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k);
      const cx = mix(a.x + w / 2 / a.k, b.x + w / 2 / b.k, s), cy = mix(a.y + h / 2 / a.k, b.y + h / 2 / b.k, s); return { k, x: cx - w / 2 / k, y: cy - h / 2 / k };
    };

    function fit(view, cw, ch) {
      v = view; w = cw; h = ch; cams = null;
      const q = v.wall, [x0, y0, x1, y1] = q.rect, top = 58, k0 = Math.max(w / v.W, h / v.H);
      cams = { room: { k: k0, x: (v.W - w / k0) / 2, y: v.H - h / k0 } };
      const kg = Math.max(k0 * 1.15, Math.min(w / (x1 - x0), (h - top - 8) / (y1 - y0)), Math.min(150 / q.f, w / (x1 - x0))), cx = (x0 + x1) / 2, tall = (y1 - y0) * kg > h - top;
      cams.wall = tall ? aim(kg, cx, y0, w / 2, top) : aim(kg, cx, (y0 + y1) / 2, w / 2, (h + top) / 2);
      cams.low = tall ? aim(kg, cx, y1, w / 2, h - 8) : cams.wall;
      cams.book = aim(kg * 1.5, q.book[0] + q.book[2] * .4, q.book[1] - q.book[2] / 2, w / 2, h / 2);
      const wide = w >= 760 && w > h, px = v.dx + 372, py = v.dy + 752;
      const kp = Math.min(w * .5 / 330, h * .76 / 300);
      cams.phone = wide ? aim(kp, px, py, w * .29, Math.min(h * .47, 162 * kp + 45)) // keeps the baker's face out of the crop
         : aim(Math.min(w * .82 / 330, h * .4 / 290), px, py, w * .5, h * .7);

      // frames, sized for the gallery view
      const put = (li, x, y, f, base) => { li.style.cssText = `left:${(x - f / 2) * kg}px;top:${(y - f / 420 * base) * kg}px;width:${f * kg}px`; };
      frames.forEach(li => { const p = li.dataset.place; p === 'shelf' ? put(li, ...q.stand, 432) : put(li, ...q.hang[p.slice(-1) - 1], q.f, 20); }); // wall-1 to wall-4
      wall.dataset.size = Math.round(q.f * kg) < 190 ? 'small' : '';
      cams.kg = kg;

      // the recipe book: two pages on a wide screen, one on a phone
      narrow = w < 760; page = { w: narrow ? Math.min(w - 40, 420) : Math.min(450, w * .43) };
      (narrow ? right : left).prepend(first);
      book.classList.toggle('one', narrow); [left, right].forEach(p => { p.style.height = ''; }); book.style.width = page.w + 'px';
      page.h = Math.max(narrow ? 0 : left.offsetHeight, right.offsetHeight, page.w * 1.12); [left, right].forEach(p => { p.style.height = page.h + 'px'; }); book.style.height = page.h + 'px';
      at = -1; move();
      const spot = (c, kinds) => ({ x: c.x, y: c.y, w: w / c.k, h: h / c.k, k: c.k, kinds });
      live && live.sharpen(tall ? [spot(cams.wall, ['back']), spot(cams.low, ['back']), spot(cams.phone, ['back', 'front'])] : [spot(cams.wall, ['back']), spot(cams.phone, ['back', 'front'])]);
    }

    function move() {
      if (!v || !live) return;
      let t = Math.max(0, -walk.getBoundingClientRect().top / h);
      if (calm.matches) t = t < .65 ? 0 : t < 2.4 ? (cams.low === cams.wall || t < 1.75 ? 1.3 : 2) : t < 4.3 ? 3.4 + (t > 3.7 ? .5 : 0) : END; // cut between stops instead of gliding
      t = Math.min(END, t); if (t === at) return; at = t;
      const c = t < 1.2 ? between(cams.room, cams.wall, ease(t, .08, 1.2)) : t < 2.1 ? between(cams.wall, cams.low, ease(t, 1.4, 2)) : t < 4.1 ? between(cams.low, cams.book, ease(t, 2.1, 2.9)) : between(cams.book, cams.phone, ease(t, 4.1, 4.95));
      c.close = t > 4.6; live.look(c);
      const r = c.k / cams.kg; wall.style.transform = `translate(${-c.x * c.k}px,${-c.y * c.k}px) scale(${r})`;
      const near = ease(t, .7, 1.15); wall.style.setProperty('--near', near); if (near > .5) wall.classList.add('arrive');
      // the book rises off its shelf, opens, and goes back
      const up = ease(t, 2.2, 3) * (1 - ease(t, 4, 4.6)), open = ease(t, 2.65, 3.3) * (1 - ease(t, 3.95, 4.35)), b = v.wall.book, s0 = b[2] * c.k / page.h;
      const room = h - 24 - page.h, y1 = room >= 60 ? 40 + room / 2 - 12 : mix(66, Math.min(66, h - 14 - page.h), ease(t, 3.4, 3.95)), s = mix(s0, 1, up);
      const x1 = narrow ? (w - page.w) / 2 : w / 2 - page.w / 2 * (1 - open), x = mix((b[0] - c.x) * c.k, x1, up), y = mix((b[1] - c.y) * c.k - page.h * s0, y1, up);
      book.style.transform = `translate(${x}px,${y}px) scale(${s})`; leaf.style.transform = `perspective(2200px) rotateY(${-180 * open}deg)`;
      $('#veil').style.opacity = open * .5; book.classList.toggle('open', open > .5);
      $('#motion').classList.toggle('margin', narrow && open > .1 && y1 + page.h > h - 80); // on a small screen Pause moves into the page's margin, off the words
      const say = ease(t, 4.6, 4.95); card.style.opacity = say; card.style.translate = `0 ${(1 - say) * 30}px`; card.classList.toggle('on', say > .5);
      $('#hint').style.opacity = 1 - ease(t, .05, .35);
      $('nav').style.setProperty('--garland', 92 * cams.room.k * (1 - ease(t, .1, .8)) + 'px');
    }

    live = SB.live = SB.play($('#scene'), $('#motion'), fit);
    if (v) fit(v, w, h);
    let wait = 0; addEventListener('scroll', () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; move(); }); }, { passive: true });
    calm.addEventListener('change', () => { at = -1; move(); });
    // Tabbing to something brings the camera to it.
    const visit = (box, stop, a, b) => box.addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && (at < a || at > b)) scrollTo({ top: STOPS[stop] * h, behavior: 'instant' }); });
    const cover = $('.cover'); visit(wall, 'work', 1, 2.2); visit(cover, 'work', 1, 2.2); visit(card, 'contact', 4.9, 9);
    // Opening the book hides its cover, so the keyboard moves on to the page inside.
    cover.addEventListener('click', () => setTimeout(() => first.querySelector('h2').focus({ preventScroll: true })));
  };
})(window.SB);
