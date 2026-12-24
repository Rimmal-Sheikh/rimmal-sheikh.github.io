// Pretty things: bows, lace, vines, frames and the objects on the kitchen table.
// SB.ART maps a name to [width, height, draw(ctx)].
(function (SB) {
  const P = SB.PAL, D = SB.darker, TAU = 6.283;
  const cn = (x, y) => [[x, y], [x, y], [x, y]];                       // a sharp corner
  const box = (x, y, w, h) => [...cn(x, y), ...cn(x + w, y), ...cn(x + w, y + h), ...cn(x, y + h)];
  const ell = (x, y, a, b, n) => Array.from({ length: n || 12 }, (_, i) => [x + Math.cos(i / (n || 12) * TAU) * a, y + Math.sin(i / (n || 12) * TAU) * b]);

  // A little easel with its own origin, scale and running seed.
  function easel(c, x, y, s, seed) {
    let n = seed * 101; const m = p => p.map(q => [x + q[0] * s, y + q[1] * s]);
    const e = {
      c, s, at: (a, b) => [x + a * s, y + b * s], next: () => n++,
      line: (p, w, o) => SB.ink(c, SB.curve(m(p), false, 2), Object.assign({ w: w || 2.6, seed: n++, amp: .9 }, o)),
      fill: (p, color, o) => SB.wash(c, SB.curve(m(p), true, 2), Object.assign({ color, seed: n++, blooms: 1, shift: [1.5, -1] }, o)),
      shape: (p, color, w, o) => { e.fill(p, color, Object.assign({ cover: true }, o)); SB.ink(c, SB.curve(m(p), true, 2), { w: w || 3.2, seed: n++, amp: .9, closed: true }); }
    };
    return e;
  }

  SB.kit = { cn, box, ell, easel };

  SB.bow = function (c, x, y, s, seed, color) {
    const e = easel(c, x, y, s, seed), k = color || P.pink, dk = color && color !== P.pink ? D(color) : P.rose;
    [[-1, 1], [1, .92]].forEach(([d, q]) => {
      e.shape([[d * 4, 4], [d * 16, 24 * q], [d * 20, 50 * q], ...cn(d * 32, 78 * q), [d * 40, 68 * q], ...cn(d * 50, 72 * q), [d * 38, 44 * q], [d * 22, 14], [d * 8, 0]], k, 2.8, { to: dk, dir: [0, -1] });
      e.line([[d * 13, 14], [d * 25, 40 * q], [d * 34, 62 * q]], 1.3);
    });
    [[-1, 1], [1, .94]].forEach(([d, q]) => {
      e.shape([[d * 5, -5], [d * 30, -31 * q], [d * 58, -36 * q], [d * 70, -14], [d * 62, 14 * q], [d * 36, 18 * q], [d * 6, 7]], k, 3.2, { to: dk, dir: [-d, 0] });
      e.fill([[d * 44, -14], [d * 60, -20], [d * 62, 0], [d * 48, 8]], dk, { strength: .6, blooms: 0 });
      e.line([[d * 9, -3], [d * 26, -13], [d * 42, -17]], 1.5); e.line([[d * 9, 2], [d * 24, 5], [d * 38, 8]], 1.5); e.line([[d * 10, -1], [d * 22, -3], [d * 32, -3]], 1);
    });
    e.shape([[-9, -9], [0, -11], [10, -8], [11, 6], [1, 11], [-10, 8]], dk, 3, { blooms: 0 });
    e.line([[-3, -7], [-1, 0], [-4, 7]], 1.2);
  };

  SB.bud = function (c, x, y, a, s, seed) {
    const e = easel(c, x, y, s, seed), r = p => p.map(q => [q[0] * Math.cos(a) - q[1] * Math.sin(a), q[0] * Math.sin(a) + q[1] * Math.cos(a)]);
    e.shape(r([[0, -7], [14, -12], [28, -7], [32, 1], [26, 9], [12, 11], [0, 6]]), P.rose, 2.4, { blooms: 0 });
    e.line(r([[8, -8], [20, -2], [30, -3]]), 1.4); e.line(r([[8, 7], [18, 3], [27, 6]]), 1.2);
    e.shape(r([[-6, 0], [0, -8], [15, -11], [8, -3], [18, 1], [8, 4], [13, 11], [0, 8]]), P.sage, 2, { blooms: 0 });
  };

  // Vine that follows a curve, with tendrils, leaves and buds.
  SB.vine = function (c, pts, seed, o) {
    o = Object.assign({ gap: 46, leaf: 38, skip: () => false }, o);
    const r = SB.rng(seed), p = SB.curve(pts, o.closed, 2), step = Math.round(o.gap / 2);
    SB.ink(c, p, { w: 5, seed, color: D(P.sage), amp: 1.6 }); SB.ink(c, p.map(q => [q[0] + 1.5, q[1] + 2]), { w: 1.8, seed: seed + 1, amp: 1.6 });
    let side = 1;
    for (let i = step; i < p.length - 6; i += Math.round(step * (.8 + r() * .4))) {
      const [x, y] = p[i], a = Math.atan2(p[i + 4][1] - y, p[i + 4][0] - x), b = a + side * (.75 + r() * .5), sd = seed + i * 7;
      side = -side; if (o.skip(x, y)) continue;
      const roll = r();
      if (roll < .2) {
        const q = []; for (let k = 0; k <= 16; k++) { const t = k / 16, an = b + side * t * 6.5, R = 17 * (1 - t * .8); q.push([x + Math.cos(b) * 24 * Math.min(1, t * 2.4) + Math.cos(an) * R * t, y + Math.sin(b) * 24 * Math.min(1, t * 2.4) + Math.sin(an) * R * t]); }
        SB.ink(c, SB.curve(q, false, 2), { w: 2, seed: sd, amp: .5 });
      } else if (roll < .36) {
        const u = x + Math.cos(b) * 20, v = y + Math.sin(b) * 20; SB.ink(c, SB.curve([[x, y], [(x + u) / 2 + 2, (y + v) / 2], [u, v]], false, 2), { w: 2.4, seed: sd }); SB.bud(c, u, v, b, .8, sd);
      } else SB.leaf(c, x, y, b, o.leaf * (.8 + r() * .5), sd);
    }
  };

  SB.lace = function (c, W, seed, up) {
    const r = SB.rng(seed), n = Math.round(W / 52), w = W / n, pale = SB.shade(P.paper, .45);
    c.save(); if (up) { c.translate(0, 74); c.scale(1, -1); }
    for (let i = 0; i < n; i++) {
      const x = i * w, m = x + w / 2, d = 50 + r() * 5, sd = seed + i * 20;
      const p = SB.curve([...cn(x - 1, 8), [x + 3, 28], [x + w * .22, d - 5], [m, d + 2], [x + w * .8, d - 6], [x + w - 3, 28], ...cn(x + w + 1, 8)], true, 2);
      SB.wash(c, p, { color: P.pink, seed: sd, cover: pale, strength: .3, blooms: 0, shift: [0, 0] }); SB.ink(c, p, { w: 2.4, seed: sd + 1, closed: true, amp: .8 });
      for (let k = 0; k < 7; k++) { const a = .3 + k * .42; SB.ink(c, SB.curve(ell(m - Math.cos(a) * w * .34, 17 + Math.sin(a) * 27, 2.6, 2.9, 7), true, 1), { w: 1.2, seed: sd + 2 + k, amp: .3, closed: true, taper: 4 }); }
      for (let k = 0; k < 5; k++) { const a = -1.57 + k * 1.257; SB.ink(c, SB.curve(ell(m + Math.cos(a) * 5.5, 25 + Math.sin(a) * 5.5, 3.6, 3.6, 7), true, 1), { w: 1.1, seed: sd + 10 + k, amp: .3, closed: true, taper: 4 }); }
      SB.wash(c, SB.blob(m, 25, 2.6, 2.6, r, .2), { color: P.rose, seed: sd + 16, blooms: 0, shift: [0, 0] });
    }
    const b = SB.curve([...cn(-6, -4), ...cn(W + 6, -4), ...cn(W + 6, 10), ...cn(-6, 10)], true);
    SB.wash(c, b, { color: P.aqua, seed: seed + 9, cover: true, blooms: 3, shift: [0, 0] });
    SB.ink(c, SB.curve([[-9, 10], [W / 2, 11], [W + 9, 10]]), { w: 2.8, seed: seed + 8 });
    c.restore();
  };

  /* ---- Things on the table. Origin is bottom center. ---- */
  const T = SB.things = {};

  T.phone = function (c, x, y, s, seed) {
    const e = easel(c, x, y, s, seed), g = P.gold, r = SB.rng(seed), cord = [];
    for (let i = 0; i <= 60; i++) { const t = i / 60; cord.push([-92 - Math.sin(t * 3.1) * 52 + Math.cos(t * 62) * 7, -112 + t * 104 + Math.sin(t * 62) * 6]); }
    e.line(cord, 2.4, { amp: .3 });
    [-1, 1].forEach(d => e.shape([[d * 28, -96], [d * 34, -122], [d * 48, -130], [d * 58, -118], [d * 50, -94]], g, 3, { to: D(g), dir: [d, 0] }));
    e.shape([[-104, -8], [-100, -20], [-78, -36], [-60, -82], [-46, -101], [0, -105], [46, -101], [61, -82], [79, -36], [101, -20], [105, -7], [92, 0], [0, 4], [-92, 0]], g, 4.4, { to: D(g), dir: [.5, .85], blooms: 3 });
    e.line([[-96, -16], [0, -9], [97, -16]], 1.8); e.line([[-52, -86], [-68, -48], [-84, -28]], 1.3); e.line([[56, -80], [70, -46], [86, -27]], 1.3);
    e.shape(ell(0, -56, 43, 39), P.paper, 3.4, { strength: .7 });
    for (let i = 0; i < 10; i++) { const a = -.9 - i * .5; e.shape(ell(Math.cos(a) * 30.5, -56 + Math.sin(a) * 27.5, 6 + r() * .6, 6, 8), i % 2 ? P.pink : P.rose, 1.7, { blooms: 0, shift: [0, 0] }); }
    e.shape(ell(0, -56, 15, 14), P.pink, 2.2, { blooms: 0 });
    e.fill([[0, -48], [-8, -56], [-6, -63], [0, -59], [6, -63], [8, -56]], P.rose, { blooms: 0, strength: 1.7, shift: [0, 0] });
    e.shape([[-124, -114], [-121, -140], [-98, -157], [-50, -163], [0, -166], [50, -164], [99, -157], [122, -139], [125, -113], [108, -101], [82, -104], [72, -124], [48, -136], [0, -139], [-48, -136], [-72, -124], [-82, -104], [-108, -101]], g, 4.4, { to: D(g), dir: [0, 1], blooms: 2 });
    [-1, 1].forEach(d => { e.line([[d * 122, -119], [d * 101, -110], [d * 79, -116]], 1.8); e.line([[d * 72, -154], [d * 84, -146], [d * 83, -130]], 1.4); });
    e.line([[-60, -153], [0, -157], [58, -154]], 1.3);
  };

  T.teacup = function (c, x, y, s, seed) {
    const e = easel(c, x, y, s, seed);
    e.shape(ell(0, -8, 72, 13), P.pink, 3.4); e.line([[-52, -7], [0, 0], [52, -7]], 1.4);
    e.shape([[44, -62], [66, -70], [79, -54], [70, -34], [42, -24], [38, -32], [60, -42], [66, -54], [58, -60], [46, -52]], P.paper, 2.8);
    e.shape([[-52, -74], [-49, -44], [-32, -20], [-18, -10], [18, -10], [33, -20], [49, -44], [53, -74], [0, -66]], P.paper, 4, { to: P.pink, dir: [.8, .6], strength: .8 });
    e.shape(ell(0, -74, 53, 12), P.aqua, 3.2, { blooms: 0 }); e.shape(ell(0, -72, 43, 8), P.gold, 1.8, { strength: 1.3, blooms: 1 });
    SB.leaf(c, ...e.at(-12, -40), 2.9, 21 * s, seed + 2); SB.leaf(c, ...e.at(10, -38), .3, 21 * s, seed + 3); SB.rose(c, ...e.at(0, -41), 17 * s, seed + 4);
    [[-14, 0], [6, -10], [22, 4]].forEach(q => e.line([[q[0], -90], [q[0] - 9, -106], [q[0] + 6, -122], [q[0] - 4, -142 + q[1]]], 1.7, { alpha: .6, taper: 30 }));
  };

  T.cake = function (c, x, y, s, seed, whole) {
    const e = easel(c, x, y, s, seed), r = SB.rng(seed), H = [[0, -92], [-20, -108], [-56, -110], [-80, -92], [-72, -70], [-36, -52], [0, -38], [38, -53], [74, -71], [80, -93], [54, -111], [20, -107]];
    e.shape([[-14, -24], [-10, -10], [-32, -3], [-34, 0], [34, 0], [32, -3], [10, -10], [14, -24]], P.aqua, 3);
    e.shape(ell(0, -31, 104, 17), P.aqua, 3.6);
    e.shape([[-80, -90], [-79, -62], [-68, -44], [-34, -28], [0, -15], [36, -28], [70, -45], [79, -62], [80, -92], [0, -84]], P.gold, 4, { strength: .75, to: D(P.gold), dir: [.7, .7] });
    e.line([[-76, -62], [-38, -40], [0, -27], [38, -41], [77, -63]], 3.6, { color: P.rose });
    e.shape([[-81, -92], [-84, -72], [-76, -62], [-68, -67], [-60, -50], [-50, -49], [-44, -56], [-30, -38], [-20, -38], [-14, -44], [0, -26], [12, -42], [22, -37], [32, -50], [44, -40], [54, -57], [64, -48], [70, -66], [80, -66], [82, -94], [0, -86]], P.pink, 3, { blooms: 0 });
    e.shape(H, P.pink, 3.6, { strength: .85, blooms: 2 });
    SB.curve(H, true, 13.5).forEach((q, i) => e.shape(ell(q[0] * .93, -74 + (q[1] + 74) * .92, 6.5 + r(), 5.6 + r(), 8), i % 2 ? P.paper : P.rose, 1.8, { blooms: 0, shift: [0, 0] }));
    SB.rose(c, ...e.at(-4, -86), 21 * s, seed + 5); SB.leaf(c, ...e.at(12, -80), .3, 24 * s, seed + 6); SB.leaf(c, ...e.at(-20, -80), 2.8, 22 * s, seed + 7);
    if (whole) return;
    e.line([[34, -78], [52, -108], [72, -146]], 5, { color: P.gold }); e.line([[36, -78], [54, -108], [75, -146]], 1.8); // fork, abandoned
    [-6, 0, 6].forEach(k => e.line([[72 + k * .5, -142], [75 + k * 1.2, -152], [79 + k, -168 + k * .4]], 2.2)); 
  };

  T.perfume = function (c, x, y, s, seed) {
    const e = easel(c, x, y, s, seed);
    e.line([[4, -112], [32, -124], [58, -112], [70, -92]], 4.4, { color: P.gold }); e.line([[4, -109], [32, -120], [56, -108], [68, -90]], 1.6);
    e.shape([[66, -94], [84, -92], [92, -74], [84, -54], [68, -52], [58, -68], [58, -84]], P.rose, 3.2, { to: D(P.rose), dir: [.5, .8] });
    for (let i = 0; i < 5; i++) e.line([[69 + i * 3, -53], [66 + i * 4, -40], [64 + i * 5, -24 + (i % 2) * 5]], 1.7, { color: i % 2 ? P.gold : P.ink });
    e.line([[67, -89], [66, -73], [71, -56]], 1.2); e.line([[78, -90], [82, -73], [78, -55]], 1.2);
    e.shape([[-30, 0], [-50, -14], [-56, -42], [-40, -72], [-15, -84], [15, -84], [40, -72], [56, -42], [50, -14], [30, 0], [0, 3]], P.aqua, 4, { strength: .9, blooms: 3 });
    e.fill([[-49, -36], [0, -30], [50, -36], [45, -14], [28, -4], [0, -1], [-28, -4], [-45, -14]], P.rose, { strength: .8 });
    e.line([[-50, -36], [0, -30], [51, -36]], 1.6); [-30, -11, 11, 30].forEach(k => e.line([[k * .45, -80], [k, -46], [k * .85, -5]], 1.2, { alpha: .75 }));
    e.shape([[-13, -82], [-12, -98], [12, -98], [13, -82]], P.gold, 2.8, { blooms: 0 }); e.shape([[-9, -98], [-12, -112], [0, -122], [12, -112], [9, -98]], P.gold, 2.8, { to: D(P.gold), dir: [1, 0], blooms: 0 });
    e.shape([[-20, -20], [-17, -48], [18, -47], [21, -20]], P.paper, 2.2, { strength: .5 }); e.fill([[0, -24], [-9, -34], [-6, -41], [0, -36], [6, -41], [9, -34]], P.rose, { blooms: 0, strength: 1.4 });
  };

  T.buttons = function (c, x, y, s, seed) {
    const e = easel(c, x, y, s, seed), r = SB.rng(seed), cs = [P.rose, P.sage, P.gold, P.pink, P.aqua, P.blush];
    e.shape([[-50, -2], [-56, -20], [-56, -92], [-42, -110], [42, -110], [56, -92], [56, -20], [50, -2], [0, 3]], P.aqua, 4, { strength: .35, blooms: 2 });
    let k = 0; for (let row = 5; row >= 0; row--) for (let i = 0; i < 4; i++) {
      const bx = -36 + i * 24 + (row % 2 ? 5 : -3) + (r() - .5) * 6, by = -13 - row * 13.5 + (r() - .5) * 6, q = 11 + r() * 3.5, t = .72 + r() * .28;
      if (row === 5 && r() < .4) continue;
      e.shape(ell(bx, by, q, q * t, 9), cs[(k++ + row) % 6], 2.1, { blooms: 0, shift: [.5, .5] });
      [-1, 1].forEach(d => e.line([[bx + d * 3 - .8, by - 1], [bx + d * 3, by], [bx + d * 3 + .8, by + 1]], 2.6, { taper: 1 }));
    }
    e.line([[-47, -86], [-49, -56], [-46, -26]], 3.4, { color: '#F6E8CF', alpha: .8 });
    e.shape([[-49, -108], [-66, -98], [-50, -90], [-34, -99], [-18, -90], [0, -98], [18, -90], [34, -99], [51, -90], [66, -98], [48, -109], [38, -128], [0, -134], [-38, -128]], P.pink, 3.4);
    [[-24, -119], [0, -124], [24, -118], [-10, -110], [12, -111], [-36, -110], [36, -110]].forEach(q => e.fill(ell(q[0], q[1], 4, 3.6, 7), P.rose, { blooms: 0, strength: 1.4 }));
    e.line([[-50, -107], [0, -101], [50, -107]], 5, { color: P.aqua }); SB.bow(c, ...e.at(4, -101), .34 * s, seed + 1, P.aqua);
  };

  T.vase = function (c, x, y, s, seed) {
    const e = easel(c, x, y, s, seed);
    [[[-4, -70], [-22, -104], [-42, -130]], [[2, -70], [2, -110], [4, -152]], [[6, -70], [30, -98], [54, -112]], [[-6, -70], [-46, -88], [-64, -76]]].forEach(p => { e.line(p, 5, { color: D(P.sage) }); e.line(p, 1.6); });
    [[-14, -86, 3.5, 38], [18, -88, -.5, 40], [-8, -106, -2.2, 34], [10, -112, -1, 34], [24, -80, .5, 34], [-30, -80, 2.6, 32]].forEach((q, i) => SB.leaf(c, ...e.at(q[0], q[1]), q[2], q[3] * s, seed + i));
    SB.rose(c, ...e.at(2, -158), 29 * s, seed + 10); SB.rose(c, ...e.at(-44, -132), 27 * s, seed + 11); SB.rose(c, ...e.at(52, -118), 28 * s, seed + 12);
    SB.bud(c, ...e.at(-62, -80), 2.1, .95 * s, seed + 13);
    e.shape([[-20, -80], [-26, -64], [-42, -40], [-34, -10], [-20, 0], [20, 0], [35, -10], [42, -40], [26, -64], [21, -80], [0, -76]], P.sage, 4, { to: D(P.sage), dir: [.9, .4], blooms: 2 });
    [[0, -36, 0], [-20, -26, 2], [22, -28, 4]].forEach(q => { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = q[2] + t * 9; p.push([q[0] + Math.cos(a) * 10 * t, q[1] + Math.sin(a) * 10 * t]); } e.line(p, 2, { color: P.paper, amp: .3 }); });
    e.line([[-24, -67], [0, -62], [25, -67]], 3.4, { color: P.aqua });
  };

  T.letter = function (c, x, y, s, seed) {
    const e = easel(c, x, y, s, seed);
    e.shape([...cn(-66, -92), ...cn(56, -118), ...cn(72, -46), ...cn(-52, -20)], P.pink, 3);
    [0, 1, 2].forEach(i => e.line([[-48 + i * 4, -78 + i * 12], [0, -89 + i * 12], [44 - i * 8, -98 + i * 12]], 1.6));
    e.shape([...cn(-82, -72), [0, -69], ...cn(84, -74), [82, -30], ...cn(85, 0), [0, 3], ...cn(-80, 1), [-84, -36]], P.paper, 4, { strength: 1.1, blooms: 2, to: P.gold, dir: [.8, .8] });
    e.line([[-80, 0], [-44, -24], [-14, -40]], 2.2); e.line([[84, -1], [46, -25], [14, -40]], 2.2);
    e.shape([...cn(-82, -73), [0, -70], ...cn(84, -74), [46, -46], [8, -24], [0, -22], [-10, -25], [-46, -48]], P.pink, 3.4, { to: P.rose, dir: [0, 1] });
    e.shape([[0, -10], [-16, -25], [-15, -37], [-5, -39], [0, -32], [6, -39], [16, -36], [16, -24]], P.rose, 3, { blooms: 0, strength: 1.4 });
    [-1, 1].forEach(d => SB.bud(c, ...e.at(d * 66, -10), d > 0 ? 3.7 : -.5, .7 * s, seed + 5 + d));
  };

  T.cupcake = function (c, x, y, s, seed, tint) {
    const e = easel(c, x, y, s, seed), k = tint || P.pink;
    e.shape([[-24, -34], [-19, -8], [-15, 0], [0, 2], [15, 0], [19, -8], [24, -34], [0, -30]], k === P.aqua ? P.pink : P.aqua, 3, { blooms: 0 });
    [-14, -5, 5, 14].forEach(q => e.line([[q * 1.2, -31], [q, -14], [q * .85, 0]], 1.4));
    e.shape([[-30, -36], [-34, -46], [-24, -54], [0, -57], [25, -54], [34, -46], [30, -36], [16, -31], [0, -34], [-16, -31]], k, 3.2, { blooms: 1 });
    e.shape([[-22, -53], [-24, -62], [-12, -69], [6, -71], [22, -65], [22, -55], [0, -50]], k, 2.8, { blooms: 0 }); e.shape([[-12, -68], [-12, -76], [-2, -84], [6, -90], [9, -80], [13, -72], [2, -66]], k, 2.6, { blooms: 0 });
    [[-18, -43], [8, -44], [22, -46], [-6, -60], [12, -62]].forEach((q, i) => e.line([[q[0] - 2, q[1] - 1], [q[0], q[1]], [q[0] + 3, q[1] + 1]], 2.6, { color: [P.rose, P.gold, P.sage][i % 3], taper: 2, amp: .2 }));
    e.shape(ell(3, -91, 6, 6, 8), P.rose, 2.4, { blooms: 0, strength: 1.4 });
  };

  T.bowl = function (c, x, y, s, seed) {
    const e = easel(c, x, y, s, seed);
    e.line([[14, -58], [38, -100], [62, -142]], 9, { color: P.gold, taper: 8 }); e.line([[9, -59], [33, -101], [57, -143]], 2.2); e.line([[19, -57], [43, -99], [67, -141]], 2.2); e.line([[56, -143], [62, -149], [68, -141]], 2.4, { taper: 4 });
    e.shape(ell(0, -62, 70, 15, 14), P.paper, 3.6, { strength: .6 }); e.shape([[-60, -60], [-34, -68], [-8, -64], [16, -70], [44, -66], [60, -60], [30, -51], [-28, -51]], P.pink, 2.2, { blooms: 1 });
    e.shape([[-71, -62], [-66, -34], [-46, -10], [-24, -1], [0, 1], [24, -1], [47, -10], [66, -34], [71, -62], [40, -50], [0, -47], [-40, -50]], P.paper, 4.2, { to: P.gold, dir: [.8, .5], strength: .65 });
    e.line([[-65, -36], [-30, -23], [0, -21], [32, -23], [65, -36]], 6, { color: P.aqua, taper: 6 }); e.line([[-61, -29], [-28, -15], [0, -13], [30, -15], [60, -28]], 1.8);
    e.shape([[38, -60], [48, -56], [52, -40], [47, -30], [42, -38], [36, -46]], P.pink, 2.2, { blooms: 0 });
  };

  T.pin = function (c, x, y, s, seed) {
    const e = easel(c, x, y, s, seed);
    e.fill(ell(4, 4, 104, 6, 12), P.rose, { strength: .35, blooms: 0, rim: 0 });
    [[-1, 0], [1, 0]].forEach(([d]) => e.shape([[d * 72, -13], [d * 92, -15], [d * 104, -11], [d * 105, -3], [d * 92, 0], [d * 72, -2]], P.rose, 2.8, { blooms: 0 }));
    e.shape([[-74, -19], [0, -21], [74, -20], [79, -8], [74, 3], [0, 4], [-74, 3], [-79, -8]], P.gold, 3.6, { strength: .8, blooms: 2 });
    [[-60, -13, 10], [-20, -9, 40], [-50, -3, 30]].forEach(q => e.line([[q[0], q[1]], [(q[0] + q[2]) / 2, q[1] - 1], [q[2], q[1] + 1]], 1.2, { alpha: .6 }));
  };

  T.flour = function (c, x, y, s, seed) {
    const e = easel(c, x, y, s, seed);
    e.shape([[-42, 0], [-46, -30], [-42, -86], ...cn(-46, -108), [-22, -102], [0, -108], [22, -102], ...cn(46, -109), [42, -86], [46, -30], [42, 0], [0, 3]], P.paper, 3.8, { strength: 1.1, blooms: 2, to: P.gold, dir: [.9, .3] });
    e.line([[-42, -90], [0, -86], [42, -90]], 1.8); e.line([[-34, -8], [-37, -40], [-34, -74]], 1.2);
    SB.letter(c, 'flour', ...e.at(-28, -48), 13 * s, seed + 3, 2.6 * s); e.shape([[0, -14], [-11, -26], [-8, -34], [0, -29], [8, -34], [11, -26]], P.rose, 2, { blooms: 0 });
  };

  /* ---- Page pieces ---- */
  const A = SB.ART = {};
  // Project pictures. Dog, field and boot are whole little scenes, drawn around the middle of the frame.
  T.washer = function (c, x, y, s, seed) {
    const e = easel(c, x, y, s, seed);
    [-44, 44].forEach(d => e.shape(box(d - 9, -6, 18, 9), P.ink, 2));
    e.shape(box(-62, -152, 124, 148), P.paper, 4, { to: P.pink, dir: [1, .6], strength: .6, blooms: 3 });
    e.shape(box(-62, -152, 124, 32), P.pink, 3, { strength: 1 });
    [-44, -23].forEach(d => { e.shape(ell(d, -136, 7.5, 7.5), P.gold, 2, { blooms: 0 }); e.line([[d, -141], [d + 1, -136]], 1.6); });
    e.shape(box(4, -144, 46, 16), P.aqua, 2, { blooms: 0 }); e.line([[11, -136], [24, -137], [42, -135]], 1.5);
    e.shape(ell(0, -61, 46, 46, 18), P.gold, 3.4, { to: D(P.gold), dir: [.6, .8] });
    e.shape(ell(0, -61, 35, 35, 16), P.aqua, 3, { blooms: 3 });
    e.shape([[-33, -54], [-22, -64], [-9, -55], [3, -67], [16, -57], [31, -62], [30, -45], [16, -30], [0, -27], [-17, -31], [-30, -43]], P.rose, 2.2, { blooms: 2 });
    e.shape([[-6, -45], [4, -56], [15, -49], [12, -36], [-1, -33]], P.paper, 1.8, { blooms: 0 });
    e.line([[-24, -72], [-15, -85], [0, -90]], 3, { color: P.paper }); e.line([[46, -66], [55, -62], [46, -56]], 3);
    [[-80, -112, 8], [-88, -138, 5], [79, -92, 9], [88, -122, 6], [76, -146, 4.5], [-78, -84, 4.5]].forEach(q => { e.shape(ell(q[0], q[1], q[2], q[2], 9), P.paper, 1.8, { blooms: 0, strength: .3 }); e.line([[q[0] - q[2] * .5, q[1] - q[2] * .1], [q[0] - q[2] * .1, q[1] - q[2] * .5]], 1.2, { color: P.aqua }); });
  };
  T.dog = function (c, x, y, s, seed) {
    const e = easel(c, x, y, s, seed), tan = '#CDAA7C';
    e.shape(ell(92, -104, 20, 20), P.paper, 2.4, { strength: .5 });
    e.shape([[-170, -28], [-120, -66], [-70, -48], [-20, -74], [40, -52], [100, -70], [170, -34], [170, 20], [-170, 20]], P.sage, 2.8, { blooms: 4 });
    e.shape([...cn(-170, 0), [-60, -3], [50, 2], ...cn(170, -2), ...cn(170, 160), ...cn(-170, 160)], P.aqua, 3, { to: D(P.aqua), dir: [0, 1], blooms: 6 });
    // back and tail, then the head
    e.shape([[34, 38], [48, 14], [72, 6], [92, 18], [98, 38]], tan, 3); e.line([[92, 22], [108, 8], [106, -12]], 7, { color: D(P.gold), taper: 10 });
    e.shape([[-46, 52], [-50, 14], [-44, -26], [-20, -48], [10, -48], [34, -26], [40, 14], [36, 52]], tan, 4, { to: P.gold, dir: [.5, .9], blooms: 2 });
    e.shape([[-38, -38], [-60, -34], [-74, -4], [-70, 26], [-56, 28], [-46, 4]], P.hair, 3.4, { strength: .7, cover: '#8A6248' });
    e.shape([[28, -38], [50, -34], [64, -4], [60, 26], [46, 28], [36, 4]], P.hair, 3.4, { strength: .7, cover: '#8A6248' });
    e.shape([[-31, 16], [-20, -2], [-5, -6], [10, -2], [21, 16], [14, 32], [-5, 37], [-24, 32]], P.paper, 2.6, { strength: .4 });
    e.shape([[-12, 26], [-5, 28], [2, 26], [2, 42], [-5, 47], [-12, 42]], P.rose, 2.2, { blooms: 0 });
    e.shape([[-16, 0], [-5, -4], [6, 0], [2, 10], [-5, 13], [-12, 10]], P.ink, 2, { strength: 1.6, blooms: 0 });
    e.line([[-5, 13], [-6, 21], [-14, 26], [-23, 21]], 2.4); e.line([[-6, 21], [3, 26], [13, 21]], 2.4);
    [-23, 13].forEach(d => { e.shape(ell(d, -16, 5.5, 6.5, 9), P.ink, 1.6, { strength: 1.8, blooms: 0 }); e.fill(ell(d + 2, -18.5, 1.8, 1.8, 6), P.paper, { cover: P.paper, blooms: 0, shift: [0, 0] }); e.line([[d - 7, -30], [d, -34], [d + 7, -31]], 2); });
    // water over the shoulders, rings and lily pads
    e.fill([...cn(-175, 44), [-46, 45], [-5, 49], [40, 45], [74, 38], ...cn(175, 40), ...cn(175, 165), ...cn(-175, 165)], P.aqua, { cover: true, to: D(P.aqua), dir: [0, 1], strength: 1, blooms: 5 });
    [[[-84, 52], [-46, 45], [-5, 49], [40, 45], [74, 38], [114, 40]], [[-96, 70], [-40, 62], [30, 65], [92, 58]], [[-60, 86], [0, 80], [58, 84]]].forEach((p, i) => e.line(p, 2.8 - i * .5, { color: i ? P.paper : P.ink, taper: 16 }));
    e.shape(ell(-92, 110, 34, 12, 14), P.sage, 2.6); e.line([[-92, 110], [-66, 104]], 1.6); SB.rose(c, x - 98 * s, y + 98 * s, 13 * s, seed + 7); e.shape(ell(86, 122, 27, 9, 12), P.sage, 2.4);
    [[-122, 0], [-112, 14], [-130, 22]].forEach((q, i) => { e.line([[q[0], q[1] + 40], [q[0] + 3, q[1]], [q[0] + 1, q[1] - 46]], 3, { color: D(P.sage) }); e.shape(ell(q[0] + 1, q[1] - 44, 4.5, 14, 9), P.hair, 2, { cover: '#8A6248', strength: .5, blooms: 0 }); });
  };
  T.field = function (c, x, y, s, seed) {
    const e = easel(c, x, y, s, seed);
    e.shape(ell(-66, -86, 25, 25, 14), P.gold, 3, { strength: .8 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .1; e.line([[-66 + Math.cos(a) * 32, -86 + Math.sin(a) * 32], [-66 + Math.cos(a) * 43, -86 + Math.sin(a) * 43]], 2.6, { color: P.gold, taper: 6 }); }
    [0, 1, 2].forEach(i => { const p = []; for (let k = 0; k <= 16; k++) p.push([-8 + k * 7.6, -112 + k * 2.6 + i * 17 + Math.sin(k * 1.05 + i * .5) * 6]); e.line(p, 3, { color: P.rose, taper: 14 }); }); // the solar storm
    e.shape([[-170, 12], [-110, -20], [-40, -4], [30, -26], [100, -8], [170, -18], [170, 50], [-170, 50]], P.sage, 2.8, { blooms: 4 });
    e.shape([...cn(-170, 34), [0, 28], ...cn(170, 34), ...cn(170, 160), ...cn(-170, 160)], P.gold, 3, { to: P.rose, dir: [0, 1], strength: .8, blooms: 4 });
    for (let i = -5; i <= 5; i++) e.line([[i * 14, 34], [i * 34, 88], [i * 62, 158]], 2.6, { alpha: .7 });
    for (let i = -4; i <= 4; i++) { if (Math.abs(i) < 2) continue; [[24, 62], [38, 96], [52, 132]].forEach(q => { const X = i * q[0] + q[0] / 2, Y = q[1]; if (Math.abs(X) < 142) { [-1, 1].forEach(d => e.shape([[X, Y], [X + d * 4, Y - 9], [X + d * 13, Y - 12], [X + d * 9, Y - 3]], P.sage, 1.6, { strength: 1.2, blooms: 0 })); } }); }
    // tractor, side on
    e.shape(box(-4, -30, 44, 44), P.aqua, 3); e.shape(box(-11, -39, 58, 10), P.rose, 3);
    e.shape([[-66, 48], [-68, 18], [-58, 10], [-6, 8], [-2, 14], [48, 14], [56, 26], [54, 50]], P.rose, 3.6, { to: D(P.rose), dir: [.4, 1], blooms: 2 });
    [-54, -44, -34].forEach(d => e.line([[d, 20], [d, 34]], 1.8)); e.shape(box(-40, -14, 7, 24), P.ink, 2, { strength: .8 });
    e.line([[-36, -19], [-41, -28], [-34, -35], [-39, -45]], 2.2, { alpha: .7 });
    [[34, 50, 32, 0], [-48, 62, 19, 1]].forEach(q => { e.shape(ell(q[0], q[1], q[2], q[2], 18), P.hair, 3.6, { cover: '#7B5A47', strength: .6 }); e.shape(ell(q[0], q[1], q[2] * .52, q[2] * .52, 12), P.gold, 2.4, { blooms: 0 }); e.shape(ell(q[0], q[1], q[2] * .16, q[2] * .16, 7), P.paper, 1.8, { blooms: 0 }); });
  };
  T.boot = function (c, x, y, s, seed) {
    const g = easel(c, x, y, s, seed), e = easel(c, x + 4 * s, y - 2 * s, s * .86, seed + 3), dark = { strength: .9, cover: '#7B5A47', blooms: 0 };
    const bar = p => { g.line(p, 11, { taper: 1 }); g.line(p, 6.5, { color: '#C98468', taper: 1, amp: .4 }); };
    g.shape([...cn(-170, -14), [0, -17], ...cn(170, -14), ...cn(170, 170), ...cn(-170, 170)], P.paper, 2.4, { to: P.gold, dir: [0, 1], strength: .7, blooms: 4 });
    [4, 32, 72, 122].forEach(Y => bar([[-170, Y + 3], [0, Y], [170, Y + 2]])); [-4, -3, -2, -1, 0, 1, 2, 3, 4].forEach(i => bar([[i * 34, -12], [i * 47, 60], [i * 66, 165]]));
    // the platform, with its toe opening
    e.shape(ell(0, 70, 132, 30, 24), P.aqua, 4, { to: D(P.aqua), dir: [1, .3], strength: .75, blooms: 4 }); e.shape(ell(-98, 70, 21, 10, 14), P.paper, 2.8, { strength: 1 });
    // work boot: sole, foot, padded collar, laces
    e.shape([[0, -100], [54, -102], [57, -40], [66, 14], [66, 56], [-82, 58], [-92, 40], [-84, 18], [-58, 6], [-26, -6], [-8, -34]], P.gold, 4.2, { to: D(P.gold), dir: [.5, .9], blooms: 3 });
    e.shape([[-90, 50], [-30, 54], [67, 50], [69, 66], [40, 67], [34, 61], [16, 62], [10, 69], [-88, 67]], P.hair, 3, dark);
    e.shape([[-4, -100], [4, -110], [50, -111], [58, -101], [54, -88], [2, -87]], P.hair, 3, dark);
    e.line([[-88, 38], [-66, 26], [-50, 34], [-46, 52]], 2.2); e.line([[20, -86], [16, -36], [-6, 2], [-22, 26]], 1.8);
    [[1, -72], [-1, -54], [-6, -37], [-17, -20], [-32, -6]].forEach(q => { e.line([[q[0] - 3, q[1] + 3], [q[0] + 10, q[1] - 1], [q[0] + 21, q[1] + 5]], 4.4, { taper: 2 }); e.line([[q[0] - 2, q[1] + 3], [q[0] + 10, q[1] - 1], [q[0] + 20, q[1] + 5]], 2.2, { color: P.paper, taper: 2, amp: .3 }); });
    // the sliding heel cup, and the two straps
    e.shape([[22, 64], [28, 34], [46, 14], [66, -22], [78, -24], [82, 20], [80, 65]], P.rose, 3.6, { blooms: 2 }); [38, 50, 62].forEach(d => e.shape(ell(d, 51, 3, 3, 7), P.paper, 1.5, { blooms: 0 }));
    e.shape([[-6, -24], [30, -20], [76, -22], [77, -11], [30, -8], [-14, -13]], P.hair, 2.4, dark);
    e.shape([[-52, 5], [-42, 0], [-26, 34], [-20, 66], [-32, 68], [-38, 38]], P.hair, 2.4, dark);
  };

  T.planner = function (c, x, y, s, seed) { // an open week, a pencil and a sleepy moon outside
    const e = easel(c, x, y, s, seed);
    e.shape([[60, -196], [38, -188], [30, -166], [40, -146], [62, -139], [80, -147], [62, -153], [54, -168], [58, -184], [72, -194]], P.gold, 2.6, { strength: .7, blooms: 1 });
    [[-64, -178], [-28, -196], [-88, -144], [4, -160], [92, -178]].forEach(q => { e.line([[q[0] - 6, q[1]], [q[0] + 6, q[1]]], 2.4, { color: P.paper, taper: 5 }); e.line([[q[0], q[1] - 7], [q[0], q[1] + 7]], 2.4, { color: P.paper, taper: 5 }); });
    e.shape([...cn(-108, -112), [0, -106], ...cn(108, -112), ...cn(116, 6), [0, 12], ...cn(-116, 6)], P.rose, 4, { to: D(P.rose), dir: [.4, 1], blooms: 3 });
    [-1, 1].forEach(d => { e.shape([...cn(0, -104), [d * 26, -116], [d * 64, -117], ...cn(d * 99, -110), ...cn(d * 106, -4), [d * 66, -10], [d * 28, -9], ...cn(0, 3)], P.paper, 3, { strength: .45, blooms: 2 }); });
    e.line([[0, -104], [1, -50], [0, 3]], 2.4);
    // left page: three things to do. right page: the month
    [-86, -60, -34].forEach((Y, i) => { e.shape(box(-88 - i, Y - 7, 13, 13), i < 2 ? P.pink : P.paper, 2, { blooms: 0 }); if (i < 2) e.line([[-86 - i, Y - 1], [-82 - i, Y + 4], [-72 - i, Y - 10]], 2.8, { color: D(P.sage), taper: 4 }); e.line([[-66, Y], [-42, Y - 2], [-18 - i * 7, Y]], 2.2, { taper: 8 }); });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) e.shape(box(15 + i * 20, -96 + j * 20, 14, 13), [P.paper, P.aqua, P.paper, P.pink, P.paper][(i * 2 + j * 3) % 5], 1.5, { blooms: 0, strength: .7 });
    e.fill([[63, -44], [55, -52], [57, -58], [63, -55], [69, -58], [71, -52]], P.rose, { strength: 1.7, blooms: 0, shift: [0, 0] });
    e.shape([[-9, -4], [7, -4], [8, 30], [0, 23], [-8, 31]], P.aqua, 2.4, { blooms: 0 });
    e.shape([[52, 20], [122, -20], [128, -11], [58, 29]], P.gold, 2.6, { blooms: 0 }); e.shape([[52, 20], [58, 29], [41, 31]], P.paper, 2, { blooms: 0 });
  };

  const letters = (c, s, cx, y, size, seed, w) => SB.letter(c, s, cx - SB.letterWidth(s, size) / 2, y, size, seed, w);
  const flourish = (c, cx, y, w, seed) => {
    [-1, 1].forEach(d => {
      const p = []; for (let i = 0; i <= 22; i++) { const t = i / 22; p.push(t < .55 ? [cx + d * (16 + t * w * 1.35), y + Math.sin(t * 11) * 6] : [cx + d * (w * .76 + Math.cos((t - .55) * 17) * 17 * (1.25 - t)), y - 3 - Math.sin((t - .55) * 17) * 15 * (1.3 - t)]); }
      SB.ink(c, SB.curve(p, false, 2), { w: 2.8, seed: seed + d, amp: .6 });
    });
    const e = easel(c, cx, y, 1, seed); e.shape([[0, 11], [-11, 0], [-9, -8], [-2, -7], [0, -3], [4, -8], [10, -7], [11, 1]], P.rose, 2.4, { blooms: 0 });
  };

  A.curtain = [1500, 190, c => { SB.ruffle(c, -30, 20, 1560, 138, 400, { folds: 19, sag: 0, flare: 1.03 }); }];
  A.laceDown = [1560, 74, c => SB.lace(c, 1560, 600)];

  A.wreath = [800, 660, c => {
    const cx = 400, cy = 335, rx = 318, ry = 250, ring = (k, j) => Array.from({ length: 26 }, (_, i) => { const a = i / 26 * TAU; return [cx + Math.cos(a) * rx * k + Math.sin(a * 5 + j) * 7, cy + Math.sin(a) * ry * k + Math.cos(a * 4 + j) * 7]; });
    const inner = SB.curve(ring(.95, 0), true);
    SB.wash(c, inner, { color: P.pink, seed: 501, strength: .16, cover: SB.shade(P.paper, .5), blooms: 5, shift: [0, 0] });
    SB.ink(c, SB.curve(ell(cx, cy, rx * .87, ry * .85, 20), true), { w: 1.8, seed: 502, closed: true, amp: 1.6, alpha: .7 });
    SB.vine(c, ring(1, 0), 510, { closed: true, gap: 27, leaf: 46 });
    SB.vine(c, ring(1.0, 3), 540, { closed: true, gap: 52, leaf: 38 });
    [[2.36, 58], [2.72, 42], [2.03, 41], [3.08, 30], [.8, 55], [.43, 43], [1.13, 39], [.1, 29], [3.92, 45], [4.24, 31], [5.5, 44], [5.18, 30]].forEach((q, i) => SB.rose(c, cx + Math.cos(q[0]) * rx, cy + Math.sin(q[0]) * ry, q[1], 520 + i * 3));
    SB.bow(c, cx, cy + ry + 4, .92, 560, P.aqua);
    const name = SB.CONTENT.name.toLowerCase().trim(), w = name.split(/\s+/), lines = w.length > 1 ? [w[0], w.slice(1).join(' ')] : w;
    if (SB.canLetter(name)) {
      const size = Math.min(72, ...lines.map(l => (lines.length > 1 ? 365 : 440) / SB.letterWidth(l, 1)));
      lines.forEach((l, i) => letters(c, l, cx, cy - (lines.length > 1 ? 58 : -10) + i * size * 2.05, size, 570 + i * 20, Math.max(5, size * .115)));
    }
    letters(c, 'portfolio', cx, cy + 148, 24, 590, 3); flourish(c, cx, cy + 183, 90, 595);
  }];

  A.vine = [1000, 130, c => {
    SB.vine(c, [[24, 70], [130, 46], [250, 82], [370, 54], [440, 66]], 801, { gap: 38, leaf: 40 }); SB.vine(c, [[976, 62], [866, 84], [750, 46], [630, 78], [560, 64]], 830, { gap: 38, leaf: 40 });
    SB.leaf(c, 470, 70, 3.0, 62, 850); SB.leaf(c, 530, 68, .15, 62, 853); SB.rose(c, 456, 74, 29, 860); SB.rose(c, 546, 72, 28, 863); SB.rose(c, 500, 64, 45, 866);
  }];

  const heading = (t, seed) => [Math.ceil(SB.letterWidth(t, 50)) + 90, 180, c => { const cx = (SB.letterWidth(t, 50) + 90) / 2; letters(c, t, cx, 106, 50, seed, 6); flourish(c, cx, 156, 120, seed + 40); }];
  A.workTitle = heading('the gallery', 900); A.aboutTitle = heading('a small recipe', 930); A.contactTitle = heading('place an order', 960);

  // Framed pictures: alternating rectangular and oval gilt frames, each with its own wallpaper.
  function wallpaper(c, k, x, y, w, h, seed) {
    const r = SB.rng(seed);
    if (k % 3 === 0) for (let i = 0; i < w / 34; i++) SB.wash(c, SB.curve(box(x + i * 34 + 5, y - 5, 15, h + 10), true), { color: P.pink, seed: seed + i, blooms: 1, strength: .75 });
    if (k % 3 === 1) for (let j = 0; j < h / 40; j++) for (let i = 0; i < w / 44; i++) SB.wash(c, SB.blob(x + i * 44 + (j % 2) * 22 + 6, y + j * 40 + 12, 6.5, 6, r, .3), { color: P.paper, seed: seed + j * 12 + i, cover: SB.shade(P.paper, .3), blooms: 0 });
    if (k % 3 === 2) for (let j = 0; j < h / 62; j++) for (let i = 0; i < w / 66; i++) { const p = [], a0 = r() * 6, X = x + i * 66 + (j % 2) * 33 + 8, Y = y + j * 62 + 22; for (let q = 0; q <= 14; q++) p.push([X + Math.cos(a0 + q * .6) * q * 1.1, Y + Math.sin(a0 + q * .6) * q * 1.1]); SB.ink(c, SB.curve(p, false, 2), { w: 2.8, seed: seed + j * 9 + i, color: P.paper }); }
  }
  ['teacup', 'cake', 'perfume', 'vase', 'letter', 'buttons', 'dog', 'washer', 'field', 'boot', 'planner'].forEach((name, k) => {
    A['pic-' + name] = [420, 460, c => {
      const oval = k % 2 === 1, cx = 210, cy = 248, sd = 1000 + k * 90;
      const f = (a, b) => SB.curve(oval ? ell(cx, cy, a, b, 18) : box(cx - a, cy - b, a * 2, b * 2), true, 2), ground = [P.paper, P.sage, P.aqua, P.pink, P.sage, P.rose, P.aqua, P.aqua, P.aqua, P.pink, P.sage][k], scene = { dog: 1, field: 1, boot: 1 }[name];
      SB.ink(c, SB.curve([[cx - 76, 84], [cx - 30, 40], [cx, 22]]), { w: 2.6, seed: sd }); SB.ink(c, SB.curve([[cx + 76, 84], [cx + 32, 42], [cx, 22]]), { w: 2.6, seed: sd + 1 });
      const n = oval ? 34 : 0, scal = [];
      if (oval) for (let i = 0; i < n * 2; i++) { const a = i / n / 2 * TAU, q = i % 2 ? 1 : .955; scal.push([cx + Math.cos(a) * 184 * q, cy + Math.sin(a) * 192 * q]); }
      const outer = oval ? SB.curve(scal, true, 2) : f(170, 180);
      SB.wash(c, outer, { color: P.gold, to: D(P.gold), dir: [.6, .8], seed: sd + 2, cover: true, blooms: 5, shift: [2, 2] }); SB.ink(c, outer, { w: 4.4, seed: sd + 3, closed: true });
      SB.ink(c, oval ? f(166, 172) : f(157, 167), { w: 1.5, seed: sd + 4, closed: true });
      const inn = oval ? f(148, 154) : f(138, 148);
      c.save(); SB.trace(c, inn); c.clip();
      SB.wash(c, inn, { color: ground, seed: sd + 5, cover: true, blooms: 4, strength: .85, shift: [0, 0] }); if ((!scene || name === 'boot') && name !== 'planner') wallpaper(c, [0, 1, 2, 1, 2, 1, 0, 1, 0, 1][k], cx - 150, cy - 155, 300, 250, sd + 6);
      if (scene) T[name](c, cx, cy + (name === 'boot' ? 18 : 0), 1, 60 + k);
      else {
        const tb = SB.curve([...cn(cx - 160, cy + 84), [cx, cy + 80], ...cn(cx + 160, cy + 86), ...cn(cx + 160, cy + 170), ...cn(cx - 160, cy + 170)], true);
        SB.wash(c, tb, { color: k === 5 || k === 3 ? P.sage : P.pink, seed: sd + 60, cover: true, blooms: 2, strength: .8 }); SB.ink(c, tb, { w: 3, seed: sd + 61, closed: true });
        T[name](c, cx - (name === 'perfume' ? 16 : 0), cy + 112, name === 'vase' ? 1.08 : name === 'cake' ? 1.12 : name === 'letter' ? 1.25 : name === 'washer' ? 1.3 : name === 'planner' ? 1.05 : 1.32, 60 + k);
      }
      c.restore();
      SB.ink(c, inn, { w: 3.6, seed: sd + 62, closed: true });
      if (!oval) [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach((q, i) => { const X = cx + q[0] * 155, Y = cy + q[1] * 165; SB.leaf(c, X, Y, Math.atan2(0, -q[0]), 36, sd + 64 + i); SB.leaf(c, X, Y, Math.atan2(-q[1], 0), 36, sd + 69 + i); SB.rose(c, X, Y, 21, sd + 74 + i); });
      SB.bow(c, cx, 50, .62, sd + 80, k % 2 ? P.aqua : P.pink);
    }];
  });

  A.ringing = [560, 470, c => {
    const e = easel(c, 280, 405, 1, 77);
    e.shape(ell(0, -6, 232, 42, 20), P.sage, 4, { blooms: 4 });
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; e.shape(ell(Math.cos(a) * 206, -8 + Math.sin(a) * 33, 24, 10, 9), P.paper, 2, { strength: .35, blooms: 0, shift: [0, 0] }); }
    e.shape(ell(0, -8, 192, 28, 20), P.paper, 2.4, { strength: .4 });
    T.phone(c, 280, 402, 1.55, 48);
    [[-1.05, 1], [-.68, .8], [-2.1, 1], [-2.46, .8], [-1.57, .75]].forEach((q, i) => { const a = q[0], b = d => [280 + Math.cos(a) * d * 1.15, 262 + Math.sin(a) * d]; SB.ink(c, SB.curve([b(150), b(150 + 24 * q[1]), b(150 + 50 * q[1])], false, 2), { w: 4, seed: 990 + i, color: P.rose, taper: 20 }); });
  }];
  A.bow = [160, 130, c => SB.bow(c, 80, 48, .95, 950, P.pink)];

  // Seamless wall tiles, used as CSS backgrounds.
  SB.tile = function (kind) {
    const W = kind === 'boards' ? 320 : 240, c = SB.canvas(W, 240), g = c.getContext('2d'), base = { boards: P.paper, roses: P.pink, swirls: P.sage }[kind], r = SB.rng(kind.length);
    g.fillStyle = SB.shade(P.paper, .25); g.fillRect(0, 0, W, 240);
    g.fillStyle = SB.shade(base, 0, kind === 'boards' ? .4 : kind === 'roses' ? .45 : .8); g.fillRect(0, 0, W, 240);
    const col = (x, w, f) => { g.fillStyle = f; g.beginPath(); for (let y = 0; y <= 240; y += 4) g.lineTo(x + Math.sin(y / 240 * TAU * 2) * 1.3, y); for (let y = 240; y >= 0; y -= 4) g.lineTo(x + w + Math.sin(y / 240 * TAU + 1) * 1.3, y); g.fill(); };
    if (kind === 'boards') for (let i = 0; i < 4; i++) { col(i * 80 + 6, 1.6, SB.shade(P.gold, -.2, .4)); col(i * 80 + 12, 8, SB.shade(P.gold, 0, .1)); }
    if (kind === 'roses') { for (let i = 0; i < 4; i++) col(i * 60 + 6, 26, SB.shade(P.paper, .4, .6)); [[79, 70], [199, 184]].forEach((q, i) => { const t = SB.canvas(180, 180), h = t.getContext('2d'); h.scale(2, 2); SB.leaf(h, 50, 51, .7, 26, 5 + i); SB.leaf(h, 40, 51, 2.5, 24, 15 + i); SB.rose(h, 45, 45, 15, 25 + i); g.globalAlpha = .5; g.drawImage(t, q[0] - 45, q[1] - 45, 90, 90); g.globalAlpha = 1; }); }
    if (kind === 'swirls') [[60, 60, 0], [180, 62, 2], [118, 122, 4], [62, 184, 3], [182, 182, 5], [118, 24, 1.4], [120, 214, .7]].forEach((q, i) => { const half = d => { const p = []; let x = q[0], y = q[1]; for (let k = 0; k < 60; k++) { const a = q[2] + (k / 60) * (k / 60) * 9; p.push([x, y]); x += d * Math.cos(a) * 1.15; y += d * Math.sin(a) * 1.15; } return p; }; // an S-scroll that curls up at both ends
      SB.ink(g, SB.resample(half(-1).reverse().concat(half(1).slice(1)), 2), { w: 3.4, seed: 50 + i, color: P.paper, alpha: .5 }); });
    for (let i = 0; i < 2200; i++) { g.fillStyle = SB.shade(P.ink, 0, r() * .07); g.fillRect(r() * W, r() * 240, 1 + r(), 1 + r()); }
    return 'url(' + c.toDataURL() + ')';
  };
})(window.SB);
