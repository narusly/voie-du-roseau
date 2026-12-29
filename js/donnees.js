// Le monde du jeu : voies, adversaires, ceintures, trophées, épreuves et paroles du maître.

export const VOIES = {
  r: { nom: 'Voie du Roseau', but: 'Toucher mes pieds', court: 'Roseau', zone: 'Arrière des cuisses, mollets, bas du dos', ennemi: 'acier', lieutenants: ['crampe', 'lacet'], tenue: 'roseau' },
  b: { nom: 'Voie du Vent', but: 'Être moins raide du PC', court: 'Vent', zone: 'Nuque, épaules, dos, avant des hanches', ennemi: 'golem', lieutenants: ['nuque', 'fauteuil'], tenue: 'indigo' },
  t: { nom: 'Voie de la Tortue', but: 'Bien vieillir', court: 'Tortue', zone: 'Tout le corps, équilibre, se relever du sol', ennemi: 'rouille', lieutenants: ['canape', 'toupie'], tenue: 'mer' },
  g: { nom: 'Voie de la Grue', but: 'Grand écart', court: 'Grue', zone: 'Hanches, aine, intérieur des cuisses', ennemi: 'verrou', lieutenants: ['crabe', 'porte'], tenue: 'braise' },
  m: { nom: 'Voie du Singe', but: 'Détendre mes mains', court: 'Singe', zone: 'Doigts, pouces, poignets, avant-bras', ennemi: 'crispe', lieutenants: ['manette', 'clavier'], tenue: 'singe' },
  p: { nom: 'Voie du Chamois', but: 'Libérer mes chevilles', court: 'Chamois', zone: 'Chevilles, pieds, bas des mollets', ennemi: 'boulet', lieutenants: ['tong', 'orteil'], tenue: 'chamois' },
  s: { nom: 'Voie du Serpent', but: 'Tourner sans grincer', court: 'Serpent', zone: 'Rotations du dos, de la nuque et des hanches', ennemi: 'vis', lieutenants: ['hibou', 'essoreuse'], tenue: 'serpent' },
  d: { nom: 'Voie de la Lune', but: 'Me poser avant de dormir', court: 'Lune', zone: 'Dos, hanches et souffle, tout en douceur', ennemi: 'cerveau', lieutenants: ['vache', 'reveil'], tenue: 'lune' },
};
export const ORDRE_VOIES = ['r', 'b', 't', 'g'];
/** Quêtes secondaires : des voies en plus, plus courtes, qui ne comptent pas pour le Grand Chêne. */
export const QUETES = ['m', 'p', 's', 'd'];
export const couleurDe = (voies) => { const g = [...voies].filter((v) => ORDRE_VOIES.includes(v)); return g.length > 2 ? 'n' : voies[0]; };
export const FORMES = ['', 'Éveil', 'Furie', 'Forme finale'];
/** L'ordre des combats d'une voie : le chef perd une forme, s'enfuit, et envoie un lieutenant. */
export const suite = (v) => { const { ennemi: c, lieutenants: [l1, l2] } = VOIES[v]; return [[c, 1], [l1, 1], [c, 2], [l2, 1], [c, 3]]; };

export const ENNEMIS = {
  acier: {
    nom: 'Câblor', titre: 'Les Ischios d\'Acier', pv: [0, 1800, 2800, 4200],
    piques: ['Tes pieds ? Tu ne les reverras jamais !', 'Chaque heure sur ta chaise me rend plus fort.', 'Je suis tendu comme un câble. C\'est mon métier.', 'Tu plies ? Qui t\'a permis de plier ?'],
    mal: ['Mes câbles... ils se détendent !', 'Arrête de souffler, ça me ramollit !', 'Vingt secondes ? Personne ne tient vingt secondes !'],
    chute: 'Mes ressorts... c\'est donc ça, être souple ?',
  },
  golem: {
    nom: 'Voûtrok', titre: 'Le Dos de Pierre', pv: [0, 1800, 2800, 4200],
    piques: ['Penche-toi encore un peu vers l\'écran. Voilà. Parfait.', 'Encore un épisode. Ne bouge surtout pas.', 'Tes épaules montent toutes seules. C\'est mon œuvre.', 'Se redresser ? Quelle drôle d\'idée.'],
    mal: ['Ça craque ! Ça craque de partout !', 'Qui a ouvert cette poitrine ?', 'Non, pas la nuque !'],
    chute: 'Je me redresse... on voit loin, d\'ici.',
  },
  rouille: {
    nom: 'Rouillard', titre: 'L\'Automate Grippé', pv: [0, 1800, 2800, 4200],
    piques: ['Assieds-toi. Reste là. Le temps fera le reste.', 'Se relever sans les mains ? À notre âge ?', 'Moi aussi, un jour, j\'ai dit « demain ».', 'Ce qui ne bouge pas rouille. Et je t\'attends.'],
    mal: ['De l\'huile ! Il y a de l\'huile dans mes rouages !', 'Tu tiens sur un pied ? Impossible !', 'Mes articulations... elles tournent !'],
    chute: 'Je bouge... je bouge encore ! Merci.',
  },
  verrou: {
    nom: 'Verrox', titre: 'Le Cadenas des Hanches', pv: [0, 1800, 2800, 4200],
    piques: ['Fermé depuis l\'enfance. Revenez jamais.', 'Le grand écart ? J\'ai avalé la clé.', 'Tes hanches sont à moi, à double tour.', 'Tu ouvres d\'un centimètre ? J\'en reprends deux.'],
    mal: ['Clic ? C\'était quoi, ce clic ?', 'Tu respires dans mes maillons, arrête ça !', 'Un cran... tu as gagné un cran !'],
    chute: 'Clac. Voilà. C\'est ouvert.',
  },
  crampe: {
    nom: 'Crampus', titre: 'Le Mollet en Boule', chef: 'acier', pv: [0, 1500],
    piques: ['Trois heures du matin. Tu dors ? Plus maintenant.', 'Je me mets en boule pour un rien.', 'Un faux mouvement, et je m\'invite.'],
    mal: ['Non, pas le talon au sol !', 'Je me dénoue... quelle horreur !', 'Ne souffle pas, ça me détend !'],
    chute: 'Je dors enfin... et toi aussi.',
  },
  lacet: {
    nom: 'Lacétor', titre: 'La Basket Indomptable', chef: 'acier', pv: [0, 1700],
    piques: ['Tu mets le pied sur une chaise pour me lacer. Avoue.', 'Tes mains s\'arrêtent aux genoux. Je suis tranquille.', 'Des scratchs ! Achète des scratchs !'],
    mal: ['Tes doigts... ils approchent !', 'Pas le double nœud !', 'Tu te penches sans grogner ? Tricherie !'],
    chute: 'Lacé debout, d\'une traite. Je m\'incline.',
  },
  nuque: {
    nom: 'Nuquemar', titre: 'Le Téléphone Hanté', chef: 'golem', pv: [0, 1500],
    piques: ['Baisse la tête. Encore. Plus bas. Voilà.', 'Une dernière vidéo. Il en reste neuf mille.', 'Bzzz. C\'était rien. Mais tu as regardé.'],
    mal: ['Tu regardes l\'horizon ? Et moi ?', 'Ma batterie ! Trois pour cent !', 'Tes épaules descendent, remonte-les !'],
    chute: 'Mode avion... activé...',
  },
  fauteuil: {
    nom: 'Fauteuillon', titre: 'Le Trône à Roulettes', chef: 'golem', pv: [0, 1700],
    piques: ['Tu es à moi huit heures par jour, pause comprise.', 'Avachis-toi. Je suis réglé pour ça.', 'Se lever ? Fais-moi rouler jusqu\'au café.'],
    mal: ['Tu te lèves sans soupirer ? Impossible !', 'Mon vérin ! Je descends tout seul !', 'Tes hanches s\'ouvrent, je perds ma forme !'],
    chute: 'Pschhhh... je suis au plus bas.',
  },
  canape: {
    nom: 'Canapon', titre: 'Le Canapé Carnivore', chef: 'rouille', pv: [0, 1500],
    piques: ['Viens. Juste cinq minutes. Personne n\'est jamais reparti.', 'J\'ai déjà mangé trois télécommandes et ton après-midi.', 'Il y a un plaid. Tu ne peux rien contre un plaid.'],
    mal: ['Tu te relèves sans les mains ? Mes ressorts !', 'Rends-moi ce coussin !', 'On ne s\'étire pas devant un canapé, c\'est grossier !'],
    chute: 'Bon. Je serai là après la séance.',
  },
  toupie: {
    nom: 'Vacillon', titre: 'La Toupie Ivre', chef: 'rouille', pv: [0, 1700],
    piques: ['Un pied en l\'air ? Oh, comme tu tangues !', 'Moi je penche, mais avec style.', 'Accroche-toi au mur, il ne dira rien.'],
    mal: ['Arrête de tenir droit, ça me donne le tournis !', 'Tu ne trembles même plus !', 'Je ralentis... je ralentis...'],
    chute: 'Je tourne... je penche... bonne nuit.',
  },
  crabe: {
    nom: 'Pinçador', titre: 'Le Crabe des Adducteurs', chef: 'verrou', pv: [0, 1500],
    piques: ['Clac clac. J\'adore l\'intérieur des cuisses.', 'Avance donc. De côté, comme tout le monde.', 'Tes genoux touchent le sol ? Ha ! Dans tes rêves.'],
    mal: ['Ma pince ! Tu ouvres ma pince !', 'Je rougis, et je ne suis même pas cuit !', 'Doucement, c\'est du crabe !'],
    chute: 'D\'accord, je lâche. Je rentre à marée basse.',
  },
  porte: {
    nom: 'Gondar', titre: 'La Porte Coincée', chef: 'verrou', pv: [0, 1700],
    piques: ['Poussez. Non, tirez. Non, renoncez.', 'Je grince, donc je suis.', 'Fermé pour travaux depuis ta naissance.'],
    mal: ['Un courant d\'air ? Qui m\'a entrouverte ?', 'Mes gonds ! Ils tournent rond !', 'De l\'huile ? C\'est déloyal !'],
    chute: 'Grand ouverte. On y voit le grand écart, au fond.',
  },
  chene: {
    nom: 'Le Grand Chêne', titre: 'Celui qui ne plie jamais', pv: [0, 3500, 5000, 7000],
    piques: ['J\'ai tenu tête à toutes les tempêtes. Sans plier.', 'Un roseau, contre moi ?', 'La raideur, c\'est la force, brin d\'herbe.', 'Tes maîtres ont tous fini par casser.'],
    mal: ['Ce vent... il vient de toi ?', 'Mes racines bougent !', 'Tu plies, et tu reviens. Comment fais-tu ?'],
    chute: 'J\'ai résisté cent ans. Apprends-moi à plier.',
  },
  /* ---------- Quêtes secondaires ---------- */
  crispe: {
    nom: 'Crispator', titre: 'La Main de Fer', pv: [0, 900, 1400, 2000],
    piques: ['Serre. Plus fort. Pour appuyer sur une touche.', 'Lâcher la manette ? Jamais !', 'Dix mille clics par jour, et pas un merci.', 'Un poing, c\'est une main qui a peur.'],
    mal: ['Mes doigts... ils s\'ouvrent !', 'Pas l\'éventail ! Pas l\'éventail !', 'Le petit doigt a bougé tout seul !'],
    chute: 'Tiens. Une main ouverte. C\'est donc à ça que ça sert.',
  },
  manette: {
    nom: 'Manettor', titre: 'La Manette Possédée', chef: 'crispe', pv: [0, 700],
    piques: ['Encore une partie. La dernière. Promis.', 'Je vibre donc je suis.', 'Ton pouce m\'appartient depuis le premier niveau.'],
    mal: ['Tu m\'as mis en pause ?', 'Mon stick dérive... je dérive !', 'Ton pouce fait des choses sans moi !'],
    chute: 'Batterie faible... rebranche-moi demain.',
  },
  clavier: {
    nom: 'Clavicule', titre: 'Le Clavier Infernal', chef: 'crispe', pv: [0, 800],
    piques: ['Tac tac tac tac. Tu entends ? C\'est ton canal carpien.', 'Poignets cassés, dos rond : la position parfaite.', 'Tu as oublié d\'enregistrer. Je dis ça comme ça.'],
    mal: ['Ma barre d\'espace ! Elle a de l\'espace !', 'Contrôle Z ! Contrôle Z !', 'Tes poignets sont droits ? Erreur système !'],
    chute: 'Échap.',
  },
  cerveau: {
    nom: 'Insomniak', titre: 'Le Cerveau qui Mouline', pv: [0, 900, 1400, 2000],
    piques: ['Il est tard. Repensons à cette phrase gênante de 2014.', 'Et si on faisait la liste de tout ce qui reste à faire ?', 'Dormir ? J\'ai encore quarante onglets ouverts.', 'Tu as bien fermé la porte ? Vraiment ?'],
    mal: ['Tu souffles... je ralentis...', 'Un onglet vient de se fermer tout seul !', 'Mon café ! Il est décaféiné !'],
    chute: 'Bon... on verra... demain...',
  },
  vache: {
    nom: 'Ruminator', titre: 'La Vache à Pensées', chef: 'cerveau', pv: [0, 700],
    piques: ['Meuh si. Repenses-y encore une fois.', 'J\'ai quatre estomacs pour digérer tes soucis.', 'Je mâche, je remâche, j\'ai toute la nuit.'],
    mal: ['J\'ai avalé une pensée de travers !', 'Tu comptes les moutons ? Traîtrise !', 'Mon herbe a un goût de calme...'],
    chute: 'Je crois que j\'ai fini de mâcher.',
  },
  reveil: {
    nom: 'Dringor', titre: 'Le Réveil de Six Heures', chef: 'cerveau', pv: [0, 800],
    piques: ['Plus que six heures. Plus que cinq heures cinquante-neuf.', 'Regarde l\'heure. Allez, juste un coup d\'œil.', 'Je sonne dans tes rêves aussi.'],
    mal: ['Tu m\'as retourné contre le mur !', 'Mes aiguilles se couchent !', 'Le bouton... pas le bouton...'],
    chute: 'Dring... dri... zzz.',
  },
  boulet: {
    nom: 'Boulégor', titre: 'Le Boulet de Cheville', pv: [0, 900, 1400, 2000],
    piques: ['Un escalier ? Je t\'accompagne.', 'Squatter talons au sol ? Laisse-moi rire.', 'Tes chevilles plient comme deux poteaux.', 'Traîne les pieds, c\'est moins fatigant.'],
    mal: ['Mon maillon ! Il a plié !', 'Ton genou touche le mur ? Mais comment ?', 'Tu m\'allèges ! Rends-moi mes kilos !'],
    chute: 'Je me sens léger. C\'est très gênant.',
  },
  tong: {
    nom: 'Tongzilla', titre: 'La Tong Géante', chef: 'boulet', pv: [0, 700],
    piques: ['Flip. Flop. Flip. La ville tremble.', 'Agrippe-toi avec les orteils, petite créature.', 'Aucun soutien. Aucun regret.'],
    mal: ['Ma lanière ! Elle a sauté !', 'Tes orteils se sont écartés sans moi !', 'Pas la vague ! Je flotte !'],
    chute: 'Flop.',
  },
  orteil: {
    nom: 'Orteillac', titre: 'Le Gros Orteil Boudeur', chef: 'boulet', pv: [0, 800],
    piques: ['Le coin du meuble, la nuit. C\'était moi.', 'Je ne plierai pas. Je suis de mauvais poil.', 'On m\'enferme dans une chaussette et il faudrait sourire ?'],
    mal: ['Aïe ! Non, attends... ça fait du bien.', 'On me retourne ! Quelle insolence !', 'Je boude moins. C\'est agaçant.'],
    chute: 'D\'accord. Mais tu me dois une chaussette propre.',
  },
  vis: {
    nom: 'Vissarion', titre: 'La Vis sans Fin', pv: [0, 900, 1400, 2000],
    piques: ['Un quart de tour de plus et tu ne bouges plus.', 'Tu recules la voiture sans te retourner. Je t\'ai vu faire.', 'Je suis planté là depuis ta première chaise.', 'Tourner ? C\'est moi qui tourne, ici.'],
    mal: ['Dans l\'autre sens ! Tu me dévisses !', 'Mon pas de vis ! Il glisse !', 'Qui a apporté un tournevis ?'],
    chute: 'Dévissé. Enfin libre de mes mouvements.',
  },
  hibou: {
    nom: 'Torticoli', titre: 'Le Hibou Bloqué', chef: 'vis', pv: [0, 700],
    piques: ['Avant, je tournais la tête à fond. Avant.', 'Quelqu\'un t\'appelle. Tourne-toi. Ha !', 'Hou hou. Aïe. Hou.'],
    mal: ['Ça a craqué ! Dans le bon sens !', 'Ma minerve se desserre !', 'Je vois derrière moi ! Quelle horreur, le ménage !'],
    chute: 'Hou... quelle vue, derrière.',
  },
  essoreuse: {
    nom: 'Essorix', titre: 'La Machine qui Tord Tout', chef: 'vis', pv: [0, 800],
    piques: ['Mille quatre cents tours par minute. Et toi ?', 'J\'ai mangé ta chaussette gauche. Toujours la gauche.', 'Programme délicat ? Connais pas.'],
    mal: ['Tu te tords mieux que mon linge !', 'Déséquilibre ! Déséquilibre !', 'Mon tambour tourne dans le vide !'],
    chute: 'Cycle terminé. Pensez à étendre.',
  },
};

export const CEINTURES = [
  { nom: 'Ceinture blanche', c: '#ffffff', xp: 0 },
  { nom: 'Ceinture jaune', c: '#ffd23f', xp: 300 },
  { nom: 'Ceinture orange', c: '#ff8a2b', xp: 900 },
  { nom: 'Ceinture verte', c: '#3fae5a', xp: 1900 },
  { nom: 'Ceinture bleue', c: '#2f7fe0', xp: 3500 },
  { nom: 'Ceinture marron', c: '#8a5230', xp: 6000 },
  { nom: 'Ceinture noire', c: '#23262e', xp: 10000 },
];

export const MAITRISES = [
  { nom: 'À découvrir', s: 0 }, { nom: 'Apprise', s: 60 }, { nom: 'Solide', s: 300 },
  { nom: 'Maîtrisée', s: 900 }, { nom: 'Experte', s: 1800 }, { nom: 'Légendaire', s: 3600 },
];

export const PAROLES = [
  'Le roseau plie, il ne rompt pas. Le canapé, lui, ne fait ni l\'un ni l\'autre.',
  'Reste à la tension légère. Étirer plus fort n\'assouplit pas plus, c\'est ce que montrent les études.',
  'Plus on part raide, plus on progresse. Quelle chance tu as.',
  'Dix minutes par semaine et par muscle : presque tout le gain est là. Le reste, c\'est de la patience.',
  'Au début, c\'est surtout ton système nerveux qui apprend. Il a besoin de te revoir souvent.',
  'Souffle plus longtemps que tu n\'inspires. Le muscle t\'écoute mieux.',
  'Pour bien vieillir, étire-toi, marche, et porte des choses lourdes. Je n\'ai qu\'une barbe, mais trois conseils.',
  'Trois minutes valent mieux que zéro. Zéro ne vaut pas grand-chose.',
  'Une douleur vive, des fourmis ? On relâche. Savoir s\'arrêter, c\'est aussi une technique.',
  'J\'ai 97 ans et je mets mes chaussettes debout. Voilà un vrai pouvoir.',
  'Personne ne devient souple un dimanche. On le devient un mardi, puis un mercredi.',
  'Un corps chaud s\'étire mieux. Ne saute pas l\'échauffement, je te vois.',
  'Hier tu ne touchais pas tes genoux. Bon, j\'exagère. Mais à peine.',
  'Compare-toi à toi d\'il y a un mois. Pas à la voisine du cours de danse.',
];

export const EPREUVES = [
  {
    id: 'pieds', nom: 'Doigts vers le sol', voie: 'r', pose: 'flexion', type: 'curseur', min: -15, max: 60, depart: 20, mieux: 'bas', unite: 'cm',
    question: 'À quelle distance du sol arrivent tes doigts ?',
    geste: ['Échauffe-toi une minute.', 'Pieds joints, jambes tendues sans forcer, penche-toi.', 'Tiens 2 secondes, sans rebond, et note la hauteur de tes doigts.'],
    texte: (v) => (v > 40 ? 'Vers les genoux' : v > 25 ? 'Au milieu des tibias' : v > 8 ? 'Vers les chevilles' : v > 0 ? 'Presque au sol' : v > -5 ? 'Bout des doigts au sol' : v > -12 ? 'Poings au sol' : 'Paumes à plat'),
    valeur: (v) => (v > 0 ? `${v} cm` : v > -5 ? 'Sol' : v > -12 ? 'Poings' : 'Paumes'),
  },
  {
    id: 'dos', nom: 'Mains dans le dos', voie: 'b', pose: 'mainsdos', type: 'curseur', min: -10, max: 40, depart: 10, mieux: 'bas', unite: 'cm',
    question: 'Quel écart reste-t-il entre tes mains, du côté le plus raide ?',
    geste: ['Une main passe par-dessus l\'épaule, l\'autre par le bas du dos.', 'Rapproche les doigts sans forcer.', 'Fais les deux côtés et note le moins bon. Un miroir ou une photo aide.'],
    texte: (v) => (v > 20 ? 'Elles ne se voient même pas' : v > 5 ? 'Elles se cherchent' : v > 0 ? 'Elles se frôlent' : v > -4 ? 'Les doigts se touchent' : 'Les mains s\'agrippent'),
    valeur: (v) => (v > 0 ? `${v} cm` : v > -4 ? 'Contact' : 'Agrippées'),
  },
  {
    id: 'equilibre', nom: 'Équilibre, yeux fermés', voie: 't', pose: 'equilibre', type: 'chrono', min: 0, max: 60, depart: 0, mieux: 'haut', unite: 's',
    question: 'Combien de temps tiens-tu sur un pied, les yeux fermés ?',
    geste: ['Mets-toi à côté d\'un mur, sans rien de dangereux autour.', 'Lève un pied, ferme les yeux, puis lance le chrono.', 'Arrête dès que tu ouvres les yeux ou poses le pied. Garde le meilleur de 3 essais.'],
    texte: (v) => (v >= 45 ? 'Un vrai pilier' : v >= 20 ? 'Très stable' : v >= 8 ? 'Ça tient' : 'Ça tangue, c\'est normal'),
    valeur: (v) => `${v} s`,
  },
  {
    id: 'sol', nom: 'S\'asseoir et se relever', voie: 't', pose: 'relever', type: 'points', min: 0, max: 10, depart: 8, mieux: 'haut', unite: '/10',
    question: 'Combien de points te reste-t-il sur 10 ?',
    geste: ['Dégage l\'espace. Si tu crains de tomber, fais-le avec quelqu\'un.', 'Assieds-toi au sol, puis relève-toi, avec le moins d\'appuis possible.', 'Pars de 10. Retire 1 par main, genou ou autre appui, et 0,5 par déséquilibre.'],
    texte: (v) => (v >= 10 ? 'Aucun appui : parfait' : v >= 8 ? 'Très bien' : v >= 5 ? 'Bonne base' : 'Belle marge de progrès'),
    valeur: (v) => `${String(v).replace('.', ',')}/10`,
  },
  {
    id: 'ecart', nom: 'Grand écart', voie: 'g', pose: 'grandecart', type: 'curseur', min: 0, max: 90, depart: 50, mieux: 'bas', unite: 'cm',
    question: 'À quelle hauteur du sol reste ton bassin, du côté le plus raide ?',
    geste: ['Échauffe-toi bien, et prends deux appuis solides.', 'Glisse en écart avant jusqu\'à la première vraie tension.', 'Mesure du sol au bassin, avec une règle ou à l\'œil (un livre de poche fait environ 18 cm).'],
    texte: (v) => (v === 0 ? 'Au sol. Légendaire.' : v <= 10 ? 'À une main du sol' : v <= 30 ? 'La porte s\'ouvre' : v <= 55 ? 'Bon début' : 'Le chemin commence ici'),
    valeur: (v) => (v === 0 ? 'Au sol' : `${v} cm`),
  },
];

export const METAUX = { bronze: ['#d08a4e', '#9a5f2e', 'Bronze'], argent: ['#cfd8de', '#8f9ca6', 'Argent'], or: ['#ffd23f', '#c4952f', 'Or'], platine: ['#a9e4f2', '#5aa6c4', 'Platine'] };
export const LIEUTENANTS = Object.keys(ENNEMIS).filter((e) => ENNEMIS[e].chef);
/** « Furie » pour un chef, « lieutenant » pour les autres. */
export const nomForme = (e, f) => (ENNEMIS[e].chef ? 'Lieutenant' : FORMES[f]);
const boss = (S, e, f) => S.victoires.some((v) => v.e === e && v.f >= f);
const minutes = (S) => S.seances.reduce((n, s) => n + s.sec, 0) / 60;
const maitre = (S, n) => Object.values(S.maitrise).filter((s) => s >= MAITRISES[n].s).length;
const progres = (S, id, d) => { const m = S.mesures[id] || []; return m.length > 1 && (EPREUVES.find((e) => e.id === id).mieux === 'bas' ? m[0].v - Math.min(...m.map((x) => x.v)) : Math.max(...m.map((x) => x.v)) - m[0].v) >= d; };
export const TROPHEES = [
  { id: 'premier', m: 'bronze', nom: 'Le premier pli', d: 'Terminer une première séance.', ok: (S) => S.seances.length >= 1 },
  { id: 'mesure', m: 'bronze', nom: 'Point de départ', d: 'Passer les cinq épreuves.', ok: (S) => EPREUVES.every((e) => (S.mesures[e.id] || []).length) },
  { id: 'flamme7', m: 'bronze', nom: 'Une semaine de feu', d: 'Atteindre une flamme de 7 jours.', ok: (S) => S.record >= 7 },
  { id: 'voies', m: 'bronze', nom: 'Quatre chemins', d: 'S\'entraîner dans les quatre voies.', ok: (S) => ORDRE_VOIES.every((v) => S.seances.some((s) => s.voie === v)) },
  { id: 'express', m: 'bronze', nom: 'Mieux que zéro', d: 'Faire 5 séances de 3 minutes, les jours sans envie.', ok: (S) => S.seances.filter((s) => s.min === 3).length >= 5 },
  { id: 'boss1', m: 'bronze', nom: 'Première chute', d: 'Vaincre un adversaire dans sa première forme.', ok: (S) => S.victoires.length >= 1 },
  { id: 'second', m: 'bronze', nom: 'Second couteau', d: 'Vaincre un premier lieutenant.', ok: (S) => LIEUTENANTS.some((e) => boss(S, e, 1)) },
  { id: 'heures5', m: 'argent', nom: 'Cinq heures de souffle', d: 'Cumuler 5 heures de pratique.', ok: (S) => minutes(S) >= 300 },
  { id: 'flamme30', m: 'argent', nom: 'Un mois sans rompre', d: 'Atteindre une flamme de 30 jours.', ok: (S) => S.record >= 30 },
  { id: 'cables', m: 'argent', nom: 'Câbles détendus', d: 'Vaincre la forme finale de Câblor.', ok: (S) => boss(S, 'acier', 3) },
  { id: 'dos', m: 'argent', nom: 'Dos de velours', d: 'Vaincre la forme finale de Voûtrok.', ok: (S) => boss(S, 'golem', 3) },
  { id: 'huile', m: 'argent', nom: 'Bien huilé', d: 'Vaincre la forme finale de Rouillard.', ok: (S) => boss(S, 'rouille', 3) },
  { id: 'cle', m: 'argent', nom: 'La clé des hanches', d: 'Vaincre la forme finale de Verrox.', ok: (S) => boss(S, 'verrou', 3) },
  { id: 'lieutenants', m: 'argent', nom: 'Plus personne à envoyer', d: 'Vaincre les huit lieutenants des quatre grandes voies.', ok: (S) => ORDRE_VOIES.every((v) => VOIES[v].lieutenants.every((e) => boss(S, e, 1))) },
  { id: 'mains', m: 'argent', nom: 'Mains de velours', d: 'Vaincre la forme finale de Crispator.', ok: (S) => boss(S, 'crispe', 3) },
  { id: 'chevilles', m: 'argent', nom: 'Léger comme un chamois', d: 'Vaincre la forme finale de Boulégor.', ok: (S) => boss(S, 'boulet', 3) },
  { id: 'rotations', m: 'argent', nom: 'Dévissage complet', d: 'Vaincre la forme finale de Vissarion.', ok: (S) => boss(S, 'vis', 3) },
  { id: 'sommeil', m: 'argent', nom: 'Extinction des feux', d: 'Vaincre la forme finale d\'Insomniak.', ok: (S) => boss(S, 'cerveau', 3) },
  { id: 'maitrise10', m: 'argent', nom: 'Dix techniques maîtrisées', d: 'Amener 10 techniques au niveau « Maîtrisée ».', ok: (S) => maitre(S, 3) >= 10 },
  { id: 'dixcm', m: 'or', nom: 'Dix centimètres de gagnés', d: 'Gagner 10 cm à l\'épreuve « Doigts vers le sol ».', ok: (S) => progres(S, 'pieds', 10) },
  { id: 'pieds', m: 'or', nom: 'Bonjour, mes pieds', d: 'Toucher le sol du bout des doigts.', ok: (S) => (S.mesures.pieds || []).some((x) => x.v <= 0) },
  { id: 'noire', m: 'or', nom: 'Ceinture noire', d: 'Atteindre la ceinture noire.', ok: (S) => S.xp >= 10000 },
  { id: 'chene', m: 'or', nom: 'Le Chêne a plié', d: 'Vaincre la forme finale du Grand Chêne.', ok: (S) => boss(S, 'chene', 3) },
  { id: 'platine', m: 'platine', nom: 'Le Roseau', d: 'Obtenir tous les autres trophées.', ok: (S) => TROPHEES.every((t) => t.id === 'platine' || S.trophees[t.id]) },
];
