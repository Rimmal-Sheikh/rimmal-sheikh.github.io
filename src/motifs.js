// Reusable drawn things: roses, leaves, ruffles, ringlets and lettering.
(function (SB) {
  const P = SB.PAL, lerp = (a, b, t) => a + (b - a) * t;

  // One petal: narrow at the base, broad and slightly crinkled at the lip.
  function petal(cx, cy, ang, len, wid, r) {
    const c = [[-.1, -.16], [.3, -.46], [.72, -.56], [.98, -.34], [1.0 + r() * .07, -.08], [.95 + r() * .04, .1], [1.0, .34], [.7, .57], [.3, .46], [-.1, .16]];
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return SB.curve(c.map(p => {
      const x = p[0] * len * (.95 + r() * .1), y = p[1] * wid * (.92 + r() * .16);
      return [cx + x * ca - y * sa, cy + x * sa + y * ca];
    }), true);
  }

  SB.rose = function (ctx, cx, cy, R, seed) {
    const r = SB.rng(seed), lw = Math.max(1.2, R / 46);
    const ring = (n, dist, len, wid, color, to, phase) => {
      const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => ((a * 3) % n) - ((b * 3) % n));
      order.forEach(i => {
        const a = phase + (i + (r() - .5) * .35) / n * 6.283, bx = cx + Math.cos(a) * dist * R, by = cy + Math.sin(a) * dist * R * .9;
        const L = len * R * (.9 + r() * .2), W = wid * R * (.9 + r() * .2), p = petal(bx, by, a, L, W, r), sd = seed * 31 + Math.floor(r() * 9999);
        SB.wash(ctx, p, { color, to, dir: [-Math.cos(a), -Math.sin(a)], seed: sd, cover: true, blooms: 1, strength: .85 });
        SB.ink(ctx, p, { w: lw * 1.45, seed: sd, closed: true, amp: R / 130, gap: .25 });
        // rolled lip and a few veins
        const at = (u, v) => [bx + Math.cos(a) * u * L - Math.sin(a) * v * W, by + Math.sin(a) * u * L + Math.cos(a) * v * W];
        SB.ink(ctx, SB.curve([at(.78, -.42), at(.86, -.12), at(.8, .12), at(.86, .3)]), { w: lw * .8, seed: sd + 1, amp: .8, alpha: .75 });
        for (let k = 0; k < 4; k++) {
          const v = (k - 1.5) * .17 + (r() - .5) * .06;
          SB.ink(ctx, SB.curve([at(.34, v * .7), at(.5, v), at(.6 + r() * .14, v * 1.25)]), { w: lw * .5, seed: sd + 3 + k, amp: .6, alpha: .55 });
        }
      });
    };
    const ph = r() * 6;
    ring(6, .3, .68, .86, P.pink, P.rose, ph);
    ring(5, .16, .56, .76, SB.PAL.pink, P.rose, ph + .6);
    ring(4, .05, .43, .6, P.blush, P.rose, ph + 1.3);
    // the furled heart
    const b = SB.blob(cx, cy, R * .25, R * .23, r, .14);
    SB.wash(ctx, b, { color: P.rose, to: SB_dark(P.rose), dir: [.3, .9], seed: seed + 900, cover: true, blooms: 0 });
    SB.ink(ctx, b, { w: lw * 1.4, seed: seed + 901, closed: true, amp: 1 });
    const sp = [];
    for (let i = 0; i <= 26; i++) { const t = i / 26, a = ph + t * 13.5, q = R * lerp(.21, .025, t) * (1 + Math.sin(a * 1.7) * .1); sp.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q * .86 - R * .015]); }
    SB.ink(ctx, SB.curve(sp), { w: lw * 1.25, seed: seed + 902, amp: .7 });
  };
  function SB_dark(h) { const m = SB.shade(h, -.3).match(/\d+/g); return '#' + m.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join(''); }
  SB.darker = SB_dark;

  SB.leaf = function (ctx, x, y, ang, len, seed) {
    const r = SB.rng(seed), ca = Math.cos(ang), sa = Math.sin(ang), at = (u, v) => [x + (u * ca - v * sa) * len, y + (u * sa + v * ca) * len];
    const side = s => { const a = []; for (let i = 0; i <= 7; i++) { const u = i / 7; a.push(at(u, s * Math.pow(Math.sin(Math.PI * Math.pow(u, .8)), .85) * .27 * (i % 2 ? 1.1 : .94) * (.95 + r() * .1))); } return a; };
    const p = SB.curve(side(-1)).concat(SB.curve(side(1).reverse()));
    SB.wash(ctx, p, { color: P.sage, to: SB_dark(P.sage), dir: [-ca, -sa], seed, cover: true, blooms: 1 });
    SB.ink(ctx, SB.curve(side(-1)), { w: 2.8, seed: seed + 1 }); SB.ink(ctx, SB.curve(side(1)), { w: 3.2, seed: seed + 2 });
    SB.ink(ctx, SB.curve([at(-.02, 0), at(.45, .03), at(.93, 0)]), { w: 2, seed: seed + 3 });
    for (let i = 1; i < 6; i++) [-1, 1].forEach(s => SB.ink(ctx, SB.curve([at(i * .145, .02), at(i * .145 + .08, s * .09), at(i * .145 + .13, s * (.19 - Math.abs(i - 2.5) * .025))]), { w: 1.1, seed: seed + 10 + i * 3 + s, amp: .6, alpha: .7 }));
  };

  // Gathered strip from x to x+len: full flared folds, with the shaded underside showing between them.
  SB.ruffle = function (ctx, x, y, len, h, seed, o) {
    o = Object.assign({ color: P.pink, folds: 7, sag: 16, trim: P.aqua, flare: 1.24 }, o);
    const r = SB.rng(seed), ws = Array.from({ length: o.folds }, () => .66 + r() * .68), sum = ws.reduce((a, b) => a + b), f = [];
    // u along the strip, v from gather (0) to hem (1); fans outward toward the hem
    const at = (u, v) => [x + len / 2 + (u - .5) * len * lerp(1, o.flare, v * v), y + Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * o.sag + v * h];
    let u0 = 0; ws.forEach(q => { f.push({ u: u0, w: q / sum, d: .97 + r() * .07, lean: (r() - .5) * .08 }); u0 += q / sum; });
    const trim = (p, sd) => { SB.ink(ctx, p, { w: 4, seed: sd, color: o.trim, amp: .8, taper: 14 }); SB.ink(ctx, p.map(q => [q[0], q[1] - 5]), { w: 1.1, seed: sd + 1, amp: .8, alpha: .7 }); };
    for (let i = 0; i < f.length - 1; i++) {
      const e = f[i].u + f[i].w, a = f[i].w * .3, b = f[i + 1].w * .3, dp = .86 + r() * .04;
      const hem = SB.curve([at(e - a, dp + .05), at(e - a * .35, dp + .01), at(e + b * .35, dp - .01), at(e + b, dp + .05)]);
      const p = SB.curve([at(e - .012, .06), at(e - a * .5, .5), at(e - a, dp + .05)]).concat(hem, SB.curve([at(e + b, dp + .05), at(e + b * .5, .5), at(e + .012, .06)]));
      SB.wash(ctx, p, { color: P.rose, to: SB_dark(P.rose), dir: [0, -1], seed: seed + 20 + i, cover: true, blooms: 0, shift: [0, 0], strength: 1.1 });
      SB.ink(ctx, hem, { w: 2.8, seed: seed + 30 + i });
    }
    const order = f.map((_, i) => i).sort((a, b) => (a % 2) - (b % 2));
    order.forEach(i => {
      const q = f[i], U = (k, v) => at(q.u + q.w * (k + q.lean * v), v * q.d), sd = seed + 100 + i * 20;
      const hem = SB.curve([U(.11, .89), U(.13, .95), U(.3, 1.0), U(.56, 1.035), U(.83, .99), U(.9, .93), U(.89, .87)]);
      const L = SB.curve([U(-.01, 0), U(.01, .28), U(.07, .62), U(.11, .89)]), R = SB.curve([U(.89, .87), U(.93, .6), U(.99, .3), U(1.01, 0)]), p = L.concat(hem, R);
      SB.wash(ctx, p, { color: o.color, seed: sd, cover: true, blooms: 1, strength: .85, shift: [r() * 4 - 2, 2] });
      SB.wash(ctx, SB.curve([U(.97, .03), U(.8, .3), U(.74, .7), U(.84, .9), U(.9, .6), U(.96, .3)], true), { color: P.rose, seed: sd + 1, blooms: 0, layers: 3, strength: .6, rim: .2, shift: [0, 0] });
      [[.3, .36], [.62, .5], [.26, .64], [.56, .78]].forEach((k, j) => {
        const c = U(k[0] + r() * .07, k[1] + r() * .05);
        SB.wash(ctx, SB.blob(c[0], c[1], 5 + r() * 2.4, 6 + r() * 2.4, r, .3), { color: P.rose, seed: sd + 2 + j, blooms: 0, layers: 4, rim: .7 });
      });
      trim(hem.map(c => [c[0], c[1] - 11]).slice(5, -5), sd + 7);
      SB.ink(ctx, hem, { w: 4, seed: sd + 9 }); SB.ink(ctx, L, { w: 2.8, seed: sd + 10 }); SB.ink(ctx, R, { w: 3.2, seed: sd + 11 });
      for (let k = 0; k < 4; k++) { const m = .24 + k * .17 + r() * .05, d = .16 + r() * .26; SB.ink(ctx, SB.curve([U(m, .01), U(m + (m - .5) * .05, d * .5), U(m + (m - .5) * .16, d)]), { w: 1.4, seed: sd + 12 + k, amp: .7, alpha: .8 }); }
    });
    const n = [0, .2, .4, .6, .8, 1], bt = SB.curve(n.map(u => { const c = at(u, 0); return [c[0], c[1] - 19]; })), bb = SB.curve(n.map(u => at(u, .015)));
    SB.wash(ctx, bt.concat(bb.slice().reverse()), { color: P.rose, seed: seed + 5, cover: true, blooms: 1 });
    SB.ink(ctx, bt, { w: 3.4, seed: seed + 6 }); SB.ink(ctx, bb, { w: 3.2, seed: seed + 7 });
    [[0, -4], [1, 4]].forEach(e => { const c = at(e[0], 0); SB.ink(ctx, SB.curve([[c[0], c[1] - 22], [c[0] + e[1] * .5, c[1] - 9], [c[0], c[1] + 4]]), { w: 3.2, seed: seed + 8 + e[0], taper: 8 }); });
    for (let u = .02; u < .98; u += .022 + r() * .007) { const c = at(u, 0); SB.ink(ctx, SB.curve([[c[0], c[1] - 9], [c[0] + 3, c[1] - 9.6], [c[0] + 6, c[1] - 9]], false, 2), { w: 1.5, seed: seed + Math.floor(u * 999), amp: .4, color: P.paper }); }
  };

  // A ringlet: plump locks wound around a bending axis, each pointed where it turns out of sight.
  SB.curl = function (ctx, x, y, len, wid, seed, o) {
    o = Object.assign({ turns: 8, bend: 30 }, o);
    const fine = Math.min(1, Math.sqrt(wid / 100)), r = SB.rng(seed), size = t => lerp(1, .42, Math.pow(t, 1.7)), seg = [];
    let sum = 0; for (let i = 0; i < o.turns; i++) sum += size(i / (o.turns - 1));
    let yy = y; for (let i = 0; i < o.turns; i++) { const z = size(i / (o.turns - 1)); seg.push({ y: yy, z: z * (.95 + r() * .1), h: len * .9 * z / sum }); yy += seg[i].h; }
    const ax = Y => x + Math.sin((Y - y) / len * 4.4 + .5) * o.bend, light = '#A67C5C';
    const Q = (s, a, b) => { const Y = s.y + b * s.h; return [ax(Y) + a * s.z * wid * .5, Y]; };
    // edges of one lock, from upper right to lower left
    const UP = [[.93, -.2], [.5, .06], [0, .23], [-.5, .46], [-.86, .78], [-.98, 1.16]], LO = [[.93, -.2], [1.05, .22], [.72, .67], [.12, 1.02], [-.5, 1.3], [-.98, 1.16]];
    const mix = v => UP.map((p, i) => [lerp(p[0], LO[i][0], v), lerp(p[1], LO[i][1], v)]);
    const part = (s, v, a, z) => { const c = SB.curve(mix(v).map(p => Q(s, p[0], p[1])), false, 2), n = c.length - 1; return c.slice(Math.floor(a * n), Math.ceil(z * n) + 1); };
    // flick at the end
    const e = seg[seg.length - 1], q = e.z * wid * .5, bx = ax(yy), T = c => [bx + c[0] * q, yy + c[1] * q];
    const tail = SB.curve([[.75, -.6], [1.0, .3], [.75, 1.25], [-.1, 1.95], [-1.2, 1.75], [-1.75, .95], [-1.0, 1.25], [-.3, 1.05], [-.05, .4], [-.7, -.2]].map(T), true);
    SB.wash(ctx, tail, { color: P.hair, seed: seed + 50, cover: light, blooms: 0, strength: .6 });
    [[.45, 0], [.15, .02]].forEach((k, j) => SB.ink(ctx, SB.curve([[k[0], -.1], [k[0] + .15, .7], [k[0] - .35, 1.4 - j * .12], [-1.1, 1.5 - j * .1]].map(T)), { w: 1.4, seed: seed + 52 + j, color: P.hair }));
    SB.ink(ctx, tail, { w: 3.2, seed: seed + 51, closed: true, color: P.hair });
    for (let i = seg.length - 1; i >= 0; i--) {
      const s = seg[i], sd = seed + 100 + i * 40;
      if (i < seg.length - 1) { // shadow inside the coil
        const p = SB.curve([[.9, .35], [.94, .84], [.4, 1.1], [-.3, 1.32], [-.86, 1.5], [-.8, 1.1], [0, .8]].map(k => Q(s, k[0], k[1])), true);
        ctx.save(); ctx.fillStyle = P.hair; SB.trace(ctx, p); ctx.fill(); ctx.restore();
      }
      const p = part(s, 0, 0, 1).concat(part(s, 1, 0, 1).reverse());
      SB.wash(ctx, p, { color: P.hair, seed: sd, cover: light, blooms: 0, strength: .24, shift: [0, 0] });
      [[0, .34], [0, .25], [0, .15], [.64, 1], [.74, 1], [.84, 1]].forEach((k, j) => SB.wash(ctx, part(s, .03, k[0], k[1]).concat(part(s, .97, k[0], k[1]).reverse()), { color: P.hair, seed: sd + 1 + j, blooms: 0, layers: 3, strength: .3, shift: [0, 0], rim: 0, edge: 4 }));
      const n = Math.max(4, Math.round(13 * s.z * fine));
      for (let k = 1; k < n; k++) {
        const v = k / n + (r() - .5) * .05, w = (.9 + r() * 1.1) * lerp(.7, 1, s.z) * fine, go = (a, z, j) => SB.ink(ctx, part(s, v, a, z), { w, seed: sd + 6 + k * 2 + j, amp: .6, color: P.hair, alpha: .9, taper: 34 });
        if (r() < .7) { go(.02, .3 + r() * .16, 0); go(.6 + r() * .14, .98, 1); } else go(.02, .98, 0);
      }
      SB.ink(ctx, part(s, 0, 0, 1), { w: 2.8 * fine, seed: sd + 32, color: P.hair }); SB.ink(ctx, part(s, 1, 0, 1), { w: 4.2 * fine, seed: sd + 33, color: P.hair, taper: 22 });
    }
  };

  // Single-line alphabet; baseline 0, x-height -1, one entry per pen stroke.
  const G = {
    a: [1.05, [[.78, -.82], [.42, -1], [.06, -.6], [.1, -.12], [.4, 0], [.7, -.32], [.8, -.95], [.78, -.25], [1, 0]]],
    b: [.95, [[.14, -1.95], [.12, -1], [.12, -.1]], [[.12, -.6], [.45, -1], [.8, -.62], [.62, -.06], [.14, -.06]]],
    d: [1.05, [[.76, -.8], [.42, -1], [.06, -.6], [.1, -.12], [.42, 0], [.72, -.35]], [[.8, -1.95], [.78, -1], [.78, -.25], [1, 0]]],
    g: [1, [[.76, -.8], [.42, -1], [.06, -.6], [.12, -.14], [.42, -.02], [.72, -.4], [.8, -.95], [.76, .1], [.5, .78], [.14, .66], [.3, .3], [.96, -.05]]],
    j: [.5, [[.26, -.95], [.26, .1], [.04, .7], [-.22, .55]], [[.28, -1.42], [.34, -1.34]]],
    p: [.98, [[.1, -.95], [.14, -.2], [.1, .9]], [[.12, -.6], [.46, -1], [.82, -.62], [.62, -.04], [.14, -.1]]],
    q: [1, [[.76, -.8], [.42, -1], [.06, -.6], [.1, -.12], [.42, 0], [.72, -.35], [.8, -.95], [.78, .3], [.8, .9], [1, .7]]],
    v: [.9, [[.08, -.95], [.24, -.35], [.42, 0], [.62, -.45], [.82, -.98]]],
    x: [.9, [[.08, -.95], [.42, -.5], [.84, 0]], [[.8, -1], [.42, -.5], [.06, .02]]],
    z: [.88, [[.08, -.92], [.72, -.98], [.42, -.5], [.06, -.04], [.82, -.04]]],
    '-': [.6, [[.06, -.5], [.3, -.54], [.54, -.5]]],
    "'": [.3, [[.16, -1.9], [.18, -1.7], [.1, -1.5]]],
    '!': [.34, [[.2, -1.9], [.17, -1.2], [.15, -.55]], [[.12, -.08], [.18, -.02], [.21, .03]]],
    '.': [.3, [[.1, -.08], [.16, -.02], [.2, .02]]],
    c: [.85, [[.75, -.78], [.45, -1], [.06, -.6], [.12, -.12], [.45, .02], [.82, -.2]]],
    e: [.88, [[.08, -.45], [.5, -.52], [.72, -.76], [.42, -1.02], [.06, -.6], [.12, -.12], [.45, .02], [.84, -.2]]],
    f: [.7, [[.8, -1.75], [.52, -1.95], [.32, -1.5], [.32, -.6], [.26, .45], [.02, .5]], [[.0, -.95], [.65, -1.02]]],
    h: [1, [[.12, -1.95], [.14, -1], [.1, 0]], [[.12, -.55], [.42, -1], [.72, -.8], [.74, -.25], [.98, 0]]],
    i: [.42, [[.14, -.95], [.12, -.25], [.36, 0]], [[.17, -1.42], [.23, -1.34]]],
    k: [.92, [[.12, -1.95], [.14, -1], [.1, 0]], [[.7, -1], [.4, -.65], [.14, -.45]], [[.3, -.55], [.55, -.2], [.88, .02]]],
    l: [.45, [[.14, -1.95], [.12, -1], [.14, -.2], [.4, 0]]],
    m: [1.5, [[.08, -.95], [.13, -.5], [.1, 0]], [[.12, -.55], [.38, -1], [.62, -.8], [.62, 0]], [[.62, -.55], [.9, -1], [1.16, -.8], [1.18, -.25], [1.42, 0]]],
    n: [1.02, [[.08, -.95], [.13, -.5], [.1, 0]], [[.12, -.55], [.42, -1], [.72, -.8], [.74, -.25], [.98, 0]]],
    o: [.95, [[.5, -1], [.12, -.72], [.12, -.18], [.48, .02], [.84, -.35], [.74, -.86], [.42, -.98]]],
    r: [.72, [[.08, -.95], [.13, -.5], [.1, 0]], [[.12, -.55], [.36, -.95], [.68, -.92]]],
    s: [.75, [[.64, -.86], [.36, -1.02], [.12, -.76], [.42, -.52], [.64, -.24], [.36, .02], [.04, -.14]]],
    t: [.62, [[.3, -1.55], [.28, -.7], [.32, -.1], [.58, -.02]], [[.0, -.98], [.6, -1.05]]],
    u: [1.02, [[.1, -.95], [.08, -.35], [.34, 0], [.66, -.3], [.76, -.95], [.74, -.25], [.98, 0]]],
    w: [1.35, [[.08, -.95], [.16, -.25], [.36, -.02], [.62, -.65], [.76, -.1], [1, -.1], [1.2, -.95]]],
    y: [.98, [[.1, -.95], [.1, -.4], [.36, -.08], [.68, -.4], [.78, -.95], [.72, .1], [.42, .75], [.08, .6]]]
  };
  SB.canLetter = s => [...s].every(c => c === ' ' || G[c]);
  SB.letterWidth = (s, size) => [...s].reduce((w, c) => w + (c === ' ' ? .7 : G[c][0] + .14) * size, 0);
  SB.letter = function (ctx, str, x, y, size, seed, w) {
    const r = SB.rng(seed); let px = x;
    [...str].forEach((c, i) => {
      if (c === ' ') { px += size * .7; return; }
      const dy = (r() - .5) * size * .14, tilt = -.1 + (r() - .5) * .07, k = .95 + r() * .1;
      G[c].slice(1).forEach((s, j) => SB.ink(ctx, SB.curve(s.map(p => [px + (p[0] + p[1] * tilt) * size * k, y + dy + p[1] * size * k]), false, 2), { w: w || size * .13, seed: seed + i * 9 + j, amp: size * .012, taper: size * .45 }));
      px += (G[c][0] + .14) * size;
    });
  };
})(window.SB);
