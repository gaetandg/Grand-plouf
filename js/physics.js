// Physique du jeu : aucun affichage ici, pour pouvoir tester les niveaux avec Node.
// Monde de 400 x 700 unités, pas de temps fixe.
var Plouf = globalThis.Plouf = globalThis.Plouf || {};
{
  const G = 900, DT = 1 / 120, R = 19, FREEZE = 2.5;
  const hyp = (a, b) => Math.sqrt(a * a + b * b);

  function strand(x1, y1, x2, y2, len) {
    const n = Math.max(4, Math.round(len / 13)), pts = [];
    for (let i = 0; i <= n; i++) {
      const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n;
      pts.push({ x, y, px: x, py: y });
    }
    return pts;
  }

  // Fil purement visuel : les extrémités données (a, b) sont fixées, le reste suit.
  function moveStrand(pts, rest, a, b) {
    const n = pts.length - 1;
    for (const p of pts) {
      const vx = (p.x - p.px) * .985, vy = (p.y - p.py) * .985;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + G * DT * DT;
    }
    for (let k = 0; k < 14; k++) {
      if (a) { pts[0].x = a.x; pts[0].y = a.y; }
      if (b) { pts[n].x = b.x; pts[n].y = b.y; }
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[i + 1], dx = q.x - p.x, dy = q.y - p.y;
        const d = hyp(dx, dy) || 1e-6, f = (d - rest) / d;
        const wp = a && i === 0 ? 0 : 1, wq = b && i + 1 === n ? 0 : 1, s = wp + wq || 1;
        p.x += dx * f * wp / s; p.y += dy * f * wp / s;
        q.x -= dx * f * wq / s; q.y -= dy * f * wq / s;
      }
    }
  }

  const crosses = (a, b, c, d) => {
    const o = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    return o(a, b, c) * o(a, b, d) <= 0 && o(c, d, a) * o(c, d, b) <= 0;
  };

  class Sim {
    constructor(level, visual = true) {
      this.level = level; this.visual = visual;
      this.t = 0; this.state = 'play'; this.events = []; this.strands = [];
      const h = this.hero = { x: level.hero[0], y: level.hero[1], vx: 0, vy: 0, r: R, rot: 0, spin: 0 };
      this.ropes = level.ropes.map(([x, y, len, mv, ice]) => ({ x0: x, y0: y, x, y, len, mv, ice: !!ice, frozen: !!ice, cut: false, pts: null }));
      this.segs = [
        ...(level.spoons || []).map(s => ({ s, type: 'spoon', e: .96 })),
        ...(level.shelves || []).map(s => ({ s, type: 'shelf', e: .25 })),
        ...(level.sugars || []).map(s => ({ s, type: 'sugar', e: .1, hit: 0 })),
      ].map(o => ({ ...o, x1: o.s[0], y1: o.s[1], x2: o.s[2], y2: o.s[3], r: o.type === 'sugar' ? 10 : 5, squash: 0 }));
      this.kettles = (level.kettles || []).map(([x, y, deg, len, on]) => {
        const a = deg * Math.PI / 180;
        return { x, y, dx: Math.cos(a), dy: Math.sin(a), len, w: 30, on: !!on };
      });
      this.candles = (level.candles || []).map(([x, y]) => ({ x, y }));
      this.lemons = (level.lemons || []).map(([x, y]) => ({ x, y, got: false }));
      this.bugs = (level.bugs || []).map(([x, y, mv]) => ({ x0: x, y0: y, x, y, x1: x, y1: y, x2: x, y2: y, mv, r: 18, e: .9, type: 'bug', squash: 0 }));
      this.chilis = (level.chilis || []).map(([x, y]) => ({ x, y, got: false }));
      this.moons = (level.moons || []).map(([x, y, reach, pull]) => ({ x, y, x1: x, y1: y, x2: x, y2: y, reach, pull, r: 21, e: .5, type: 'moon' }));
      this.g = G * (level.g || 1);
      this.used = new Set(); // objets qui ont servi, pour l'outil de vérification
      const [cx, cy, mv] = level.cup;
      this.cup = { x0: cx, x: cx, y: cy, mv };
      // Mise au repos avant le début du niveau.
      this.settling = true;
      for (let i = 0; i < 360; i++) this.move(.96);
      this.settling = false;
      h.vx = h.vy = 0; this.events = [];
      if (visual) {
        this.pose(1);
        const a = this.attach();
        for (const r of this.ropes) r.pts = strand(r.x, r.y, a.x, a.y, r.len);
        for (let i = 0; i < 90; i++) this.moveRopes();
      }
    }

    attach() {
      const h = this.hero;
      return { x: h.x + Math.sin(h.rot) * 21, y: h.y - Math.cos(h.rot) * 21 };
    }

    // Orientation du sachet : il pend sous ses fils, ou tourne librement en chute.
    pose(k) {
      const h = this.hero; let dx = 0, dy = 0, taut = false;
      for (const r of this.ropes) if (!r.cut) {
        const x = r.x - h.x, y = r.y - h.y, d = hyp(x, y) || 1;
        if (d > r.len - 6) { dx += x / d; dy += y / d; taut = true; }
      }
      if (taut && hyp(dx, dy) > .1) {
        const want = Math.atan2(dx, -dy);
        const diff = Math.atan2(Math.sin(want - h.rot), Math.cos(want - h.rot));
        h.rot += diff * k; h.spin = h.vx * .006;
      } else h.rot += h.spin * DT * 2;
    }

    moveRopes() {
      const a = this.attach();
      for (const r of this.ropes) if (!r.cut) {
        const d = hyp(a.x - r.x, a.y - r.y);
        moveStrand(r.pts, Math.max(r.len - 21, d) / (r.pts.length - 1), r, a);
      }
      for (const s of this.strands) { s.life -= DT; moveStrand(s.pts, s.rest, s.rope, s.held ? a : null); }
      this.strands = this.strands.filter(s => s.life > 0);
    }

    move(damp = .9996) {
      const h = this.hero;
      const wave = m => Math.sin(this.t * 2 * Math.PI / m[m.length - 1]);
      for (const r of this.ropes) if (r.mv) { r.x = r.x0 + r.mv[0] * wave(r.mv); r.y = r.y0 + r.mv[1] * wave(r.mv); }
      if (this.cup.mv) this.cup.x = this.cup.x0 + this.cup.mv[0] * wave(this.cup.mv);

      for (const b of this.bugs) { b.x = b.x1 = b.x2 = b.x0 + b.mv[0] * wave(b.mv); b.y = b.y1 = b.y2 = b.y0 + b.mv[1] * wave(b.mv); }
      h.vy += this.g * DT;
      for (const m of this.moons) {
        const dx = m.x - h.x, dy = m.y - h.y, d = hyp(dx, dy) || 1;
        if (d < m.reach) { const f = m.pull * (1 - d / m.reach) * DT / d; h.vx += dx * f; h.vy += dy * f; if (d < m.reach * .75) this.used.add('moon'); }
      }
      for (const k of this.kettles) if (k.on) {
        const rx = h.x - k.x, ry = h.y - k.y, s = rx * k.dx + ry * k.dy, side = rx * -k.dy + ry * k.dx;
        if (s > -8 && s < k.len && Math.abs(side) < k.w) {
          const f = 1900 * (1 - .75 * Math.max(0, s) / k.len), c = -side * 9;
          h.vx += (k.dx * f - k.dy * c) * DT; h.vy += (k.dy * f + k.dx * c) * DT;
          h.vx *= .988; h.vy *= .988;
          this.used.add('kettle');
        }
      }
      h.vx *= damp; h.vy *= damp;
      h.x += h.vx * DT; h.y += h.vy * DT;

      for (let k = 0; k < 6; k++) for (const r of this.ropes) if (!r.cut) {
        const dx = h.x - r.x, dy = h.y - r.y, d = hyp(dx, dy);
        if (d > r.len) {
          const nx = dx / d, ny = dy / d, v = h.vx * nx + h.vy * ny;
          h.x = r.x + nx * r.len; h.y = r.y + ny * r.len;
          if (v > 0) { h.vx -= v * nx; h.vy -= v * ny; }
        }
      }
      for (const s of this.segs) if (!s.gone) this.collide(s);
      for (const b of this.bugs) this.collide(b);
      for (const m of this.moons) this.collide(m);
      const c = this.cup;
      for (const q of [-1, 1]) this.collide({ x1: c.x + q * 41, y1: c.y, x2: c.x + q * 27, y2: c.y + 46, r: 3, e: .35, type: 'cup' });
    }

    collide(s) {
      const h = this.hero, ex = s.x2 - s.x1, ey = s.y2 - s.y1;
      const u = Math.max(0, Math.min(1, ((h.x - s.x1) * ex + (h.y - s.y1) * ey) / (ex * ex + ey * ey || 1)));
      const dx = h.x - s.x1 - ex * u, dy = h.y - s.y1 - ey * u, d = hyp(dx, dy) || 1e-6, min = s.r + h.r - 3;
      if (d >= min) return;
      const nx = dx / d, ny = dy / d, v = h.vx * nx + h.vy * ny;
      h.x += nx * (min - d); h.y += ny * (min - d);
      if (v < 0) {
        const e = -v > 60 ? s.e : 0;
        // La coccinelle renvoie toujours avec un minimum d'entrain.
        const out = s.type === 'bug' ? Math.max(340, -v * e) : -v * e;
        h.vx += (out - v) * nx; h.vy += (out - v) * ny;
        this.used.add(s.type);
        if (v < -60 && !this.settling) {
          h.spin = -h.spin * .5 + h.vx * .008;
          s.squash = 1; s.at = u;
          this.events.push({ type: 'hit', on: s.type, x: h.x - nx * h.r, y: h.y - ny * h.r, v: -v });
        }
      }
      if (s.type === 'sugar' && !s.hit && !this.settling) s.hit = this.t + 1e-6;
    }

    step() {
      this.t += DT;
      if (this.state === 'play') {
        this.move();
        const h = this.hero, c = this.cup, near = (o, d) => hyp(o.x - h.x, o.y - h.y) < d;
        for (const s of this.segs) if (s.hit && !s.gone && this.t - s.hit > .55) {
          s.gone = true; this.events.push({ type: 'crumble', seg: s });
        }
        for (const l of this.lemons) if (!l.got && near(l, 35)) { l.got = true; this.events.push({ type: 'lemon', x: l.x, y: l.y }); }
        for (const p of this.chilis) if (!p.got && near(p, 33)) {
          p.got = true; h.vy = -640 * Math.sqrt(this.g / G); h.vx *= .7; h.boost = .7; this.used.add('chili'); this.events.push({ type: 'chili', x: p.x, y: p.y });
        }
        if (h.boost > 0) h.boost -= DT;
        for (const r of this.ropes) if (r.ice && !r.frozen && !r.cut && this.t - r.crack > FREEZE) { r.frozen = true; this.events.push({ type: 'freeze' }); }
        if (this.candles.some(f => near(f, 29))) this.end('burnt');
        else if (h.y > c.y + 4 && h.y < c.y + 44 && Math.abs(h.x - c.x) < 34) this.end('won');
        else if (h.y > 770 || h.y < -160 || h.x < -50 || h.x > 450) this.end('lost');
      }
      for (const s of this.segs) s.squash *= .96;
      for (const b of this.bugs) b.squash *= .96;
      if (this.visual) { if (this.state === 'play') this.pose(.25); this.moveRopes(); }
    }

    end(state) {
      this.state = state;
      this.cutAll();
      this.events.push({ type: state, x: this.hero.x, y: this.hero.y });
    }
    cutAll() { this.ropes.forEach((r, i) => { if (!r.cut) this.cut(i, 2); }); }

    cut(i, at) {
      const r = this.ropes[i];
      if (r.cut) return;
      // Fil gelé : un premier geste casse la glace, un second coupe, avant que le givre ne revienne.
      if (r.ice && this.state === 'play') {
        if (r.frozen) { r.frozen = false; r.crack = this.t; this.events.push({ type: 'crack', x: r.pts ? r.pts[at].x : 0, y: r.pts ? r.pts[at].y : 0 }); return; }
        if (this.t - r.crack < .12) return;
      }
      r.cut = true;
      if (this.visual) {
        const n = r.pts.length, k = Math.max(1, Math.min(n - 2, at === undefined ? n >> 1 : at));
        const rest = Math.max(4, (r.len - 21) / (n - 1)), p = r.pts[k];
        this.strands.push({ pts: r.pts.slice(0, k + 1), rest, rope: r, life: 1.1 },
          { pts: r.pts.slice(k).map(q => ({ ...q })), rest, held: true, life: 1.1 });
        this.events.push({ type: 'cut', x: p.x, y: p.y });
      }
    }

    // Coupe tous les fils traversés par le geste a -> b.
    slice(a, b) {
      let n = 0;
      this.ropes.forEach((r, i) => {
        if (r.cut || this.state !== 'play') return;
        for (let k = 0; k < r.pts.length - 1; k++) if (crosses(a, b, r.pts[k], r.pts[k + 1])) { this.cut(i, k); n++; break; }
      });
      return n;
    }

    toggle(i) {
      const k = this.kettles[i];
      k.on = !k.on; this.events.push({ type: 'kettle', on: k.on, x: k.x, y: k.y });
    }
  }

  Plouf.FREEZE = FREEZE; Plouf.Sim = Sim; Plouf.DT = DT;
}
