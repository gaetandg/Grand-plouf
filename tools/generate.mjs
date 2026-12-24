// Fabrique un niveau : node tools/generate.mjs <monde 0-3> <niveau 0-14> [secondes] -> JSON sur la sortie standard
import '../js/physics.js'; import recipes from './recipes.mjs';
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
  o.push([st.x, st.y, 45]);
  L.cup = q.c ? [200, rr(585, 625), [rr(70, 120), rr(8, 12) / 2]] : [rr(65, 325), rr(545, 625)]; o.push([L.cup[0], L.cup[1] + 25, 56]);
  const put = (key, k, f) => { if (k) L[key] = many(k, () => { const [v, c] = f(); o.push(...c); return v; }); };
  const seg = (len, slope) => { const x = rr(75, 325), y = rr(340, 500), s = rnd() < .5 ? -1 : 1, dy = s * rr(...slope); return [[x - len / 2, Math.round(y - dy / 2), x + len / 2, Math.round(y + dy / 2)], [[x - len / 4, y - dy / 4, len / 4 + 10], [x + len / 4, y + dy / 4, len / 4 + 10]]]; };
  put('kettles', q.kettles, () => rnd() < .25 ? (x => [[x, 604, -90, 400, 0], [[x - 15, 640, 45]]])(rr(90, 320)) : (l => { const y = rr(215, 480); return [[l ? 72 : 328, y, l ? 0 : 180, 250, 0], [[l ? 38 : 362, y + 10, 42], [l ? 72 : 328, y, 18]]]; })(rnd() < .5));
  put('shelves', q.shelves, () => seg(rr(50, 75) * 2, [24, 70]));
  put('spoons', q.spoons, () => seg(72, [0, 44]));
  put('sugars', q.sugars, () => seg(80, [0, 0]));
  put('bugs', q.bugs, () => { const x = rr(75, 325), y = rr(330, 490), v = rnd() < .3, d = rr(25, 60); return [[x, y, v ? [0, d, rr(5, 9) / 2] : [Math.min(d, x - 25, 375 - x), 0, rr(5, 9) / 2]], [[x - (v ? 0 : d * .7), y - (v ? d * .7 : 0), 30], [x, y, 30], [x + (v ? 0 : d * .7), y + (v ? d * .7 : 0), 30]]]; });
  put('chilis', q.chilis, () => { const x = rr(45, 355), y = rr(310, 500); return [[x, y], [[x, y, 26]]]; });
  put('moons', q.moons, () => { const x = rr(60, 340), y = rr(320, 480); return [[x, y, rr(100, 140), rr(900, 1500)], [[x, y, 48]]]; });
  put('candles', q.candles, () => { const x = rr(50, 350), y = rr(330, 540); return [[x, y], [[x, y + 14, 36]]]; });
  // Rien ne sort de l'écran ni ne se chevauche (les ronds d'un même objet se touchent, d'où la tolérance).
  const own = []; let id = 0, last = null;
  for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) {
    const d = Math.hypot(o[i][0] - o[j][0], o[i][1] - o[j][1]);
    if (d < o[i][2] + o[j][2] - 4 && !(j - i <= 2 && i > 1 && o[i][2] === o[j][2] && ![36, 26, 48].includes(o[i][2])) && !(j - i === 1 && o[j][2] === 18)) return null;
  }
  return L;
}

const wants = Object.keys(q).filter(k => /bugs|chilis|shelves|moons|kettles|spoons|sugars/.test(k)).map(k => ({ shelves: 'shelf' })[k] || k.slice(0, -1));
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
  if (r) { console.log(JSON.stringify({ w, n, p: c.p, score: c.score, ok: r.ok, L: { ...c.L, lemons: r.lemons } })); process.exit(0); }
  if (Date.now() > end + 25000) break;
}
console.error(`échec ${w} ${n} ${name} (${pool.length} pistes)`); process.exit(1);
