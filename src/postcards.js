// The pictures on the postcards, painted the same way as the rest of the kitchen. The scenes are imaginary.
(function (SB) {
  const P = SB.PAL, D = SB.darker, TAU = 6.283, { cn, box, ell, easel } = SB.kit;
  const hill = (e, pts, col, o) => e.shape([...pts, ...cn(230, 200), ...cn(-230, 200)], col, 2.8, Object.assign({ blooms: 4 }, o));
  const peak = (e, x, y, w, h) => { e.shape([...cn(x - w, y + h), [x - w * .45, y + h * .42], ...cn(x, y), [x + w * .4, y + h * .38], ...cn(x + w, y + h)], P.sage, 2.8, { to: P.aqua, dir: [0, -1], blooms: 3 }); e.shape([...cn(x, y), [x + w * .24, y + h * .24], [x + w * .1, y + h * .2], [x, y + h * .3], [x - w * .12, y + h * .2], [x - w * .27, y + h * .25]], P.paper, 2, { strength: .4, blooms: 0 }); };
  const house = (e, x, y, k, roof) => { const q = p => p.map(a => [x + a[0] * k, y + a[1] * k]); e.shape(q(box(-17, -22, 34, 24)), P.paper, 2.4, { strength: .7, blooms: 0 }); e.shape(q([...cn(-24, -20), ...cn(0, -42), ...cn(24, -20)]), roof || P.rose, 2.6, { blooms: 1 }); e.shape(q(box(-5, -12, 10, 14)), P.gold, 1.8, { blooms: 0 }); };
  const pine = (e, x, y, k) => { e.line([[x, y], [x, y - 12 * k]], 3); [0, 1, 2].forEach(i => { const w = (19 - i * 5) * k, b = y - (8 + i * 13) * k; e.shape([...cn(x - w, b), ...cn(x, b - 20 * k), ...cn(x + w, b)], P.sage, 2.2, { strength: 1.3, blooms: 0 }); }); };
  const river = (e, pts) => e.shape(pts, P.aqua, 2.8, { to: D(P.aqua), dir: [0, 1], blooms: 4 });
  const ripple = (e, x, y, w) => e.line([[x - w, y], [x - w / 3, y - 3], [x + w / 3, y + 2], [x + w, y - 1]], 1.8, { color: P.paper, taper: 8 });
  const PICTURES = {
    sensor(e) { // a water-level sensor on a post, with rain coming
      [[-92, -76, 1.15], [70, -88, 1.35]].forEach(([x, y, k]) => e.shape([[-46, 12], [-50, -4], [-32, -14], [-20, -30], [4, -32], [18, -18], [38, -16], [48, 0], [42, 13], [0, 16]].map(a => [x + a[0] * k, y + a[1] * k]), P.pink, 2.8, { strength: .7, blooms: 2 }));
      for (let i = 0; i < 17; i++) { const x = -150 + i * 19, y = -42 + (i * 37 % 46); e.line([[x, y], [x - 5, y + 15]], 2.4, { color: D(P.aqua), taper: 5 }); }
      hill(e, [[-230, 26], [-130, 4], [-40, 22], [60, 8], [150, 20], [230, 6]], P.sage); house(e, -112, 34, 1.15); house(e, 118, 30, 1, P.pink); pine(e, -152, 34, .9); pine(e, 156, 32, 1);
      river(e, [...cn(-230, 58), [-120, 53], [-20, 60], [90, 53], ...cn(230, 58), ...cn(230, 200), ...cn(-230, 200)]); [[-110, 82, 26], [70, 76, 22], [128, 106, 28], [-60, 116, 24]].forEach(q => ripple(e, ...q));
      e.shape(box(-7, -34, 14, 142), P.gold, 3, { blooms: 1 }); [44, 60, 76, 92].forEach(y => e.line([[-6, y], [3, y]], 2, { taper: 1 }));
      e.shape(box(-29, -58, 58, 42), P.rose, 3.4, { blooms: 1 }); e.shape(box(-20, -50, 40, 26), P.paper, 2.2, { blooms: 0 }); e.line([[-15, -33], [-8, -37], [-2, -33], [5, -42], [10, -39], [15, -45]], 2.4, { color: D(P.aqua), taper: 2 }); e.line([[0, -58], [0, -76]], 2.6);
      [10, 19].forEach(r => { e.line([[-r, -84 - r * .3], [0, -84 - r * .9], [r, -84 - r * .3]], 2.4, { color: P.rose, taper: 5 }); });
    },
    trees(e) { // an imaginary dry grassland; each lone tree is ringed, as on a map
      e.shape(ell(112, -84, 21, 21, 14), P.rose, 2.6, { strength: .6 }); hill(e, [[-230, -26], [-130, -44], [-30, -28], [80, -46], [230, -24]], P.pink, { strength: .8 }); hill(e, [[-230, 0], [-90, -10], [60, 2], [230, -8]], P.gold, { strength: .7, to: P.paper, dir: [0, -1] });
      for (let i = 0; i < 26; i++) { const x = -165 + (i * 127 % 331), y = 16 + (i * 59 % 97); e.line([[x, y], [x + 3, y - 7]], 1.8, { taper: 3, alpha: .5 }); e.line([[x + 4, y], [x + 9, y - 6]], 1.8, { taper: 3, alpha: .5 }); }
      [[-118, 26, .8], [-34, 12, .62], [48, 34, .9], [128, 14, .68], [-78, 94, 1.2], [104, 96, 1.15]].forEach(([x, y, k]) => {
        const q = p => p.map(a => [x + a[0] * k, y + a[1] * k]), n = 11; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = a + .34; e.line([[x + Math.cos(a) * 45 * k, y + Math.sin(a) * 15 * k], [x + Math.cos((a + b) / 2) * 46 * k, y + Math.sin((a + b) / 2) * 15.4 * k], [x + Math.cos(b) * 45 * k, y + Math.sin(b) * 15 * k]], 2.6, { color: '#7f3335', taper: 1 }); }
        e.line(q([[0, 0], [-1, -18], [-14, -34]]), 5 * k, { taper: 3 }); e.line(q([[-1, -16], [6, -26], [16, -35]]), 4 * k, { taper: 3 });
        e.shape(q([[-38, -32], [-30, -44], [-10, -51], [12, -50], [32, -43], [39, -32], [20, -29], [0, -31], [-20, -28]]), P.sage, 2.6, { strength: 1.3, blooms: 1 });
      });
    },
    air(e) { // a sensor box on a rooftop, with an old city in the haze
      e.shape(ell(-112, -78, 20, 20, 14), P.gold, 2.6, { strength: .5 }); const far = { strength: .8, blooms: 1 };
      const dome = (x, y, r) => { e.shape([[x - r, y], [x - r * 1.12, y - r * .6], [x - r * .5, y - r * 1.25], [x, y - r * 1.75], [x + r * .5, y - r * 1.25], [x + r * 1.12, y - r * .6], [x + r, y]], P.paper, 2.6, far); e.line([[x, y - r * 1.75], [x, y - r * 2.2]], 2.2); };
      const tower = (x, y, h) => { e.shape(box(x - 8, y - h, 16, h + 30), P.rose, 2.6, far); e.shape(box(x - 12, y - h - 5, 24, 8), P.paper, 2.2, { blooms: 0 }); e.shape([[x - 9, y - h - 5], [x - 7, y - h - 17], [x, y - h - 26], [x + 7, y - h - 17], [x + 9, y - h - 5]], P.paper, 2.2, { blooms: 0 }); };
      dome(24, -14, 20); dome(70, -20, 26); dome(116, -14, 20); e.shape(box(-6, -20, 152, 76), P.rose, 2.8, far); [22, 70, 118].forEach((x, i) => { const k = i === 1 ? 1.35 : 1; e.shape([...cn(x - 10 * k, 30), [x - 10 * k, 8 - 8 * k], [x, -4 - 8 * k], [x + 10 * k, 8 - 8 * k], ...cn(x + 10 * k, 30)], P.paper, 2.2, { blooms: 0 }); }); tower(-18, 26, 98); tower(158, 26, 98);
      [[-10, -52, 150], [30, 0, 160], [-70, 24, 110]].forEach(([x, y, w], i) => e.fill([[x - w, y], [x - w * .4, y - 9], [x + w * .3, y - 5], [x + w, y + 2], [x + w * .5, y + 11], [x - w * .5, y + 9]], P.pink, { strength: .55, blooms: 0, cover: false })); // haze
      e.shape(box(-230, 56, 460, 150), P.gold, 3, { to: D(P.gold), dir: [0, 1], strength: .8, blooms: 4 }); e.line([[-220, 74], [0, 72], [220, 75]], 1.8, { alpha: .6 });
      e.shape(box(-128, 8, 116, 84), P.aqua, 4, { to: D(P.aqua), dir: [.6, 1], blooms: 3 }); e.shape(ell(-98, 50, 20, 20, 16), P.paper, 2.8, { blooms: 0 }); [0, 1, 2, 3].forEach(i => { const a = i * TAU / 4 + .5; e.line([[-98, 50], [-98 + Math.cos(a) * 9 - Math.sin(a) * 4, 50 + Math.sin(a) * 9 + Math.cos(a) * 4], [-98 + Math.cos(a) * 16, 50 + Math.sin(a) * 16]], 3, { color: D(P.aqua), taper: 3 }); });
      e.shape(box(-68, 24, 46, 28), P.paper, 2.4, { blooms: 0 }); e.line([[-63, 44], [-56, 36], [-50, 42], [-43, 30], [-36, 38], [-27, 32]], 2.4, { color: P.rose, taper: 2 }); [62, 70, 78].forEach(y => e.line([[-66, y], [-24, y]], 2.4, { taper: 1 }));
      for (let i = 0; i < 4; i++) e.line([[-152 + i * 26, -8 - (i % 2) * 14], [-140 + i * 26, -14 - (i % 2) * 14], [-128 + i * 26, -8 - (i % 2) * 14], [-116 + i * 26, -13 - (i % 2) * 14]], 2.4, { color: P.gold, taper: 7 }); // drifting air
    },
    medals(e) { // a gold and a silver medal in front of the hills
      e.shape(ell(-128, -82, 17, 17, 14), P.gold, 2.6, { strength: .6 }); peak(e, -84, -66, 100, 120); peak(e, 78, -84, 120, 140); hill(e, [[-230, 48], [-110, 30], [20, 46], [130, 28], [230, 44]], P.sage); hill(e, [[-230, 92], [-60, 78], [90, 94], [230, 80]], P.gold, { strength: .6 }); pine(e, -152, 82, 1.1); pine(e, 156, 84, 1.1);
      [[-50, P.rose, P.gold, 1.15], [52, P.aqua, '#C9C6BE', 1.15]].forEach(([x, rib, metal]) => {
        e.shape([...cn(x - 32, -130), ...cn(x - 10, -130), ...cn(x + 9, -6), ...cn(x - 7, 4)], rib, 2.8, { blooms: 0 }); e.shape([...cn(x + 10, -130), ...cn(x + 32, -130), ...cn(x + 7, 4), ...cn(x - 9, -6)], rib, 2.8, { blooms: 0 });
        e.shape(ell(x, 38, 43, 43, 22), metal, 3.8, { strength: 1.1, blooms: 2 }); e.line([...ell(x, 38, 33, 33, 20), [x + 33, 38]], 1.8);
        e.shape(ell(x, 38, 19, 19, 16), P.aqua, 2.4, { blooms: 0 }); e.shape([[x - 13, 31], [x - 4, 25], [x + 3, 32], [x - 3, 40], [x - 11, 39]], P.sage, 1.6, { strength: 1.3, blooms: 0 }); e.shape([[x + 3, 43], [x + 12, 38], [x + 13, 47], [x + 6, 52]], P.sage, 1.6, { strength: 1.3, blooms: 0 });
      });
    }
  };

  // A picture in its paper border, as SB.ART['card-<name>'].
  const W = 420, H = 290, M = 8, frame = (x, y, w, h) => SB.curve(box(x, y, w, h), true, 2);
  Object.keys(PICTURES).forEach((name, i) => {
    SB.ART['card-' + name] = [W + M * 2, H + M * 2, g => {
      g.translate(M, M); const edge = frame(0, 0, W, H), inner = frame(16, 16, W - 32, H - 32), sd = 1410 + i * 20;
      SB.wash(g, edge, { color: P.paper, seed: sd, cover: SB.shade(P.paper, .5), strength: .5, blooms: 3, shift: [0, 0] }); SB.ink(g, edge, { w: 3, seed: sd + 1, closed: true, amp: 1.2 });
      g.save(); SB.trace(g, inner); g.clip(); SB.wash(g, frame(4, 4, W - 8, H - 8), { color: P.aqua, seed: sd + 2, strength: .55, blooms: 4, cover: SB.shade(P.paper, .3) }); PICTURES[name](easel(g, W / 2, H / 2, 1.13, 700 + i)); g.restore();
      SB.ink(g, inner, { w: 2.6, seed: sd + 3, closed: true });
    }];
  });

  // A rose stamp with a heart postmark.
  SB.ART.stamp = [190, 130, g => {
    const s = []; for (let i = 0; i < 8; i++) s.push([96 + i * 10, 14 + (i % 2) * 5]); for (let i = 0; i < 10; i++) s.push([172 - (i % 2) * 5, 16 + i * 10]); for (let i = 0; i < 8; i++) s.push([170 - i * 10, 116 - (i % 2) * 5]); for (let i = 0; i < 10; i++) s.push([94 + (i % 2) * 5, 114 - i * 10]);
    const q = SB.curve(s, true, 1), b = frame(106, 27, 54, 76); SB.wash(g, q, { color: P.paper, seed: 5, strength: .3, cover: '#fbf3e2', blooms: 0 }); SB.ink(g, q, { w: 1.8, seed: 6, closed: true, amp: .3 });
    SB.wash(g, b, { color: P.pink, seed: 9 }); SB.ink(g, b, { w: 1.8, seed: 10, closed: true }); SB.leaf(g, 133, 68, 1.1, 26, 12); SB.leaf(g, 133, 68, 2.1, 26, 13); SB.rose(g, 133, 60, 19, 14);
    [30, 23].forEach((r, i) => SB.ink(g, SB.curve(ell(64, 64, r, r, 18), true), { w: 1.8, seed: 20 + i, closed: true, color: P.rose, alpha: .8 })); [-12, 0, 12].forEach((d, i) => SB.ink(g, SB.curve([[92, 58 + d], [106, 54 + d], [122, 61 + d], [140, 55 + d]], false), { w: 1.8, seed: 30 + i, color: P.rose, alpha: .8 }));
    g.save(); g.translate(64, 64); g.scale(.62, .62); SB.scene.heart.draw(g); g.restore();
  }];
// The pile on the window sill, tied with a ribbon: [turn, x, y] of each card's foot, bottom card first.
  // Measured like the window itself. It is put together from the finished cards, so it costs almost nothing.
  const PILE = SB.PILE = { at: { medals: [-13, 172, 471], trees: [11, 232, 470], air: [-6, 186, 476], sensor: [3, 204, 480] }, box: [84, 360, 236, 136], w: 124, h: 124 * H / W };
  SB.pile = (cv, cards) => {
    const [x0, y0, w, h] = PILE.box, k = PILE.w / W, res = 5, g = cv.getContext('2d'); cv.width = w * res; cv.height = h * res; g.scale(res, res); g.translate(-x0, -y0);
    const put = ([r, x, y], f) => { g.save(); g.translate(x, y); g.rotate(r * Math.PI / 180); g.translate(-PILE.w / 2, -PILE.h); f(); g.restore(); };
    Object.keys(PILE.at).forEach((name, i) => { if (cards[name]) put(PILE.at[name], () => { g.drawImage(cards[name], -M * k, -M * k, (W + M * 2) * k, (H + M * 2) * k); SB.ink(g, frame(0, 0, PILE.w, PILE.h), { w: 2.6, seed: 1500 + i, closed: true, amp: .5 }); }); });
    put(PILE.at.sensor, () => { const band = SB.curve(box(20, 0, 9, PILE.h), true, 1); SB.wash(g, band, { color: P.rose, seed: 1520, cover: true, blooms: 0 }); SB.ink(g, band, { w: 2, seed: 1521, closed: true, amp: .3 }); SB.bow(g, 24.5, PILE.h * .48, .36, 1530); });
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 3; i++) SB.scene.corner[2](g); // the roses stand in front
  };
})(window.SB);
