// Joueur automatique : essais aléatoires avec la vraie physique du jeu.
import '../js/physics.js';
const { Sim, DT } = globalThis.Plouf;
let seed = 7;
export const setSeed = s => { seed = s; };
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function play(level, acts, path) {
  const s = new Sim(level, false), q = acts.filter(a => a.k !== 'free' && a.k !== 'pop').sort((a, b) => a.t - b.t); let t = 0, held = 0, up = 0;
  const wait = acts.filter(a => a.k === 'free'), pops = acts.filter(a => a.k === 'pop');
  while (t < 12 && s.state === 'play') {
    while (q.length && q[0].t <= t) { const a = q.shift(); a.k === 'cut' ? s.cut(a.i) : a.k === 'belt' ? s.reverse(a.i) : s.toggle(a.i); }
    // Pour un caramel, t est le temps passé collé avant de le toucher.
    if (!s.stuck) held = 0; else if ((held += DT) > wait[s.caramels.indexOf(s.stuck)].t) s.free();
    if (!s.fly) up = 0; else if ((up += DT) > pops[s.balloons.indexOf(s.fly)].t) s.pop();
    s.step(); t += DT; s.events.length = 0; if (path) path.push([s.hero.x, s.hero.y]);
  }
  return { won: s.state === 'won', lemons: s.lemons.filter(l => l.got).length, used: s.used };
}
export function randomActs(L) {
  const acts = [];
  L.ropes.forEach((r, i) => { const t = .3 + rnd() * 5; acts.push({ k: 'cut', i, t }); if (r[4]) acts.push({ k: 'cut', i, t: t + .5 }); });
  (L.kettles || []).forEach((r, i) => { for (let m = Math.floor(rnd() * 3); m--;) acts.push({ k: 'kettle', i, t: rnd() * 6 }); });
  (L.caramels || []).forEach((c, i) => acts.push({ k: 'free', i, t: .3 + rnd() * 3 }));
  (L.balloons || []).forEach((c, i) => acts.push({ k: 'pop', i, t: .3 + rnd() * 2.5 }));
  (L.belts || []).forEach((c, i) => { if (rnd() < .5) acts.push({ k: 'belt', i, t: rnd() * 6 }); });
  return acts;
}
export const jitter = acts => acts.map(a => ({ ...a, t: Math.max(0, a.t + (rnd() - .5) * .12) }));
export const show = acts => [...acts].sort((a, b) => a.t - b.t).map(a => a.k + a.i + '@' + a.t.toFixed(2)).join(' ');

// Cherche une trajectoire gagnante, tolérante et qui se sert des objets, puis y pose 3 citrons.
export function placeLemons(L, tries = 500) {
  const found = [];
  for (let i = 0; i < tries; i++) {
    const acts = randomActs(L), path = [], r = play(L, acts, path); if (!r.won) continue;
    let len = 0; for (let j = 1; j < path.length; j++) len += Math.hypot(path[j][0] - path[j - 1][0], path[j][1] - path[j - 1][1]);
    found.push({ acts, path, score: Math.min(len, 1000) + Math.min(r.used.size, 3) * 450 - Math.max(...acts.map(a => a.t)) * 90 });
  }
  found.sort((a, b) => b.score - a.score);
  const far = (p, q, d) => Math.hypot(p[0] - q[0], p[1] - q[1]) > d, st = new Sim(L, false).hero;
  const all = (list, p, d) => (list || []).every(c => far(p, c, d));
  for (const b of found.slice(0, 25)) {
    let ok = 0; for (let j = 0; j < 14; j++) if (play(L, jitter(b.acts)).won) ok++;
    if (ok < 9) continue;
    const free = b.path.filter(p => p[0] > 28 && p[0] < 372 && p[1] > 60 && p[1] < L.cup[1] - 45 && far(p, [st.x, st.y], 52)
      && all(L.candles, p, 48) && all(L.ropes, p, 34) && all(L.kettles, p, 45) && all(L.chilis, p, 42) && all(L.moons, p, 46) && all(L.bugs, p, 30) && all(L.hands, p, 26)
      && all(L.caramels, p, 46) && all(L.balloons, p, 48) && all(L.flasks, p, 44) && all(L.geysers, p, 40) && all((L.hats || []).flatMap(h => [[h[0], h[1]], [h[2], h[3]]]), p, 46));
    if (free.length < 3) continue;
    for (let d = 110; d > 45; d -= 10) for (let j = 0; j < 60; j++) {
      const c = [0, 1, 2].map(m => free[Math.floor((m + rnd()) / 3 * free.length)].map(Math.round));
      if (!far(c[0], c[1], d) || !far(c[1], c[2], d) || !far(c[0], c[2], d)) continue;
      const M = { ...L, lemons: c }; let k = 0;
      for (let m = 0; m < 14; m++) if (play(M, jitter(b.acts)).lemons === 3) k++;
      if (k >= 9) return { lemons: c, acts: b.acts, ok: k / 14 };
      j += 15;
    }
  }
  return null;
}
