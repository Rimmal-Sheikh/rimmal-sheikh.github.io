// Watercolor washes, paper and grain.
(function (SB) {
  let tex;
  SB.canvas = function (w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

  // Tileable textures: soft clouds of pigment, and fine granulation.
  function textures() {
    if (tex) return tex;
    const N = 512, r = SB.rng(77);
    const octave = cells => {
      const g = Array.from({ length: cells * cells }, r), sm = t => t * t * (3 - 2 * t);
      return (x, y) => {
        const u = x / N * cells, v = y / N * cells, i = Math.floor(u), j = Math.floor(v), a = sm(u - i), b = sm(v - j);
        const q = (m, n) => g[(n % cells) * cells + m % cells];
        return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
      };
    };
    const o = [4, 9, 21, 48, 110].map(octave), wt = [.36, .27, .18, .11, .08];
    const make = f => {
      const c = SB.canvas(N, N), x = c.getContext('2d'), d = x.createImageData(N, N);
      for (let i = 0; i < N * N; i++) {
        d.data[i * 4] = 74; d.data[i * 4 + 1] = 46; d.data[i * 4 + 2] = 34;
        d.data[i * 4 + 3] = Math.max(0, Math.min(255, f(i % N, i / N | 0) * 255));
      }
      x.putImageData(d, 0, 0); return c;
    };
    const fib = octave(170);
    tex = {
      cloud: make((x, y) => { const v = o.reduce((s, f, i) => s + f(x, y) * wt[i], 0); return Math.pow(Math.max(0, (v - .3) * 2.1), 1.5); }),
      grain: make((x, y) => { const v = fib(x, y) * .55 + r() * .45; return Math.max(0, v - .5) * .9; })
    };
    return tex;
  }

  function tile(ctx, img, w, h, ox, oy, s) {
    ctx.save(); ctx.scale(s, s); ctx.translate(-ox, -oy);
    ctx.fillStyle = ctx.createPattern(img, 'repeat'); ctx.fillRect(ox, oy, w / s, h / s); ctx.restore();
  }

  SB.blob = function (x, y, rx, ry, r, rough) {
    const n = 11, c = [], ph = r() * 6;
    for (let i = 0; i < n; i++) { const a = ph + i / n * 6.283, k = 1 + (r() - .5) * (rough == null ? .4 : rough); c.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
    return SB.curve(c, true);
  };

  // opts: color, to (second color), dir [x,y], seed, strength, layers, edge, shift [x,y], blooms, rim, cover
  SB.wash = function (ctx, pts, o) {
    o = Object.assign({ color: SB.PAL.pink, seed: 1, strength: 1, layers: 4, edge: 2.6, blooms: 2, rim: 1, cover: false, dir: [0, 1] }, o);
    const r = SB.rng(o.seed + 5000), S = SB.RES, pad = 16;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    pts.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    if (o.cover) { ctx.save(); ctx.fillStyle = o.cover === true ? SB.shade(SB.PAL.paper, .3) : o.cover; SB.trace(ctx, pts); ctx.fill(); ctx.restore(); }
    const w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2, ox = x0 - pad, oy = y0 - pad;
    const c = SB.canvas(w * S, h * S), g = c.getContext('2d');
    g.scale(S, S); g.translate(-ox, -oy);
    const size = Math.min(w, h), edge = Math.min(o.edge, size * .06);
    for (let i = 0; i < o.layers; i++) {
      g.fillStyle = SB.shade(o.color, (r() - .5) * .14, .42 * o.strength);
      SB.trace(g, SB.wobble(pts, edge * (.5 + i * .28), r, [120, 40, 13])); g.fill();
    }
    g.globalCompositeOperation = 'source-atop';
    if (o.to) {
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, k = Math.hypot(w, h) * .42;
      const gr = g.createLinearGradient(mx - o.dir[0] * k, my - o.dir[1] * k, mx + o.dir[0] * k, my + o.dir[1] * k);
      gr.addColorStop(.15, SB.shade(o.to, 0, 0)); gr.addColorStop(.9, SB.shade(o.to, 0, .85));
      g.fillStyle = gr; g.fillRect(ox, oy, w, h);
    }
    for (let i = 0; i < o.blooms; i++) {
      const bx = x0 + (x1 - x0) * (.2 + r() * .6), by = y0 + (y1 - y0) * (.2 + r() * .6), br = size * (.1 + r() * .14);
      const shape = SB.blob(bx, by, br, br * (.7 + r() * .5), r, .5), at = k => shape.map(p => [bx + (p[0] - bx) * k, by + (p[1] - by) * k]);
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.055)';
      for (let k = 1; k > .2; k -= .09) { SB.trace(g, SB.wobble(at(k), br * .05, r, [40, 14])); g.fill(); }
      g.globalCompositeOperation = 'source-atop'; g.strokeStyle = SB.shade(o.color, -.25, .16); g.lineWidth = 1.6;
      SB.trace(g, SB.wobble(shape, br * .06, r, [30, 11])); g.stroke();
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out';
    g.globalAlpha = .62; tile(g, textures().cloud, w * S, h * S, r() * 512, r() * 512, S * .75);
    g.globalAlpha = .5; tile(g, textures().grain, w * S, h * S, r() * 512, r() * 512, S * .8);
    g.restore();
    // Pigment pooled at the drying edge.
    g.globalCompositeOperation = 'source-atop';
    [[13, .07], [7, .1], [3, .24]].forEach(q => {
      g.strokeStyle = SB.shade(o.color, -.32, q[1] * o.rim); g.lineWidth = Math.min(q[0], size * .16);
      SB.trace(g, SB.wobble(pts, edge * .7, r, [120, 40, 13])); g.closePath(); g.stroke();
    });
    const sh = o.shift || [(r() - .5) * 6, (r() - .5) * 6];
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(c, ox + sh[0], oy + sh[1], c.width / S, c.height / S); ctx.restore();
  };

  SB.paper = function (ctx, w, h) {
    ctx.fillStyle = SB.PAL.paper; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.globalAlpha = .05; tile(ctx, textures().cloud, w, h, 40, 90, 2.3); ctx.restore();
  };

  // Laid over the finished picture.
  SB.grain = function (ctx, w, h) {
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .17;
    tile(ctx, textures().grain, w, h, 0, 0, .9);
    ctx.globalAlpha = 1;
    const v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .42, w / 2, h / 2, Math.max(w, h) * .68);
    v.addColorStop(0, SB.shade(SB.PAL.gold, 0, 0)); v.addColorStop(1, SB.shade(SB.PAL.gold, 0, .2));
    ctx.fillStyle = v; ctx.fillRect(0, 0, w, h); ctx.restore();
  };
})(window.SB);
