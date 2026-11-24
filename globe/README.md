# Le système solaire en 3D

L’application présente le Soleil, les huit planètes et la Lune. Ouvrir [la version en ligne](https://habib256.github.io/gistphysis/globe/index.html) ou servir le dépôt en HTTP, puis ouvrir `globe/index.html`. [Three.js r128](https://github.com/mrdoob/three.js/tree/r128) est inclus dans `lib/` avec sa [licence MIT](lib/LICENSE-Three.js.txt), ce qui permet de lancer la simulation sans Internet.

Glisser sur la vue pour tourner, puis utiliser la molette, pincer à deux doigts ou utiliser les boutons pour zoomer. Quand la vue a le focus, les flèches et les touches + et − contrôlent la caméra. Le menu « Centrer sur » suit un astre. « Référentiel du laboratoire » fixe le point de vue dans un repère qui tourne avec la Terre. Les boutons « Orbites » et « Noms » règlent l’affichage.

La vitesse indique la durée simulée par seconde réelle. Les périodes de rotation et de révolution utilisent la même horloge. Les distances et les diamètres affichés sont comprimés indépendamment. Les inclinaisons et excentricités donnent la forme des trajectoires. Les orientations orbitales et positions initiales sont illustratives. Les données planétaires viennent de la [fiche NASA/NSSDCA](https://nssdc.gsfc.nasa.gov/planetary/factsheet/).

Les cartes de Mercure, Vénus (atmosphère), Jupiter, Saturne, Uranus et Neptune et le profil des anneaux de Saturne proviennent de [Solar System Scope](https://www.solarsystemscope.com/textures/) et sont distribués sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Les cartes du Soleil, de la Terre, de la Lune et de Mars viennent de la première version de l’application. La carte de la Terre a été réduite à 2048 × 1024 pixels pour diminuer la mémoire vidéo et le temps de chargement.
