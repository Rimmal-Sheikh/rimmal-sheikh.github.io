// Scrolling walks a camera around the kitchen: the whole room, the gallery wall, the recipe book, the postcards, the phone.
// Distances below are in screens scrolled.
(function (SB) {
  const STOPS = { top: 0, work: 1.3, about: 3.4, contents: 3.4, postcards: 5.9, contact: 7.6 }, END = 7.6, STAY = 2.5, SOFT = 110, // SOFT: how far the window picture's faded edge overlaps the kitchen
    // STAY: how long the way from the book to the phone waits for the postcards
    READ = 3.4, READ_FOR = .55; // READ: where the open book starts to scroll, and for how long
  const ease = (t, a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;

  SB.walk = function ($) {
    const walk = $('#walk'), wall = $('#wall'), book = $('#recipe'), leaf = $('#leaf'), card = $('#card'), frames = [...document.querySelectorAll('#gallery li')], calm = matchMedia('(prefers-reduced-motion: reduce)');
    const left = $('#left'), right = $('#right'), first = $('#first'), made = $('#made'), label = $('#tagline'), ways = $('#ways'), cards = $('#cards'), pile = $('#pile'), pane = $('#window'), scenery = [$('#scene'), wall], stack = [...document.querySelectorAll('#cards li')];
    let v, w, h, cams, page, narrow, live, seat, at = -1, extra = 0; // extra: more scrolling for a page taller than the screen
    const place = () => { walk.style.height = (END + 1 + extra) * 100 + 'svh'; Object.keys(STOPS).forEach(id => { const s = document.getElementById(id); if (s) s.style.top = (STOPS[id] + (STOPS[id] > READ ? extra : 0)) * 100 + 'svh'; }); }; place();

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
      const ks = Math.min(w / 576, h / 320); cams.sill = aim(ks, 285, v.dy + 372, w / 2, h / 2);
      pane.style.display = v.window ? 'none' : ''; if (!v.window) { const k = Math.min(w / 420, h / 560); seat = { k, x: w / 2 - 254 * k, y: Math.max(h / 2 - 420 * k, 66 - 88 * k) }; paintWindow(); }
      const wide = w >= 760 && w > h, px = v.dx + 372, py = v.dy + 752;
      const kp = Math.min(w * .5 / 330, h * .76 / 300);
      cams.phone = wide ? aim(kp, px, py, w * .29, Math.min(h * .47, 162 * kp + 45)) // keeps the baker's face out of the crop
         : aim(Math.min(w * .82 / 330, h * .4 / 290), px, py, w * .5, h * .7);

      // frames, sized for the gallery view
      const put = (li, x, y, f, base) => { li.style.cssText = `left:${(x - f / 2) * kg}px;top:${(y - f / 420 * base) * kg}px;width:${f * kg}px`; };
      frames.forEach(li => { const p = li.dataset.place; p === 'shelf' ? put(li, ...q.stand, 432) : put(li, ...q.hang[p.slice(-1) - 1], q.f, 20); }); // wall-1 to wall-4
      wall.dataset.size = Math.round(q.f * kg) < 190 ? 'small' : '';
      cams.kg = kg; hang(kg / k0, kg);

      // the recipe book: two pages on a wide screen, one on a phone
      narrow = w < 760; page = { w: narrow ? Math.min(w - 40, 420) : Math.min(450, w * .43) };
      (narrow ? right : left).prepend(first, made); book.classList.toggle('one', narrow); pages(); move();
      const spot = (c, kinds) => ({ x: c.x, y: c.y, w: w / c.k, h: h / c.k, k: c.k, kinds });
      const spots = tall ? [spot(cams.wall, ['back']), spot(cams.low, ['back']), spot(cams.phone, ['back', 'front'])] : [spot(cams.wall, ['back']), spot(cams.phone, ['back', 'front'])]; if (v.window) spots.push(spot(cams.sill, ['back'])); live && live.sharpen(spots);
    }

    // Where the room has no window, the kitchen turns to this one: the same painting, made for this screen in spare moments.
    let job = 0;
    function paintWindow() {
      const mine = ++job, d = Math.min(2, devicePixelRatio || 1), wide = w + SOFT, cv = SB.canvas(wide * d, h * d), g = cv.getContext('2d'), { k, x, y } = seat, x0 = x / k, up = 200, S = SB.scene;
      const inPlace = f => () => { g.save(); g.scale(k * d, k * d); g.translate(x0, y / k); f(); g.restore(); };
      const steps = [() => { g.save(); g.scale(d, d); SB.paper(g, wide, h); g.restore(); }, inPlace(() => { g.translate(-x0, 0); S.corner[0](g, wide / k, up); }), ...S.corner.slice(1).map(f => inPlace(() => f(g))), inPlace(() => S.curtain.draw(g)),
        () => { g.save(); g.globalCompositeOperation = 'multiply'; g.scale(d, d); SB.grain(g, wide, h); g.restore(); }, () => { pane.style.width = wide + 'px'; pane.width = cv.width; pane.height = cv.height; pane.getContext('2d').drawImage(cv, 0, 0); }];
      const next = () => { if (mine !== job || !steps.length) return; steps.shift()(); setTimeout(next, 90); }; setTimeout(next, at > 4 ? 0 : 1500);
    }
    // Lays the postcards between their pile (u = 0) and their places (u = 1).
    function deal(t, k, x, y) {
      let most = 0; stack.forEach((li, i) => {
        const u = ease(t, 5.2 + i * .05, 5.65 + i * .05) * (1 - ease(t, 6.1 + i * .03, 6.4 + i * .03)), [turn, px, py] = SB.PILE.at[SB.CONTENT.postcards[i].picture], r = turn * Math.PI / 180, rest = [-3, 2.4, 2, -2.6][i % 4];
        const cx = x + (px + Math.sin(r) * SB.PILE.h / 2) * k, cy = y + (py - Math.cos(r) * SB.PILE.h / 2) * k, W = li.offsetWidth;
        li.style.translate = `${(cx - li.offsetLeft - W / 2) * (1 - u)}px ${(cy - li.offsetTop - li.offsetHeight / 2) * (1 - u)}px`; li.style.rotate = (turn - rest) * (1 - u) + 'deg'; li.style.scale = mix(SB.PILE.w * 436 / 420 * k / W, 1, u); li.style.setProperty('--out', u); li.style.zIndex = 9 - i; most = Math.max(most, u);
      });
      cards.style.setProperty('--out', most); return most;
    }

    // Measures the two open pages and makes both as tall as the taller one.
    function pages() {
      [left, right].forEach(p => { p.style.height = ''; }); book.style.width = page.w + 'px';
      page.h = Math.max(narrow ? 0 : left.offsetHeight, right.offsetHeight, page.w * 1.12); [left, right].forEach(p => { p.style.height = page.h + 'px'; }); book.style.height = page.h + 'px';
      extra = Math.max(0, (page.h + 80 - h) / h - READ_FOR); place(); at = -1;
    }

    // Hangs the label in the clear space nearest the wreath: on the green wall between the stove and the
    // table, under the shelf when there is no room there, or beside the frames on a phone.
    function hang(up, kg) {
      const a = v.W / v.H, s = v.wall.shelf, k = kg / up, under = s.y + 80 * s.g, m = 10 / k;
      const [x0, y0, x1, y1] = a >= 1.15 ? v.window ? [325, v.dy + 666, v.dx + 212, v.dy + 830] : [322, under, v.dx + 672, v.dy + 615]
        : a >= .62 ? [v.window ? 470 : 24, under, v.dx + 672, v.window ? v.dy + 615 : v.dy + 470] : [v.wall.rect[2] - 6, v.nail.y + 468, v.W - m, v.sy + 232];
      // Two lines if they fit, or one long line where the space is low and wide. Smaller letters only if neither does.
      const css = label.style, wide = (x1 - x0) * kg, fits = () => label.offsetHeight + label.offsetWidth * .03 <= (y1 - y0) * kg;
      for (let px = Math.min(28, Math.max(16, k * 33)); px >= 14.5; px -= .5) { css.fontSize = px * up + 'px'; css.maxWidth = Math.min(wide, 15 * px * up) + 'px'; if (fits()) break; css.maxWidth = wide + 'px'; if (fits()) break; }
      const half = label.offsetWidth / kg / 2 + 3, near = a >= 1.15 && v.window || a < .62 ? (x0 + x1) / 2 : s.x; // centred in its space, or under the shelf
      css.left = Math.min(x1 - half, Math.max(x0 + half, near)) * kg + 'px'; css.top = (y0 + y1) / 2 * kg + 'px';
    }

    function move() {
      if (!v || !live) return;
      let t = Math.max(0, -walk.getBoundingClientRect().top / h);
      if (t > READ) t = t < READ + READ_FOR + extra ? READ + (t - READ) * READ_FOR / (READ_FOR + extra) : t - extra;
      if (calm.matches) t = t < .65 ? 0 : t < 2.4 ? (cams.low === cams.wall || t < 1.75 ? 1.3 : 2) : t < 4.3 ? Math.min(READ + READ_FOR, Math.max(READ, t)) : t < 6.9 ? STOPS.postcards : END; // cut between stops instead of gliding
      t = Math.min(END, t); if (t === at) return; at = t;
      const q = t < 4.1 ? t : Math.max(4.1, t - STAY), turn = v.window ? 0 : ease(t, 4.3, 4.95) * (1 - ease(t, 6.75, 7.4)), side = turn * w; // turn: how far the kitchen has turned to the window, where there is none in the room
      const c = t < 1.2 ? between(cams.room, cams.wall, ease(t, .08, 1.2)) : t < 2.1 ? between(cams.wall, cams.low, ease(t, 1.4, 2)) : t < 4.1 || q <= 4.1 && !v.window ? between(cams.low, cams.book, ease(t, 2.1, 2.9)) : v.window ? t < 5.5 ? between(cams.book, cams.sill, ease(t, 4.2, 4.95)) : between(cams.sill, cams.phone, ease(t, 6.65, 7.45)) : between(cams.book, cams.phone, ease(q, 4.1, 4.95));
      c.close = q > 4.6; live.look(c);
      const r = c.k / cams.kg; wall.style.transform = `translate(${-c.x * c.k}px,${-c.y * c.k}px) scale(${r})`;
      scenery.forEach(e => { e.style.translate = side + 'px'; }); pane.style.translate = side - w + 'px'; pane.style.opacity = Math.min(1, turn * 12); pane.style.visibility = turn ? 'visible' : 'hidden';
      const pk = v.window ? c.k : seat.k, px = v.window ? -c.x * c.k : seat.x + side - w, py = v.window ? (v.dy - c.y) * c.k : seat.y, out = t > 5 && t < 6.75 ? deal(t, pk, px, py) : 0, [bx, by] = SB.PILE.box;
      pile.style.transform = `translate(${px + bx * pk}px,${py + by * pk}px) scale(${pk})`; pile.style.visibility = (v.window || turn) && !out ? 'visible' : 'hidden';
      const near = ease(t, .7, 1.15); wall.style.setProperty('--near', near); if (near > .5) wall.classList.add('arrive');
      // the book rises off its shelf, opens, and goes back
      const up = ease(t, 2.2, 3) * (1 - ease(t, 4, 4.6)), open = ease(t, 2.65, 3.3) * (1 - ease(t, 3.95, 4.35)), b = v.wall.book, s0 = b[2] * c.k / page.h;
      const room = h - 24 - page.h, y1 = room >= 60 ? 40 + room / 2 - 12 : mix(66, Math.min(66, h - 14 - page.h), Math.min(1, Math.max(0, (t - READ) / READ_FOR))), s = mix(s0, 1, up), flat = mix(b[2] * c.k * (v.W / v.H >= 1.15 ? .893 : .8) / page.w, 1, up); // the closed cover keeps its shape however long the pages are
      const x1 = narrow ? (w - page.w) / 2 : w / 2 - page.w / 2 * (1 - open), x = mix((b[0] - c.x) * c.k, x1, up), y = mix((b[1] - c.y) * c.k - page.h * s0, y1, up);
      book.style.transform = `translate(${x + side}px,${y}px) scale(${flat},${s})`; leaf.style.transform = `perspective(2200px) rotateY(${-180 * open}deg)`;
      cards.style.opacity = out ? 1 : 0; book.style.opacity = 1 - out * .72; cards.classList.toggle('on', out > .5);
      $('#veil').style.opacity = Math.max(open * .5, out * .55); book.classList.toggle('open', open > .5);
      $('#motion').classList.toggle('margin', narrow && open > .1 && y1 + page.h > h - 80); // on a small screen Pause moves into the page's margin, off the words
      const say = ease(q, 4.6, 4.95); card.style.opacity = say; card.style.translate = `0 ${(1 - say) * 30}px`; card.classList.toggle('on', say > .5);
      const off = 1 - ease(t, .05, .35); ways.style.opacity = off; ways.style.visibility = off ? '' : 'hidden'; label.style.opacity = 1 - ease(t, .1, .7);
      $('nav').style.setProperty('--garland', 92 * cams.room.k * (1 - ease(t, .1, .8)) + 'px');
    }

    live = SB.live = SB.play($('#scene'), $('#motion'), fit);
    if (v) fit(v, w, h);
    let wait = 0; addEventListener('scroll', () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; move(); }); }, { passive: true });
    calm.addEventListener('change', () => { at = -1; move(); });
    // Tabbing to something brings the camera to it.
    const visit = (box, stop, a, b) => box.addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && (at < a || at > b)) scrollTo({ top: (STOPS[stop] + (STOPS[stop] > READ ? extra : 0)) * h, behavior: 'instant' }); });
    const cover = $('.cover'); visit(wall, 'work', 1, 2.2); visit(cover, 'work', 1, 2.2); visit(cards, 'postcards', 5.8, 6.1); visit(card, 'contact', 7.4, 9);
    // Opening the book hides its cover, so the keyboard moves on to the page inside.
    cover.addEventListener('click', () => setTimeout(() => first.querySelector('h2').focus({ preventScroll: true })));
    // Turns the open book to its contents, or back to the recipe.
    return { turn: on => { if (book.classList.contains('listing') === on) return; book.classList.toggle('listing', on); if (v) { pages(); move(); } } };
  };
})(window.SB);
