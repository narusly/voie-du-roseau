// Le monde du jeu : voies, adversaires, ceintures, trophées, épreuves et paroles du maître.

export const VOIES = {
  r: { nom: 'Voie du Roseau', but: 'Toucher mes pieds', court: 'Roseau', zone: 'Arrière des cuisses, mollets, bas du dos', ennemi: 'acier', tenue: 'roseau' },
  b: { nom: 'Voie du Vent', but: 'Être moins raide du PC', court: 'Vent', zone: 'Nuque, épaules, dos, avant des hanches', ennemi: 'golem', tenue: 'indigo' },
  t: { nom: 'Voie de la Tortue', but: 'Bien vieillir', court: 'Tortue', zone: 'Tout le corps, équilibre, se relever du sol', ennemi: 'rouille', tenue: 'mer' },
  g: { nom: 'Voie de la Grue', but: 'Grand écart', court: 'Grue', zone: 'Hanches, aine, intérieur des cuisses', ennemi: 'verrou', tenue: 'braise' },
};
export const ORDRE_VOIES = ['r', 'b', 't', 'g'];
export const FORMES = ['', 'Éveil', 'Furie', 'Forme finale'];

export const ENNEMIS = {
  acier: {
    nom: 'Câblor', titre: 'Les Ischios d\'Acier', pv: [0, 1800, 3600, 5600],
    piques: ['Tes pieds ? Tu ne les reverras jamais !', 'Chaque heure sur ta chaise me rend plus fort.', 'Je suis tendu comme un câble. C\'est mon métier.', 'Tu plies ? Qui t\'a permis de plier ?'],
    mal: ['Mes câbles... ils se détendent !', 'Arrête de souffler, ça me ramollit !', 'Vingt secondes ? Personne ne tient vingt secondes !'],
    chute: 'Mes ressorts... c\'est donc ça, être souple ?',
  },
  golem: {
    nom: 'Voûtrok', titre: 'Le Dos de Pierre', pv: [0, 1800, 3600, 5600],
    piques: ['Penche-toi encore un peu vers l\'écran. Voilà. Parfait.', 'Encore un épisode. Ne bouge surtout pas.', 'Tes épaules montent toutes seules. C\'est mon œuvre.', 'Se redresser ? Quelle drôle d\'idée.'],
    mal: ['Ça craque ! Ça craque de partout !', 'Qui a ouvert cette poitrine ?', 'Non, pas la nuque !'],
    chute: 'Je me redresse... on voit loin, d\'ici.',
  },
  rouille: {
    nom: 'Rouillard', titre: 'L\'Automate Grippé', pv: [0, 1800, 3600, 5600],
    piques: ['Assieds-toi. Reste là. Le temps fera le reste.', 'Se relever sans les mains ? À notre âge ?', 'Moi aussi, un jour, j\'ai dit « demain ».', 'Ce qui ne bouge pas rouille. Et je t\'attends.'],
    mal: ['De l\'huile ! Il y a de l\'huile dans mes rouages !', 'Tu tiens sur un pied ? Impossible !', 'Mes articulations... elles tournent !'],
    chute: 'Je bouge... je bouge encore ! Merci.',
  },
  verrou: {
    nom: 'Verrox', titre: 'Le Cadenas des Hanches', pv: [0, 1800, 3600, 5600],
    piques: ['Fermé depuis l\'enfance. Revenez jamais.', 'Le grand écart ? J\'ai avalé la clé.', 'Tes hanches sont à moi, à double tour.', 'Tu ouvres d\'un centimètre ? J\'en reprends deux.'],
    mal: ['Clic ? C\'était quoi, ce clic ?', 'Tu respires dans mes maillons, arrête ça !', 'Un cran... tu as gagné un cran !'],
    chute: 'Clac. Voilà. C\'est ouvert.',
  },
  chene: {
    nom: 'Le Grand Chêne', titre: 'Celui qui ne plie jamais', pv: [0, 3500, 5000, 7000],
    piques: ['J\'ai tenu tête à toutes les tempêtes. Sans plier.', 'Un roseau, contre moi ?', 'La raideur, c\'est la force, brin d\'herbe.', 'Tes maîtres ont tous fini par casser.'],
    mal: ['Ce vent... il vient de toi ?', 'Mes racines bougent !', 'Tu plies, et tu reviens. Comment fais-tu ?'],
    chute: 'J\'ai résisté cent ans. Apprends-moi à plier.',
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
  { id: 'heures5', m: 'argent', nom: 'Cinq heures de souffle', d: 'Cumuler 5 heures de pratique.', ok: (S) => minutes(S) >= 300 },
  { id: 'flamme30', m: 'argent', nom: 'Un mois sans rompre', d: 'Atteindre une flamme de 30 jours.', ok: (S) => S.record >= 30 },
  { id: 'cables', m: 'argent', nom: 'Câbles détendus', d: 'Vaincre la forme finale de Câblor.', ok: (S) => boss(S, 'acier', 3) },
  { id: 'dos', m: 'argent', nom: 'Dos de velours', d: 'Vaincre la forme finale de Voûtrok.', ok: (S) => boss(S, 'golem', 3) },
  { id: 'huile', m: 'argent', nom: 'Bien huilé', d: 'Vaincre la forme finale de Rouillard.', ok: (S) => boss(S, 'rouille', 3) },
  { id: 'cle', m: 'argent', nom: 'La clé des hanches', d: 'Vaincre la forme finale de Verrox.', ok: (S) => boss(S, 'verrou', 3) },
  { id: 'maitrise10', m: 'argent', nom: 'Dix techniques maîtrisées', d: 'Amener 10 techniques au niveau « Maîtrisée ».', ok: (S) => maitre(S, 3) >= 10 },
  { id: 'dixcm', m: 'or', nom: 'Dix centimètres de gagnés', d: 'Gagner 10 cm à l\'épreuve « Doigts vers le sol ».', ok: (S) => progres(S, 'pieds', 10) },
  { id: 'pieds', m: 'or', nom: 'Bonjour, mes pieds', d: 'Toucher le sol du bout des doigts.', ok: (S) => (S.mesures.pieds || []).some((x) => x.v <= 0) },
  { id: 'noire', m: 'or', nom: 'Ceinture noire', d: 'Atteindre la ceinture noire.', ok: (S) => S.xp >= 10000 },
  { id: 'chene', m: 'or', nom: 'Le Chêne a plié', d: 'Vaincre la forme finale du Grand Chêne.', ok: (S) => boss(S, 'chene', 3) },
  { id: 'platine', m: 'platine', nom: 'Le Roseau', d: 'Obtenir tous les autres trophées.', ok: (S) => TROPHEES.every((t) => t.id === 'platine' || S.trophees[t.id]) },
];
