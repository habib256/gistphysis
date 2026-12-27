# gistphysis

Applications interactives de physique-chimie et d’astronomie pour la classe. Les neuf applications web s’ouvrent dans un navigateur récent sans étape de compilation.

## Lancer et essayer les applications

| Application en ligne | Adresse locale | Essai rapide |
| --- | --- | --- |
| [Changements d’état de l’eau](https://habib256.github.io/gistphysis/changements-etat/index.html) | [`changements-etat/index.html`](http://localhost:8000/changements-etat/index.html) | Dans le bac à sable, chargez « Vases communicants », puis lancez la simulation et observez les deux niveaux d’eau. |
| [Soleil, Terre, Lune](https://habib256.github.io/gistphysis/soleil-terre-lune/index.html) | [`soleil-terre-lune/index.html`](http://localhost:8000/soleil-terre-lune/index.html) | Dans « Saisons », passez du 21 juin au 22 décembre et comparez la direction de l’axe de la Terre dans les deux vues. |
| [OptGeo web](https://habib256.github.io/gistphysis/optgeo/index.html) | [`optgeo/index.html`](http://localhost:8000/optgeo/index.html) | Ouvrez l’exemple d’autocollimation, puis déplacez un élément et vérifiez que le tracé des rayons se met à jour. |
| [Dozzzaqueux web](https://habib256.github.io/gistphysis/dozzzaqueux/index.html) | [`dozzzaqueux/index.html`](http://localhost:8000/dozzzaqueux/index.html) | Ouvrez l’exemple « Acide fort par la soude », repérez le saut de pH, puis changez une concentration et recalculez la courbe. |
| [JSMécavidéo](https://habib256.github.io/gistphysis/jsmecavideo/index.html) | [`jsmecavideo/index.html`](http://localhost:8000/jsmecavideo/index.html) | Choisissez une vidéo, étalonnez l’image, pointez le mobile sur plusieurs images et affichez le graphique. |
| [Le système solaire en 3D](https://habib256.github.io/gistphysis/globe/index.html) | [`globe/index.html`](http://localhost:8000/globe/index.html) | Depuis la vue d’ensemble, choisissez Saturne, faites tourner la caméra pour observer ses anneaux, puis masquez et réaffichez les orbites. |
| [Orbitarium](https://habib256.github.io/gistphysis/orbitarium/www/index.html) | [`orbitarium/www/index.html`](http://localhost:8000/orbitarium/www/index.html) | Centrez la vue sur Mars, accélérez le temps, puis mettez en pause et vérifiez que le chronomètre s’arrête. |
| [Équilibrer les équations chimiques](https://habib256.github.io/gistphysis/reactions/index.html) | [`reactions/index.html`](http://localhost:8000/reactions/index.html) | Choisissez un niveau, modifiez un coefficient et comparez les nombres d’atomes des deux côtés avant de valider. |
| [Où vont les atomes ?](https://habib256.github.io/gistphysis/combustion-atomes/index.html) | [`combustion-atomes/index.html`](http://localhost:8000/combustion-atomes/index.html) | Dans le défi « Carbone », assemblez un atome de carbone et deux atomes d’oxygène pour former du CO₂, puis cliquez sur « Vérifier ». |

Pour lancer les applications **en local**, clonez le dépôt si nécessaire et démarrez le serveur depuis sa racine. Utilisez ensuite la colonne « Adresse locale ».

```sh
git clone https://github.com/habib256/gistphysis.git
cd gistphysis
python3 -m http.server 8000 --bind 127.0.0.1
```

Pour la webcam de JSMécavidéo, utilisez l’adresse locale ou la version en ligne en HTTPS.

## Tests automatisés

Exécutez ces commandes depuis la racine du dépôt. Les scripts utilisent Node.js 20 ou plus récent. Les tests d’interface lancent leur propre serveur local et utilisent Chrome sans écran. Exécutez-les l’un après l’autre. Les tests vidéo de JSMécavidéo utilisent aussi `ffmpeg` et `ffprobe`.

```sh
# Changements d’état de l’eau
node changements-etat/tests/verifier-physique.mjs
node changements-etat/tests/verifier-scenarios.mjs
node changements-etat/tests/verifier-navigateurs.mjs --chrome-seul

# Soleil, Terre, Lune
node soleil-terre-lune/tests/verifier.mjs

# OptGeo web
node optgeo/tests/tous.js
node optgeo/tests/verifier-interface.mjs

# Dozzzaqueux web
node dozzzaqueux/tests/tous.js
node dozzzaqueux/tests/verifier-lot-a.mjs
node dozzzaqueux/tests/verifier-lot-b.mjs

# JSMécavidéo
node jsmecavideo/tests/verifier-ergonomie.mjs
node jsmecavideo/tests/verifier-premiere-image.mjs
node jsmecavideo/tests/verifier-referentiel.mjs
node jsmecavideo/tests/verifier-loupe.mjs

# Équilibrer les équations chimiques
node --test reactions/tests/bilan.test.js
```

Si Chrome est installé ailleurs qu’au chemin macOS prévu par les scripts, indiquez le chemin de son exécutable avec `CHROME_PATH`. Les documentations des applications détaillent les scénarios et les options Firefox. [Changements d’état](changements-etat/README.md#tests) · [Soleil, Terre, Lune](soleil-terre-lune/README.md#technique) · [OptGeo](optgeo/README.md#tests) · [Dozzzaqueux](dozzzaqueux/README.md#tests) · [JSMécavidéo](jsmecavideo/README.md)

Pour « Le système solaire en 3D », Orbitarium et « Où vont les atomes ? », suivez les essais manuels du tableau.

## Autres ressources

- [Rétrogradation de Mars](marsRetrogradation.py) se lance avec `python3 marsRetrogradation.py` après installation de NumPy et Matplotlib.
- [Inspirations pédagogiques](INSPIRATIONS.md) recense les ressources et les portages à l’origine des activités.

## Contribuer

Vos contributions sont les bienvenues. Vous pouvez signaler des bugs, proposer des idées ou soumettre des pull requests.

## Licences

Le code original de gistphysis est distribué sous [GNU GPL version 3 ou ultérieure](LICENSE). Les portages [OptGeo web](optgeo/README.md) et [Dozzzaqueux web](dozzzaqueux/README.md) sont distribués sous [GNU GPL version 2 ou ultérieure](optgeo/LICENSE.txt), comme les logiciels d’origine de Jean-Marie Biansan. Les bibliothèques et ressources tierces sont soumises à leurs licences respectives.
