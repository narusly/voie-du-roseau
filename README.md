# La Voie du Roseau

Une appli d'étirements pour iPhone, façon entraînement shonen : dix minutes par jour, un adversaire à faire plier, et des progrès qu'on mesure vraiment.

Application web installable, sans compte, sans serveur, sans dépendance. Tout reste sur le téléphone et tout fonctionne hors ligne.

## Le jeu

- **Quatre voies** : toucher ses pieds, être moins raide du PC, bien vieillir, grand écart. L'appli conseille chaque jour celle qui n'a pas été travaillée depuis le plus longtemps.
- **Quatre adversaires à trois formes**, puis le Grand Chêne. Chaque seconde d'étirement leur retire des points de vie. Un cycle complet demande une quarantaine de séances.
- **37 techniques** animées, avec consignes, erreur à éviter et version plus facile. Elles se débloquent avec les ceintures.
- **Flamme quotidienne indulgente** : une séance de 3 minutes suffit, et des jours de repos la protègent.
- **Cinq épreuves** à refaire tous les 15 jours pour voir ses progrès : doigts vers le sol, mains dans le dos, équilibre yeux fermés, se relever du sol, grand écart.
- 18 trophées, 6 tenues, 7 ceintures.

Rien ne récompense le fait de forcer : les dégâts dépendent du temps, jamais de l'amplitude. « Cette posture me fait mal » retire la posture des séances suivantes.

## Installer sur iPhone

Ouvrir l'adresse dans Safari, puis Partager, puis « Sur l'écran d'accueil ».

## Essayer et tester sur PC

- `essayer.bat` ouvre l'appli dans le navigateur (Python nécessaire).
- `python tests/e2e.py` lance les tests dans Chrome (`pip install playwright`). On peut n'en lancer qu'une partie : `regles`, `parcours`, `clair`, `sombre`, `petit`.
- En local, `?vite=40` accélère les séances 40 fois.

## Le code

| Fichier | Rôle |
|---|---|
| `js/postures.js` | Les techniques : textes et poses |
| `js/figure.js` | Le personnage articulé (cinématique directe et inverse, rendu SVG) |
| `js/ennemis.js` | Les adversaires et le maître |
| `js/donnees.js` | Voies, ceintures, épreuves, trophées, paroles |
| `js/etat.js` | Sauvegarde, flamme, combats, composition des séances |
| `js/seance.js` | Déroulé d'une séance et bilan |
| `js/son.js` | Bruitages et musique synthétisés, voix du téléphone |
| `js/app.js` | Les écrans |

Après une modification, changer `VERSION` dans `sw.js` pour que les téléphones se mettent à jour.

## Sources

- Ingram et al., *Optimising the Dose of Static Stretching to Improve Flexibility*, Sports Medicine, 2024 : le gain plafonne vers 4 minutes par séance et 10 minutes par semaine ; l'intensité ne change pas le résultat. <https://pubmed.ncbi.nlm.nih.gov/39614059/>
- ACSM, *Stretching and Flexibility Guidelines Update*, 2021 : tenir 10 à 30 secondes, 30 à 60 secondes chez les plus âgés, jusqu'à une tension légère. <https://www.acsm.org/blog-detail/acsm-certified-blog/2021/03/18/stretching-and-flexibility-guidelines-update>
- Test « s'asseoir et se relever » : barème présenté par Harvard Health. <https://www.health.harvard.edu/staying-healthy/a-brief-fitness-test-may-predict-how-long-youll-live>

L'appli ne remplace pas l'avis d'un médecin ou d'un kiné.

Polices : Dela Gothic One et M PLUS Rounded 1c (SIL Open Font License).
