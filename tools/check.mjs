// Vérifie que les 3 citrons et la tasse sont atteignables, avec une marge humaine de ±60 ms.
//   node tools/check.mjs          tous les niveaux
//   node tools/check.mjs 4 7      seulement les niveaux 4 et 7
import '../js/levels.js'; import '../js/worlds.js';
import { play, randomActs, jitter, show } from './solve.mjs';
const { levels } = globalThis.Plouf, only = process.argv.slice(2).map(Number).filter(Boolean);
let bad = 0;
levels.forEach((L, n) => {
  if (only.length && !only.includes(n + 1)) return;
  let best = null, wins = 0, i = 0;
  // On s'arrête dès qu'une solution assez tolérante est trouvée.
  for (; i < 4000 && !(best && best.ok >= 14 && i >= 100); i++) {
    const acts = randomActs(L), r = play(L, acts); if (!r.won) continue;
    wins++; if (r.lemons < 3) continue;
    let ok = 0; for (let j = 0; j < 20; j++) { const q = play(L, jitter(acts)); if (q.won && q.lemons === 3) ok++; }
    if (!best || ok > best.ok) best = { ok, acts };
  }
  const good = best && best.ok >= 10; if (!good) bad++;
  console.log(`${n + 1} ${L.name} : gagne ${(wins / i * 100).toFixed(1)} %` + (best ? `, 3 citrons avec ${best.ok * 5} % de tolérance, ${show(best.acts)}` : '') + (good ? '' : '  <-- À REVOIR'));
});
process.exitCode = bad ? 1 : 0;
