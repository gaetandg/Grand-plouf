// Ingrédients des niveaux de chaque monde. tools/generate.mjs cherche une disposition jouable pour chacun.
// Les premiers mondes sont dans l'ordre de worlds.js, le salon (levels.js) mis à part.
// r fils · m crochet mobile · drift nuages mobiles · c tasse mobile · ice fils gelés · easy : solution directe permise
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
  { id: 'nuages', levels: [
    ['Premier coton', { r: 1, clouds: 1, easy: 1 }, 'Les nuages freinent la chute.'], ['Tête en l’air', { r: 2, clouds: 1 }], ['Nuage de passage', { r: 2, clouds: 1, drift: 1 }, 'Ce nuage voyage : il emporte Théodule.'],
    ['Éclaircie', { r: 2, clouds: 1, candles: 1 }], ['Cumulus', { r: 2, clouds: 2 }], ['Trou d’air', { r: 1, m: 1, clouds: 1 }], ['Souffle d’altitude', { r: 1, clouds: 1, kettles: 1 }], ['Mousse de lait', { r: 2, clouds: 1, spoons: 1 }],
    ['Montgolfière', { r: 3, clouds: 1, drift: 1 }], ['Coccinelle volante', { r: 2, clouds: 1, bugs: 1 }], ['Escale', { r: 2, clouds: 1, c: 1 }], ['Troupeau', { r: 2, clouds: 3 }],
    ['Orage au loin', { r: 2, clouds: 1, chilis: 1, candles: 1 }], ['Lait sucré', { r: 2, clouds: 2, sugars: 1, drift: 1 }], ['Septième ciel', { r: 3, clouds: 2, kettles: 1, candles: 1, drift: 1 }] ] },
  { id: 'dunes', levels: [
    ['Brise du soir', { r: 1, winds: 1, easy: 1 }, 'Le vent tourne : regarde les flèches avant de couper.'], ['Vent de sable', { r: 2, winds: 1 }], ['Mirage', { r: 2, winds: 1, candles: 1 }], ['Caravane', { r: 1, m: 1, winds: 1 }],
    ['Double rafale', { r: 2, winds: 2 }], ['L’oasis', { r: 2, winds: 1, spoons: 1 }], ['Menthe du désert', { r: 2, winds: 1, bugs: 1 }], ['Thé brûlant', { r: 1, winds: 1, kettles: 1 }],
    ['Sous la tente', { r: 3, winds: 1 }], ['Ras el-hanout', { r: 2, winds: 1, chilis: 1 }], ['Pain de sucre', { r: 2, winds: 1, sugars: 1 }], ['Dromadaire', { r: 2, winds: 1, c: 1 }],
    ['Sirocco', { r: 2, winds: 2, candles: 1 }], ['Nuit fraîche', { r: 2, winds: 1, ice: 1, spoons: 1 }], ['Tempête de sable', { r: 3, winds: 2, bugs: 1, chilis: 1, candles: 1 }] ] },
  { id: 'horloge', levels: [
    ['Première heure', { r: 1, hands: 1, easy: 1 }, 'Les aiguilles tournent et frappent. Choisis ton moment.'], ['Tic tac', { r: 2, hands: 1 }], ['Midi pile', { r: 2, hands: 1, candles: 1 }], ['Balancier', { r: 1, m: 1, hands: 1 }],
    ['Deux cadrans', { r: 2, hands: 2 }], ['Remontoir', { r: 2, hands: 1, spoons: 1 }], ['L’heure du thé', { r: 2, hands: 1, c: 1 }], ['Machine à vapeur', { r: 1, hands: 1, kettles: 1 }],
    ['Trois ressorts', { r: 3, hands: 1 }], ['Le coucou', { r: 2, hands: 1, bugs: 1 }], ['Sablier', { r: 2, hands: 1, sugars: 1 }], ['Heure d’hiver', { r: 2, hands: 1, ice: 1 }],
    ['Réveil en fanfare', { r: 2, hands: 1, chilis: 1, candles: 1 }], ['Engrenage', { r: 2, hands: 2, winds: 1 }], ['Minuit', { r: 3, hands: 2, clouds: 1, candles: 1 }] ] },
  { id: 'confiserie', levels: [
    ['Caramel mou', { r: 1, caramels: 1, easy: 1 }, 'Le caramel colle ! Touche-le pour libérer Théodule.'], ['Ça colle', { r: 2, caramels: 1 }], ['Bonbon baladeur', { r: 2, caramels: 1, c: 1 }, 'Attends que la tasse passe dessous.'], ['Guimauve', { r: 2, caramels: 1, clouds: 1 }],
    ['Deux caramels', { r: 2, caramels: 2 }], ['Sucre candi', { r: 2, caramels: 1, sugars: 1 }], ['Berlingot', { r: 1, m: 1, caramels: 1 }], ['Sucette', { r: 2, caramels: 1, spoons: 1 }],
    ['Barbe à papa', { r: 2, caramels: 1, clouds: 1, drift: 1 }], ['Chaudron de cuivre', { r: 2, caramels: 1, kettles: 1 }], ['Caramel pimenté', { r: 2, caramels: 1, chilis: 1 }], ['Bonbon glacé', { r: 2, caramels: 1, shelves: 1, ice: 1 }],
    ['Nougatine', { r: 3, caramels: 2, candles: 1 }], ['Tourniquet', { r: 2, caramels: 1, hands: 1 }], ['Pièce montée', { r: 3, caramels: 2, bugs: 1, c: 1, candles: 1 }] ] },
  { id: 'cabaret', levels: [
    ['Abracadabra', { r: 1, hats: 1, easy: 1 }, 'Une fois libre, Théodule entre dans un chapeau et sort par l’autre.'], ['Double fond', { r: 2, hats: 1 }], ['Lever de rideau', { r: 2, hats: 1, candles: 1 }], ['Coup de baguette', { r: 2, hats: 1, spoons: 1 }],
    ['Trapèze', { r: 1, m: 1, hats: 1 }], ['Quatre chapeaux', { r: 2, hats: 2 }, 'Les rubans de même couleur vont ensemble.'], ['Tour de cartes', { r: 2, hats: 1, bugs: 1 }], ['Lapin blanc', { r: 2, hats: 1, clouds: 1 }],
    ['Fumigène', { r: 2, hats: 1, kettles: 1 }], ['Le grand saut', { r: 3, hats: 1, chilis: 1 }], ['Disparition', { r: 2, hats: 1, c: 1 }], ['Collé au plafond', { r: 2, hats: 1, caramels: 1 }],
    ['Hypnose', { r: 2, hats: 1, hands: 1 }], ['Courant d’air magique', { r: 2, hats: 1, winds: 1, candles: 1 }], ['Le grand final', { r: 3, hats: 2, caramels: 1, bugs: 1, candles: 1 }] ] },
  { id: 'fete', levels: [
    ['Premier ballon', { r: 1, balloons: 1, easy: 1 }, 'Le ballon emporte Théodule. Touche-le pour l’éclater.'], ['Barbe à thé', { r: 2, balloons: 1 }], ['Pomme d’amour', { r: 2, balloons: 1, candles: 1 }], ['Grande roue', { r: 1, m: 1, balloons: 1 }],
    ['Lâcher de ballons', { r: 2, balloons: 2 }], ['Chamboule-tout', { r: 2, balloons: 1, sugars: 1 }], ['Manège', { r: 2, balloons: 1, hands: 1 }], ['Orgue à vapeur', { r: 1, balloons: 1, kettles: 1 }],
    ['Trois tickets', { r: 3, balloons: 1 }], ['Pêche aux canards', { r: 2, balloons: 1, c: 1 }], ['Auto-tamponneuse', { r: 2, balloons: 1, bugs: 2 }], ['Vent de foire', { r: 2, balloons: 1, winds: 1 }],
    ['Train fantôme', { r: 2, balloons: 1, spoons: 1, candles: 1 }], ['Montagnes russes', { r: 2, balloons: 2, shelves: 1 }], ['Feu d’artifice', { r: 3, balloons: 2, chilis: 1, candles: 1 }] ] },
  { id: 'volcan', levels: [
    ['Ça gronde', { r: 1, geysers: 1, easy: 1 }, 'Le geyser jaillit à heure régulière. Observe-le avant de couper.'], ['Eau chaude', { r: 2, geysers: 1 }], ['Lave en vue', { r: 2, geysers: 1, candles: 1 }], ['Pont de singe', { r: 1, m: 1, geysers: 1 }],
    ['Deux bouches', { r: 2, geysers: 2 }], ['Pierre ponce', { r: 2, geysers: 1, sugars: 1 }], ['Braises', { r: 2, geysers: 1, chilis: 1 }], ['Cratère', { r: 2, geysers: 1, spoons: 1 }],
    ['Trois lianes', { r: 3, geysers: 1 }], ['Radeau', { r: 2, geysers: 1, c: 1 }], ['Nuage de cendres', { r: 2, geysers: 1, clouds: 1 }], ['Scarabée de feu', { r: 2, geysers: 1, bugs: 1 }],
    ['Fumerolles', { r: 2, geysers: 2, candles: 1 }], ['Ballon-sonde', { r: 2, geysers: 1, balloons: 1 }], ['Éruption', { r: 3, geysers: 2, chilis: 1, candles: 1 }] ] },
  { id: 'labo', levels: [
    ['Tête en bas', { r: 1, flasks: 1, easy: 1 }, 'La fiole inverse la pesanteur : Théodule tombe vers le haut.'], ['Expérience n° 2', { r: 2, flasks: 1 }], ['Bec Bunsen', { r: 2, flasks: 1, candles: 1 }], ['Pendule', { r: 1, m: 1, flasks: 1 }],
    ['Double dose', { r: 2, flasks: 2 }], ['Éprouvette', { r: 2, flasks: 1, spoons: 1 }], ['Cristaux', { r: 2, flasks: 1, sugars: 1 }], ['Alambic', { r: 1, flasks: 1, kettles: 1 }],
    ['Triple filtre', { r: 3, flasks: 1 }], ['Échantillon mobile', { r: 2, flasks: 1, c: 1 }], ['Azote liquide', { r: 2, flasks: 1, ice: 1 }], ['Champ magnétique', { r: 2, flasks: 1, moons: 1 }],
    ['Réaction en chaîne', { r: 2, flasks: 2, chilis: 1 }], ['Téléportation', { r: 2, flasks: 1, hats: 1 }], ['Eurêka !', { r: 3, flasks: 2, balloons: 1, candles: 1 }] ] },
  { id: 'biscuiterie', levels: [
    ['En route', { r: 1, belts: 1, easy: 1 }, 'Le tapis roule. Touche-le pour changer son sens.'], ['Petit-beurre', { r: 2, belts: 1 }], ['Four chaud', { r: 2, belts: 1, candles: 1 }], ['Bras mécanique', { r: 1, m: 1, belts: 1 }],
    ['Deux étages', { r: 2, belts: 2 }], ['Sucre glace', { r: 2, belts: 1, sugars: 1 }], ['Spéculoos', { r: 2, belts: 1, spoons: 1 }], ['Coup de vapeur', { r: 1, belts: 1, kettles: 1 }],
    ['Trois emballages', { r: 3, belts: 1 }], ['Livraison', { r: 2, belts: 1, c: 1 }], ['Pain d’épices', { r: 2, belts: 1, chilis: 1 }], ['Cœur fondant', { r: 2, belts: 1, caramels: 1 }],
    ['Madeleine', { r: 2, belts: 1, balloons: 1 }], ['Pétrin', { r: 2, belts: 2, hands: 1 }], ['Heure de pointe', { r: 3, belts: 2, bugs: 1, candles: 1 }] ] },
  { id: 'hante', levels: [
    ['Qui est là ?', { r: 1, ghosts: 1, easy: 1 }, 'La planche fantôme disparaît, puis revient. Choisis ton moment.'], ['Plancher qui craque', { r: 2, ghosts: 1 }], ['Chandelier', { r: 2, ghosts: 1, candles: 1 }], ['Lustre', { r: 1, m: 1, ghosts: 1 }],
    ['Couloir sans fin', { r: 2, ghosts: 2 }], ['Araignée du soir', { r: 2, ghosts: 1, bugs: 1 }], ['Brume', { r: 2, ghosts: 1, clouds: 1 }], ['Minuit moins une', { r: 2, ghosts: 1, hands: 1 }],
    ['Trois soupirs', { r: 3, ghosts: 1 }], ['Service volant', { r: 2, ghosts: 1, c: 1 }], ['Courant d’air', { r: 2, ghosts: 1, winds: 1 }], ['Potion du comte', { r: 2, ghosts: 1, flasks: 1 }],
    ['Passage secret', { r: 2, ghosts: 1, hats: 1 }], ['Oubliettes', { r: 2, ghosts: 2, balloons: 1 }], ['Le bal des fantômes', { r: 3, ghosts: 2, geysers: 1, candles: 1 }] ] },
];
