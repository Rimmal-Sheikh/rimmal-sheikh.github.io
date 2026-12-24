// The animation: 72 frames at 12 per second. Everything is painted once, then only moved.
(function (SB) {
  const FRAMES = 72, FPS = 12, TAU = Math.PI * 2;

  // Value at frame f through [frame, value] keys, easing between them.
  function key(f, ks) {
    for (let i = 1; i < ks.length; i++) if (f <= ks[i][0]) { const [a, u] = ks[i - 1], [b, v] = ks[i], t = (f - a) / (b - a); return u + (v - u) * t * t * (3 - 2 * t); }
    return ks[ks.length - 1][1];
  }

  // Where everything is on a frame. Depends on nothing but the frame number.
  SB.pose = function (n, close) { // close: beside the phone, which then rings more often
    const f = ((n % FRAMES) + FRAMES) % FRAMES, wave = (cycles, lag) => Math.sin(TAU * (cycles * f / FRAMES) - (lag || 0));
    const ringing = close ? f % 24 < 7 || (f % 24 > 9 && f % 24 < 17) : (f >= 28 && f < 35) || (f >= 38 && f < 45);
    const heart = (t0, x0, y0, x1, y1, size) => { const t = (f - t0) / 15; return t < 0 || t > 1 ? null : { x: x0 + (x1 - x0) * t + Math.sin(t * 9) * 7, y: y0 + (y1 - y0) * t, a: Math.min(1, t * 6, (1 - t) * 2.6), s: size * key(t, [[0, .4], [.2, 1.15], [.32, 1]]), r: Math.sin(t * 7) * .16 }; };
    const puff = lag => { const t = ((f + lag) % 36) / 36; return { x: 209 + t * 16 + Math.sin(t * 8) * 4, y: 520 - t * 62, a: Math.sin(Math.PI * t) * .8, s: .7 + t * .6, r: 0 }; };
    return {
      boil: Math.floor(f / 2) % 3,
      breath: 1 + wave(2) * .0065,
      headTurn: key(f, [[0, 0], [27, 0], [30, -.03], [32, -.021], [45, -.021], [48, .014], [51, 0], [72, 0]]) + wave(1) * .006,
      headLift: -wave(2) * 1.4 + key(f, [[0, 0], [45, 0], [48, -5], [51, 1], [53, 0], [72, 0]]),
      hairLeft: wave(2, .7) * .028, hairRight: wave(2, 1.5) * .028, bangs: wave(2, 1.1) * .035, cap: wave(1, .9) * .009 + key(f, [[0, 0], [30, 0], [33, .02], [36, 0], [48, 0], [51, -.018], [55, 0], [72, 0]]),
      curtain: wave(1, .5) * .035, wreath: wave(1, .2) * .013,
      lids: f === 9 || f === 13 ? 'half' : f > 9 && f < 13 ? 'shut' : 'lids',
      eyes: f >= 29 && f < 46 ? 'glance' : 'eyes',
      phone: ringing ? (f % 2 ? .034 : -.034) : 0, phoneHop: ringing ? (f % 2 ? -4 : -1) : 0, marks: ringing && f % 4 < 3,
      cake: key(f, [[0, 0], [46, 0], [48, .02], [50, -.012], [52, 0], [72, 0]]),
      hearts: [heart(49, 712, 690, 668, 560, 1.15), heart(53, 1046, 660, 1078, 510, .95)].filter(Boolean),
      steam: [puff(0), puff(18)]
    };
  };

  const S = SB.RES;
  const sheet = (w, h, draw, res) => { const q = res || S, cv = SB.canvas(Math.ceil(w * q), Math.ceil(h * q)), g = cv.getContext('2d'); g.scale(q, q); draw(g); return cv; };
  // Moving parts get three versions whose ink wobbles differently. The first is painted straight away; the
  // other two follow in spare moments, so the kitchen appears sooner. Until then the first stands in for them.
  const later = []; let busy = false;
  const spare = () => { const f = later.shift(); if (f) f(); busy = later.length > 0; if (busy) setTimeout(spare, 0); };
  const part = (p, res) => {
    const version = b => { SB.BOIL = b; try { return sheet(p.box[2], p.box[3], g => { g.translate(-p.box[0], -p.box[1]); p.draw(g); }, res); } finally { SB.BOIL = 0; } };
    const q = { box: p.box, pivot: p.pivot, art: [version(0)] };
    [1, 2].forEach(b => later.push(() => { q.art[b] = version(b); })); if (!busy) { busy = true; setTimeout(spare, 60); }
    return q;
  };

  // Everything that looks the same on every screen, painted once.
  function prepare() {
    const C = SB.character, K = SB.scene, parts = {};
    Object.keys(C).forEach(k => { parts[k] = part(C[k]); });
    ['curtain', 'phone', 'marks', 'heart', 'steam'].forEach(k => { parts[k] = part(K[k], k === 'phone' || k === 'marks' ? 3 : S); });
    return { front: sheet(1440, 1080, g => K.front.forEach(f => f(g))), parts };
  }
  // The room and the wreath, painted to fit the screen.
  function fit(art, view) {
    art.view = view; art.close = []; art.back = sheet(view.W, view.H, g => SB.scene.back(g, view));
    art.grain = sheet(view.W, view.H, g => SB.grain(g, view.W, view.H)); art.parts.wreath = part(SB.scene.wreath(view.nail), 2.4);
  }

  // cam: which corner of the room is at the top left (x, y), and how many screen pixels a unit takes (k)
  function paint(g, art, n, cam, dpr) {
    const z = cam.k * dpr, p = SB.pose(n, cam.close), A = art.parts, v = art.view;
    // move: x, y, r (turn), k (lean), sy (stretch), s (size), a (opacity); applied around the part's pivot
    const put = (q, m, group) => {
      m = m || {}; g.save();
      if (group) { g.translate(q.pivot[0], q.pivot[1] + p.headLift); g.rotate(p.headTurn); g.translate(-q.pivot[0], -q.pivot[1]); }
      const o = m.at || q.pivot, s = m.s || 1;
      g.translate(o[0] + (m.x || 0), o[1] + (m.y || 0)); g.rotate(m.r || 0); g.transform(1, 0, m.k || 0, 1, 0, 0); g.scale(s, s * (m.sy || 1)); g.translate(-o[0], -o[1]);
      if (m.a != null) g.globalAlpha = m.a;
      g.drawImage(q.art[p.boil] || q.art[0], q.box[0], q.box[1], q.box[2], q.box[3]); g.restore();
    };
    const from = (x, y) => g.setTransform(z, 0, 0, z, (x - cam.x) * z, (y - cam.y) * z);
    const sharp = kind => art.close.forEach(q => { if (q.kind === kind && z > S) g.drawImage(q.art, q.x, q.y, q.w, q.h); });
    from(0, 0); g.globalAlpha = 1; g.drawImage(art.back, 0, 0, v.W, v.H); sharp('back'); put(A.wreath, { r: p.wreath });
    from(0, v.dy); if (v.window) put(A.curtain, { k: p.curtain }); p.steam.forEach(m => put(A.steam, m));
    from(v.dx, v.dy);
    put(A.back, { at: [850, 350], k: (p.hairLeft + p.hairRight) * .35 }, true); put(A.body, { sy: p.breath }); put(A.face, null, true);
    put(A[p.eyes], null, true); put(A[p.lids], null, true); put(A.mouth, null, true);
    put(A.left, { at: [745, 370], k: p.hairLeft }, true); put(A.right, { at: [960, 380], k: p.hairRight }, true); put(A.bangs, { at: [856, 345], k: p.bangs }, true);
    put(A.cap, { at: [856, 350], r: p.cap }, true); put(A.band, null, true);
    g.drawImage(art.front, 0, 0, 1440, 1080); from(0, 0); sharp('front'); from(v.dx, v.dy);
    put(A.phone, { r: p.phone, y: p.phoneHop }); if (p.marks) put(A.marks);
    put(A.arms, { sy: p.breath }); put(A.cake, { r: p.cake }); put(A.thumbs);
    p.hearts.forEach(m => put(A.heart, m));
    g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(art.grain, 0, 0, g.canvas.width, g.canvas.height); g.restore();
  }

  // Runs the loop in a canvas that fills its box, with a button that pauses and plays it.
  // onfit(view) runs whenever the room has been laid out again; look(cam) then moves the camera.
  SB.play = function (cv, button, onfit) {
    const g = cv.getContext('2d'), art = prepare(), calm = matchMedia('(prefers-reduced-motion: reduce)');
    let on = !calm.matches, visible = true, played = 0, since = 0, last = -1, raf = 0, cam = null, dpr = 1, jobs = 0;
    const draw = () => { if (cam) paint(g, art, Math.max(0, last), cam, dpr); };
    const show = n => { if (n !== last) { last = n; draw(); } };
    const look = c => { cam = c; draw(); };
    const size = () => { // repaint the room when the screen changes shape
      const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
      dpr = Math.min(2, Math.max(1, devicePixelRatio || 1), Math.sqrt(6e6 / (w * h)));
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      const v = SB.layout(w, h), o = art.view; if (!o || Math.abs(v.W / v.H - o.W / o.H) >= .004 || Math.abs(v.W - o.W) >= 4) { fit(art, v); jobs++; }
      const k = Math.max(w / art.view.W, h / art.view.H); cam = { k, x: (art.view.W - w / k) / 2, y: art.view.H - h / k };
      if (onfit) onfit(art.view, w, h); draw();
    };
    // Close-ups: the same painting again, sharper, for the places the camera stops. Painted in spare moments.
    const sharpen = spots => {
      const job = ++jobs, v = art.view, todo = []; art.close = [];
      spots.forEach(q => q.kinds.forEach(kind => todo.push([q, kind])));
      const next = () => {
        if (job !== jobs || !todo.length) return; const [q, kind] = todo.shift(), res = Math.min(3.2, q.k * dpr);
        if (res > S * 1.1) { art.close.push({ kind, x: q.x, y: q.y, w: q.w, h: q.h, art: sheet(q.w, q.h, c => { c.translate(-q.x, -q.y); if (kind === 'back') SB.scene.back(c, v); else { c.translate(v.dx, v.dy); SB.scene.front.forEach(f => f(c)); } }, res) }); draw(); }
        setTimeout(next, 120);
      };
      setTimeout(next, 500);
    };
    const now = () => played + (raf ? performance.now() - since : 0);
    const tick = () => { show(Math.floor(now() / 1000 * FPS) % FRAMES); raf = requestAnimationFrame(tick); };
    const sync = () => { // the clock stops while paused, off screen or in a hidden tab
      const run = on && visible && !document.hidden;
      if (run && !raf) { since = performance.now(); raf = requestAnimationFrame(tick); }
      if (!run && raf) { played = now(); cancelAnimationFrame(raf); raf = 0; }
      button.textContent = on ? 'Pause' : 'Play'; button.setAttribute('aria-label', (on ? 'Pause' : 'Play') + ' the kitchen animation');
    };
    button.addEventListener('click', () => { on = !on; sync(); });
    document.addEventListener('visibilitychange', sync);
    calm.addEventListener('change', () => { on = !calm.matches; sync(); });
    new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; sync(); }).observe(cv);
    size(); let wait; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(size, art.view ? 180 : 0); }).observe(cv);
    show(0); sync();
    return { look, sharpen, show: n => { on = false; sync(); show(((n % FRAMES) + FRAMES) % FRAMES); }, state: () => ({ on, visible, running: !!raf, frame: last }) };
  };
})(window.SB);
