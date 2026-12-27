# Moteur de calcul de Dozzzaqueux web

Portage de Dozzzaqueux 3.51 (Jean-Marie Biansan) : `gibbs.pas`, `pivotgauss.pas`, `unitgaussjordan.pas`, `unit2.pas`, `unit_dilution.pas`, `unit26.pas`, `unit26b.pas` et l'enchaînement de calcul de `unit1.pas`. Aucun fichier du moteur ne touche à la page.

| Fichier | Contenu | Source Pascal |
|---|---|---|
| `js/moteur/00-base.js` | constantes, nombres, formules brutes, compositions | unit2.pas:220-882, gibbs.pas:11-14 |
| `js/moteur/10-donnees.js` | base des 3 762 espèces, **généré** par `node outils/embarquer-base.js <dossier des sources>` | base.equ (version 147 du 13/07/2017), atomes.ato |
| `js/moteur/20-especes.js` | espèces, recherches, espèces possibles, électroneutralité, dilution | unit2.pas:337-1349, unit26.pas, unit1.pas:1801-1920 et 6507-7019 |
| `js/moteur/30-equilibre.js` | pivot de Gauss, réactions indépendantes, Newton, Debye-Hückel | pivotgauss.pas, unitgaussjordan.pas, gibbs.pas:313-1486 |
| `js/moteur/40-dosage.js` | préparation, solides présents, balayage des volumes, dérivées, couples rédox | gibbs.pas:1491-1991, unit1.pas:7021-8983 |
| `js/moteur/50-expressions.js`, `60-doz.js`, `70-indicateurs.js` | expressions, fichiers, indicateurs | voir `docs/FICHIERS.md` |

## Fonctions

La forme de `simulation` est celle de `docs/CADRAGE.md`. Champs d'options ajoutés : `diviseurDerivee` (1 000 000 par défaut ; pas de dérivation = volume de la burette / diviseur), `chiffresConstantes` (3 par défaut), `nombrePointsBase` (100 par défaut, pas de départ du mode adaptatif).

| Fonction | Résultat |
|---|---|
| `Dozzz.espece(id)` | fiche : `id, synonyme, formule, famille, sousType, genre, charge, conductivite, rayon` (nm), `masseMolaire, logK, composition, atomes, constanteInconnue` ; `null` si inconnue |
| `Dozzz.degresOxydation(e)`, `Dozzz.echangeElectrons(coefficients, especes)` | degrés d'oxydation des éléments, hors H, O, C et N ; vrai si la réaction échange des électrons |
| `Dozzz.catalogue()` | `{ toutes, parId, parFormule }` |
| `Dozzz.chercherEspeces(texte, { familles, limite })` | espèces dont l'identifiant, le synonyme ou la formule contient le texte |
| `Dozzz.chercherParFormuleBrute(formule, mode)` | mode `'egal'`, `'sup'`, `'inf'` ou `'parmi'` ; `null` si la formule est mal écrite |
| `Dozzz.definirConductivite(id, valeur)` | conductivité d'un ion pour la session ; `null` revient à la base ; rend `false` si la demande est refusée |
| `Dozzz.electroneutralite(especes)`, `Dozzz.neutraliser(especes, ion)` | `{ neutre, charge, propositions }` ; nouvelle liste |
| `Dozzz.diluer(solution, 'multiplier' / 'ajouter' / 'porter', valeur)` | nouvelle solution, ou `null` |
| `Dozzz.especesPossibles(simulation)` | `{ toutes, solutes, precipites, retenuesParDefaut, solvant }` ; chaque espèce porte `obligatoire` |
| `Dozzz.reactions(simulation)` | `[{ equation, logK, logKDefaut, logKBase, modifiee, coefficients }]` |
| `Dozzz.preparerDosage(simulation)` | `{ ok, erreurs, avertissements, reactions, couplesRedox, ... }` |
| `Dozzz.calculerDosage(simulation, { surProgres, annule })` | résultat complet |
| `Dozzz.creerCalcul(simulation)` | `{ avancer(ms) -> { fini, progres }, resultat }` |
| `Dozzz.calculerPoint(simulation, volumeMl)` | `{ ok, erreurs, point }`, et `solutes, precipites, couplesRedox` alignés sur le point |
| `Dozzz.equilibreAuVolume(prep, volume, memoire)` | un point, volume en litres ; `memoire` = `{}` repart de zéro |
| `Dozzz.equilibrerParEtapes(...)`, `Dozzz.derouler(etapes)` | générateur du calcul à phases fixées, et son exécution d'une traite |
| `Dozzz.titreParDefaut(simulation)` | titre du graphe |

- `genre` : balise `Genre` de la base, pour les seules espèces organiques ; vide ailleurs.
- `conductivite` : `null` pour un ion dont la base ne donne pas la valeur (balise absente ou 0, que l'original signale de la même façon, unit1.pas:17334) ; 0 pour une espèce neutre.
- Résultat : le contrat, plus `indiceH`, `indiceOH`, `reactions`, `couplesRedox` ; chaque point porte aussi `calcule`, `iterations`, `reprises` et `logActivites` (log₁₀ de l'activité, encore juste quand l'activité elle-même est trop petite pour un nombre à virgule ; `-Infinity` pour une espèce absente).
- `avancer(ms)` rend la main même au milieu d'un point.
- `constanteInconnue` : 19 espèces ont log K = 0 dans la base, ce qui veut dire « non renseigné ». Un avertissement paraît si l'une d'elles sert à un couple rédox.
- Refus : volume, concentration ou constante illisible ou non fini (`1e999`). Avertissements : solution chargée, plus de 20 mol/L, constante inconnue et, si le rédox est empêché, soit une réaction retenue qui échange quand même des électrons (elle est nommée), soit un oxydant et un réducteur usuels saisis ensemble, d'après leurs E° (écart de plus de 0,1 V).
- Un volume où il ne resterait plus d'eau est donné sans solution.
- Un point sans solution garde sa place, avec des `NaN`.
- `point.derivees` : `concentrations` et `activites` (mol/L par litre versé), `molesPrecipites` (mol par litre versé).
- `couplesRedox` : `{ espece1, genre1, indice1, coef1, espece2, genre2, indice2, coef2, coefHplus, coefElectrons, e0 }`, réducteur en `espece1`. E = e0 + 0,05915 / coefElectrons × (coef1 log a1 + coef2 log a2 + coefHplus log a(H⁺)), activité 1 pour un solide. Un solide absent rend le potentiel indéfini.

## Méthode

1. Espèces possibles : à partir de H₂O, H⁺ et des réactifs, chaque réaction de formation de la base est suivie dans les deux sens jusqu'à stabilité. H₂(aq) et O₂(aq) sont exclus si le rédox est empêché.
2. Gauss-Jordan sur la matrice atomes × espèces : lois de conservation et réactions indépendantes.
3. Les log K affichés, ou modifiés, donnent des potentiels standard compatibles. Si chaque réaction a une espèce qui n'apparaît que dans elle, cette espèce porte la constante et les autres ont un potentiel nul ; sinon, élimination avec pivot. Le calcul est refusé si un log K rendu s'écarte de plus de 10⁻⁶ du log K demandé.
4. À chaque volume : minimisation de l'enthalpie libre par Newton amorti, sur les logarithmes des quantités. Les lois de conservation sont réécrites sur des espèces abondantes et mises à l'échelle. Arrêt quand les lois de conservation et d'action de masse sont vérifiées à 10⁻¹³ près. Le départ est la solution du point précédent.
5. Solides : l'état retenu n'a aucune quantité négative et aucun solide absent sursaturé.
6. Pas adaptatif : si le log d'une concentration ou d'une quantité de solide varie trop, le pas est divisé par deux et le point recommencé.

## Écarts volontaires avec l'original

- **Recherche des solides.** L'original essaie les 2ⁿ ensembles de solides. Ici, on part de l'ensemble du volume précédent, on ajoute le solide le plus sursaturé et on retire celui dont la quantité serait négative. Les conditions d'acceptation sont les mêmes ; l'énumération reste en secours (12 solides au plus). Les autres choix (chaque solide sursaturé ajouté, chaque solide négatif retiré) et l'ensemble des solides introduits sont essayés ensuite, 400 ensembles au plus : le choix le plus fort peut tourner en rond (Zn(s) et Cu²⁺). Si un ensemble est impossible, le dernier arrivé prend la place d'un des autres. Les deux méthodes sont comparées dans `tests/calcul-independants.js`.
- **Logarithmes.** L'original itère sur les quantités. Sur 64 bits, des espèces rédox passent sous 10⁻³⁰⁸ et deviennent nulles ; l'itération se fait donc sur leur logarithme.
- **Précision.** L'original calcule sur 80 bits, JavaScript sur 64. Un résidu qui stagne sous 10⁻¹⁰ est accepté après 9 itérations.
- **Espèces impossibles.** Quand le total d'une loi de conservation est nul et que tous ses termes ont le même signe (sulfure encore dans la burette), ses espèces sont mises exactement à zéro ; l'original les abandonne sous 10⁻²⁰ mol. Une loi à termes des deux signes, comme le bilan des électrons, doit s'équilibrer, si petites que soient les quantités.
- **Reprises.** Si Newton échoue depuis le point précédent, cinq autres départs suivent, dont le mélange introduit ; le dernier garde l'amortissement de l'original. L'original abandonne au premier échec.
- **Arrêt anticipé.** Si les 5 premiers volumes n'ont pas de solution, le calcul s'arrête avec une explication.
- **Constantes modifiées.** Elles servent telles quelles ; l'original les arrondit à 3 chiffres au chargement (unit1.pas:11284). Elles sont retrouvées même si l'ordre des espèces de l'équation diffère.
- **Noms.** Les espaces sont ignorés dans la validation des espèces : un exemple écrit `MnCl2 (aq)`, la base `MnCl2(aq)`.

## Défauts de l'original corrigés

| Où | Avant | Après |
|---|---|---|
| gibbs.pas:1271-1285 | avec Debye-Hückel, le résidu de conservation utilise les matrices non réduites `a` et `b` (sans Debye-Hückel, l. 958-966 : `aa` et `bb`) | mêmes lois réduites dans les deux cas |
| unit1.pas:8584 | après un volume ramené à celui de la burette, le retour en arrière enlève un pas entier et peut repasser avant le point précédent | le nouvel essai repart toujours du dernier point accepté |
| unit1.pas:9341, 9351, 9558, 9568, 16721, 16731, 16937, 16947 | « solide absent » testé dans la colonne `nombre_precipites_0+imin`, qui n'est pas celle du solide ; la bonne est `nombre_solutes_0+imin` (le même test est juste en 19831) | test sur la quantité du solide (`50-expressions.js`) |
| unit1.pas:7361, 7366 | si O₂(aq) n'est pas retenu, lecture de la case −1 d'un tableau | potentiel standard de O₂(aq) pris dans la base (0) |
| unit1.lfm:229, unit2.pas | potentiels calculés à 298,15 K et constantes à 298 K | 298,15 K partout |
| base.equ | `Cu(SCN)4[2-]` composé de 1 SCN⁻ et 4 Cu²⁺ | 4 SCN⁻ et 1 Cu²⁺ |
| base.equ | charge fausse pour `EnH[+]`, `EnH2[2+]`, `GlycH[+]`, `TetraglycineH2[+]`, `Fe(HCitrate)[+]` | charge de la composition |

À éviter dans l'interface : en mode faisceau, l'original écrit une concentration de la burette dans la grille du bécher (unit1.pas:15199).

Signalé, **non corrigé** faute de source : la composition de 10 espèces organiques ne correspond pas à leur formule (2-butanone, 2-pentanone, 2-hexanone, 2-heptanone, 2-octanone, éthylbenzène, n-butyl-, n-pentyl-, n-heptyl- et n-octylbenzène). Elles ne servent que si le rédox est autorisé.

## Vérifications

`node tests/tous.js` (les sources de l'original sont cherchées dans `~/src/dozzzaqueux-amont`, ou dans le dossier `DOZ_EXEMPLES`).

- **15 exemples .doz** : mêmes réactions, même nombre de points, mêmes bornes automatiques. Écart relatif à l'étendue de l'axe : 2·10⁻¹³ au plus, 2·10⁻⁹ pour la dérivée du pH.
- **Fe²⁺ / MnO₄⁻.** Avec les constantes d'ici, les bornes des deux potentiels sont plus hautes de 1,5 et 1,8 mV que dans le fichier. Cause : le fichier a été écrit avec ECS = 0,246 V et des E° calculés à 298 K sur des données à 298,15 K. Avec ces deux hypothèses, ses bornes sont retrouvées à 10⁻¹² près (`tests/calcul-regressions.js`). Le moteur garde 0,2444 V et 298,15 K.
- **Tirage au hasard** (27/12/2026, non versé dans les tests) : 1 488 dosages, 8 928 points, avec ou sans rédox et Debye-Hückel, métaux compris ; aucun point sans solution, aucune loi violée. S'y ajoutent 264 dosages dilués (NH₃, NH₄⁺, NO₃⁻, H₃PO₄, AgCl, de 10⁻⁹ à 10⁻² mol/L), eux aussi tous résolus.
- **À chaque point** : matière et charge conservées à 10⁻¹¹ près, lois d'action de masse à 10⁻⁹ près sur log K, aucun solide absent sursaturé.
- **Calculs indépendants** (bilans écrits à la main, dichotomie) : acide fort, acide éthanoïque, H₃PO₄, Ag⁺ sur Cl⁻ et I⁻, Fe²⁺ sur MnO₄⁻ (bilans et action de masse), Debye-Hückel, dérivées.

## Limites

- **Arrondi des constantes.** Comme l'original, le moteur arrondit les log K de la base à 3 chiffres significatifs : jusqu'à 0,05 sur un log K entre 10 et 100, et 0,5 au-delà de 100. `chiffresConstantes` change ce réglage. Les E° ne sont pas arrondis.
- **Pic de dérivée.** Les dérivées ne sont calculées qu'aux volumes du tracé. Le maximum de dpH/dV est donc sous-estimé si aucun point ne tombe sur l'équivalence ; sa position n'est connue qu'à un pas près. Augmenter le nombre de points resserre l'écart.
- Les échanges d'électrons portés par l'azote ou le carbone ne sont pas signalés quand le rédox est empêché.
- Les E° viennent de la base et ignorent les log K modifiés à la main, comme dans l'original.
- L'original n'a pas été exécuté : la comparaison porte sur ce que contiennent les 15 fichiers. Aucun n'utilise Debye-Hückel.
- Durées mesurées sur un Mac avec Node seulement ; rien n'a été mesuré sur la tablette.
