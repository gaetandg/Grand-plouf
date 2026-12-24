// Écrit js/worlds.js à partir des niveaux générés : node tools/assemble.mjs <dossier de JSON>
// Un niveau absent du dossier garde sa version actuelle.
import fs from 'fs'; import recipes from './recipes.mjs';
import '../js/levels.js'; import '../js/worlds.js';
const dir = process.argv[2], str = s => "'" + s.replace(/'/g, '’') + "'", val = v => typeof v === 'string' ? str(v) : JSON.stringify(v).replace(/,/g, ', ');
const level = L => { const { name, hint, lemons, ...r } = L; return `    { name: ${str(name)},${hint ? ` hint: ${str(hint)},` : ''}\n      ${Object.entries(r).map(([k, v]) => `${k}: ${val(v)}`).join(', ')},\n      lemons: ${val(lemons)} },`; };
const now = (id, n) => { const l = globalThis.Plouf.worlds.find(w => w.id === id)?.levels[n]; if (!l) throw new Error(`niveau manquant : ${id} ${n}`); const { world, num, ...L } = l; return L; };
const lists = recipes.map((w, i) => `  // ${w.id}\n  ${w.id}: [\n${w.levels.map((_, n) => { const f = `${dir}/${i}-${n}.json`; return level(fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)).L : now(w.id, n)); }).join('\n')}\n  ],`).join('\n');
const file = new URL('../js/worlds.js', import.meta.url), src = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
const mark = '/* niveaux générés */', [head, , tail] = src.split(mark);
fs.writeFileSync(file, `${head}${mark}\n  const made = {\n${lists}\n  };\n  ${mark}${tail}`);
