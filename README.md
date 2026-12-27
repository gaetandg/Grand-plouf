# Le Grand Plouf

Jeu web tactile : coupe les fils pour faire plonger Théodule, un sachet de thé, dans sa tasse.
HTML, CSS et JavaScript sans dépendance ni étape de compilation. Dessins, sons et musique sont produits par le code.

- `npm start` : sert le jeu en local
- `npm run check` : vérifie que les 3 citrons de chaque niveau sont atteignables (`node tools/check.mjs 4 7` pour certains niveaux)
- `npm run window` : mesure, pour chaque niveau, la marge du geste le plus serré ; en dessous de 150 ms, le niveau est trop dur
- `npm run stamp` : à lancer avant chaque mise en ligne, pour que les téléphones chargent la nouvelle version (`index.html` porte une empreinte de chaque fichier)
- `node tools/shots.cjs dossier` : joue au format téléphone et prend des captures (demande Playwright)

| Fichier | Rôle |
| --- | --- |
| `js/physics.js` | physique, collisions, coupe des fils |
| `js/levels.js` | les 30 niveaux du premier monde |
| `js/worlds.js` | les 10 mondes et les 135 autres niveaux |
| `js/render.js` | dessin sur canvas |
| `js/audio.js` | bruitages et musique |
| `js/main.js` | gestes, écrans, sauvegarde locale |

## Ajouter des niveaux

Les niveaux de `worlds.js` viennent de `tools/recipes.mjs` (les ingrédients de chaque niveau) :
`node tools/generate.mjs <monde> <niveau> > dossier/<monde>-<niveau>.json` cherche une disposition jouable et y pose les citrons,
puis `node tools/assemble.mjs dossier` réécrit la partie générée de `worlds.js` (un niveau absent du dossier garde sa version actuelle).
La progression des joueurs est enregistrée par position : ajouter les nouveaux mondes à la fin.
