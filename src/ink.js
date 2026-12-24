// Seeded randomness, curve geometry and the tapered, wobbly ink line.
(function (SB) {
  SB.rng = function (seed) {
    let a = (seed * 2654435761 + SB.SEED) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // Shade: k < 0 goes toward dark ink, k > 0 goes toward pale paper.
  SB.shade = function (hex, k, alpha) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const a = p(hex), b = p(k < 0 ? '#3B2219' : '#FFF6E4'), m = Math.abs(k);
    return 'rgba(' + a.map((v, i) => Math.round(v + (b[i] - v) * m)).join(',') + ',' + (alpha == null ? 1 : alpha) + ')';
  };

  SB.length = function (p) {
    let L = 0;
    for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    return L;
  };

  SB.resample = function (p, step) {
    const n = Math.max(2, Math.round(SB.length(p) / (step || 3))), L = SB.length(p), out = [p[0]];
    let i = 1, acc = 0;
    for (let k = 1; k < n; k++) {
      const target = L * k / n;
      for (;;) {
        const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
        if (acc + d >= target || i === p.length - 1) {
          const f = d ? (target - acc) / d : 0;
          out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]);
          break;
        }
        acc += d; i++;
      }
    }
    out.push(p[p.length - 1]);
    return out;
  };

  // Smooth curve through control points.
  SB.curve = function (c, closed, step) {
    const n = c.length, out = [], at = i => closed ? c[(i + n) % n] : c[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2);
      if (b[0] === d[0] && b[1] === d[1]) continue; // repeated points make a sharp corner
      for (let k = 0; k < 14; k++) {
        const t = k / 14, u = t * t, v = u * t;
        out.push([0, 1].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * v)));
      }
    }
    out.push(closed ? c[0].slice() : c[n - 1].slice());
    return SB.resample(out, step || 3);
  };

  // Smooth noise over 0..1 that wraps cleanly.
  SB.wave = function (len, scales, r) {
    const s = scales.map(l => [Math.max(1, Math.round(len / l * (.8 + r() * .4))), r() * 6.283, .6 + r() * .6]);
    return t => s.reduce((v, q, i) => v + Math.sin(t * 6.283 * q[0] + q[1]) * q[2] / (i + 1), 0) / 1.5;
  };

  SB.wobble = function (p, amp, r, scales) {
    const L = SB.length(p), nx = SB.wave(L, scales || [150, 55, 23], r), ny = SB.wave(L, scales || [150, 55, 23], r), n = p.length - 1;
    return p.map((q, i) => [q[0] + nx(i / n) * amp, q[1] + ny(i / n) * amp]);
  };

  SB.trace = function (ctx, p) {
    ctx.beginPath();
    p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]));
  };

  SB.BOIL = 0; // redraw version: changes ink wobble only, never the washes

  // opts: w, seed, amp, color, alpha, closed, taper (px), gap (0..1 chance)
  SB.ink = function (ctx, pts, o) {
    o = Object.assign({ w: 3, seed: 1, amp: 1.2, color: SB.PAL.ink, alpha: .92, taper: 38, gap: 0 }, o);
    const r = SB.rng(o.seed + SB.BOIL * 100003);
    let p = pts;
    if (o.closed) {
      const k = Math.floor(r() * p.length), over = Math.round(2 + r() * 4);
      p = p.slice(k).concat(p.slice(1, k + 1 + over));
    }
    p = SB.wobble(p, o.amp, r);
    const n = p.length, L = SB.length(p);
    if (n < 3) return;
    if (r() < o.gap && L > 90) {
      const c = Math.floor(n * (.3 + r() * .4)), g = Object.assign({}, o, { closed: false, gap: 0, amp: 0 });
      SB.ink(ctx, p.slice(0, c), g);
      SB.ink(ctx, p.slice(c + 2), Object.assign(g, { seed: o.seed + 7 }));
      return;
    }
    const press = SB.wave(L, [190, 70, 17], r), ta = Math.min(o.taper, L * .45), left = [], right = [];
    for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const s = L * i / (n - 1), tp = Math.pow(Math.min(1, s / ta, (L - s) / ta), .7);
      const w = Math.max(.25, o.w * .5 * (.12 + .88 * tp) * (.92 + .28 * press(i / (n - 1))));
      const nx = -(b[1] - a[1]) / d * w, ny = (b[0] - a[0]) / d * w;
      left.push([p[i][0] + nx, p[i][1] + ny]); right.push([p[i][0] - nx, p[i][1] - ny]);
    }
    ctx.save();
    ctx.globalAlpha = o.alpha; ctx.fillStyle = o.color;
    SB.trace(ctx, left.concat(right.reverse())); ctx.fill();
    ctx.restore();
  };
})(window.SB);
