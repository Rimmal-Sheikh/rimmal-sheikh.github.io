// The baker's kitchen in the morning. Still layers are plain draw functions; moving parts are
// {name, box:[x,y,w,h], pivot:[x,y], draw(ctx)}.
(function (SB) {
  const P = SB.PAL, D = SB.darker, T = SB.things, { cn, ell, easel } = SB.kit;
  const quad = (a, b, c, d) => SB.curve([...cn(...a), ...cn(...b), ...cn(...c), ...cn(...d)], true);
  const line = (c, p, w, seed, o) => SB.ink(c, SB.curve(p), Object.assign({ w, seed }, o));
  const rail = x => 652 - x * .018, skirt = x => 872 - x * .012; // the room tilts a little

  // W wide, with extra wall (dy) above when the screen is tall. Drawn with y = 0 at the usual ceiling.
  function room(c, W, dy) {
    const E = W + 20, top = -dy - 20;
    const r = SB.rng(2001);
    SB.wash(c, quad([-20, top], [E, top], [E, rail(E)], [-20, rail(-20)]), { color: P.gold, seed: 2002, strength: .05, blooms: 7, shift: [0, 0] });
    for (let i = 0; i < W / 76 + 1; i++) { // boards, unevenly spaced
      const x = i * 76 + r() * 14 - 10, lean = (x - 720) * .02;
      SB.wash(c, quad([x + 4, top], [x + 15 + r() * 6, top], [x + 15 + lean, rail(x)], [x + 4 + lean, rail(x)]), { color: P.gold, seed: 2010 + i, strength: .12, blooms: 0, layers: 3, shift: [0, 0] });
      line(c, [[x, top], [x + lean * .5 + 2, 300 - dy / 2], [x + lean, rail(x)]], 2, 2040 + i, { alpha: .42, gap: .5 });
    }
    // sage paper below the rail
    SB.wash(c, quad([-20, rail(-20)], [E, rail(E)], [E, skirt(E)], [-20, skirt(-20)]), { color: P.sage, seed: 2070, blooms: 9, shift: [0, 0], cover: true });
    for (let j = 0; j < 3; j++) for (let i = 0; i < W / 90 + 1; i++) {
      const X = i * 90 + (j % 2) * 45 + r() * 14, Y = 706 + j * 60 - X * .015 + r() * 8, a0 = r() * 6, half = d => { const p = []; let x = X, y = Y; for (let k = 0; k < 50; k++) { const a = a0 + (k / 50) * (k / 50) * 8.6; p.push([x, y]); x += d * Math.cos(a) * 1.1; y += d * Math.sin(a) * 1.1; } return p; };
      SB.ink(c, SB.resample(half(-1).reverse().concat(half(1).slice(1)), 2), { w: 3.6, seed: 2100 + j * 40 + i, color: P.paper, alpha: .62 });
    }
    SB.wash(c, quad([-20, rail(-20) - 13], [E, rail(E) - 13], [E, rail(E) + 13], [-20, rail(-20) + 13]), { color: P.gold, seed: 2180, cover: true, blooms: 5, strength: .9, shift: [0, 2] });
    [[-13, 3.4], [-6, 1.2], [13, 3.4]].forEach((q, i) => line(c, [[-20, rail(-20) + q[0]], [W / 2, rail(W / 2) + q[0] + 1], [E, rail(E) + q[0]]], q[1], 2182 + i));
    for (let i = 0; i < W / 90; i++) { const x = r() * W; line(c, [[x, rail(x) + 3], [x + 30, rail(x) + 1 + r() * 4], [x + 60 + r() * 40, rail(x) + 3]], 1.1, 2190 + i, { alpha: .6 }); }
    // floor: pink and cream tiles running to a slightly wrong vanishing point
    const vy = 430, vx = 640, rows = [0, 27, 63, 112, 178, 262], at = (i, k) => { const y = skirt(0) + 12 + rows[k], s = (y - vy) / (skirt(0) + 12 - vy); return [vx + (i * 74 - 760) * s + (k % 2 ? 3 : -2), y - (vx + (i * 74 - 760) * s) * .012 + ((i * 7 + k * 3) % 5) - 2]; };
    const n = Math.ceil((W + 120) / 74) + 2; // tiles across
    for (let k = 0; k < 5; k++) for (let i = 0; i < n; i++) {
      const q = [at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)]; if (q[1][0] < -10 && q[2][0] < -10 || q[0][0] > W + 10 && q[3][0] > W + 10) continue;
      SB.wash(c, quad(...q), { color: (i + k) % 2 ? P.pink : P.paper, seed: 2220 + k * 50 + i, blooms: 0, layers: 3, strength: (i + k) % 2 ? .95 : .35, cover: true, shift: [1, 1] });
    }
    for (let k = 1; k < 5; k++) line(c, [at(0, k), at(n >> 1, k), at(n, k)], 1.6, 2400 + k, { alpha: .7 });
    for (let i = 0; i <= n; i++) line(c, [at(i, 0), at(i, 2), at(i, 5)], 1.6, 2410 + i, { alpha: .7 });
    SB.wash(c, quad([-20, skirt(-20) - 12], [E, skirt(E) - 12], [E, skirt(E) + 13], [-20, skirt(-20) + 13]), { color: P.gold, seed: 2440, cover: true, blooms: 4, strength: .8 });
    [-12, 13].forEach((d, i) => line(c, [[-20, skirt(-20) + d], [W / 2, skirt(W / 2) + d + 1], [E, skirt(E) + d]], 3.2, 2442 + i));
    // rose border along the top
    c.save(); c.translate(0, -dy);
    const vine = []; for (let x = -20, i = 0; x < W + 200; x += 190, i++) vine.push([x, 49 + (i % 2 ? 12 : -12) + (i * 5 % 7) - 3]);
    SB.vine(c, vine, 2460, { gap: 42, leaf: 32 });
    for (let k = 0; k * 1390 < W; k++) [[60, 52, 25], [236, 47, 32], [282, 60, 20], [462, 53, 25], [622, 47, 30], [664, 58, 19], [842, 50, 25], [1062, 40, 26], [1206, 47, 32], [1252, 58, 20]].forEach((q, i) => SB.rose(c, q[0] + k * 1390, q[1], q[2], 2500 + i + k * 20));
    c.restore();
  }

  function win(c) {
    const o = [[104, 128], [392, 120], [398, 470], [108, 478]], sky = quad([124, 146], [374, 139], [379, 456], [127, 462]);
    SB.wash(c, quad(...o), { color: P.gold, seed: 2601, cover: true, strength: .55, blooms: 3 });
    SB.wash(c, sky, { color: P.aqua, to: P.pink, dir: [.1, 1], seed: 2602, cover: SB.shade(P.paper, .7), blooms: 5, strength: 1, shift: [0, 0] });
    // rooftops across the way, with one lit window
    SB.wash(c, SB.curve([...cn(126, 460), ...cn(126, 408), [158, 384], ...cn(190, 406), ...cn(214, 406), ...cn(214, 384), ...cn(228, 384), ...cn(229, 414), [268, 392], ...cn(312, 420), [346, 402], ...cn(379, 418), ...cn(379, 456)], true), { color: P.sage, seed: 2603, strength: .75, blooms: 2, shift: [0, 0] });
    SB.wash(c, quad([264, 422], [278, 421], [279, 440], [265, 441]), { color: P.gold, seed: 2604, cover: SB.shade(P.paper, .2), strength: .5, blooms: 0, shift: [0, 0] });
    const sun = SB.blob(328, 268, 23, 23, SB.rng(2605), .1); SB.wash(c, sun, { color: P.gold, seed: 2605, cover: SB.shade(P.paper, .4), strength: .3, blooms: 1, shift: [0, 0] }); SB.ink(c, sun, { w: 1.6, seed: 2606, closed: true, alpha: .7 });
    SB.ink(c, quad(...o), { w: 4.2, seed: 2607, closed: true }); SB.ink(c, sky, { w: 2.6, seed: 2608, closed: true });
    [[-5, 3], [5, 3]].forEach((d, i) => line(c, [[250 + d[0], 143], [252 + d[0], 300], [253 + d[0], 459]], 2.6, 2610 + i)); [-5, 5].forEach((d, i) => line(c, [[125, 318 + d], [250, 314 + d], [377, 313 + d]], 2.6, 2612 + i));
    SB.wash(c, quad([246, 143], [255, 143], [258, 459], [248, 460]), { color: P.gold, seed: 2614, cover: true, strength: .5, blooms: 0, shift: [0, 0] }); SB.wash(c, quad([125, 313], [377, 308], [377, 318], [125, 323]), { color: P.gold, seed: 2615, cover: true, strength: .5, blooms: 0, shift: [0, 0] });
    const sill = quad([84, 474], [420, 464], [424, 486], [82, 497]); SB.wash(c, sill, { color: P.gold, seed: 2616, cover: true, strength: .7, blooms: 2 }); SB.ink(c, sill, { w: 3.8, seed: 2617, closed: true });
  }

  function curtain(c) {
    line(c, [[70, 108], [250, 100], [438, 104]], 9, 2650, { color: P.gold }); line(c, [[70, 104], [250, 96], [438, 100]], 2.4, 2651); line(c, [[70, 113], [250, 105], [438, 109]], 2.4, 2652);
    [70, 438].forEach((x, i) => { const p = SB.curve(ell(x, 107, 9, 9, 9), true); SB.wash(c, p, { color: P.gold, seed: 2653 + i, cover: true, blooms: 0 }); SB.ink(c, p, { w: 3, seed: 2655 + i, closed: true }); });
    SB.ruffle(c, 90, 118, 328, 104, 2660, { folds: 8, sag: -4, flare: 1.06 });
  }

  function stove(c) {
    const e = easel(c, 172, 912, 1, 81);
    [[-104, 0], [98, 0]].forEach(q => e.shape([[q[0] - 9, -22], [q[0] - 7, 4], [q[0] + 8, 4], [q[0] + 10, -22]], P.gold, 3));
    e.shape([[-138, -270], [-136, -286], [-120, -296], [0, -300], [122, -298], [138, -287], [139, -268], [138, -60], [134, -30], [118, -14], [0, -10], [-118, -14], [-134, -30], [-138, -60]], P.paper, 4.6, { strength: .8, to: P.gold, dir: [.8, .5], blooms: 5 });
    e.line([[-137, -262], [0, -266], [138, -262]], 2.4); e.line([[-137, -216], [0, -219], [138, -215]], 2.4);
    [-100, -58, 58, 100].forEach((x, i) => { e.shape(ell(x, -239, 13, 13, 10), i % 2 ? P.aqua : P.rose, 2.6, { blooms: 0 }); e.line([[x - 1, -249], [x + 1, -238], [x + 3, -231]], 2.2); });
    e.shape(ell(0, -240, 21, 17, 12), P.paper, 2.4); e.line([[0, -240], [6, -250]], 2.4); [0, 1, 2, 3, 4, 5].forEach(i => { const a = 3.4 + i * .52; e.line([[Math.cos(a) * 14, -240 + Math.sin(a) * 11], [Math.cos(a) * 16.5, -240 + Math.sin(a) * 13.5], [Math.cos(a) * 18, -240 + Math.sin(a) * 15]], 1.4, { taper: 2 }); });
    e.shape([[-112, -186], [-104, -196], [0, -200], [106, -196], [114, -186], [114, -62], [104, -48], [0, -44], [-104, -48], [-113, -62]], P.pink, 3.4, { strength: .6, blooms: 3 });
    e.shape([[-94, -176], [-84, -186], [84, -186], [94, -176], [92, -164], [0, -168], [-92, -164]], P.gold, 3, { blooms: 1 });
    e.shape([[-70, -142], [-58, -152], [58, -152], [70, -142], [70, -84], [58, -74], [-58, -74], [-70, -84]], P.hair, 3.2, { strength: .55, blooms: 3 });
    [[-44, -84, -14, -144], [-24, -84, 6, -144]].forEach(q => e.line([[q[0], q[1]], [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2], [q[2], q[3]]], 3, { color: P.paper, alpha: .4 }));
    e.shape(ell(-62, -301, 52, 7, 12), P.hair, 2.6, { strength: .7, blooms: 0 }); e.shape(ell(72, -301, 48, 7, 12), P.hair, 2.6, { strength: .7, blooms: 0 });
    // kettle
    const k = easel(c, 112, 610, 1.05, 82);
    k.line([[-34, -62], [-28, -104], [6, -118], [38, -102], [42, -62]], 8, { color: P.gold }); k.line([[-39, -62], [-33, -107], [6, -123], [43, -105], [47, -62]], 2.4); k.line([[-29, -62], [-23, -100], [6, -113], [33, -98], [37, -62]], 2);
    k.shape([[40, -36], [62, -44], [72, -70], [86, -74], [84, -58], [70, -22], [44, -12]], P.rose, 3.2, { blooms: 0 });
    k.shape([[-46, 0], [-55, -18], [-46, -50], [-22, -68], [4, -72], [30, -68], [52, -48], [58, -18], [50, 0], [0, 4]], P.rose, 4, { to: D(P.rose), dir: [.8, .5], blooms: 3 });
    k.shape([[-24, -66], [-16, -76], [4, -79], [24, -76], [32, -66], [4, -61]], P.rose, 2.8, { blooms: 0 }); k.shape(ell(4, -83, 7, 6, 8), P.gold, 2.4, { blooms: 0 });
    SB.rose(c, ...k.at(0, -30), 17, 823); SB.leaf(c, ...k.at(14, -26), .3, 20, 824); SB.leaf(c, ...k.at(-14, -26), 2.8, 20, 825);
  }

  function shelf(c) {
    [[322, 0], [520, 1]].forEach(([y, k]) => {
      const e = easel(c, 1278, y, 1, 91 + k);
      [-96, 96].forEach(d => { e.shape([[d - 7, 12], [d - 7, 52], [d + 2, 46], [d + 12, 26], [d + 20, 12]], P.gold, 2.8, { blooms: 0 }); });
      e.shape([...cn(-142, -4), ...cn(142, -10), ...cn(144, 9), ...cn(-140, 15)], P.gold, 3.8, { blooms: 3 }); e.line([[-120, 6], [0, 2], [120, 0]], 1.2, { alpha: .6 });
      for (let i = 0; i < 9; i++) { const x = -136 + i * 31, q = 10 - i * .7; e.shape([...cn(x, 6 + q), [x + 3, 20 + q], [x + 15, 28 + q], [x + 28, 20 + q], ...cn(x + 31, 6 + q)], P.paper, 2, { strength: .4, blooms: 0 }); e.fill(ell(x + 15, 15 + q, 3.4, 3.4, 7), P.rose, { blooms: 0, shift: [0, 0] }); }
    });
    T.cupcake(c, 1176, 319, .8, 95); T.cupcake(c, 1228, 317, .8, 93, P.paper); T.teacup(c, 1292, 316, .62, 96); T.teacup(c, 1376, 313, .54, 97);
    T.teacup(c, 1190, 518, .62, 98); T.buttons(c, 1288, 514, .78, 99); T.flour(c, 1380, 511, .8, 94);
  }

  function table(c) {
    const e = easel(c, 680, 1000, 1, 101), cx = 680, cy = 846, rx = 432, ry = 66;
    e.shape([[-26, -30], [-18, 40], [-34, 90], [36, 90], [20, 40], [28, -30]], P.gold, 3.6);
    const ang = (a, k, d) => [cx + Math.cos(a) * (rx + d), cy + Math.sin(a) * (ry + d * .2) + k], hem = [], n = 13;
    for (let i = 0; i < n; i++) { const on = k => ang(Math.acos(Math.max(-1, Math.min(1, -1 + 2 * k / n))), 112, 14); hem.push(...cn(...on(i)), ...[[.25, 19], [.5, 27], [.75, 19]].map(([k, d]) => { const q = on(i + k); return [q[0], q[1] + d]; })); }
    hem.push(...cn(...ang(0, 112, 14)));
    const hp = SB.curve(hem), drop = SB.curve([ang(Math.PI, 0, 0), ang(Math.PI, 60, 5), ang(Math.PI, 112, 14)]).concat(hp, SB.curve([ang(0, 112, 14), ang(0, 60, 5), ang(0, 0, 0)]), SB.curve([ang(0, 0, 0), ang(.8, 0, 0), ang(1.57, 0, 0), ang(2.34, 0, 0), ang(Math.PI, 0, 0)]));
    SB.wash(c, drop, { color: P.pink, to: P.rose, dir: [.3, 1], seed: 3000, cover: true, blooms: 7, shift: [0, 2] });
    const r = SB.rng(3001);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 15; i++) { const a = Math.PI - (i + .5 + (j % 2) * .5) / 15.5 * Math.PI, q = ang(a, 28 + j * 32 + r() * 5, 6 + j * 3); SB.wash(c, SB.blob(q[0], q[1], 7 * Math.max(.45, Math.sin(a)), 7.5, r, .3), { color: P.paper, cover: SB.shade(P.paper, .3), seed: 3010 + j * 20 + i, blooms: 0, layers: 3, shift: [0, 0] }); }
    for (let i = 1; i < n; i++) { const a = Math.acos(-1 + 2 * i / n); line(c, [ang(a, 104, 14), ang(a + .02, 62, 9), ang(a + .01, 18 + r() * 14, 3)], 2.2, 3070 + i, { alpha: .8 }); }
    SB.ink(c, hp.map(q => [q[0], q[1] - 13]), { w: 4.6, seed: 3090, color: P.aqua }); SB.ink(c, hp, { w: 4, seed: 3091 });
    [Math.PI, 0].forEach((a, i) => line(c, [ang(a, 0, 0), ang(a, 60, 5), ang(a, 112, 14)], 3.8, 3092 + i));
    const top = SB.curve(ell(cx, cy, rx, ry, 24), true); SB.wash(c, top, { color: P.paper, seed: 3095, cover: true, strength: .5, blooms: 7, shift: [0, 0] });
    SB.ink(c, SB.curve(ell(cx, cy, rx - 24, ry - 9, 24), true), { w: 1.6, seed: 3096, closed: true, alpha: .6 });
    for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283; SB.ink(c, SB.curve(ell(cx + Math.cos(a) * (rx - 13), cy + Math.sin(a) * (ry - 5), 4.6, 2.2, 7), true, 1), { w: 1.2, seed: 3100 + i, closed: true, amp: .3, taper: 4 }); }
    SB.ink(c, top, { w: 3.8, seed: 3150, closed: true });
  }

  function marks(c) { // the phone is ringing
    [[-2.5, .8], [-2.05, 1], [-1.57, .85], [-1.08, 1], [-.64, .8]].forEach((q, i) => { const b = d => [376 + Math.cos(q[0]) * d * 1.25, 752 + Math.sin(q[0]) * d]; line(c, [b(102), b(102 + 18 * q[1]), b(102 + 38 * q[1])], 7.5, 3400 + i, { color: SB.darker(P.rose), taper: 6 }); });
  }
  function heart(c) { // scribbled, drawn around its own center
    const e = easel(c, 0, 0, 1, 341);
    e.fill([[0, 15], [-15, 1], [-14, -11], [-5, -13], [0, -6], [6, -13], [15, -10], [15, 2]], P.rose, { strength: .9, blooms: 0, shift: [2, 1] });
    e.line([[1, -6], [-5, -14], [-16, -11], [-16, 2], [0, 17], [15, 3], [16, -10], [6, -15], [-1, -5], [-2, 2]], 3, { taper: 10 }); e.line([[-9, -6], [-4, 6], [1, -1], [4, 7], [9, -5]], 1.6, { color: P.rose });
  }
  function steam(c) { const e = easel(c, 0, 0, 1, 351); e.line([[0, 16], [9, 6], [-3, -5], [7, -20]], 3, { alpha: .75, taper: 18 }); }

  // Your name, hung on the wall by a ribbon. x, y is the nail and s the size.
  const wreath = v => ({ name: 'wreath', box: [v.x - 400 * v.s, v.y - 14, 800 * v.s, 54 + 600 * v.s], pivot: [v.x, v.y], draw: c => {
    [-1, 1].forEach((d, i) => { const p = [[v.x, v.y], [v.x + d * 40 * v.s, v.y + 22], [v.x + d * 104 * v.s, v.y + 40 + 46 * v.s]]; line(c, p, 8, 3500 + i, { taper: 2 }); line(c, p, 4.4, 3502 + i, { color: P.rose, taper: 2 }); });
    c.save(); c.translate(v.x - 400 * v.s, v.y + 40 - 66 * v.s); c.scale(v.s, v.s); SB.ART.wreath[2](c); c.restore();
    easel(c, v.x, v.y, 1, 352).shape(ell(0, 0, 8, 8, 9), P.gold, 3, { blooms: 0 });
  } });

  // A scalloped shelf for the recipe book, w wide, with a teacup at the end.
  function ledge(c, q) {
    const e = easel(c, q.x, q.y, q.g, 97), h = 220;
    [-h * .72, h * .72].forEach(d => e.shape([[d - 7, 12], [d - 7, 52], [d + 2, 46], [d + 12, 26], [d + 20, 12]], P.gold, 2.8, { blooms: 0 }));
    e.shape([...cn(-h, -3), ...cn(h, -7), ...cn(h + 2, 11), ...cn(-h + 2, 15)], P.gold, 3.8, { blooms: 4 }); e.line([[-h + 20, 6], [0, 3], [h - 20, 2]], 1.2, { alpha: .6 });
    for (let i = 0; i < 14; i++) { const x = -h + 4 + i * 31, q = 9 - i * .3; e.shape([...cn(x, 6 + q), [x + 3, 20 + q], [x + 15, 28 + q], [x + 28, 20 + q], ...cn(x + 31, 6 + q)], P.paper, 2, { strength: .4, blooms: 0 }); e.fill(ell(x + 15, 15 + q, 3.4, 3.4, 7), P.rose, { blooms: 0, shift: [0, 0] }); }
    T.teacup(c, q.x + 158 * q.g, q.y - 5 * q.g, .66 * q.g, 99);
  }

  // Where everything goes for a screen of this shape. The window and stove move by [0, dy], the baker,
  // table and phone by [dx, dy], and the cupcake shelf by [sx, sy]. wall holds the gallery: four hanging
  // frames, one standing on the shelf (all as nail or base x, y and width f), the recipe book and the area to look at.
  SB.layout = function (cw, ch) {
    const a = Math.min(2.3, Math.max(.42, cw / ch)), v = {}, size = (H, W) => { v.H = Math.round(H); v.W = Math.round(W || H * a); v.dy = v.H - 1080; };
    // wreath in the middle, two frames each side, the shelf underneath
    const salon = (x, y, g) => {
      const f = 215 * g, board = y + 572 * g;
      v.nail = { x, y: y + 12, s: .58 * g };
      v.wall = { f, hang: [[-360, 0], [360, 16], [-352, 284], [354, 300]].map(q => [x + q[0] * g, y + q[1] * g]), shelf: { x, y: board, g }, stand: [x - 112 * g, board - 3 * g, 200 * g], book: [x + 2 * g, board - 5 * g, 128 * g], rect: [x - 475 * g, y - 12, x + 475 * g, y + 660 * g] };
    };
    if (a >= 1.15) { // wide: the gallery wall is beside the baker
      size(1205); v.dx = v.sx = v.W - 1440; v.sy = v.dy; v.shelf = true;
      const right = v.W - 776; v.window = right - 440 >= 860;
      const g = v.window ? Math.min(1, (right - 440) / 950) : Math.min(1, Math.max((right - 215) / 950, Math.min(.78, (right - 25) / 950)));
      salon(v.window ? (right + 440) / 2 : right - 475 * g, 100, g);
    } else if (a >= .62) { // squarish: above the baker
      let g = 1; for (let i = 0; i < 8; i++) { size((1050 + 690 * g) / (1 - 62 / ch)); g = Math.min(1.1, (v.W - 40) / 950); }
      v.dx = Math.round(v.W / 2 - 690); v.sx = v.W - 1440; v.sy = v.dy; v.shelf = v.W >= 1420; v.window = v.W >= 1850;
      salon(v.W / 2, 104 + 62 * v.H / ch, g);
    } else { // tall: wreath, then two columns of frames, then the shelf, beside the baker's cap
      size(2180 / (1 - 62 / ch)); v.dx = v.W - 1150; v.shelf = true; v.sx = v.W - 1530; v.sy = v.dy - 440;
      const y = 104 + 62 * v.H / ch, t = y + 478, f = 240, board = t + 890;
      v.nail = { x: v.W / 2, y, s: .72 };
      v.wall = { f, hang: [[150, t], [412, t + 12], [150, t + 336], [412, t + 348]], shelf: { x: 268, y: board, g: 1.1 }, stand: [150, board - 3, 215], book: [268, board - 5, 140], rect: [14, t - 14, 548, board + 96] };
    }
    return v;
  };

  const vase = c => T.vase(c, 350, 480, .82, 42);
  SB.scene = {
    back(c, v) {
      SB.paper(c, v.W, v.H); c.save(); c.translate(0, v.dy); room(c, v.W, v.dy);
      if (v.window) { win(c); vase(c); } stove(c); c.restore(); ledge(c, v.wall.shelf);
      if (v.shelf) { c.save(); c.translate(v.sx, v.sy); shelf(c); c.restore(); }
    },
    wreath,
    corner: [room, win, vase, stove], // the window and what's around it, for screens with no window in the room
    front: [table, c => T.bowl(c, 572, 862, 1.02, 121), c => T.pin(c, 500, 893, .95, 131)],
    curtain: { name: 'curtain', box: [40, 80, 420, 180], pivot: [254, 105], draw: curtain },
    phone: { name: 'phone', box: [215, 655, 310, 205], pivot: [376, 840], draw: c => T.phone(c, 376, 838, .96, 48) },
    marks: { name: 'marks', box: [190, 600, 370, 170], pivot: [376, 752], draw: marks },
    heart: { name: 'heart', box: [-30, -30, 60, 60], pivot: [0, 0], draw: heart },
    steam: { name: 'steam', box: [-25, -35, 50, 65], pivot: [0, 0], draw: steam }
  };
})(window.SB);
