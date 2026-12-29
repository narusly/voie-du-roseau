# La Voie du Roseau

Une appli d'étirements pour iPhone, façon entraînement shonen : dix minutes par jour, un adversaire à faire plier, et des progrès qu'on mesure vraiment.

Application web installable, sans compte, sans serveur, sans dépendance. Tout reste sur le téléphone et tout fonctionne hors ligne.

## Le jeu

- **Quatre voies** : toucher ses pieds, être moins raide du PC, bien vieillir, grand écart. L'appli conseille chaque jour celle qui n'a pas été travaillée depuis le plus longtemps.
- **Quatre chefs à trois formes et huit lieutenants**, puis le Grand Chêne. Quand un chef perd une forme, il s'enfuit et envoie un lieutenant. Chaque seconde d'étirement leur retire des points de vie. Un cycle complet demande une quarantaine de séances.
- **Quatre quêtes secondaires** de 5 minutes : mains et poignets, chevilles, rotations du dos, étirements du soir. Chacune a son boss, ses deux lieutenants et sa tenue, sans compter pour le Grand Chêne.
- **66 techniques** animées, avec consignes, erreur à éviter et version plus facile. Elles se débloquent avec les ceintures.
- **Flamme quotidienne indulgente** : une séance de 3 minutes suffit, et des jours de repos la protègent.
- **Cinq épreuves** à refaire tous les 15 jours pour voir ses progrès : doigts vers le sol, mains dans le dos, équilibre yeux fermés, se relever du sol, grand écart.
- **Voix calme** enregistrée, qui annonce les postures et guide le souffle.
- 24 trophées, 10 tenues, 7 ceintures.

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
| `js/quetes.js` | Les techniques des quêtes secondaires |
| `js/mains.js` | Les mains en gros plan |
| `js/ennemis.js`, `js/ennemis-quetes.js` | Les adversaires et le maître |
| `js/traits.js` | Outils de dessin partagés |
| `js/donnees.js` | Voies, ceintures, épreuves, trophées, paroles |
| `js/etat.js` | Sauvegarde, flamme, combats, composition des séances |
| `js/seance.js` | Déroulé d'une séance et bilan |
| `js/doublage.js`, `js/voix-liste.js` | Les répliques du guide et leurs enregistrements |
| `js/son.js` | Bruitages et musique synthétisés, lecture des voix |
| `js/app.js` | Les écrans |

Après avoir changé un texte dit à voix haute, relancer `python tools/voix.py DOSSIER_DES_MODELES` : seules les répliques modifiées sont refaites (mode d'emploi en tête du fichier). Les tests signalent un enregistrement périmé.

Après une modification, changer `VERSION` dans `sw.js` pour que les téléphones se mettent à jour.

## Sources

- Ingram et al., *Optimising the Dose of Static Stretching to Improve Flexibility*, Sports Medicine, 2024 : le gain plafonne vers 4 minutes par séance et 10 minutes par semaine ; l'intensité ne change pas le résultat. <https://pubmed.ncbi.nlm.nih.gov/39614059/>
- ACSM, *Stretching and Flexibility Guidelines Update*, 2021 : tenir 10 à 30 secondes, 30 à 60 secondes chez les plus âgés, jusqu'à une tension légère. <https://www.acsm.org/blog-detail/acsm-certified-blog/2021/03/18/stretching-and-flexibility-guidelines-update>
- Test « s'asseoir et se relever » : barème présenté par Harvard Health. <https://www.health.harvard.edu/staying-healthy/a-brief-fitness-test-may-predict-how-long-youll-live>

L'appli ne remplace pas l'avis d'un médecin ou d'un kiné.

Voix : synthèse [Kokoro 82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), voix française ff_siwis d'après le corpus [SIWIS](https://datashare.is.ed.ac.uk/handle/10283/2353) (CC BY 4.0), ralentie et un peu baissée.

Polices : Dela Gothic One et M PLUS Rounded 1c (SIL Open Font License).
