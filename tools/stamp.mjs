// Marque les fichiers du jeu dans index.html avec une empreinte de leur contenu, pour que les navigateurs
// ne gardent pas une ancienne version : node tools/stamp.mjs, à lancer avant chaque mise en ligne.
//   node tools/stamp.mjs --check   vérifie seulement que les marques sont à jour
import fs from 'fs'; import { createHash } from 'crypto';
const at = f => new URL('../' + f, import.meta.url), hash = d => createHash('sha256').update(d).digest('hex').slice(0, 10);
const old = fs.readFileSync(at('index.html'), 'utf8');
let html = old.replace(/((?:src|href)=")((?:js|css)\/[^"?]+)(?:\?v=\w*)?"/g, (_, a, f) => `${a}${f}?v=${hash(fs.readFileSync(at(f)))}"`);
const tag = v => html.replace(/(<meta name="version" content=")\w*"/, `$1${v}"`);
html = tag(''); html = tag(hash(html));
if (process.argv[2] === '--check') { if (html !== old) { console.error('index.html n’est pas à jour : lancer node tools/stamp.mjs'); process.exit(1); } console.log('marques à jour'); }
else fs.writeFileSync(at('index.html'), html);
