// Ingrédients des niveaux de chaque monde. tools/generate.mjs cherche une disposition jouable pour chacun.
// r fils · m crochet mobile · c tasse mobile · ice fils gelés · easy : solution directe permise
export default [
  { id: 'jardin', levels: [
    ['Rosée du matin', { r: 2, easy: 1 }], ['La coccinelle', { r: 1, bugs: 1, easy: 1 }, 'Les coccinelles renvoient Théodule. Regarde leur tige.'], ['Deux tiges', { r: 2, bugs: 1 }],
    ['Menthe poivrée', { r: 2, bugs: 1, candles: 1 }], ['Petit saut', { r: 1, m: 1, bugs: 1 }], ['La ronde', { r: 2, bugs: 2 }], ['Brise d’été', { r: 1, bugs: 1, kettles: 1 }],
    ['Arrosoir', { r: 2, kettles: 1, spoons: 1 }], ['Tonnelle', { r: 3, bugs: 1 }], ['Lampions', { r: 2, bugs: 1, candles: 2 }], ['Flipper', { r: 1, bugs: 3 }],
    ['Pique-nique', { r: 2, bugs: 1, sugars: 1 }], ['La brouette', { r: 2, bugs: 1, c: 1 }], ['Sieste à l’ombre', { r: 1, m: 1, bugs: 1, spoons: 1, candles: 1 }], ['Grand jardin', { r: 3, bugs: 2, kettles: 1, candles: 1 }] ] },
  { id: 'epices', levels: [
    ['Ça pique !', { r: 1, chilis: 1, easy: 1 }, 'Un piment propulse Théodule vers le haut.'], ['Deux pincées', { r: 2, chilis: 1 }], ['Grand bazar', { r: 2, chilis: 1, candles: 1 }],
    ['Tapis volant', { r: 1, m: 1, chilis: 1 }], ['Piment double', { r: 2, chilis: 2 }], ['Cannelle', { r: 2, chilis: 1, spoons: 1 }], ['Vapeur de curry', { r: 1, chilis: 1, kettles: 1 }],
    ['Safran', { r: 3, chilis: 1 }], ['Sucre roux', { r: 2, chilis: 1, sugars: 1 }], ['Le marchand pressé', { r: 2, chilis: 1, c: 1 }], ['Feu follet', { r: 2, chilis: 2, candles: 2 }],
    ['Cardamome', { r: 1, m: 1, chilis: 1, spoons: 1 }], ['Harissa', { r: 2, chilis: 3 }], ['Lanternes', { r: 3, chilis: 1, candles: 2 }], ['Le souk en folie', { r: 2, chilis: 2, kettles: 1, spoons: 1, candles: 1 }] ] },
  { id: 'glace', levels: [
    ['Premier givre', { r: 1, ice: 1, shelves: 1, easy: 1 }, 'Fil gelé : un geste casse la glace, un second coupe.'], ['Glissade', { r: 2, shelves: 1 }, 'Sur la glace, ça glisse !'], ['Le givre revient', { r: 2, ice: 1, shelves: 1 }, 'Dépêche-toi : la glace se reforme.'],
    ['Toboggan', { r: 1, m: 1, shelves: 2 }], ['Menthe glaciale', { r: 2, ice: 2 }], ['Bougie polaire', { r: 2, ice: 1, candles: 1 }], ['Patinoire', { r: 2, shelves: 2 }], ['Dégel', { r: 1, ice: 1, kettles: 1, shelves: 1 }],
    ['Stalactites', { r: 3, ice: 1 }], ['Sorbet citron', { r: 2, ice: 1, spoons: 1 }], ['Banquise', { r: 2, shelves: 1, sugars: 1 }], ['Le traîneau', { r: 2, ice: 1, c: 1 }],
    ['Blizzard', { r: 2, ice: 1, kettles: 2 }], ['Triple givre', { r: 3, ice: 3, candles: 1 }], ['Grand froid', { r: 2, ice: 2, m: 1, shelves: 1, candles: 1 }] ] },
  { id: 'lune', g: .5, levels: [
    ['Léger, léger', { r: 2, easy: 1 }, 'Ici, tout tombe au ralenti.'], ['Petite lune', { r: 2, moons: 1 }, 'Les petites lunes attirent Théodule.'], ['Marée haute', { r: 1, m: 1, moons: 1 }],
    ['Éclipse', { r: 2, moons: 1, candles: 1 }], ['Rebond lunaire', { r: 2, spoons: 1 }], ['Orbite', { r: 2, moons: 2 }], ['Souffle cosmique', { r: 1, moons: 1, kettles: 1 }], ['Trois fils d’argent', { r: 3, moons: 1 }],
    ['Comète', { r: 2, chilis: 1, moons: 1 }], ['Poussière d’étoiles', { r: 2, moons: 1, sugars: 1 }], ['Soucoupe volante', { r: 2, moons: 1, c: 1 }], ['Nuit gelée', { r: 2, ice: 1, moons: 1 }],
    ['Constellation', { r: 3, moons: 2, candles: 1 }], ['Bal des planètes', { r: 1, m: 1, moons: 2, spoons: 1 }], ['Le dernier plouf', { r: 3, ice: 1, moons: 1, chilis: 1, bugs: 1, candles: 1 }] ] },
];
