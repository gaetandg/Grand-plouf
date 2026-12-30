// Fabrique un niveau : node tools/generate.mjs <monde, dans l'ordre de recipes.mjs> <niveau 0-14> [secondes] -> JSON sur la sortie standard
import '../js/physics.js'; import recipes from './recipes.mjs';
import { measure } from './window.mjs';
import { play, randomActs, placeLemons, rnd, setSeed } from './solve.mjs';
const [w, n, secs = 25] = process.argv.slice(2).map(Number), W = recipes[w], [name, q, hint] = W.levels[n], { Sim } = globalThis.Plouf;
setSeed(1000 + w * 977 + n * 131 + (+process.env.SEED || 0));
const rr = (a, b) => Math.round(a + rnd() * (b - a)), many = (k, f) => Array.from({ length: k || 0 }, f);

function draft() {
  const L = { name, ...(hint && { hint }), ...(W.g && { g: W.g }) }, hx = rr(90, 310), hy = rr(180, 235), xs = [], o = [];
  for (let i = 0; i < q.r; i++) { let x, k = 0; do x = q.r === 1 ? hx : rr(50, 350); while (k++ < 40 && xs.some(a => Math.abs(a - x) < 80)); xs.push(x); }
  xs.sort((a, b) => a - b);
  if (q.r > 1 && !(xs[0] < hx - 25 && xs.at(-1) > hx + 25)) return null;
  const gel = new Set(); while (gel.size < (q.ice || 0)) gel.add(rr(0, q.r - 1));
  L.hero = [hx, hy];
  L.ropes = xs.map((x, i) => {
    const y = rr(65, 105), mv = q.m && i === 0 ? [Math.min(rr(50, 105), x - 25, 375 - x), 0, rr(7, 11) / 2] : null, r = [x, y, Math.round(Math.hypot(hx - x, hy - y)) + rr(0, 4)];
    if (gel.has(i)) r.push(mv, 1); else if (mv) r.push(mv); return r;
  });
  if (q.m && L.ropes[0][3][0] < 40) return null;
  const st = new Sim(L.cup ? L : { ...L, cup: [200, 900] }, false).hero; if (st.x < 45 || st.x > 355 || st.y > 300) return null;
  let group = 0; o.push([st.x, st.y, 45, group++]);
  L.cup = q.c ? [200, rr(585, 625), [rr(70, 120), rr(8, 12) / 2]] : [rr(65, 325), rr(545, 625)]; o.push([L.cup[0], L.cup[1] + 25, 56, group++]);
  const put = (key, k, f) => { if (k) L[key] = many(k, () => { const [v, c] = f(); o.push(...c.map(d => [...d, group])); group++; return v; }); };
  const seg = (len, slope) => { const x = rr(75, 325), y = rr(340, 500), s = rnd() < .5 ? -1 : 1, dy = s * rr(...slope); return [[x - len / 2, Math.round(y - dy / 2), x + len / 2, Math.round(y + dy / 2)], [[x - len / 4, y - dy / 4, len / 4 + 10], [x + len / 4, y + dy / 4, len / 4 + 10]]]; };
  put('kettles', q.kettles, () => rnd() < .25 ? (x => [[x, 604, -90, 400, 0], [[x - 15, 640, 45]]])(rr(90, 320)) : (l => { const y = rr(215, 480); return [[l ? 72 : 328, y, l ? 0 : 180, 250, 0], [[l ? 38 : 362, y + 10, 42], [l ? 72 : 328, y, 18]]]; })(rnd() < .5));
  put('shelves', q.shelves, () => seg(rr(50, 75) * 2, [24, 70]));
  put('spoons', q.spoons, () => seg(72, [0, 44]));
  put('sugars', q.sugars, () => seg(80, [0, 0]));
  put('bugs', q.bugs, () => { const x = rr(75, 325), y = rr(330, 490), v = rnd() < .3, d = rr(25, 60); return [[x, y, v ? [0, d, rr(5, 9) / 2] : [Math.min(d, x - 25, 375 - x), 0, rr(5, 9) / 2]], [[x - (v ? 0 : d * .7), y - (v ? d * .7 : 0), 30], [x, y, 30], [x + (v ? 0 : d * .7), y + (v ? d * .7 : 0), 30]]]; });
  put('chilis', q.chilis, () => { const x = rr(45, 355), y = rr(310, 500); return [[x, y], [[x, y, 26]]]; });
  put('moons', q.moons, () => { const x = rr(60, 340), y = rr(320, 480); return [[x, y, rr(100, 140), rr(900, 1500)], [[x, y, 48]]]; });
  put('candles', q.candles, () => { const x = rr(50, 350), y = rr(330, 540); return [[x, y], [[x, y + 14, 36]]]; });
  put('clouds', q.clouds, () => { const r = rr(40, 54), x = rr(60, 340), y = rr(310, 490), d = q.drift ? Math.min(rr(35, 80), x - 30, 370 - x) : 0; return [d > 20 ? [x, y, r, [d, rr(7, 11) / 2]] : [x, y, r], [[x, y, r - 4], [x - d * .6, y, r - 8], [x + d * .6, y, r - 8]]]; });
  put('hands', q.hands, () => { const l = rr(46, 66), x = rr(l + 12, 388 - l), y = rr(330, 480); return [[x, y, l, (rnd() < .5 ? -1 : 1) * rr(5, 10) / 2, rr(0, 6)], [[x, y, l + 4]]]; });
  put('caramels', q.caramels, () => { const x = rr(45, 355), y = rr(300, 480); return [[x, y], [[x, y, 32]]]; });
  put('hats', q.hats, () => { let a; do a = [rr(45, 355), rr(330, 510), rr(45, 355), rr(240, 480)]; while (Math.hypot(a[0] - a[2], a[1] - a[3]) < 130); return [a, [[a[0], a[1], 36], [a[2], a[3], 36]]]; });
  put('balloons', q.balloons, () => { const x = rr(55, 345), y = rr(340, 520); return [[x, y], [[x, y, 34], [x, y - 40, 24]]]; });
  put('flasks', q.flasks, () => { const x = rr(45, 355), y = rr(330, 510); return [[x, y], [[x, y, 28]]]; });
  put('geysers', q.geysers, () => { const x = rr(55, 345), y = rr(500, 610); return [[x, y, rr(250, 340), rr(6, 10) / 2, rr(0, 9) / 10], [[x, y + 14, 38]]]; });
  put('belts', q.belts, () => { const [s, c] = seg(rr(50, 75) * 2, rnd() < .6 ? [0, 0] : [10, 30]); return [[...s, rnd() < .5 ? -1 : 1], c]; });
  put('ghosts', q.ghosts, () => { const [s, c] = seg(rr(45, 65) * 2, [18, 60]); return [[...s, rr(6, 10) / 2, rr(0, 9) / 10], c]; });
  if (q.winds) {
    L.winds = many(q.winds, () => [rr(330, 500), rr(80, 120), rr(8, 14) * 100, rr(6, 10) / 2]).sort((a, b) => a[0] - b[0]);
    if (L.winds.some((v, i) => i && v[0] - L.winds[i - 1][0] < (v[1] + L.winds[i - 1][1]) / 2 + 12)) return null;
  }
  // Deux objets différents ne se chevauchent pas.
  for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) {
    const d = Math.hypot(o[i][0] - o[j][0], o[i][1] - o[j][1]);
    if (o[i][3] !== o[j][3] && d < o[i][2] + o[j][2] - 4) return null;
  }
  return L;
}

const wants = Object.keys(q).filter(k => /balloons|flasks|geysers|belts|ghosts|clouds|winds|hands|caramels|hats|bugs|chilis|shelves|moons|kettles|spoons|sugars/.test(k)).map(k => ({ shelves: 'shelf' })[k] || k.slice(0, -1));
const end = Date.now() + secs * 1000, pool = [];
while (Date.now() < end * .65 + (end - secs * 1000) * .35) {
  const L = draft(); if (!L) continue;
  let win = 0, use = 0, N = 14;
  const go = k => { for (let i = 0; i < k; i++) { const r = play(L, randomActs(L)); if (r.won) { win++; use += wants.length ? wants.filter(u => r.used.has(u)).length / wants.length : 1; } } };
  go(N); if (!win || (!q.easy && win > N * .7)) continue;
  go(30); N += 30; const p = win / N;
  pool.push({ L, p, score: use / win * 1.5 + (p > .45 && !q.easy ? -p : 0) - (p < .06 ? .4 : 0) + Math.min(p, .2) });
}
pool.sort((a, b) => b.score - a.score);
for (const c of pool) {
  const r = placeLemons(c.L, 260);
  if (r && measure({ ...c.L, lemons: r.lemons }, r.acts).ms >= 180) { console.log(JSON.stringify({ w, n, p: c.p, score: c.score, ok: r.ok, L: { ...c.L, lemons: r.lemons } })); process.exit(0); }
  if (Date.now() > end + 25000) break;
}
console.error(`échec ${w} ${n} ${name} (${pool.length} pistes)`); process.exit(1);
