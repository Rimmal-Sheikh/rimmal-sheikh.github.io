// The baker. Every moving part is separate: {name, box, pivot, draw(ctx)}.
// Head parts are drawn in the head's own tilted space; everything else uses scene coordinates.
(function (SB) {
  const P = SB.PAL, D = SB.darker, { cn, ell, easel } = SB.kit, lerp = (a, b, t) => a + (b - a) * t;
  const HEAD = [850, 440], TILT = .055, SKIN = SB.shade(P.skin, .45);
  const inHead = f => c => { c.save(); c.translate(...HEAD); c.rotate(TILT); f(c, easel(c, 0, 0, 1, 201)); c.restore(); };
  const skin = { cover: SKIN, blooms: 1, strength: .75, shift: [1, 1], rim: .5 };

  /* ---- Hair ---- */
  const LIGHT = '#A67C5C';

  // One springy curl: a tapering ribbon of hair that winds in on itself.
  function coil(c, x, y, r, a0, dir, seed) {
    const rnd = SB.rng(seed), turn = 7.2 + rnd() * 1.6, sq = .86 + rnd() * .2, n = 44, mid = [], tone = rnd() < .4 ? '#B58A67' : LIGHT;
    for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + dir * t * turn, q = r * (1 - .68 * t); mid.push([x + Math.cos(a) * q, y + Math.sin(a) * q * sq + r * .22 * t]); }
    const wid = t => r * .6 * Math.min(1, .06 + t * 4.6) * (1 - .62 * t), off = (i, k) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = wid(i / n) * k; return [mid[i][0] - (b[1] - a[1]) / d * w, mid[i][1] + (b[0] - a[0]) / d * w]; };
    const run = (k, a, b) => { const p = []; for (let i = a; i <= b; i++) p.push(off(i, k)); return SB.curve(p, false, 2); };
    // laid down outside to inside, so the ribbon tucks under itself
    [[0, 17], [15, 32], [30, n]].forEach(([a, b], j) => {
      SB.wash(c, run(.5, a, b).concat(run(-.5, a, b).reverse()), { color: P.hair, seed: seed + j, cover: tone, strength: .42 + j * .16, blooms: 0, layers: 3, shift: [0, 0], edge: 1 });
      [-.24, .02, .27].forEach((k, m) => SB.ink(c, run(k, a + 2 + m, b - 1 - m), { w: .9 + rnd() * .6, seed: seed + 10 + j * 4 + m, amp: .4, color: P.hair, alpha: .8, taper: 14 }));
      [.5, -.5].forEach((k, m) => SB.ink(c, run(k, a, b), { w: 2.3, seed: seed + 30 + j * 2 + m, amp: .4, color: P.hair, taper: 9 }));
    });
  }
  const coils = (c, list, seed) => list.forEach((q, i) => coil(c, q[0], q[1], q[2], q[3], q[4], seed + i * 50));

  function hairBack(c) {
    const m = SB.curve([[-108, -92], [-138, -60], [-146, -22], [-158, 12], [-146, 48], [-144, 82], [-114, 104], [-88, 122], [-54, 116], [0, 96], [60, 118], [94, 122], [122, 100], [148, 78], [150, 42], [162, 6], [148, -28], [140, -64], [110, -94]], true);
    SB.wash(c, m, { color: P.hair, seed: 401, cover: '#6F4E3A', strength: .9, blooms: 2, shift: [0, 0] }); SB.ink(c, m, { w: 3.6, seed: 402, closed: true, color: P.hair });
    coils(c, [[-128, -52, 25, 4.2, -1], [134, -48, 26, 5.2, 1], [-139, -8, 27, 3.8, 1], [142, -4, 26, 5.6, -1], [-134, 40, 27, 4.4, -1], [140, 44, 27, 5, 1], [-118, 82, 25, 3.6, 1], [122, 86, 26, 5.4, -1], [-84, 102, 22, 4.4, -1], [90, 106, 22, 5.2, 1]], 4100);
  }
  // sides, falling to the jaw
  const SIDES = [[-107, -46, 23, 5, 1], [109, -44, 24, 4.4, -1], [-109, -4, 22, 4.2, -1], [113, 0, 24, 5.6, 1], [-106, 36, 23, 5.2, 1], [112, 42, 24, 4.2, -1], [-98, 74, 20, 4, -1], [103, 80, 21, 5.4, 1]];
  const side = d => c => SIDES.forEach((q, i) => { if (q[0] * d > 0) coil(c, ...q, 5100 + i * 50); });
  function bangs(c) {
    const root = SB.curve([[-104, -92], [-40, -116], [40, -118], [106, -94], [98, -54], [78, -62], [58, -74], [34, -78], [8, -80], [-20, -77], [-46, -73], [-70, -62], [-94, -48]], true);
    SB.wash(c, root, { color: P.hair, seed: 6001, cover: '#6F4E3A', strength: .9, blooms: 0, shift: [0, 0] });
    // bangs: uneven, with a couple of curls falling lower
    coils(c, [[-84, -66, 20, 5.2, -1], [84, -66, 21, 4.4, 1], [-52, -79, 21, 4.6, 1], [54, -80, 22, 5.2, -1], [-18, -84, 21, 5.4, -1], [20, -86, 20, 4.2, 1], [-68, -57, 13, 4, 1], [-35, -65, 15, 5, 1], [2, -68, 16, 4.4, -1], [37, -66, 14, 5.6, 1], [68, -58, 13, 4.6, -1]], 6100);
    [[[-72, -46], [-78, -36], [-71, -31], [-66, -36]], [[-8, -54], [-14, -45], [-8, -39], [-2, -43]], [[48, -55], [55, -48], [51, -41], [45, -44]]].forEach((p, i) => SB.ink(c, SB.curve(p, false, 1.5), { w: 2.2, seed: 6900 + i, color: P.hair, amp: .3 }));
  }
  function flyaways(c) { [[[150, 66], [168, 74], [172, 64]], [[-126, 98], [-140, 112], [-134, 120]], [[158, -14], [172, -28], [166, -38]]].forEach((p, i) => SB.ink(c, SB.curve(p, false, 2), { w: 1.9, seed: 6950 + i, color: P.hair })); }
  function cap(c, e) {
    const puff = [[-112, -84], [-142, -112], [-160, -156], [-148, -200], [-112, -222], [-84, -258], [-34, -276], [8, -262], [48, -282], [100, -264], [122, -226], [156, -204], [166, -158], [146, -112], [116, -84], [40, -104], [-40, -104]];
    e.shape(puff, P.paper, 4.8, { strength: .75, blooms: 6, to: P.pink, dir: [.7, .7] });
    c.save(); SB.trace(c, SB.curve(puff, true)); c.clip();
    [[[-150, -120], [-120, -150], [-92, -180], [-70, -120], [-90, -96]], [[60, -100], [84, -150], [120, -196], [170, -170], [150, -90]], [[-20, -110], [-8, -170], [6, -215], [22, -160], [20, -108]]].forEach((p, i) => e.fill(p, P.pink, { strength: .3, blooms: 0, rim: 0, edge: 6 }));
    c.restore();
    // gathers rising from the band, and the creases between puffs
    [[-96, -104, -118, -156], [-74, -116, -92, -196], [-46, -126, -56, -172], [-18, -130, -20, -214], [12, -131, 14, -176], [42, -129, 56, -210], [70, -120, 92, -168], [96, -106, 126, -176]].forEach((q, i) => e.line([[q[0], q[1]], [lerp(q[0], q[2], .4) + 2, lerp(q[1], q[3], .5)], [q[2], q[3]]], i % 2 ? 2.6 : 1.7, { taper: 34 }));
    e.line([[-112, -222], [-92, -214], [-78, -196]], 2.8); e.line([[8, -262], [4, -240], [-8, -222]], 2.8); e.line([[122, -226], [104, -218], [94, -200]], 2.8);
  }
  function band(c, e) {
    const lo = [[-113, -60], [-84, -86], [-30, -106], [30, -108], [84, -90], [114, -61]], up = [[-119, -86], [-86, -112], [-30, -131], [32, -133], [88, -115], [122, -86]];
    const cloth = SB.curve(lo).concat(SB.curve([lo[5], [121, -72], up[5]]), SB.curve(up.slice().reverse()), SB.curve([up[0], [-119, -71], lo[0]]));
    SB.wash(c, cloth, { color: P.aqua, seed: 780, cover: true, blooms: 3, strength: 1 }); SB.ink(c, SB.curve(lo), { w: 3.6, seed: 781 }); SB.ink(c, SB.curve(up), { w: 3.6, seed: 782 }); [[lo[5], [121, -72], up[5]], [up[0], [-119, -71], lo[0]]].forEach((p, i) => SB.ink(c, SB.curve(p, false, 2), { w: 3.4, seed: 783 + i, taper: 5 }));
    e.line([[-112, -72], [-50, -112], [20, -121], [80, -106], [116, -72]], 1.3, { alpha: .6 });
    SB.bow(c, -62, -116, .62, 785, P.aqua);
  }

  /* ---- Face ---- */
  const FACE = [[0, -98], [60, -84], [90, -36], [91, 14], [78, 60], [42, 98], [-4, 113], [-40, 99], [-72, 62], [-87, 16], [-84, -36], [-56, -82]];
  function face(c, e) {
    e.shape(FACE, P.skin, 4, skin);
    c.save(); SB.trace(c, SB.curve(FACE, true)); c.clip();
    e.fill([[62, -60], [96, -30], [94, 30], [74, 74], [40, 104], [56, 66], [72, 20], [70, -26]], P.blush, { strength: .3, blooms: 0, rim: 0, edge: 6 });
    e.fill([[-90, -50], [-40, -60], [0, -78], [50, -56], [94, -20], [88, -40], [40, -90], [-50, -90]], P.gold, { strength: .35, blooms: 0, rim: 0 });
    // blush laid down in soft rounds, then scratched over
    [[-56, 41, 27, 18], [54, 45, 29, 19]].forEach((q, i) => [1.3, 1.17, 1.04, .91, .78, .65, .52].forEach(k => e.fill(ell(q[0], q[1], q[2] * k, q[3] * k, 10), P.blush, { strength: .15, blooms: 0, rim: 0, edge: 4, shift: [0, 0] })));
    [1.3, 1, .7].forEach(k => e.fill(ell(-15, 35, 12 * k, 8.5 * k, 9), P.blush, { strength: .24, blooms: 0, rim: 0, shift: [0, 0] }));
    c.restore();
    [[-68, 40], [-58, 44], [-48, 45], [42, 47], [53, 48], [64, 45]].forEach(q => e.line([[q[0] + 4, q[1] - 7], [q[0], q[1]], [q[0] - 4, q[1] + 6]], 1.7, { color: P.rose, taper: 6 }));
    e.line([[-14, 10], [-19, 24], [-26, 36], [-21, 42], [-13, 41]], 2.4, { amp: .5 }); e.line([[-6, 40], [-3, 37], [-4, 33]], 1.8, { amp: .3 });
  }

  // Eyes are drawn from one set of curves so the lid, lashes and opening always meet.
  const EYES = [{ x: -51, y: 6, w: .9, f: -1 }, { x: 32, y: 7, w: 1.06, f: 1 }]; // f: which side the outer corner is on
  const eyePt = (q, p) => [q.x + p[0] * q.w * q.f, q.y + p[1] * q.w];
  const LASH = [[-23, 4], [-14, -7], [1, -12], [15, -9], [27, 1]], LOWER = [[27, 1], [18, 11], [2, 15], [-12, 12], [-23, 4]], CREASE = [[-24, -3], [-14, -17], [3, -23], [19, -19], [31, -6]];
  function eyes(c, look) {
    EYES.forEach((q, i) => {
      const m = a => a.map(p => eyePt(q, p)), open = SB.curve(m(LASH), false, 1.5).concat(SB.curve(m(LOWER), false, 1.5)), gx = q.x + look[0], gy = q.y + look[1], sd = 800 + i * 30;
      SB.wash(c, open, { color: P.paper, seed: sd, cover: SB.shade(P.paper, .75), strength: .25, blooms: 0, shift: [0, 0] });
      c.save(); SB.trace(c, open); c.clip();
      const iris = SB.curve(ell(gx, gy, 12.5, 13, 12), true, 1.5); SB.wash(c, iris, { color: P.gold, to: P.hair, dir: [0, -1], seed: sd + 1, cover: '#B98F62', blooms: 0, shift: [0, 0], strength: 1.3 }); SB.ink(c, iris, { w: 2.4, seed: sd + 2, closed: true, amp: .4 });
      c.fillStyle = P.hair; SB.trace(c, SB.curve(ell(gx, gy, 6.4, 6.9, 10), true, 1)); c.fill();
      c.fillStyle = SB.shade(P.paper, .8); SB.trace(c, SB.curve(ell(gx + 4.4, gy - 1.5, 2.9, 3, 8), true, 1)); c.fill(); SB.trace(c, SB.curve(ell(gx - 4.5, gy + 5, 1.5, 1.5, 7), true, 1)); c.fill();
      SB.wash(c, SB.curve(m([[-26, -14], [27, -14], [27, -1], [2, -5], [-23, 3]]), true, 2), { color: P.hair, seed: sd + 3, strength: .45, blooms: 0, rim: 0, shift: [0, 0] });
      c.restore();
      SB.ink(c, SB.curve(m(LOWER), false, 1.5), { w: 2, seed: sd + 4, amp: .4 });
      [[14, 13, 17, 19], [6, 15.5, 7, 21], [21, 9, 26, 14]].forEach((k, j) => SB.ink(c, SB.curve(m([[k[0], k[1]], [(k[0] + k[2]) / 2 + .5, (k[1] + k[3]) / 2], [k[2], k[3]]]), false, 1.5), { w: 1.6, seed: sd + 5 + j, amp: .3, taper: 5 }));
    });
  }
  function lids(c, k) {
    const shut = LASH.map((p, j) => [lerp(p[0], LOWER[4 - j][0], k), lerp(p[1], LOWER[4 - j][1], k)]);
    EYES.forEach((q, i) => {
      const m = a => a.map(p => eyePt(q, p)), sd = 860 + i * 30, lash = SB.curve(m(shut), false, 1.5), crease = SB.curve(m(CREASE), false, 1.5), lid = crease.concat(lash.slice().reverse());
      SB.wash(c, SB.curve(m([[-20, -12], [-8, -26], [8, -31], [26, -24], [38, -8], [20, -14], [0, -18]]), true, 2), { color: P.aqua, seed: sd, strength: .4, blooms: 0, rim: 0, shift: [0, 0], edge: 4 });
      SB.wash(c, lid, { color: P.aqua, to: D(P.aqua), dir: [q.f * .9, .4], seed: sd + 1, cover: SKIN, strength: 1, blooms: 0, shift: [0, 0] });
      SB.ink(c, crease, { w: 2.4, seed: sd + 2, amp: .5 });
      SB.ink(c, SB.curve(m([...shut, [38, -5 + k * 13]]), false, 1.5), { w: 6.6, seed: sd + 3, amp: .4, color: P.hair, taper: 16 });
      [[31, -1, 42, -13], [25, 1, 35, -15], [17, -3, 24, -17], [35, -3, 47, -7]].map(q => [q[0], q[1] + k * 9, q[2], q[3] + k * 32]).forEach((q, j) => SB.ink(c, SB.curve(m([[q[0], q[1]], [lerp(q[0], q[2], .6) + 2, lerp(q[1], q[3], .4)], [q[2], q[3]]]), false, 1.5), { w: 3, seed: sd + 4 + j, amp: .3, color: P.hair, taper: 9 }));
    });
    // easy, lifted brows
    [[[-27, -39], [-41, -44], [-58, -43], [-75, -33]], [[7, -40], [23, -46], [44, -45], [66, -33]]].forEach((p, i) => { const b = SB.curve(p, false, 1.5); SB.ink(c, b, { w: 8, seed: 930 + i, color: P.hair, alpha: .92, taper: 26, amp: .6 }); SB.ink(c, b.map(q => [q[0], q[1] - 3]), { w: 2, seed: 932 + i, color: P.hair }); });
  }
  function mouth(c, e) {
    const up = [[-25, 68], [-16, 68], [-8, 66], [-1, 69], [6, 66], [14, 68], [23, 67], [13, 76], [-1, 79], [-15, 76]], lo = [[-21, 72], [-11, 76], [-1, 78], [10, 76], [19, 71], [13, 84], [5, 89], [-3, 90], [-10, 88], [-16, 83]];
    e.shape(lo, P.rose, 2.4, { blooms: 0, shift: [0, 0], strength: 1.05, cover: SKIN }); e.shape(up, P.rose, 2.2, { blooms: 0, shift: [0, 0], strength: 1.5, to: D(P.rose), dir: [0, 1], cover: SKIN });
    e.line([[-32, 63], [-24, 70], [-12, 76], [-1, 78], [11, 76], [23, 69], [30, 62]], 3.2, { amp: .4, taper: 10 }); e.line([[-8, 84], [-2, 86], [4, 84]], 2, { color: P.paper, amp: .3 });
    e.line([[-7, 97], [-1, 98], [6, 97]], 1.6, { alpha: .6 });
  }
  /* ---- Body ---- */
  function body(c) {
    const e = easel(c, 0, 0, 1, 301);
    // skirt, spreading out behind the table
    e.shape([[772, 806], [738, 880], [690, 1000], ...cn(660, 1100), ...cn(1236, 1100), [1204, 985], [1130, 884], [1040, 826], [968, 800]], P.rose, 4.4, { to: D(P.rose), dir: [.5, .8], blooms: 5 });
    [[[1010, 822], [1072, 905], [1110, 1090]], [[1040, 836], [1130, 930], [1172, 1090]], [[985, 814], [1030, 900], [1052, 1090]]].forEach((p, i) => e.line(p, 2.6 - i * .4));
    // neck and bodice
    e.shape([[820, 520], [826, 572], [806, 604], [784, 622], [860, 676], [948, 622], [916, 602], [902, 572], [906, 520]], P.skin, 3.6, skin);
    e.fill([[826, 545], [858, 566], [904, 540], [902, 572], [868, 580], [830, 570]], P.blush, { strength: .3, blooms: 0, rim: 0, edge: 5 });
    e.line([[824, 616], [838, 621], [853, 620]], 1.6, { alpha: .7 }); e.line([[916, 614], [903, 620], [889, 620]], 1.6, { alpha: .7 });
    e.shape([[790, 608], [762, 626], [752, 670], [768, 744], [782, 806], [780, 860], [966, 860], [964, 806], [986, 740], [1000, 668], [988, 626], [944, 608], [922, 628], [872, 648], [816, 630]], P.rose, 4.2, { to: D(P.rose), dir: [.9, .4], blooms: 3 });
    // apron bib and frilled straps
    e.shape([[808, 706], [842, 692], [872, 704], [904, 692], [938, 706], [944, 760], [950, 860], [796, 860], [802, 760]], P.paper, 3.4, { strength: .5, blooms: 2 });
    const r = SB.rng(305);
    [[826, 728], [856, 720], [890, 722], [920, 730], [840, 752], [874, 748], [906, 756], [824, 778], [858, 780], [892, 782], [926, 784], [842, 808], [876, 810], [908, 812]].forEach(q => e.fill(ell(q[0] + r() * 5, q[1] + r() * 4, 6.4, 6.4, 8), P.rose, { blooms: 0, strength: 1.1 }));
    [[[800, 616], [796, 660], [810, 708]], [[942, 616], [952, 660], [938, 708]]].forEach((p, s) => { // straps
      const d = s ? 1 : -1, a = SB.curve(p, false, 2), out = [];
      for (let i = 0; i <= 14; i++) { const q = a[Math.round(i / 14 * (a.length - 1))]; const g = .25 + .75 * Math.sin(i / 14 * Math.PI); out.push([q[0] + d * (i % 2 ? 25 : 15) * g, q[1] + (i % 2 ? 3 : 0)]); }
      const f = a.concat(SB.curve(out).reverse()); SB.wash(c, f, { color: P.paper, seed: 320 + s, cover: true, strength: .6, blooms: 0 }); SB.ink(c, SB.curve(out), { w: 3, seed: 322 + s }); SB.ink(c, a, { w: 3, seed: 324 + s });
      for (let i = 1; i < 14; i += 2) { const q = a[Math.round(i / 14 * (a.length - 1))]; e.line([[q[0] + d * 2, q[1]], [q[0] + d * 9, q[1] + 1], [q[0] + d * 15, q[1] + 1]], 1.3); }
    });
    // round collar
    [[[868, 647], [844, 638], [812, 620], [792, 606], [776, 622], [782, 650], [812, 674], [846, 680]], [[874, 647], [900, 638], [928, 620], [944, 606], [966, 622], [962, 650], [932, 675], [898, 680]]].forEach(p => { e.shape(p, P.paper, 3.2, { strength: .4, blooms: 1 }); });
    e.line([[850, 672], [814, 666], [789, 646], [784, 626]], 3, { color: P.aqua }); e.line([[896, 672], [929, 667], [955, 646], [959, 626]], 3, { color: P.aqua });
    SB.bow(c, 871, 658, .42, 330, P.aqua);
  }

  function sleeve(c, x, y, seed, flip) {
    const e = easel(c, x, y, 1, seed), f = p => p.map(q => [q[0] * flip, q[1]]);
    e.shape(f([[-30, 48], [-15, 64], [18, 66], [40, 52], [34, 44], [0, 48]]), P.paper, 3, { strength: .5, blooms: 0 });
    for (let i = 0; i < 6; i++) e.line(f([[-22 + i * 11, 48], [-22 + i * 11.4, 55], [-22 + i * 12, 62]]), 1.3);
    e.shape(f([[-28, 42], [-52, 24], [-58, -8], [-40, -42], [-6, -58], [30, -48], [50, -18], [50, 18], [36, 42], [4, 48]]), P.rose, 4.2, { to: D(P.rose), dir: [.7 * flip, .7], blooms: 3 });
    [[-34, -8, 26], [-12, -22, 34], [12, -18, 30], [30, -4, 22]].forEach((q, i) => e.line(f([[q[0] * .7, 40], [q[0], 40 - q[2]], [q[0] * 1.1, q[1] - 6]]), 2 - i % 2 * .5));
    [[-8, -50, 4, -30], [12, -48, 16, -30]].forEach(q => e.line(f([[q[0], q[1]], [(q[0] + q[2]) / 2 + 2, (q[1] + q[3]) / 2], [q[2], q[3]]]), 1.4));
    e.line(f([[-30, 43], [2, 50], [38, 43]]), 6, { color: P.aqua, taper: 8 }); e.line(f([[-31, 39], [2, 45], [38, 39]]), 1.8); e.line(f([[-29, 48], [2, 54], [37, 48]]), 1.8);
  }

  /* ---- Hands ----
     She holds the cake stand, so the plate hides her fingers and only the thumbs show.
     The thumb is a tapered shape whose base is left unlined, so it grows out of the hand. */
  function finger(c, pts, w0, w1, seed, nail) {
    const S = SB.RES, xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), ox = Math.min(...xs) - 20, oy = Math.min(...ys) - 20, w = Math.max(...xs) + 20 - ox, h = Math.max(...ys) + 20 - oy;
    const t = SB.canvas(w * S, h * S), g = t.getContext('2d'); g.scale(S, S); g.translate(-ox, -oy); drawFinger(g, pts, w0, w1, seed, nail);
    const [a, b] = pts, d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, f = g.createLinearGradient(a[0] - ux * 2, a[1] - uy * 2, a[0] + ux * 18, a[1] + uy * 18);
    f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = f; g.fillRect(ox, oy, w, h);
    c.drawImage(t, ox, oy, t.width / S, t.height / S);
  }
  function drawFinger(c, pts, w0, w1, seed, nail) {
    const p = SB.curve(pts, false, 1.5), n = p.length - 1, L = [], R = [];
    p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / n, w = lerp(w0, w1, t) * .5 * (1 + .07 * Math.sin(t * 9)); L.push([q[0] - (b[1] - a[1]) / d * w, q[1] + (b[0] - a[0]) / d * w]); R.push([q[0] + (b[1] - a[1]) / d * w, q[1] - (b[0] - a[0]) / d * w]); });
    const e = p[n], u = p[n - 3], an = Math.atan2(e[1] - u[1], e[0] - u[0]), cap = []; for (let k = 1; k < 8; k++) { const a = an + Math.PI / 2 - k / 8 * Math.PI; cap.push([e[0] + Math.cos(a) * w1 * .5, e[1] + Math.sin(a) * w1 * .5]); }
    const line = L.concat(cap, R.slice().reverse());
    SB.wash(c, line, { color: P.skin, seed, cover: SKIN, blooms: 0, strength: .75, rim: 0, shift: [0, 0], edge: 1 });
    SB.ink(c, line.slice(4, -4), { w: 2.7, seed: seed + 1, amp: .35, taper: 12 });
    if (nail) { const x = e[0] - Math.cos(an) * w1 * .05 + nail[0], y = e[1] - Math.sin(an) * w1 * .05 + nail[1], N = SB.curve(ell(0, 0, 5.2, 3.3, 9).map(q => [x + q[0] * Math.cos(an) - q[1] * Math.sin(an), y + q[0] * Math.sin(an) + q[1] * Math.cos(an)]), true, 1); SB.wash(c, N, { color: P.rose, seed: seed + 2, cover: true, strength: 1.5, blooms: 0, shift: [0, 0], layers: 3 }); SB.ink(c, N, { w: 1.4, seed: seed + 3, closed: true, amp: .2, taper: 4 }); }
  }
  const ARM = [[718, 728], [692, 770], [672, 804], [676, 832], [702, 848], [738, 857], [768, 857], [782, 846], [780, 830], [760, 823], [738, 818], [722, 806], [732, 784], [754, 762], [772, 728]];
  function arms(c) {
    const e = easel(c, 0, 0, 1, 341), flip = p => p.map(q => [1744 - q[0], q[1]]);
    [ARM, flip(ARM)].forEach((a, i) => {
      const m = i ? flip : p => p;
      e.shape(a, P.skin, 3.8, skin);
      e.fill(m([[676, 812], [684, 834], [716, 848], [770, 854], [774, 844], [736, 840], [704, 828]]), P.blush, { strength: .4, blooms: 0, rim: 0, edge: 4 });
      e.line(m([[722, 806], [716, 798], [717, 789]]), 1.8);
    });
    // oven mitt
    e.shape([[1040, 800], [1012, 808], [984, 818], [962, 830], [960, 846], [976, 860], [1010, 862], [1056, 852], [1052, 824]], P.rose, 4, { to: D(P.rose), dir: [.6, .8], blooms: 2 });
    [[1026, 822], [1004, 832], [1030, 844], [1008, 852], [986, 838]].forEach(q => e.fill(ell(q[0], q[1], 4.6, 4.4, 8), P.paper, { cover: SB.shade(P.paper, .3), blooms: 0, shift: [0, 0] }));
    e.shape([[1036, 796], [1050, 792], [1062, 822], [1068, 850], [1054, 857], [1050, 826]], P.aqua, 3.2, { blooms: 0 });
    sleeve(c, 742, 684, 375, -1); sleeve(c, 1002, 686, 370, 1);
  }
  function thumbs(c) {
    const e = easel(c, 0, 0, 1, 361);
    finger(c, [[748, 838], [768, 829], [792, 829]], 19, 13, 390, [0, 0]);
    e.shape([[1000, 822], [978, 816], [958, 818], [950, 827], [960, 836], [982, 839], [1002, 842], [1012, 832]], P.rose, 3.4, { blooms: 0 });
    e.fill(ell(976, 828, 4, 3.6, 7), P.paper, { cover: SB.shade(P.paper, .3), blooms: 0, shift: [0, 0] });
  }

  const part = (name, box, pivot, draw) => ({ name, box, pivot, draw }), H = [690, 100, 340, 470];
  const HAIR = [660, 310, 390, 280], NECK = [866, 560], head = (name, f, box) => part(name, box || H, NECK, inHead(f));
  SB.character = {
    back: head('hair-back', c => { flyaways(c); hairBack(c); }, HAIR), body: part('body', [640, 500, 620, 610], [871, 860], body), face: head('head', face),
    eyes: head('eyes', c => eyes(c, [-1, 1])), glance: head('glance', c => eyes(c, [-8, 3])),
    lids: head('lids', c => lids(c, 0)), half: head('half', c => lids(c, .5)), shut: head('shut', c => lids(c, .95)), mouth: head('mouth', mouth),
    left: head('hair-left', side(-1), HAIR), right: head('hair-right', side(1), HAIR), bangs: head('bangs', bangs, HAIR), cap: head('cap', cap), band: head('band', band),
    arms: part('arms', [650, 610, 440, 270], [871, 860], arms), cake: part('cake', [730, 670, 290, 220], [871, 872], c => SB.things.cake(c, 871, 874, 1.12, 44, true)), thumbs: part('thumbs', [720, 795, 310, 70], [871, 830], thumbs)
  };
})(window.SB);
