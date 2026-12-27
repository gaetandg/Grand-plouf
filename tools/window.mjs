// Mesure la fenêtre de chaque geste : de combien de millisecondes on peut le décaler en gardant la tasse et les 3 citrons.
//   node tools/window.mjs [niveaux...]     affiche, pour chaque niveau, la meilleure solution trouvée et son geste le plus serré
import { fileURLToPath } from 'url';
import '../js/levels.js'; import '../js/worlds.js';
import { play, randomActs, show } from './solve.mjs';
const { levels, DT } = globalThis.Plouf, STEP = 2 * DT, MAX = .6;
export const GOAL = 200, MIN = 150; // ms : on arrête de chercher à GOAL, un niveau sous MIN est trop serré

const full = (L, acts) => { const r = play(L, acts); return r.won && r.lemons === 3; };
// Bornes du décalage permis pour le geste k, les autres restant en place.
function span(L, acts, k) {
  const ok = d => acts[k].t + d >= 0 && full(L, acts.map((a, i) => i === k ? { ...a, t: a.t + d } : a));
  let lo = 0, hi = 0;
  while (lo > -MAX && ok(lo - STEP)) lo -= STEP;
  while (hi < MAX && ok(hi + STEP)) hi += STEP;
  return [lo, hi];
}
// Recentre chaque geste dans sa fenêtre, puis renvoie la fenêtre la plus étroite.
export function measure(L, acts) {
  let best = { ms: 0, acts };
  for (let turn = 0; turn < 3; turn++) {
    let ms = Infinity; const start = acts;
    for (let k = 0; k < acts.length; k++) {
      const [lo, hi] = span(L, acts, k); ms = Math.min(ms, Math.round((hi - lo + STEP) * 1000));
      const moved = acts.map((a, i) => i === k ? { ...a, t: a.t + (lo + hi) / 2 } : a);
      if (full(L, moved)) acts = moved;
      if (ms < 40) break;
    }
    if (ms > best.ms) best = { ms, acts: start };
    if (ms < 40 || ms >= GOAL) break;
  }
  return best;
}
export function widest(L, tries = 6000) {
  let best = { ms: 0, acts: null }, wins = 0, i = 0;
  for (; i < tries && best.ms < GOAL; i++) {
    const acts = randomActs(L), r = play(L, acts); if (!r.won) continue;
    wins++; if (r.lemons < 3) continue;
    const m = measure(L, acts); if (m.ms > best.ms || !best.acts) best = m;
  }
  return { ...best, wins: wins / i };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2).map(Number).filter(Boolean); let bad = 0;
  levels.forEach((L, n) => {
    if (only.length && !only.includes(n + 1)) return;
    const b = widest(L), low = b.ms < MIN; if (low) bad++;
    console.log(`${n + 1} ${L.name} : ${b.ms} ms, gagne ${(b.wins * 100).toFixed(1)} %${b.acts ? ', ' + show(b.acts) : ''}${low ? '  <-- TROP SERRÉ' : ''}`);
  });
  process.exitCode = bad ? 1 : 0;
}
