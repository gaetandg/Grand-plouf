// Dessin du jeu sur canvas. Chaque monde a son mur, son thé et sa couleur de porcelaine (THEMES).
var Plouf = globalThis.Plouf = globalThis.Plouf || {};
{
  const C = { wall: '#2456c4', wall2: '#3567d6', deep: '#163b94', night: '#0e2a70', white: '#fbfaf4', shade: '#cfd9ee', red: '#e2374b', redDark: '#a81d38', lemon: '#ffd42e', lemonDark: '#eaa800', paper: '#f7e9c8', paperDark: '#e0c793', ink: '#10255f', steel: '#d9e2f2', steelDark: '#8fa3cc' };
  // shadow : teinte des ombres ; mark : motifs clairs du mur ; glaze : décor de la tasse
  const THEMES = {
    salon: {},
    jardin: { wall: '#1f7f56', wall2: '#33a06a', deep: '#0f4a35', night: '#0b3b2a', shadow: '8,52,36', mark: '#c9f5c4', glaze: '#1f7f56', tea: '#a9c93a', teaDark: '#6f9420' },
    epices: { wall: '#b4541f', wall2: '#d9792b', deep: '#74290f', night: '#5a1d0d', shadow: '84,28,8', mark: '#ffe2a8', glaze: '#c25a1c', tea: '#c98a4b', teaDark: '#8d5324' },
    glace: { wall: '#17839b', wall2: '#35abbd', deep: '#0b5468', night: '#0a4252', shadow: '6,62,80', mark: '#e2fbff', glaze: '#1690a8', tea: '#ffb070', teaDark: '#e07f3a' },
    lune: { wall: '#2a2163', wall2: '#46368c', deep: '#150f3d', night: '#120c38', shadow: '10,6,36', mark: '#d9ccff', glaze: '#5a45b8', tea: '#8b7bff', teaDark: '#4f3fc4' },
  };
  Object.assign(C, { shadow: '14,42,112', mark: '#cfe0ff', glaze: '#2456c4', tea: C.red, teaDark: C.redDark });
  const BASE = { ...C }, sh = a => `rgba(${C.shadow},${a})`;
  const TAU = Math.PI * 2;
  let theme = 'salon', g, W, H, S, ox, oy, wall, parts = [], trail = [];
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const path = (fill, stroke, lw) => { if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } };
  const disc = (x, y, r, f, s, lw) => { g.beginPath(); g.arc(x, y, r, 0, TAU); path(f, s, lw); };
  const oval = (x, y, a, b, f, s, lw) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); path(f, s, lw); };

  // Un carreau de 100 x 100, centré sur l'origine, par monde.
  const TILE = {
    salon() {
      g.globalAlpha = .34; g.strokeStyle = C.deep; g.lineWidth = 2; g.strokeRect(-50, -50, 100, 100);
      g.globalAlpha = .2;
      for (let q = 0; q < 4; q++) {
        g.rotate(Math.PI / 2);
        g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(8, -13, 17, -17, 28, -28); g.bezierCurveTo(17, -17, 13, -8, 0, 0); path(null, C.mark, 3);
        g.beginPath(); g.moveTo(0, -8); g.bezierCurveTo(-9, -18, -7, -27, 0, -35); g.bezierCurveTo(7, -27, 9, -18, 0, -8); path(C.mark);
        g.beginPath(); g.arc(-50, -50, 27, 0, Math.PI / 2); path(null, C.mark, 3.5);
        g.beginPath(); g.arc(-50, -50, 17, 0, Math.PI / 2); g.lineTo(-50, -50); path(C.mark);
      }
    },
    // Treillage de jardin et brins de menthe.
    jardin(i, j) {
      g.globalAlpha = .3; g.lineCap = 'butt';
      for (const [a, b] of [[-1, 1], [1, 1]]) { g.beginPath(); g.moveTo(-50 * a, -50 * b); g.lineTo(50 * a, 50 * b); path(null, C.deep, 9); }
      g.globalAlpha = .13; for (const [a, b] of [[-1, 1], [1, 1]]) { g.beginPath(); g.moveTo(-50 * a, -52 * b); g.lineTo(50 * a, 48 * b); path(null, C.mark, 3); }
      if ((i * 3 + j * 2) % 4 === 1) return;
      g.globalAlpha = .26; g.rotate((i * 7 + j * 5) % 8 * TAU / 8);
      for (const [r, k] of [[0, 1], [2.1, .85], [-2.1, .85], [Math.PI, .6]]) {
        g.save(); g.rotate(r); g.scale(k, k); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-19, -10, -15, -32, 0, -42); g.bezierCurveTo(15, -32, 19, -10, 0, 0); path(C.mark);
        g.beginPath(); g.moveTo(0, -4); g.lineTo(0, -34); for (const y of [-12, -20, -28]) { g.moveTo(-6, y - 5); g.lineTo(0, y); g.lineTo(6, y - 5); } path(null, C.wall, 1.8); g.restore();
      }
    },
    // Étoiles entrelacées d'un étal d'épices.
    epices(i, j) {
      const star = (r, k) => { g.beginPath(); for (let n = 0; n < 16; n++) { const a = n * TAU / 16, q = n % 2 ? r * k : r; g.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } g.closePath(); };
      g.globalAlpha = .28; star(50, .76); path(C.deep);
      g.globalAlpha = .22; star(43, .76); path(null, C.mark, 2.5); star(27, .6); path(C.mark);
      g.globalAlpha = .5; disc(0, 0, 8, (i + j) % 2 ? C.wall : C.deep);
      g.globalAlpha = .2; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(50 * a, 32 * b); g.lineTo(32 * a, 50 * b); g.lineTo(50 * a, 50 * b); path(C.mark); }
    },
    // Vitre givrée : grands cristaux.
    glace(i, j) {
      const big = (i + j) % 2 === 0, r = big ? 44 : 24; g.lineCap = 'round';
      g.globalAlpha = big ? .3 : .22; g.rotate(((i * 5 + j * 3) % 6) * .17);
      for (let q = 0; q < 6; q++) {
        g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r);
        for (const k of [.45, .7]) { g.moveTo(-r * .2, -r * (k + .17)); g.lineTo(0, -r * k); g.lineTo(r * .2, -r * (k + .17)); }
        path(null, C.mark, big ? 3 : 2);
      }
    },
    // Ciel étoilé, constellations et feuilles de thé.
    lune(i, j) {
      const h = n => { const v = Math.sin((i + 3) * 127.1 + (j + 5) * 311.7 + n * 74.7) * 43758.5; return v - Math.floor(v); };
      const p = [0, 1, 2, 3].map(n => [h(n) * 90 - 45, h(n + 9) * 90 - 45]);
      g.globalAlpha = .2; if (h(20) > .45) { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); path(null, C.mark, 1.6); }
      g.globalAlpha = .7; for (const [k, [x, y]] of p.entries()) {
        const r = 1.4 + h(k + 30) * 1.8; disc(x, y, r, C.mark);
        if (k === 0) { g.globalAlpha = .45; const R = 5 + h(40) * 6; g.beginPath(); g.moveTo(x, y - R); g.quadraticCurveTo(x, y, x + R, y); g.quadraticCurveTo(x, y, x, y + R); g.quadraticCurveTo(x, y, x - R, y); g.quadraticCurveTo(x, y, x, y - R); path(C.mark); g.globalAlpha = .7; }
      }
    },
  };

  // Mur du monde, dessiné une seule fois par taille d'écran.
  function buildWall(dpr) {
    wall = document.createElement('canvas'); wall.width = Math.ceil(W * dpr); wall.height = Math.ceil(H * dpr);
    const keep = g; g = wall.getContext('2d'); g.scale(dpr, dpr);
    const bg = g.createLinearGradient(0, 0, W * .5, H); bg.addColorStop(0, C.wall2); bg.addColorStop(1, C.wall);
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const T = 100 * S, x0 = ((ox % T) + T) % T - T, y0 = ((oy % T) + T) % T - T;
    for (let y = y0; y < H; y += T) for (let x = x0; x < W; x += T) {
      g.save(); g.translate(x + T / 2, y + T / 2); g.scale(T / 100, T / 100); TILE[theme](Math.round((x - x0) / T), Math.round((y - y0) / T)); g.restore();
    }
    const v = g.createRadialGradient(W * .4, H * .25, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .8);
    v.addColorStop(0, 'rgba(255,255,255,.13)'); v.addColorStop(.45, sh(0)); v.addColorStop(1, sh(.6));
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    g = keep;
  }

  function thread(pts, alpha = 1, frost = 0) {
    const line = (c, w, d, y = 0) => {
      g.beginPath(); g.moveTo(pts[0].x, pts[0].y + y);
      for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i].x, pts[i].y + y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2 + y);
      const e = pts[pts.length - 1]; g.lineTo(e.x, e.y + y);
      g.setLineDash(d || []); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.setLineDash([]);
    };
    g.globalAlpha = alpha; g.lineCap = 'round'; g.lineJoin = 'round';
    line(sh(.35), 5, null, 4); line(C.white, 5.5); g.lineCap = 'butt'; line(C.red, 5.5, [4, 7]);
    if (frost) {
      g.globalAlpha = alpha * (frost === 1 ? .92 : frost * .75); g.lineCap = 'round'; line('#8fe6f7', 12 * frost); g.lineCap = 'butt'; line('#e9fcff', 7 * frost, [11, 4]);
      if (frost === 1) for (let i = 2; i < pts.length - 1; i += 3) { const p = pts[i]; g.beginPath(); g.moveTo(p.x - 4, p.y + 3); g.lineTo(p.x, p.y + 13); g.lineTo(p.x + 4, p.y + 3); path('#d3f7ff'); }
    }
    g.globalAlpha = 1;
  }

  function knob(r) {
    if (r.mv) {
      g.lineCap = 'round'; g.beginPath(); g.moveTo(r.x0 - r.mv[0], r.y0 - r.mv[1]); g.lineTo(r.x0 + r.mv[0], r.y0 + r.mv[1]);
      path(null, C.night, 11); path(null, C.steelDark, 6);
    }
    disc(r.x, r.y + 4, 14, sh(.4)); disc(r.x, r.y, 14, C.white); disc(r.x, r.y, 9.5, null, C.glaze, 2.5);
    for (let i = 0; i < 6; i++) disc(r.x + Math.cos(i * TAU / 6) * 5, r.y + Math.sin(i * TAU / 6) * 5, 1.5, C.glaze);
    disc(r.x, r.y, 2.8, C.red);
  }

  const BAG = new Path2D('M-9 -21H9Q20 -9 21 15Q21 21 15 21H-15Q-21 21 -21 15Q-20 -9 -9 -21Z');
  function hero(h, mood, t) {
    g.save(); g.translate(h.x, h.y); g.rotate(h.rot);
    // sachet
    g.fillStyle = C.paper; g.fill(BAG); g.save(); g.clip(BAG);
    g.fillStyle = '#c96a4a'; g.beginPath(); g.moveTo(-24, 13); g.quadraticCurveTo(-10, 7, 0, 12); g.quadraticCurveTo(12, 17, 24, 9); g.lineTo(24, 24); g.lineTo(-24, 24); g.fill();
    g.fillStyle = 'rgba(160,110,50,.2)'; g.fillRect(12, -24, 12, 50);
    g.fillStyle = '#8e3a35'; for (const [x, y] of [[-14, 16], [-5, 15], [4, 18], [13, 16], [-9, 19]]) g.fillRect(x, y, 3, 2);
    g.restore(); g.strokeStyle = C.ink; g.lineWidth = 2.2; g.lineJoin = 'round'; g.stroke(BAG);
    // pli et étiquette
    g.beginPath(); g.moveTo(-10, -22); g.lineTo(10, -22); g.lineTo(8, -14); g.lineTo(-8, -14); g.closePath(); path(C.red, C.ink, 2);
    // visage
    const by = -1, blink = !still.matches && t % 3.7 < .12;
    if (mood === 'happy') { for (const q of [-1, 1]) { g.beginPath(); g.arc(q * 7, by + 1, 3.6, Math.PI, 0); path(null, C.ink, 2.4); } }
    else if (mood === 'sad') { for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 7 - 3, by - 3); g.lineTo(q * 7 + 3, by + 3); g.moveTo(q * 7 + 3, by - 3); g.lineTo(q * 7 - 3, by + 3); path(null, C.ink, 2.2); } }
    else for (const q of [-1, 1]) {
      if (blink) { g.beginPath(); g.moveTo(q * 7 - 3, by); g.lineTo(q * 7 + 3, by); path(null, C.ink, 2.2); continue; }
      const r = mood === 'scared' ? 5.6 : 4.6, sp = Math.hypot(h.vx, h.vy) || 1, k = Math.min(1.8, sp / 90), c = Math.cos(-h.rot), s = Math.sin(-h.rot);
      const lx = h.vx / sp * k, ly = h.vy / sp * k;
      disc(q * 7, by, r, '#fff', C.ink, 1.6); disc(q * 7 + lx * c - ly * s, by + lx * s + ly * c, 2.3, C.ink);
    }
    for (const q of [-1, 1]) oval(q * 13, by + 6, 2.8, 1.8, 'rgba(226,55,75,.45)');
    g.beginPath();
    if (mood === 'scared') g.ellipse(0, 9, 3, 4, 0, 0, TAU); else if (mood === 'sad') g.arc(0, 11, 3.4, Math.PI, 0); else g.arc(0, 5, mood === 'happy' ? 5 : 3.6, .15, Math.PI - .15);
    path(mood === 'scared' ? C.ink : null, C.ink, 2);
    g.restore();
  }

  function cupBack(c) {
    oval(c.x, c.y + 62, 62, 9, sh(.4));
    // étagère, console et soucoupe
    if (c.mv) { g.beginPath(); g.moveTo(c.x0 - c.mv[0] - 45, c.y + 63); g.lineTo(c.x0 + c.mv[0] + 45, c.y + 63); g.lineCap = 'round'; path(null, C.night, 9); path(null, C.steelDark, 4); }
    oval(c.x, c.y + 55, 52, 8, C.shade); oval(c.x, c.y + 53, 52, 7.5, C.white, null); oval(c.x, c.y + 53, 42, 5, null, C.glaze, 1.8);
    g.beginPath(); g.arc(c.x + 41, c.y + 20, 13, -1.4, 1.7); path(null, C.shade, 8); path(null, C.white, 5);
    oval(c.x, c.y, 41, 9, C.shade); oval(c.x, c.y + 2, 36, 6.5, C.teaDark); oval(c.x - 5, c.y + 3, 24, 3.5, C.tea);
  }
  function cupFront(c) {
    g.beginPath(); g.moveTo(c.x - 41, c.y); g.bezierCurveTo(c.x - 40, c.y + 30, c.x - 28, c.y + 50, c.x - 16, c.y + 53); g.lineTo(c.x + 16, c.y + 53);
    g.bezierCurveTo(c.x + 28, c.y + 50, c.x + 40, c.y + 30, c.x + 41, c.y); g.ellipse(c.x, c.y, 41, 9, 0, 0, Math.PI); g.closePath(); path(C.white);
    g.save(); g.clip(); g.fillStyle = C.shade; g.beginPath(); g.moveTo(c.x + 42, c.y); g.quadraticCurveTo(c.x + 26, c.y + 42, c.x + 2, c.y + 56); g.lineTo(c.x + 46, c.y + 56); g.fill();
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - Math.PI / 2; g.save(); g.translate(c.x - 4, c.y + 30); g.rotate(a); oval(0, -7.5, 3.4, 6, C.glaze); g.restore();
    }
    disc(c.x - 4, c.y + 30, 3, C.lemon);
    for (const q of [-1, 1]) { g.beginPath(); g.moveTo(c.x - 4 + q * 15, c.y + 31); g.quadraticCurveTo(c.x - 4 + q * 24, c.y + 22, c.x - 4 + q * 30, c.y + 27); path(null, C.glaze, 2.4); }
    g.restore();
    g.beginPath(); g.ellipse(c.x, c.y, 41, 9, 0, 0, Math.PI); path(null, C.glaze, 2.4);
  }

  function lemon(l, t, i) {
    const y = l.y + (still.matches ? 0 : Math.sin(t * 2 + i * 2) * 2.5);
    g.save(); g.translate(l.x, y); g.rotate(still.matches ? 0 : Math.sin(t * 1.3 + i) * .15);
    disc(0, 3, 17, sh(.35)); disc(0, 0, 17, C.lemonDark); disc(0, 0, 15.5, C.lemon); disc(0, 0, 13, '#fffbe0');
    for (let k = 0; k < 8; k++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(0, -2); g.lineTo(4, -9.5); g.quadraticCurveTo(0, -13.5, -4, -9.5); g.closePath(); path('#ffe05a'); }
    g.restore();
  }

  function spoon(s, t) {
    const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy);
    g.save(); g.translate(s.x1, s.y1); g.rotate(Math.atan2(dy, dx));
    const b = still.matches ? 0 : s.squash * Math.sin(t * 60) * 5;
    const shape = y => { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(L * .5, y + b * 2, L * .66, y); };
    g.lineCap = 'round'; shape(5); path(null, sh(.4), 9); shape(0); path(null, C.steelDark, 9); shape(-1); path(null, C.steel, 6);
    oval(L * .82, 5, L * .2, 9, sh(.4)); oval(L * .82, 0, L * .2, 8.5, C.steelDark); oval(L * .82, -1.5, L * .19, 6, C.steel); oval(L * .8, -2.5, L * .1, 2, '#fff');
    disc(3, 0, 3, C.red); g.restore();
  }

  function sugar(s, t) {
    if (s.gone) return;
    const n = Math.max(2, Math.round((s.x2 - s.x1 + 20) / 24)), w = (s.x2 - s.x1 + 20) / n, jig = s.hit && !still.matches ? Math.sin(t * 90) * 1.6 : 0;
    for (let i = 0; i < n; i++) {
      const x = s.x1 - 10 + i * w + jig, y = s.y1 - 10;
      g.fillStyle = sh(.35); g.fillRect(x + 1, y + 5, w - 2, 20);
      g.beginPath(); g.roundRect(x + 1, y, w - 2, 20, 3); path(C.white); g.fillStyle = C.shade; g.fillRect(x + 2, y + 14, w - 4, 5);
      g.fillStyle = '#b8c7e6'; for (let k = 0; k < 5; k++) g.fillRect(x + 4 + (k * 7) % (w - 9), y + 3 + (k * 5) % 9, 2, 2);
      if (s.hit) { g.beginPath(); g.moveTo(x + 6, y); g.lineTo(x + 11, y + 8); g.lineTo(x + 8, y + 19); path(null, C.steelDark, 1.6); }
    }
  }

  function kettle(k, t, hint) {
    const side = k.dx < -.2 ? -1 : 1;
    // corps placé derrière le bec
    const up = k.dy < -.7, bx = up ? k.x - 25 : k.x - side * 41, by = up ? k.y + 40 : k.y + 13 - k.dy * 14;
    if (k.on) for (let i = 0; i < 16; i++) {
      const p = (t * 1.1 + i / 16) % 1, w = Math.sin(i * 9.7 + t * 2) * 13 * p;
      const x = k.x + k.dx * k.len * p - k.dy * w, y = k.y + k.dy * k.len * p + k.dx * w;
      disc(x, y, 6 + 20 * p, `rgba(255,255,255,${.42 * (1 - p)})`);
    } else {
      g.setLineDash([3, 10]); g.beginPath(); g.moveTo(k.x + k.dx * 14, k.y + k.dy * 14); g.lineTo(k.x + k.dx * k.len * .8, k.y + k.dy * k.len * .8);
      g.lineCap = 'round'; path(null, 'rgba(255,255,255,.4)', 3); g.setLineDash([]);
    }
    if (hint && !still.matches) { const p = t * .8 % 1; disc(bx, by, 28 + p * 22, null, `rgba(255,255,255,${1 - p})`, 3); }
    g.save(); g.translate(bx, by); if (k.on && !still.matches) g.rotate(Math.sin(t * 40) * .025);
    oval(0, 27, 26, 5, sh(.4));
    g.beginPath(); g.arc(0, -13, 21, Math.PI * 1.08, -.25); path(null, C.night, 7); path(null, '#5b7bc9', 3);
    const tx = k.x - bx, ty = k.y - by;
    g.lineCap = 'round'; g.beginPath(); g.moveTo(side * 14, 8); g.quadraticCurveTo(tx - k.dx * 12 + (up ? 6 : 0), ty - k.dy * 12 + 4, tx, ty); path(null, C.redDark, 13); path(null, C.red, 9);
    disc(tx, ty, 6.5, C.redDark); disc(tx, ty, 4, C.night);
    g.beginPath(); g.ellipse(0, 4, 27, 23, 0, 0, TAU); path(C.red); g.save(); g.clip(); oval(12, 22, 32, 18, C.redDark); oval(-12, -7, 6, 4, 'rgba(255,255,255,.75)'); g.restore();
    oval(0, -15, 15, 4.5, C.redDark); disc(0, -21, 4.5, C.lemon);
    disc(0, 6, 7, C.white); g.beginPath(); g.moveTo(0, 6); const a = k.on ? .6 : -2.2; g.lineTo(Math.cos(a) * 5, 6 + Math.sin(a) * 5); path(null, C.ink, 2);
    g.restore();
    k.hx = bx; k.hy = by;
  }

  function candle(c, t, i) {
    const f = still.matches ? 0 : Math.sin(t * 9 + i * 3) * 2;
    disc(c.x, c.y, 34, 'rgba(255,205,70,.16)'); disc(c.x, c.y, 22, 'rgba(255,205,70,.22)');
    g.fillStyle = C.white; g.beginPath(); g.roundRect(c.x - 8, c.y + 14, 16, 36, 3); g.fill(); g.fillStyle = C.shade; g.fillRect(c.x + 2, c.y + 17, 6, 33);
    oval(c.x, c.y + 50, 20, 5, C.steelDark); oval(c.x, c.y + 48, 20, 5, C.steel);
    g.beginPath(); g.moveTo(c.x, c.y + 14); g.lineTo(c.x, c.y + 8); path(null, C.ink, 2);
    for (const [s, col] of [[1, '#ff8a1f'], [.6, '#ffe680']]) {
      g.beginPath(); g.moveTo(c.x + f, c.y + 10 - 28 * s); g.bezierCurveTo(c.x + 11 * s, c.y - 4 * s, c.x + 11 * s, c.y + 11, c.x, c.y + 11); g.bezierCurveTo(c.x - 11 * s, c.y + 11, c.x - 11 * s, c.y - 4 * s, c.x + f, c.y + 10 - 28 * s); path(col);
    }
  }

  function ice(s) {
    const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy);
    g.save(); g.translate(s.x1, s.y1); g.rotate(Math.atan2(dy, dx));
    g.beginPath(); g.roundRect(-6, 0, L + 12, 14, 5); path(sh(.35));
    for (let x = 8; x < L - 8; x += 19) { g.beginPath(); g.moveTo(x, 5); g.lineTo(x + 5, 15 + (x * 7) % 12); g.lineTo(x + 10, 5); path('#b5ecf7'); }
    g.beginPath(); g.roundRect(-6, -6, L + 12, 13, 5); path('#c9f4fc'); g.beginPath(); g.roundRect(-4, -5, L + 8, 4, 2); path('#fff');
    for (let x = 14; x < L; x += 34) { g.beginPath(); g.moveTo(x, 5); g.lineTo(x + 7, 0); path(null, '#6fcadd', 1.8); }
    g.restore();
  }

  function bug(b, t) {
    const [mx, my] = b.mv, ang = Math.atan2(my, mx);
    // tige
    g.lineCap = 'round'; g.beginPath(); g.moveTo(b.x0 - mx, b.y0 - my); g.lineTo(b.x0 + mx, b.y0 + my); path(null, sh(.4), 9); path(null, '#7ccf5e', 5);
    for (const q of [-1, 1]) { g.save(); g.translate(b.x0 + mx * q, b.y0 + my * q); g.rotate(ang + (q < 0 ? Math.PI : 0)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, -11, 20, -4); g.quadraticCurveTo(12, 6, 0, 0); path('#a6e67f'); g.restore(); }
    const k = still.matches ? 0 : b.squash * Math.sin(t * 50) * .16;
    g.save(); g.translate(b.x, b.y); disc(0, 4, 18, sh(.4)); g.scale(1 + k, 1 - k);
    for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 4, -14); g.quadraticCurveTo(q * 6, -23, q * 11, -23); path(null, C.ink, 2); disc(q * 11, -23, 2.4, C.ink); }
    disc(0, 0, 18, C.red); g.save(); g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.clip();
    oval(9, 14, 20, 11, C.redDark); g.fillStyle = C.ink; g.beginPath(); g.ellipse(0, -15, 16, 11, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(0, -6); g.lineTo(0, 19); path(null, C.ink, 2); for (const [x, y] of [[-9, 1], [9, 1], [-7, 11], [7, 11]]) disc(x, y, 3, C.ink); g.restore();
    disc(0, 0, 18, null, C.ink, 2); for (const q of [-1, 1]) { disc(q * 5.5, -10, 3.6, '#fff'); disc(q * 5.5, -9.6, 1.7, C.ink); }
    g.restore();
  }

  function chili(p, t, i) {
    if (p.got) return;
    g.save(); g.translate(p.x, p.y + (still.matches ? 0 : Math.sin(t * 3 + i) * 2)); disc(0, 0, 25, 'rgba(255,240,190,.22)'); g.rotate(.35);
    const body = () => { g.beginPath(); g.moveTo(-9, -10); g.bezierCurveTo(-13, 6, -6, 17, 8, 21); g.bezierCurveTo(1, 12, 10, 3, 9, -10); g.quadraticCurveTo(0, -16, -9, -10); };
    g.save(); g.translate(2, 4); body(); path(sh(.35)); g.restore(); body(); path('#f03a2e', '#7a1020', 2);
    g.beginPath(); g.moveTo(-5, -6); g.quadraticCurveTo(-8, 5, -3, 11); path(null, 'rgba(255,255,255,.7)', 2.5);
    g.beginPath(); g.ellipse(0, -11, 10, 4.5, 0, 0, TAU); path('#4aa04a', '#1d5a2c', 1.6); g.beginPath(); g.moveTo(0, -13); g.quadraticCurveTo(1, -21, 7, -22); path(null, '#1d5a2c', 5); path(null, '#4aa04a', 2.6);
    g.restore();
  }

  function moon(m, t) {
    for (let i = 0; i < 3; i++) {
      const p = still.matches ? i / 3 : 1 - (t * .3 + i / 3) % 1; disc(m.x, m.y, 24 + (m.reach - 24) * p, null, `rgba(255,244,200,${.32 * (1 - p) + .03})`, 2.5);
    }
    disc(m.x, m.y, 31, 'rgba(255,240,180,.2)'); disc(m.x, m.y, 22, '#fff0b8');
    g.save(); g.beginPath(); g.arc(m.x, m.y, 22, 0, TAU); g.clip(); g.beginPath(); g.arc(m.x - 7, m.y - 7, 26, 0, TAU); g.rect(m.x + 30, m.y - 30, -60, 60); g.fillStyle = '#e5c878'; g.fill('evenodd');
    for (const [x, y, r] of [[-9, -5, 4], [4, -12, 2.6], [-3, 9, 3]]) disc(m.x + x, m.y + y, r, '#ecd488'); g.restore();
    // paupières closes : la lune dort
    for (const q of [-1, 1]) { g.beginPath(); g.arc(m.x + q * 6, m.y, 3, .2, Math.PI - .2); path(null, '#8a6a2a', 1.8); } g.beginPath(); g.arc(m.x, m.y + 6, 3, .3, Math.PI - .3); path(null, '#8a6a2a', 1.6);
  }

  function burst(x, y, n, cols, sp = 160, up = 0, size = 4) {
    if (still.matches) n = Math.ceil(n / 5);
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.3 + Math.random() * .7); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, r: size * (.5 + Math.random() * .8), c: cols[i % cols.length], life: 1 }); }
  }

  Plouf.view = {
    C, trail, burst, THEMES,
    resize(cv, w, h, top) {
      const dpr = Math.min(2.5, devicePixelRatio || 1);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); W = w; H = h; this.dpr = dpr;
      g = cv.getContext('2d'); S = Math.min(w / 400, (h - top) / 700); ox = (w - 400 * S) / 2; oy = top + Math.max(0, (h - top - 700 * S) / 2);
      buildWall(dpr);
    },
    // Change le décor et redessine le mur.
    setTheme(id) { if (id === theme) return; theme = id; Object.assign(C, BASE, THEMES[id]); if (g) buildWall(this.dpr); },
    toWorld: (x, y) => ({ x: (x - ox) / S, y: (y - oy) / S }),
    clear() { parts = []; trail.length = 0; },
    draw(sim, t, dt, opt) {
      const d = this.dpr;
      g.setTransform(d, 0, 0, d, 0, 0); g.drawImage(wall, 0, 0, W, H);
      g.translate(ox, oy); g.scale(S, S);
      const h = sim.hero, won = sim.state === 'won', c = sim.cup;
      sim.kettles.forEach(k => kettle(k, t, opt.kettleHint && !k.on));
      sim.ropes.forEach(knob);
      cupBack(c);
      if (!won && !still.matches) for (let i = 0; i < 3; i++) {
        const p = (t * .35 + i / 3) % 1; g.beginPath(); const x = c.x - 14 + i * 14; g.moveTo(x, c.y - 8 - p * 26);
        g.quadraticCurveTo(x + 8, c.y - 18 - p * 26, x, c.y - 26 - p * 26); g.lineCap = 'round'; path(null, `rgba(255,255,255,${.5 * Math.sin(p * Math.PI)})`, 4);
      }
      sim.segs.forEach(s => s.type === 'sugar' ? sugar(s, t) : s.type === 'spoon' ? spoon(s, t) : ice(s));
      sim.moons.forEach(m => moon(m, t)); sim.bugs.forEach(b => bug(b, t)); sim.chilis.forEach((p, i) => chili(p, t, i));
      sim.candles.forEach((q, i) => candle(q, t, i));
      sim.lemons.forEach((l, i) => l.got || lemon(l, t, i));
      if (won) {
        // Théodule barbote : tête hors de l'eau, tranquille.
        const e = Math.min(1, opt.since * 2.2), b = still.matches ? 0 : Math.sin(t * 2.2) * 2;
        cupBack(c); hero({ x: c.x + Math.sin(t) * 2, y: c.y - 4 + b + Math.sin(e * Math.PI) * 26, rot: Math.sin(t * 1.4) * .08, vx: 0, vy: 0 }, 'happy', t); cupFront(c);
      } else {
        cupFront(c);
        for (const s of sim.strands) thread(s.pts, Math.min(1, s.life * 1.6));
        for (const r of sim.ropes) if (!r.cut) thread(r.pts, 1, !r.ice ? 0 : r.frozen ? 1 : Math.max(.12, (sim.t - r.crack) / Plouf.FREEZE * .8));
        if (h.boost > 0 && sim.state === 'play') burst(h.x, h.y + 16, 1, ['#ff8a1f', '#ffe680', '#f03a2e'].sort(() => Math.random() - .5), 60, -120, 6);
        const free = sim.ropes.every(r => r.cut), dist = Math.hypot(h.x - c.x, h.y - c.y);
        if (sim.state !== 'burnt' || opt.since < .25) hero(h, sim.state !== 'play' ? 'sad' : free && dist < 170 ? 'happy' : free || Math.hypot(h.vx, h.vy) > 420 ? 'scared' : 'calm', t);
      }
      parts = parts.filter(p => (p.life -= dt * 1.5) > 0);
      for (const p of parts) { p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; disc(p.x, p.y, p.r * Math.min(1, p.life * 2), p.c); }
      if (opt.finger) {
        // Démonstration du geste de coupe.
        const { x, y } = opt.finger, p = still.matches ? .5 : Math.min(1, (t % 2) / 1.1), fx = x - 55 + 110 * p;
        g.globalAlpha = p === 1 ? .0 : 1; g.lineCap = 'round'; g.beginPath(); g.moveTo(Math.max(x - 55, fx - 60), y + 14 - 28 * Math.max(0, p - .5)); g.lineTo(fx, y + 14 - 28 * p); path(null, 'rgba(255,255,255,.6)', 5);
        disc(fx, y + 14 - 28 * p, 12, 'rgba(255,255,255,.9)', C.ink, 2); g.globalAlpha = 1;
      }
      const now = performance.now();
      while (trail.length && now - trail[0].t > 160) trail.shift();
      g.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) if (!trail[i].start) { g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); path(null, 'rgba(255,255,255,.9)', 7 * i / trail.length); }
    },
  };
}
