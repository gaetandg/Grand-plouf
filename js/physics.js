// Physique du jeu : aucun affichage ici, pour pouvoir tester les niveaux avec Node.
// Monde de 400 x 700 unités, pas de temps fixe.
var Plouf = globalThis.Plouf = globalThis.Plouf || {};
{
  const G = 900, DT = 1 / 120, R = 19, FREEZE = 2.5;
  const BELT = 150, SOLID = .58, SPURT = .42, FLIP = 1.1; // vitesse des tapis, part du temps où une planche est solide et où un geyser jaillit, durée d'une fiole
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
        // Tapis roulants : ils entraînent Théodule, un toucher inverse leur sens. Planches fantômes : solides une partie du temps.
        ...(level.belts || []).map(s => ({ s, type: 'belt', e: .1, dir: s[4], roll: 0 })),
        ...(level.ghosts || []).map(s => ({ s, type: 'ghost', e: .5, period: s[4], phase: s[5], off: false, k: 0 })),
      ].map(o => ({ ...o, x1: o.s[0], y1: o.s[1], x2: o.s[2], y2: o.s[3], r: o.type === 'sugar' ? 10 : o.type === 'belt' ? 11 : 5, squash: 0 }));
      this.kettles = (level.kettles || []).map(([x, y, deg, len, on]) => {
        const a = deg * Math.PI / 180;
        return { x, y, dx: Math.cos(a), dy: Math.sin(a), len, w: 30, on: !!on };
      });
      this.candles = (level.candles || []).map(([x, y]) => ({ x, y }));
      this.lemons = (level.lemons || []).map(([x, y]) => ({ x, y, got: false }));
      this.bugs = (level.bugs || []).map(([x, y, mv]) => ({ x0: x, y0: y, x, y, x1: x, y1: y, x2: x, y2: y, mv, r: 18, e: .9, type: 'bug', squash: 0 }));
      this.chilis = (level.chilis || []).map(([x, y]) => ({ x, y, got: false }));
      this.moons = (level.moons || []).map(([x, y, reach, pull]) => ({ x, y, x1: x, y1: y, x2: x, y2: y, reach, pull, r: 21, e: .5, type: 'moon' }));
      // Nuages : ils freinent et emportent. Vents : bandes horizontales dont le souffle s'inverse. Aiguilles : elles tournent autour de (x1, y1).
      this.clouds = (level.clouds || []).map(([x, y, r, mv]) => ({ x0: x, x, y, r, mv, vx: 0, in: false }));
      this.winds = (level.winds || []).map(([y, h, force, period]) => ({ y, h, force, period, now: 0 }));
      this.hands = (level.hands || []).map(([x, y, len, period, a0]) => ({ x1: x, y1: y, x2: x, y2: y, len, a0, w: 2 * Math.PI / period, r: 6, e: .8, type: 'hand', squash: 0 }));
      // Caramels : ils retiennent Théodule jusqu'à ce qu'on les touche. Chapeaux : une paire sert une seule fois.
      this.caramels = (level.caramels || []).map(([x, y]) => ({ x, y, held: false, spent: false }));
      this.stuck = null;
      this.hats = (level.hats || []).map(([x1, y1, x2, y2]) => ({ x1, y1, x2, y2, spent: false }));
      // Ballons : ils emportent Théodule vers le haut jusqu'à ce qu'on les touche. Geysers : ils jaillissent à heure régulière. Fioles : elles inversent la pesanteur un instant.
      this.balloons = (level.balloons || []).map(([x, y]) => ({ x, y, held: false, spent: false }));
      this.fly = null;
      this.geysers = (level.geysers || []).map(([x, y, h, period, phase]) => ({ x, y, h, period, phase, k: 0, on: false }));
      this.flasks = (level.flasks || []).map(([x, y]) => ({ x, y, got: false }));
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
      for (const c of this.clouds) if (c.mv) { c.x = c.x0 + c.mv[0] * wave(c.mv); c.vx = c.mv[0] * 2 * Math.PI / c.mv[1] * Math.cos(this.t * 2 * Math.PI / c.mv[1]); }
      for (const a of this.hands) { const q = a.a0 + a.w * this.t; a.x2 = a.x1 + Math.cos(q) * a.len; a.y2 = a.y1 + Math.sin(q) * a.len; }
      for (const s of this.segs) if (s.type === 'ghost') {
        s.k = (this.t / s.period + s.phase) % 1;
        // La planche ne redevient jamais solide à travers Théodule.
        if (s.k >= SOLID) s.off = true; else if (s.off && !this.touches(s)) s.off = false;
      } else if (s.type === 'belt') s.roll += s.dir * BELT * DT;
      if (this.fly) { h.vy += (-115 - h.vy) * .03; h.vx *= .992; } else h.vy += this.g * DT * (h.flip > 0 ? -.6 : 1);
      for (const s of this.geysers) {
        s.k = (this.t / s.period + s.phase) % 1; const on = s.k < SPURT;
        if (on && !s.on && !this.settling) this.events.push({ type: 'geyser', x: s.x, y: s.y });
        s.on = on; const up = s.y - h.y, side = h.x - s.x;
        if (on && up > -8 && up < s.h && Math.abs(side) < 30) {
          h.vy -= 2100 * (1 - .7 * Math.max(0, up) / s.h) * DT; h.vx -= side * 9 * DT; h.vx *= .988; h.vy *= .988; this.used.add('geyser');
        }
      }
      for (const w of this.winds) {
        w.now = Math.sin(this.t * 2 * Math.PI / w.period);
        if (Math.abs(h.y - w.y) < w.h / 2) { h.vx += w.force * w.now * DT; this.used.add('wind'); }
      }
      for (const c of this.clouds) {
        const inside = hyp(c.x - h.x, (c.y - h.y) * 1.3) < c.r + 8;
        if (inside) {
          h.vx = c.vx + (h.vx - c.vx) * .93; h.vy *= .93; this.used.add('cloud');
          if (!c.in && !this.settling) this.events.push({ type: 'cloud', x: h.x, y: h.y });
        }
        c.in = inside;
      }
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
      for (const s of this.segs) if (!s.gone && !s.off) this.collide(s);
      for (const b of this.bugs) this.collide(b);
      for (const a of this.hands) this.collide(a);
      for (const m of this.moons) this.collide(m);
      const c = this.cup;
      for (const q of [-1, 1]) this.collide({ x1: c.x + q * 41, y1: c.y, x2: c.x + q * 27, y2: c.y + 46, r: 3, e: .35, type: 'cup' });
      if (this.stuck) {
        // Un fil bien tendu arrache Théodule au caramel, sinon il reste collé.
        const s = this.stuck;
        if (hyp(h.x - s.hx, h.y - s.hy) > 5) this.free(); else { h.x = s.hx; h.y = s.hy; h.vx = h.vy = h.spin = 0; }
      }
    }

    touches(s) {
      const h = this.hero, ex = s.x2 - s.x1, ey = s.y2 - s.y1, u = Math.max(0, Math.min(1, ((h.x - s.x1) * ex + (h.y - s.y1) * ey) / (ex * ex + ey * ey || 1)));
      return hyp(h.x - s.x1 - ex * u, h.y - s.y1 - ey * u) < s.r + h.r - 3;
    }

    collide(s) {
      const h = this.hero, ex = s.x2 - s.x1, ey = s.y2 - s.y1;
      const u = Math.max(0, Math.min(1, ((h.x - s.x1) * ex + (h.y - s.y1) * ey) / (ex * ex + ey * ey || 1)));
      const dx = h.x - s.x1 - ex * u, dy = h.y - s.y1 - ey * u, d = hyp(dx, dy) || 1e-6, min = s.r + h.r - 3;
      if (d >= min) return;
      const nx = dx / d, ny = dy / d;
      // Vitesse de la surface au point de contact, pour les aiguilles qui tournent.
      const surf = s.w ? s.w * u * (ex * ny - ey * nx) : 0, v = h.vx * nx + h.vy * ny - surf;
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
      if (s.type === 'belt') {
        const l = hyp(ex, ey), tx = ex / l, ty = ey / l, add = (s.dir * (ny < 0 ? BELT : -BELT) - h.vx * tx - h.vy * ty) * .1;
        h.vx += add * tx; h.vy += add * ty; h.spin *= .9;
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
        if (h.flip > 0) h.flip -= DT;
        for (const f of this.flasks) if (!f.got && near(f, 33)) {
          f.got = true; h.flip = FLIP; h.vx *= .7; h.vy *= .3; this.used.add('flask'); this.events.push({ type: 'flask', x: f.x, y: f.y });
        }
        for (const b of this.balloons) if (!b.spent && !this.fly && near(b, 36)) {
          b.held = b.spent = true; this.fly = b; h.vx *= .5; h.vy *= .3; this.used.add('balloon'); this.events.push({ type: 'lift', x: b.x, y: b.y });
        }
        if (this.fly && h.y < 60) this.pop(); // le ballon éclate au plafond
        for (const c of this.caramels) if (!c.spent && !this.stuck && near(c, 32)) {
          c.held = c.spent = true; c.hx = h.x; c.hy = h.y; h.vx = h.vy = h.spin = 0; this.stuck = c;
          this.used.add('caramel'); this.events.push({ type: 'stick', x: c.x, y: c.y });
        }
        // Un chapeau n'avale Théodule qu'une fois tous ses fils coupés.
        if (this.ropes.every(r => r.cut)) for (const p of this.hats) if (!p.spent) {
          const a = near({ x: p.x1, y: p.y1 }, 32), b = !a && near({ x: p.x2, y: p.y2 }, 32);
          if (!a && !b) continue;
          const from = [h.x, h.y]; p.spent = true;
          h.x = a ? p.x2 : p.x1; h.y = (a ? p.y2 : p.y1) - 12; h.vx *= .8; h.vy = -Math.max(280, Math.min(460, hyp(h.vx, h.vy) * .8));
          this.strands = this.strands.filter(s => !s.held);
          this.used.add('hat'); this.events.push({ type: 'hat', x: from[0], y: from[1], x2: h.x, y2: h.y }); break;
        }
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

    // Décolle Théodule du caramel qui le retient.
    free() {
      const c = this.stuck; if (!c) return;
      c.held = false; this.stuck = null; this.events.push({ type: 'free', x: c.x, y: c.y });
    }

    // Éclate le ballon qui porte Théodule.
    pop() {
      const b = this.fly; if (!b) return;
      b.held = false; this.fly = null; this.events.push({ type: 'pop', x: this.hero.x, y: this.hero.y - 52 });
    }
    // Inverse le i-ième tapis roulant.
    reverse(i) {
      const s = this.segs.filter(o => o.type === 'belt')[i];
      s.dir = -s.dir; this.events.push({ type: 'reverse', x: (s.x1 + s.x2) / 2, y: (s.y1 + s.y2) / 2 });
    }

    toggle(i) {
      const k = this.kettles[i];
      k.on = !k.on; this.events.push({ type: 'kettle', on: k.on, x: k.x, y: k.y });
    }
  }

  Object.assign(Plouf, { SOLID, SPURT, FLIP });
  Plouf.FREEZE = FREEZE; Plouf.Sim = Sim; Plouf.DT = DT;
}
