# Dozzzaqueux web

Simulation de dosages en solution aqueuse dans le navigateur, **d’après Dozzzaqueux 3.51 de Jean-Marie Biansan** (logiciel libre, licence GNU GPL version 2 ou ultérieure). On choisit ce qu’il y a dans le bécher et dans la burette ; l’application calcule l’équilibre à chaque volume versé et trace pH, concentrations, quantités de solide, potentiels ou conductivité. Le moteur de calcul, la base des espèces, les fichiers `.doz`, l’interface, les 15 exemples et l’aide sont portés en JavaScript et HTML.

L’application est faite pour la tablette, le téléphone et l’ordinateur, **sans Internet** et **sans rien envoyer** : aucune bibliothèque, aucune police, aucune ressource extérieure ; les fichiers et la sauvegarde automatique restent sur l’appareil.

## Lancer

Ouvrir `index.html`, en `file://` comme par un serveur web. La base et les exemples sont embarqués dans `js/moteur/` (pas de requête). `index.html#exemple=acide_fort_par_soude.doz` ouvre directement un exemple, au graphique ; `&etape=courbes` choisit une autre étape. Si un autre travail est déjà sauvegardé sur l’appareil, il n’est pas écrasé : l’app demande lequel garder dès que l’exemple est modifié.

L’app remplit exactement la fenêtre ou le cadre qu’on lui donne.

## Ce qu’on peut faire

- **Sept étapes**, comme dans l’original : bécher, burette, espèces présentes, réactions et constantes, résultats, choix des courbes, graphique. On revient en arrière librement ; les étapes à refaire sont signalées.
- **Solutions** : recherche d’une espèce par nom ou par formule, solutions courantes, concentration ou quantité, dilution, contrôle de l’électroneutralité.
- **Calcul** : espèces à décocher, constantes modifiables, réactions rédox autorisées ou non, activités (Debye et Hückel), dérivées, pas adaptatif ou constant ; progression et arrêt.
- **Courbes** : grandeurs à toucher ou expression libre (`pH`, `[Ag[+]]`, `-log10([H[+]])`…), deux échelles, couleur, point, trait, légende.
- **Graphique** : lecture au doigt sur les points calculés, zoom à deux doigts, molette ou clavier, titres, grilles, légende déplaçable, indicateur coloré, calcul en un point particulier, tableau de valeurs.
- **Comparer** : faisceau de 2 à 10 courbes pour un paramètre qui varie, superposition de dosages, mesures expérimentales (`.txt`, `.csv`, `.rw3` ou saisie directe).
- **Film** : les étapes puis la courbe qui avance avec le volume versé ; pause, vitesse, glissière. Pas à pas si l’appareil demande moins d’animations.
- **Fichiers** : ouvrir et enregistrer un `.doz`, exporter en PNG, SVG, CSV et `.rw3` (Regressi). Sauvegarde automatique locale et reprise.

## Fichiers

| Chemin | Rôle |
|---|---|
| `index.html` | page ; charge les scripts dans l’ordre des numéros |
| `css/dozzzaqueux.css`, `css/graphique.css` | mise en page commune ; résultats, courbes et graphique |
| `js/moteur/` | base, équilibres, dosage (`docs/MOTEUR.md`) ; expressions, fichiers, indicateurs, exemples (`docs/FICHIERS.md`) |
| `js/interface/00-outils.js` à `10-etat.js` | outils de page, accès au moteur, état de l’application |
| `js/interface/20-especes.js` à `40-fichiers.js` | espèces et solutions, étapes, calcul, fichiers et reprise |
| `js/interface/50-resultats.js`, `55-courbes.js` | tableaux, point particulier ; choix des courbes |
| `js/interface/60-graphique.js`, `62-gestes.js` | dessin (écran, PNG et SVG par la même fonction), gestes et clavier |
| `js/interface/65-export.js`, `70-film.js`, `75-comparaisons.js` | exports, film, faisceau, superposition, mesures |
| `js/interface/90-app.js` | accueil, menus, démarrage |
| `aide/` | aide portée, et `aide/web.html` |
| `outils/` | générateurs des données embarquées |
| `tests/` | tests du moteur et de l’interface |
| `docs/` | cadre technique, moteur, fichiers, spécification de l’interface |

Le site n’a besoin ni de `tests/`, ni de `docs/`, ni de `outils/`.

## Tests

Depuis ce dossier, avec Node et Chrome (`CHROME_PATH` s’il n’est pas à sa place habituelle sur macOS) :

```sh
node tests/tous.js              # moteur, expressions et fichiers
node tests/verifier-lot-a.mjs   # interface : démarrage, fichiers, solutions, étapes, calcul
node tests/verifier-lot-b.mjs   # interface : résultats, courbes, graphique, exports, film, comparaisons
```

Lancer les tests qui pilotent un navigateur un par un. On peut donner des numéros de scénario (`docs/SPEC-INTERFACE.md`, § 20) ; les scénarios 54 à 59 du second viennent d’une relecture. `CAPTURES=/dossier` garde les captures d’écran. `tests/banc-graphique.html` (en `http://`) compare PNG et SVG et mesure la durée du dessin.

## Écarts avec Dozzzaqueux 3.51 (voulus)

- Une grandeur constante se trace (l’original la refuse), avec la mention « valeur constante ».
- Une courbe devenue impossible est gardée et marquée « inutilisable » ; les autres gardent leurs réglages.
- Le faisceau travaille sur des copies : le dosage de départ n’est pas modifié. Il peut ajuster un ion spectateur pour garder la solution neutre.
- Chaque courbe porte un numéro : la couleur n’est jamais le seul repère. La liste des courbes reste visible à côté du graphique.
- Les charges s’affichent en exposant et une expression longue reçoit un nom court ; l’expression enregistrée ne change pas.
- Une valeur non définie s’écrit « NC » à l’écran et en CSV. En `.rw3` elle devient 0, comme dans l’original, avec un avertissement.
- En `.rw3`, les unités sont celles de l’original : écrites pour les résultats bruts, laissées vides pour les courbes tracées.
- Export SVG, zoom tactile, reprise automatique et lien direct vers un exemple.

Les défauts corrigés et les autres écarts, avec les lignes du code Pascal, sont dans `docs/MOTEUR.md`, `docs/FICHIERS.md` et `docs/SPEC-INTERFACE.md`.

## Ce qui n’est pas vérifié

- L’original n’a pas été exécuté : les comparaisons viennent de ses sources, des bornes enregistrées dans ses exemples et de calculs indépendants.
- Aucun essai sur une vraie tablette : le tactile est émulé dans Chrome sur ordinateur.
- Les `.doz` enregistrés n’ont pas été rouverts dans Dozzzaqueux 3.51, ni les `.rw3` dans Regressi, ni les CSV dans un tableur.
- Les couleurs des indicateurs sont approchées.
- Le calcul suppose que toutes les réactions possibles ont le temps de se faire.

## Crédits et licence

- Dozzzaqueux 3.51 : © Jean-Marie Biansan, 2005 à 2017, GNU GPL version 2 ou ultérieure (sources, base, exemples, aide).
- Évaluateur d’expressions de Free Pascal : Marco van de Voort, GNU LGPL.
- Portage web (moteur, interface, tests) : 2026, GNU GPL version 2 ou ultérieure. Texte complet : `LICENSE.txt`.
