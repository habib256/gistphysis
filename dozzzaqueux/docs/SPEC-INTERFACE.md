# Dozzzaqueux web — spécification de l’interface

Portage tactile et en français de Dozzzaqueux 3.51 (Jean-Marie Biansan, GNU GPL v2 ou ultérieure).
Ce fichier complète `docs/CADRAGE.md`, qui l’emporte en cas de désaccord.

## 0. Conventions et limites de ce document

- Référence `1234` seule = ligne de `unit1.pas` ; ailleurs `fichier:ligne`. Sources : `/Users/gistair/src/dozzzaqueux-amont/src/dozzaqueux-3.51/` (lecture seule).
- **[Original]** : comportement lu dans le code. **[Web]** : ajout ou changement décidé ici. **[INCERTAIN]** : à vérifier avant de s’y fier.
- L’original **n’a pas été exécuté** : tout vient de la lecture des sources et de l’aide. Les fichiers `languages/*.po` n’ont pas été comparés aux libellés de `uchaines.pas` ; le code d’impression n’a été lu qu’en partie.
- Le moteur était en cours d’écriture en même temps que ce document. Les noms lus et les fonctions à demander sont au § 3.2 ; toutes passent par un seul fichier, `05-moteur.js`. Relire `docs/MOTEUR.md` et `docs/FICHIERS.md` dès qu’ils existent.
- Unités : `simulation.*.volume` et la variable `V` des expressions sont en **mL** ; `resultat.points[].V` et `volumeTotal` sont en **L**. Ne jamais mélanger les deux.
- Couleurs du fichier `.doz` : entier TColor **BGR** (rouge = `c & 255`, vert = `(c >> 8) & 255`, bleu = `(c >> 16) & 255`). Un entier négatif (couleur système) devient noir, ou blanc pour un fond.

## 1. Inventaire de l’original et sort dans la version web

P = porté, A = adapté, X = abandonné, N = nouveau.

### 1.1 Réactifs (onglets « bécher » et « burette »)

| Fonction | Sort | Version web |
|---|---|---|
| Volume initial / volume maximal à verser | P | Champ en mL ; valeur de départ 20 mL |
| Température affichée (298 K), non modifiable d’après l’aide | A | Texte fixe « 25 °C » : les constantes ne valent qu’à cette température |
| Tableau Supprimer, Identifiant, Concentration | A | Cartes ou lignes de 48 px, tout au doigt |
| Modifier une concentration en touchant sa case | P | Fiche « Quantité » (§ 7.3) |
| Quatre façons de donner la quantité (mol/L, mol, g, g/L) | P | Même ordre, mol/L par défaut |
| Tableaux par familles, tri par colonne | A | Filtres par famille et tri dans la recherche (§ 7.2) |
| Recherche par identifiant ou synonyme (unit26) | P | Champ unique, sans casse ni accents |
| Recherche par formule brute (unit4), 4 comparaisons | P | Mode « Par formule » |
| Colonnes conductivité, masse molaire | P | Dans la fiche de l’espèce |
| Vider, ×10, /10, Dilution (3 modes) | P | Menu « Modifier la solution » |
| Contrôle d’électroneutralité et neutralisation | P | § 7.5 |
| Onglet « gaz » (masqué) | X | Déjà caché dans l’original |
| Solutions courantes, formulaire « Composer un dosage » | N | § 5.2 |

### 1.2 Équilibre, calcul, résultats

| Fonction | Sort | Version web |
|---|---|---|
| Espèces à retenir, tout cocher / décocher | P | § 8.1 |
| « Formule brute ? » | A | Formule affichée dans chaque ligne |
| Réactions indépendantes, log K modifiable | P | § 8.2 |
| Progression, arrêt par Échap avec confirmation | A | Bouton « Arrêter » visible, et Échap (§ 9) |
| Tableau des résultats bruts, « NC » si non calculé | P | § 11 |
| Points : pas constant ou adaptatif | P | Panneau « Réglages du calcul » |
| Autoriser les réactions rédox | P | Invalide désormais l’étape « Espèces » (défaut D11) |
| Debye et Hückel, dérivées et leur diviseur | P | Idem, recalcul automatique |
| Chiffres significatifs (constantes, résultats) | P | 1 à 15, 3 par défaut |
| Export brut .csv / .txt | P | § 16 |
| Export et import .rw3 | X (1re version) | Le .csv remplit le même rôle ; l’export .rw3 d’origine écrit 0 au lieu de « non calculé » (D4) |

### 1.3 Courbes et graphique

| Fonction | Sort | Version web |
|---|---|---|
| Abscisse et ordonnées, éditeur d’expression | P | § 12 |
| Style, taille, couleur, joindre, épaisseur, échelle, légende | P | Fiche de la courbe |
| Échelles automatiques ou manuelles | P | Panneau « Échelles » |
| Grilles, graduations, cadre, titre, labels, unités, couleurs | P | Panneau « Présentation » |
| Choix des polices | X | Taille calculée selon l’écran ; non stockée dans le contrat |
| Légende sur le graphique, à part, curseurs de position | A | On la déplace au doigt ; flèches au clavier |
| Indicateur coloré, 27 indicateurs, bande déplaçable | P | § 13.6 |
| Point particulier | P | § 13.7 |
| Faisceau | P | § 14.2 |
| Superposition de simulations | P | § 14.3 |
| Courbe expérimentale .txt / .csv | P | § 14.4 |
| Export PNG | P | § 16 |
| Export JPEG | X | PNG et SVG sont plus nets pour des traits |
| Copier l’image | A | Si `navigator.clipboard.write` existe ; sinon bouton absent |
| Impression | X | Exporter puis imprimer depuis un document |
| **Réticule** et **zoom** | N | L’original n’en a pas (§ 13.3, 13.4) |
| Tableau de valeurs équivalent | N | § 13.8 |

### 1.4 Fichiers, options, aide

| Fonction | Sort | Version web |
|---|---|---|
| Nouvelle simulation, enregistrer, jouer un film .doz | P | § 10, § 14.1 |
| Enregistrement permis seulement à la dernière étape (10080) | A | Permis dès qu’il y a une espèce ; la partie manquante est complétée par les valeurs par défaut |
| 15 exemples en 5 dossiers | P | Embarqués, avec titre lisible |
| Répertoires, association des fichiers, langue | X | Sans objet dans un navigateur ; application en français |
| Temporisation du film | P | 1000 ms par défaut |
| Aide, licence, version de la base, à propos | A | Une boîte « Aide » et une boîte « À propos » |

## 2. Fichiers et partage du travail

| Lot | Fichiers |
|---|---|
| **A** | `index.html`, `css/dozzzaqueux.css`, `js/interface/00-outils.js`, `05-moteur.js`, `10-etat.js`, `20-especes.js`, `30-etapes.js`, `35-calcul.js`, `40-fichiers.js`, `90-app.js` |
| **B** | `css/graphique.css`, `js/interface/50-resultats.js`, `55-courbes.js`, `60-graphique.js`, `62-gestes.js`, `65-export.js`, `70-film.js`, `75-comparaisons.js` |

Chaque agent n’écrit que ses fichiers. `index.html` (lot A) charge dès le début les deux feuilles de style et tous les scripts des deux lots, dans cet ordre : `js/moteur/*`, `js/moteur/exemples-embarques.js`, puis `js/interface/*` par numéro.

Travail en parallèle : le lot B crée `tests/banc-graphique.html`, qui charge les fichiers du lot A s’ils existent et sinon un faux `ui` minimal écrit dans cette page. Le lot A, tant que B n’est pas là, affiche « Écran en construction » dans les panneaux non enregistrés. Aucun fichier factice ne reste dans la version livrée.

Syntaxe : ES2017 au plus. Interdits sans repli : `?.`, `??`, `Array.prototype.at`, `structuredClone`, `replaceAll`, `:has`, CSS imbriqué, `inset`, `aspect-ratio`, `gap` en flex (utiliser des marges ou la grille), `<dialog>`, `dvh`, `color-mix`.

## 3. API entre les deux lots

Tout est dans `globalThis.Dozzz.ui` (noté `ui`).

### 3.1 Outils (`00-outils.js`, lot A)

```js
ui.el(balise, attributs, enfants) -> Element
   // attributs : { classe, texte, on: { click: fn }, ...attributs HTML } ; jamais de HTML reçu en chaîne
ui.icone(nom) -> SVGElement              // dessins embarqués, aria-hidden
ui.lireNombre(texte) -> nombre | NaN     // « 0,01 », « 0.01 », « 1e-3 », « 1,5×10^-3 », espaces ignorées
ui.ecrireNombre(x, chiffres) -> texte    // virgule ; « NC » si null ou non fini ; ×10 et exposant si |x| < 1e-3 ou >= 1e5
ui.formule(id) -> DocumentFragment       // « SO4[2-] » avec indices et exposants ; texte lu = ui.nomParle(id)
ui.nomParle(id) -> texte                 // synonyme s’il existe, sinon identifiant
ui.couleurCss(tcolor) -> '#rrggbb' ; ui.couleurDoz('#rrggbb') -> entier BGR
ui.dialogue({ titre, corps, boutons: [{ texte, principal, danger, annuler, action }], large }) -> { fermer() }
   // action qui renvoie false : la boîte reste ouverte
ui.confirmer({ titre, texte, oui, non }) -> Promise<boolean>
ui.message(texte, { type: 'info'|'erreur', action: { texte, fn }, duree }) // bandeau bref, role=status ou alert
ui.annoncer(texte)                       // région aria-live polie, invisible
ui.telecharger(nom, blobOuTexte, typeMime)
ui.stockage.lire(cle) / ecrire(cle, valeur) -> bool / effacer(cle)   // préfixe « dozzzaqueux: », try/catch
```

### 3.2 Adaptateur du moteur (`05-moteur.js`, lot A)

Aucun autre fichier d’interface n’appelle `Dozzz.*` hors de `ui`. Les fonctions du contrat sont reprises telles quelles : `especesPossibles`, `reactions`, `preparerDosage`, `calculerDosage`, `creerCalcul`, `variablesDisponibles`, `evaluerCourbe`, `lireDoz`, `ecrireDoz`.

Le moteur a commencé à paraître pendant la rédaction. Noms **lus dans le code le 27/12/2026 à 10 h 31 UTC** (`00-base.js`, `20-especes.js`, `50-expressions.js`), encore susceptibles de changer :

| Besoin | Fonction existante | À savoir |
|---|---|---|
| Fiche, base entière | `Dozzz.espece(id)`, `Dozzz.catalogue().toutes` | Champs `id, synonyme, formule, famille, sousType, charge, conductivite, masseMolaire` ; `conductivite` vaut 0 si elle manque |
| Recherche par texte | `Dozzz.chercherEspeces(texte, { familles, limite })` | Sans alias, ni priorité à la casse exacte, ni sous-familles : le classement de § 7.2 est fait par `20-especes.js` (interface) |
| Recherche par formule | `Dozzz.chercherParFormuleBrute(formule, mode)` | Modes `'egal'`, `'inf'`, `'sup'`, `'parmi'` ; `null` si la formule est mal écrite |
| Électroneutralité | `Dozzz.electroneutralite(especes)`, `Dozzz.neutraliser(especes, ion)` | Rend `{ neutre, charge, propositions }` |
| Dilution | `Dozzz.diluer(solution, 'multiplier' / 'ajouter' / 'porter', valeur)` | Rend une nouvelle solution, ou `null` |
| Espèces possibles | `Dozzz.especesPossibles(simulation)` | Ajoute `toutes`, et `obligatoire` par espèce (cases verrouillées) |
| Expressions | `Dozzz.analyserExpression(texte, contexte)`, `contexteExpressions`, `fonctionsDisponibles()` | Rend `position` et `longueur` de l’erreur : la sélectionner dans le champ |
| Toutes les courbes et leurs échelles | `Dozzz.calculerCourbes(simulation, resultat, experience)` | Rend `abscisse, ordonnees, echelles` ; une grandeur constante y est une erreur, que l’interface traite selon § 13.1 |
| Nombres | `Dozzz.lireNombre` | `ui.lireNombre` s’appuie dessus et accepte en plus « ×10^ » |

**Encore à demander** (absents au même moment) :

| Besoin | Nom proposé dans `ui.moteur` | Si le moteur ne l’a pas |
|---|---|---|
| Équilibre à un volume donné | `calculerPoint(simulation, volumeMl) -> { ok, erreurs, point }` | Masquer « Point particulier » |
| Conductivité manquante | `definirConductivite(id, valeur)`, pour la session | Refuser `gamma` en nommant l’espèce |
| Sous-familles organiques (balise `Genre` de la base) | champ `genre` dans la fiche, si `sousType` ne le contient pas | Une seule famille « Organiques » |
| Indicateurs | `indicateurs() -> [{ nom, zones: [{ de, a, couleurAcide, couleurBase }] }]` | Masquer « Indicateur coloré » |
| Fichier expérimental | `lireExperience(texte, reglages) -> { ok, erreurs, points, noms }` | Le lot B l’écrit dans `75-comparaisons.js` |
| Exemples | `exemples() -> [{ fichier, dossier, texte }]` | Bloquant |
| Légende d’une courbe | champ `legende` dans chaque `trace.ordonnees[]` | Perte signalée à l’ouverture |
| Légende à part, diviseur des dérivées | `presentation.legendeAPart`, `options.diviseurDerivee` | Valeurs par défaut |

### 3.3 État (`10-etat.js`, lot A)

```js
ui.etat = {
  simulation,            // contrat du cadrage
  etape,                 // étape affichée : 'becher' | 'burette' | 'especes' | 'reactions'
                         //                  | 'resultats' | 'courbes' | 'graphique'
  etapeMax,              // étape la plus avancée accessible (index 0 à 6)
  especes,               // sortie de especesPossibles, ou null
  reactions,             // sortie de reactions, ou null
  resultat,              // sortie du calcul, ou null si absent ou périmé
  valeurs,               // { x: [], ordonnees: [[...], ...] } : évaluations alignées sur resultat.points
  constantesModifiees,   // { [equation]: logK } pour la session
  vue: { reticule, zoom, indicateur, legende: { x, y }, valeursVisibles },   // jamais dans le .doz
  comparaisons: { faisceau, superposees: [], experience },                   // jamais dans le .doz
  fichier: { nom, exemple }, modifie
}
ui.modifier(portee, fn)       // fn(simulation, etat) change l’état ; applique l’invalidation (§ 6.2) ; émet « change »
ui.sur(evenement, fn) -> fnRetirer
ui.emettre(evenement, detail)
```

Évènements : `change` `{ portee }`, `etape` `{ de, vers }`, `calcul` `{ etat: 'debut'|'progres'|'fini'|'annule'|'erreur', progres }`, `resultat`, `simulation` (remplacée en entier : fichier, exemple, nouvelle), `taille` (panneau redimensionné).

Règle : personne ne change `ui.etat.simulation` autrement que par `ui.modifier`.

### 3.4 Étapes, calcul, fichiers (lot A)

```js
ui.etapes.enregistrer(id, { titre, monter(conteneur), afficher(), masquer(), valider() })
   // monter : une seule fois ; valider -> true | false | Promise ; appelé par le bouton « Suivant »
ui.etapes.aller(id) -> Promise<boolean>  // recule librement ; avance en validant chaque étape traversée
ui.calcul.lancer() -> Promise<{ ok, annule, erreurs }>       // simulation courante, remplit etat.resultat
ui.calcul.executer(simulation, { titre }) -> Promise<{ ok, annule, erreurs, resultat }>  // copie, pour un faisceau
ui.calcul.arreter()
ui.fichiers.ouvrirTexte(texte, { nom, exemple }) -> { ok, avertissements }
ui.fichiers.enregistrer() ; ui.fichiers.ouvrirExemple(fichier)
ui.especes.choisir({ titre }) -> Promise<id | null>          // la recherche, réutilisable
```

### 3.5 Ce que le lot B fournit

```js
ui.etapes.enregistrer('resultats' | 'courbes' | 'graphique', {...})
ui.courbes.parDefaut(simulation)          // si aucune ordonnée : abscisse V, pH à gauche ; ne remplace rien
ui.courbes.evaluer() -> { ok, erreurs }   // remplit etat.valeurs depuis etat.resultat
ui.graphique.demander()                   // redessine à la prochaine image
ui.graphique.peindre(surface, modele, { largeur, hauteur, echelleTexte })
   // même code pour l’écran, le PNG et le SVG ; surface = SurfaceCanvas ou SurfaceSvg
ui.exporter.png() ; ui.exporter.svg() ; ui.exporter.csvResultats() ; ui.exporter.csvCourbes()
ui.film.jouer(simulation, { nom }) -> Promise<{ termine | interrompu }>
ui.comparaisons.vider()                   // appelé par le lot A quand la simulation est remplacée
```

## 4. Mise en page

### 4.1 Structure

```
#app (position fixe, remplit la fenêtre, aucun défilement de page)
  #barre     Menu | titre de la simulation | Réglages | Plein écran (si disponible)
  #etapes    les 7 étapes
  #panneau   contenu de l’étape, seul élément qui défile
  #pied      Retour | message d’état | action secondaire | Suivant
```

- Hauteur prise sur `html, body { height: 100% }` : l’app remplit exactement l’iframe. Ni `100vh` ni marge extérieure.
- Cible tactile : 44 × 44 px au moins, 8 px entre deux cibles d’effet contraire (Supprimer / Modifier).
- Texte courant de 16 px (pas de zoom automatique à la saisie), 13 px au moins pour les graduations.
- `touch-action: none` sur le canvas seulement ; `pan-y` sur le panneau ; `manipulation` ailleurs.
- Clavier virtuel ouvert : le champ actif défile dans la partie visible (`scrollIntoView({ block: 'center' })`) et le pied est masqué si la hauteur utile passe sous 300 px.

### 4.2 Par taille

| Fenêtre | Étapes | Panneau | Graphique |
|---|---|---|---|
| 1366×768 | 7 onglets avec nom complet | 2 colonnes : solution à gauche, recherche à droite | Canvas et colonne de droite de 300 px (lecture, légende, outils) |
| 1024×768 | 7 onglets, noms courts | 2 colonnes | Canvas et colonne de 260 px |
| 768×1024 | 7 onglets, noms courts sur 2 lignes | 1 colonne | Canvas en haut (60 % du panneau), lecture et légende dessous |
| 360×640 | Un bouton « 5/7 Résultats ▾ » qui ouvre la liste | 1 colonne, recherche en plein panneau | Canvas de 300 px de haut au moins, une ligne de lecture, outils dans « Outils » |
| 640×360 | Même bouton, placé dans `#barre` ; pied réduit à 44 px | 1 colonne | Canvas à gauche sur toute la hauteur, colonne de 180 px à droite |

Seuils CSS : deux colonnes si largeur ≥ 900 px ; étapes compactes si largeur < 700 px ; barre fusionnée si hauteur < 420 px. Hauteurs fixes : barre 48 px, étapes 48 px, pied 56 px. À l’étape « Graphique », le pied disparaît sous 420 px de haut : « Retour » passe par la liste des étapes.

Noms courts : Bécher, Burette, Espèces, Réactions, Résultats, Courbes, Graphique.

### 4.3 État des étapes

Chaque onglet montre son numéro, son nom et un état écrit : « fait » (coche), « en cours » (gras et souligné), « à refaire » (point d’exclamation et texte), « pas encore » (grisé, `aria-disabled="true"`). Toucher une étape grisée affiche « Terminez d’abord l’étape “Burette”. » L’original revenait à l’ancien onglet sans rien dire (13984).

## 5. Démarrage

### 5.1 Panneau d’accueil

Affiché au lancement sans lien direct, et par Menu > Nouvelle simulation.

1. **Ouvrir un exemple** : liste des 15 exemples (§ 10.2).
2. **Composer un dosage** : formulaire guidé (§ 5.2).
3. Lien discret **Choisir les espèces une par une** : étape « Bécher » vide, comme l’original.
4. Lien discret **Ouvrir un fichier .doz**.

S’il existe un travail enregistré : bandeau « Reprendre “<titre>”, enregistré le 27/12 à 10 h 30 » avec **Reprendre** et **Effacer**.

### 5.2 Composer un dosage [Web]

Un seul écran, deux blocs :

- « Dans le bécher (solution dosée) » : solution, concentration (mol/L), volume (mL) ;
- « Dans la burette (solution titrante) » : solution, concentration, volume maximal versé.

Valeurs proposées : acide chlorhydrique 0,01 mol/L et 20 mL ; hydroxyde de sodium 0,01 mol/L et 40 mL. Boutons : **Tracer le pH** (principal) et **Voir les étapes**.

« Tracer le pH » remplit la simulation, garde les espèces cochées par défaut et les constantes de la base, ajoute la courbe pH, calcule et ouvre le graphique. Un avertissement du moteur s’affiche mais n’arrête rien ; une erreur ouvre l’étape concernée. Le même bouton existe dans le pied de l’étape « Burette ».

Table `SOLUTIONS` de `20-especes.js`. Tous les identifiants ci-dessous ont été vérifiés dans `base.equ` (version 147) ; le nombre est le coefficient appliqué à la concentration apportée.

| Solution | Espèces |
|---|---|
| Acide chlorhydrique | H[+] 1, Cl[-] 1 |
| Acide nitrique | H[+] 1, NO3[-] 1 |
| Acide sulfurique | H[+] 2, SO4[2-] 1 |
| Acide éthanoïque (acétique) | Acide éthanoïque(aq) 1 |
| Acide méthanoïque | Acide méthanoïque(aq) 1 |
| Acide benzoïque | Acide benzoïque(aq) 1 |
| Acide phosphorique | H3PO4(aq) 1 |
| Hydroxyde de sodium (soude) | Na[+] 1, OH[-] 1 |
| Hydroxyde de potassium (potasse) | K[+] 1, OH[-] 1 |
| Ammoniac | NH3(aq) 1 |
| Hydrogénocarbonate de sodium | Na[+] 1, HCO3[-] 1 |
| Carbonate de sodium | Na[+] 2, CO3[2-] 1 |
| Chlorure de sodium | Na[+] 1, Cl[-] 1 |
| Chlorure de baryum | Ba[2+] 1, Cl[-] 2 |
| Nitrate d’argent | Ag[+] 1, NO3[-] 1 |
| Sulfate de sodium | Na[+] 2, SO4[2-] 1 |
| Sulfate de cuivre(II) | Cu[2+] 1, SO4[2-] 1 |
| Sulfate de fer(II) | Fe[2+] 1, SO4[2-] 1 |
| Permanganate de potassium | K[+] 1, MnO4[-] 1 |

- Une espèce présente deux fois dans la même solution est additionnée.
- Fer(II) et permanganate ensemble : proposer « Ce dosage est une oxydoréduction. Autoriser les réactions rédox ? » Le dosage de l’exemple exige aussi des ions H[+] dans la burette.
- Le diiode dissous n’existe pas sous le nom `I2(aq)` dans la base : pas de solution de diiode dans la liste.
- « Tracer le pH » n’a pas grand sens pour un dosage par précipitation. Si la burette contient Ag[+] ou Ba[2+], le bouton devient **Tracer** et propose pH ou conductivité `gamma`.

## 6. Parcours et invalidation

### 6.1 Avancer et reculer

- « Suivant » valide l’étape, puis ouvre la suivante. « Retour » n’efface rien.
- Revenir sans rien modifier laisse les étapes suivantes accessibles, comme l’original.
- Une modification rend « à refaire » les étapes qui en dépendent. Leurs choix (cases, constantes, courbes) sont conservés et réappliqués par identifiant ou par équation.
- Un ancien résultat n’est jamais montré comme valable : le graphique périmé est remplacé par « Le dosage a changé. » et le bouton **Recalculer**.

### 6.2 Table d’invalidation (`ui.modifier`)

| Portée | Exemples | Effacé | `etapeMax` devient |
|---|---|---|---|
| `becher` | volume, espèce, dilution | espèces possibles, réactions, résultat, comparaisons | bécher |
| `burette` | idem | idem | burette, ou bécher si celui-ci est lui-même à refaire (corrige D8) |
| `chimie` | autoriser le rédox | idem | burette |
| `validation` | cocher une espèce | réactions, résultat, comparaisons | espèces |
| `constantes` | modifier un log K | résultat, comparaisons | réactions |
| `calcul` | points, Debye et Hückel, dérivées | résultat ; si l’étape atteinte était ≥ résultats, recalcul automatique | réactions, puis rétabli |
| `trace` | courbe, expression, échelle | valeurs évaluées seulement | inchangé |
| `presentation` | titre, grille, couleurs | rien | inchangé |
| `vue` | zoom, réticule, indicateur | rien ; ne marque pas `modifie` | inchangé |

Effacer les comparaisons affiche « Le faisceau a été retiré, car le dosage a changé. », sauf les simulations superposées, qui sont des copies et restent.

### 6.3 Validation par étape

| Étape | Contrôles, dans l’ordre |
|---|---|
| Bécher | volume lisible et > 0 ; concentrations lisibles et ≥ 0 ; espèces à 0 retirées ; électroneutralité |
| Burette | mêmes contrôles ; au moins une espèce dans l’ensemble bécher et burette ; titre automatique si le titre n’a pas été écrit à la main |
| Espèces | aucun (espèces imposées toujours cochées) |
| Réactions | chaque log K lisible ; `preparerDosage` sans erreur ; puis calcul |
| Résultats | résultat présent |
| Courbes | au moins une ordonnée et une abscisse ; expressions valides ; conductivités connues si `gamma` |

Titre automatique : « Dosage de 50 mL de H[+] (0,01 mol/L), Cl[-] (0,01 mol/L) par 20 mL de OH[-] (0,05 mol/L), Na[+] (0,05 mol/L) » ; « d’eau pure » si la solution est vide.

## 7. Lot A — réactifs

### 7.1 Panneau d’une solution

De haut en bas : volume ; liste des espèces ; bouton **Ajouter une espèce** ; bouton **Solutions courantes** ; menu **Modifier la solution** (Diluer…, Concentrations × 10, Concentrations ÷ 10, Vider). Ligne d’état permanente : « Solution électriquement neutre » ou « Charge non équilibrée : il manque des charges négatives ».

Chaque ligne : formule, nom, concentration avec unité, bouton « Supprimer ». Toucher la ligne ouvre la fiche « Quantité ». Une suppression ou « Vider » affiche « Cl[-] supprimé » avec **Annuler** pendant 8 s ; pas de confirmation.

Rappel sous le volume : « Changer le volume ne change pas les concentrations. Pour ajouter de l’eau, utilisez “Diluer”. »

### 7.2 Recherche d’une espèce

La base compte **3 762 entrées** (3 761 identifiants : `As2O3(s)` y figure deux fois ; garder la première et le signaler dans MOTEUR.md). Seules 93 ont un synonyme, d’où la table d’alias ci-dessous.

Écran : champ de recherche, filtres, liste.

- **Index** construit une fois, au premier affichage : texte = identifiant, synonyme, formule brute et alias, passé par `normaliser` (minuscules, accents retirés, crochets, espaces et parenthèses retirés).
- **Résultats** après 150 ms sans frappe, dès le premier caractère. Classement : 1. identifiant exact, casse comprise ; 2. identifiant exact sans casse ; 3. début d’un mot ; 4. contenu ailleurs. À égalité : espèces courantes d’abord, puis identifiant le plus court, puis ordre alphabétique.
- `Co` (cobalt) et `CO` (carbone, oxygène) : la casse départage le classement, elle n’exclut rien.
- **Affichage** : 40 lignes, puis **Afficher la suite (n)**. Compteur annoncé : « 12 espèces trouvées ». Lignes de 48 px : formule, nom, famille.
- **Filtres** (une seule famille à la fois) : Courantes (par défaut, champ vide), Ions simples, Acides et bases, Complexes, Solides, Organiques, Toutes. Sous-familles organiques de l’original dans une seconde rangée quand « Organiques » est choisi. Une recherche tapée porte sur toute la base, quel que soit le filtre « Courantes ».
- **Tri** : pertinence, nom, masse molaire, conductivité.
- **Ajout** : toucher une ligne ouvre la fiche « Quantité ». Une espèce déjà présente porte la mention « déjà ajoutée » et ouvre sa quantité actuelle, au lieu du refus « Vous avez déjà entré ce réactif ! » (2320).
- **Rien trouvé** : « Aucune espèce ne correspond à “xyz”. Essayez la formule (par exemple SO4) ou un autre nom. »

Espèces courantes, dans cet ordre (toutes vérifiées dans la base) : H[+], OH[-], Na[+], K[+], Cl[-], NO3[-], SO4[2-], Ag[+], Ca[2+], Mg[2+], Ba[2+], Cu[2+], Zn[2+], Al[3+], Fe[2+], Fe[3+], Pb[2+], Mn[2+], NH4[+], NH3(aq), HCO3[-], CO3[2-], CO2(aq), H3PO4(aq), H2PO4[-], HPO4[2-], PO4[3-], Br[-], I[-], MnO4[-], Cr2O7[2-], S2O3[2-], Acide éthanoïque(aq), Ethanoate(aq), Acide méthanoïque(aq), Acide benzoïque(aq).

Alias (table `ALIAS`, ajout web) : ion oxonium et ion hydronium → H[+] ; hydroxyde, soude, potasse → OH[-] ; ion argent → Ag[+] ; ion ferreux → Fe[2+] ; ion ferrique → Fe[3+] ; ion permanganate → MnO4[-] ; ion dichromate → Cr2O7[2-] ; ion thiosulfate → S2O3[2-] ; ion chlorure, bromure, iodure → Cl[-], Br[-], I[-] ; ion carbonate, hydrogénocarbonate → CO3[2-], HCO3[-] ; vinaigre → Acide éthanoïque(aq). Un alias aide à trouver, il ne remplace jamais l’identifiant affiché.

**Par formule** : clavier de boutons (éléments les plus courants, chiffres, charges) et champ libre ; quatre choix : « exactement cette formule », « ces atomes, en nombre inférieur ou égal », « ces atomes, en nombre supérieur ou égal », « ces atomes, en nombre quelconque ». Ici la casse compte et les parenthèses sont refusées. Exemples affichés : BaSO4, Ag[+], CrO4[2-].

Performance : une frappe doit donner la liste en moins de 100 ms sur la tablette cible. Aucune requête réseau.

### 7.3 Fiche « Quantité »

Titre : « Quantité de <espèce> ». Quatre boutons radio : concentration molaire (mol/L), quantité de matière (mol), masse (g), concentration massique (g/L). Un champ. Conversion affichée en direct : « soit 0,0100 mol/L dans 50 mL ».

Conversions : c = n/V ; c = m/(M·V) ; c = Cm/M, avec V en litres. V est le volume du bécher, ou celui de la **burette entière** ; le rappeler dans la fiche. Masse molaire inconnue : les deux choix en grammes sont désactivés, avec la raison.

La fiche montre aussi formule brute, charge, masse molaire et conductivité (ou « non renseignée »).

### 7.4 Diluer

Trois choix, comme l’original (1801) : multiplier toutes les concentrations par un facteur ; ajouter un volume d’eau Ve : c devient c·V/(V+Ve) et V devient V+Ve ; porter le volume total à Vt : c devient c·V/Vt et V devient Vt. Valeur > 0. Si Vt < V : « Ce volume est plus petit que le volume actuel : les concentrations vont augmenter. Continuer ? »

### 7.5 Électroneutralité

Déséquilibre si |Σ z·c| > 10⁻⁶ × la plus petite concentration non nulle (6507). Boîte « La solution n’est pas électriquement neutre » :

1. **Corriger les espèces** (par défaut, ferme la boîte) ;
2. **Ajouter K[+]** ou **Ajouter Na[+]** s’il manque des charges positives, **Ajouter Cl[-]** s’il manque des charges négatives, avec la concentration calculée ;
3. **Continuer quand même**, suivi de « Les résultats ne sont pas garantis. »

Pas de boîte pendant un film ou à l’ouverture d’un exemple. Une explication courte : « Une solution contient toujours autant de charges positives que de charges négatives. »

## 8. Lot A — espèces et réactions

### 8.1 Espèces présentes

Deux listes : « En solution » et « Solides (précipités) ». H2O, H[+], OH[-] et les espèces introduites sont cochées et verrouillées, avec la mention « toujours présente ». Les autres sont cochées par défaut, sauf choix antérieur pour le même identifiant. Sans rédox, `H2(aq)` et `O2(aq)` sont exclues, comme l’original.

Boutons **Tout cocher**, **Tout décocher**, et un champ de filtre au-delà de 15 espèces. Conseil repliable : « Décochez une espèce si sa formation est trop lente pour être observée. »

### 8.2 Réactions et constantes

Tableau : équation, log K, bouton **Modifier**. Une valeur modifiée porte la mention « modifiée » et un bouton **Rétablir** (valeur de la base). Les valeurs modifiées sont gardées par équation pendant la session. Aucune réaction : « Aucune réaction possible : les espèces se mélangent sans réagir. » et l’étape reste franchissable.

Bouton principal du pied : **Calculer**.

### 8.3 Réglages du calcul (barre, bouton « Réglages »)

| Réglage | Valeurs | Défaut de l’original |
|---|---|---|
| Points | adaptatif (variation maximale du log, pas minimal en mL) ou constant (2 à 10 000 points) | adaptatif ; 0,5 ; 0,01 mL ; 100 points en mode constant |
| Autoriser les réactions rédox | oui / non | non |
| Tenir compte des activités (Debye et Hückel) | oui / non | non (13976) |
| Calculer les dérivées | oui / non ; diviseur 10 à 10 000 000 | non ; diviseur 1 000 000 |
| Chiffres significatifs | constantes, résultats : 1 à 15 | 3 et 3 |
| Export texte | séparateur « ; » ou espace ; virgule ou point | « ; » et virgule |
| Pause du film | 200 à 5000 ms | 1000 ms |

Autoriser le rédox affiche une fois : « Beaucoup de réactions rédox possibles en théorie sont trop lentes pour se produire. Vérifiez les espèces présentes. » avec la case « Ne plus afficher ». Le nombre de points d’un fichier est celui du fichier (corrige D7).

## 9. Lot A — calcul et arrêt

- `creerCalcul(simulation).avancer(12)` en boucle, avec un retour au navigateur entre deux tranches (`MessageChannel`, repli `setTimeout(0)`). Pas de Worker en première version.
- Au-delà de 300 ms : voile sur le panneau, barre de progression, pourcentage, nom de l’opération et bouton **Arrêter** (48 px). Échap fait la même chose. Progression annoncée par paliers de 25 %.
- « Arrêter » agit dans les 200 ms, sans confirmation : rien n’est perdu, l’élève revient à l’étape « Réactions » avec « Calcul arrêté. » L’original demandait confirmation (8991).
- Pour un faisceau, titre « Courbe 3 sur 5 » ; l’arrêt garde les courbes déjà terminées et le dit.
- Pendant le calcul, les étapes et le menu sont inactifs. Un seul calcul à la fois : un second appel à `executer` est refusé.
- Exception du moteur : « Le calcul a échoué. » et le détail technique dans une partie repliée. L’état précédent est conservé.
- Points non calculés (`null`) : le dire avec leur nombre, « 3 points sur 120 n’ont pas pu être calculés. »

## 10. Lot A — fichiers, exemples, reprise

### 10.1 Fichiers .doz

- **Ouvrir** : `<input type="file">` sans attribut `accept` restrictif (Android masque les extensions inconnues) ; contrôle de l’extension puis du contenu. Limite : 1 Mo. Dépôt par glisser accepté à la souris.
- Décodage : UTF-8 strict ; en cas d’échec, windows-1252.
- Succès : simulation remplacée, avertissements de `lireDoz` affichés ensemble, puis calcul et graphique directs. Le bouton **Jouer le film** (§ 14.1) apparaît dans le bandeau.
- Échec : la simulation en cours reste intacte.
- **Enregistrer** : nom proposé tiré du titre, sans accents ni signes interdits, 60 caractères au plus, extension `.doz`. Prévenir de ce que le format ne garde pas, s’il y en a : indicateur, position de la légende, faisceau, superposition, courbe expérimentale.
- Remplacer un travail modifié (nouveau, exemple, fichier) : « Votre dosage actuel sera remplacé. » **Enregistrer d’abord**, **Remplacer**, **Annuler**.

### 10.2 Exemples

Quinze fichiers, groupés sous des titres corrects : Acides et bases (7), Complexation (1), Hydroxydes amphotères (4), Précipitation (2), Oxydoréduction (1). Le nom de fichier reste **exact** (accents, espace de « …en_gardant _le_seul… » compris) ; seul le titre affiché est réécrit.

| Fichier | Titre affiché |
|---|---|
| acide_fort_par_soude | Acide fort par la soude |
| acide_fort_par_soude_comparaison_theorie | Acide fort par la soude : comparaison avec le calcul théorique |
| acide_ethanoique_par_soude_comparaison_henderson | Acide éthanoïque par la soude : comparaison avec la relation de Henderson |
| acide_chloroethanoique_par_soude_comparaison_henderson | Acide chloroéthanoïque par la soude : comparaison avec la relation de Henderson |
| H3PO4_par_soude | Acide phosphorique par la soude |
| H3PO4_par_soude_derivee_pH | Acide phosphorique par la soude : dérivée du pH |
| diagramme_predominance_acide_carbonique | Acide carbonique : diagramme de prédominance |
| Hg2_par_cyanure | Ions mercure(II) par les ions cyanure |
| dosage_Al3_par_soude | Ions aluminium par la soude |
| solubilite_aluminium3_en_fonction_du_ph | Solubilité de l’aluminium(III) selon le pH |
| solubilite_aluminium3_en_fonction_du_ph_en_gardant _le_seul_complexe_avec_4_OH | Solubilité de l’aluminium(III) selon le pH, avec le seul complexe à 4 OH |
| solubilite_zn2_en_fonction_du_ph | Solubilité du zinc(II) selon le pH |
| melange_chlorure_iodure_par_ion_argent | Chlorure et iodure par les ions argent |
| melange_chlorure_iodure_bromure_par_ion_argent | Chlorure, iodure et bromure par les ions argent |
| ions_ferreux_par_permanganate | Ions fer(II) par le permanganate |

### 10.3 Lien direct

`index.html#exemple=<nom>.doz`, avec ou sans dossier. Lecture par `decodeURIComponent` dans un try/catch, comparaison exacte puis sans casse. Exemple inconnu : panneau d’accueil et « L’exemple “abc.doz” n’existe pas. » Écouter `hashchange`. Option `&etape=courbes` pour ouvrir une autre étape que le graphique. Un exemple ouvert par lien n’écrase pas le travail enregistré tant que rien n’est modifié ; le bandeau « Reprendre » reste proposé.

### 10.4 Sauvegarde locale

Clé `travail` : `{ version: 1, date, doz, etape, constantesModifiees, vue, nom }`, où `doz` est le texte de `ecrireDoz`. Les résultats ne sont pas gardés : ils sont recalculés. Écriture 1 s après la dernière modification, et sur `visibilitychange` et `pagehide`. Taille limitée à 100 ko ; au-delà ou en cas d’échec, un seul message : « Sauvegarde automatique impossible sur cet appareil. Enregistrez votre fichier. »

Clé `reglages` : préférences de § 8.3 qui ne sont pas dans le .doz, et « Ne plus afficher ». Une sauvegarde illisible est ignorée sans bloquer le démarrage. Aucune donnée ne quitte l’appareil.

## 11. Lot B — résultats

- Tableau : volume versé (mL), concentration de chaque soluté (mol/L), quantité de chaque précipité (mol), puis activités et dérivées si demandées. En-tête et première colonne figés (`position: sticky`). « NC » expliqué en légende.
- Solutés et précipités absents du début à la fin : regroupés sous « Afficher aussi les espèces négligeables ».
- Au-delà de 200 points, créer les lignes par blocs de 100 au défilement.
- Au téléphone : choix d’une à trois colonnes par une liste de cases, trois premières par défaut.
- Boutons : **Choisir les courbes** (principal), **Exporter le tableau**.

## 12. Lot B — choix des courbes

### 12.1 Écran

Bloc « Abscisse » : V par défaut, bouton **Changer**. Bloc « Courbes » : une carte par ordonnée avec échantillon du trait et du point, expression, légende, échelle ; actions **Modifier**, **Supprimer** (avec Annuler). Raccourcis d’ajout : **pH**, **Conductivité**, **Concentration…**, **Quantité de solide…** (seulement s’il y a un précipité), **Potentiel…** (seulement s’il y a un couple rédox), **Autre expression…**.

Nouvelle courbe : échelle gauche, disque, taille 2, épaisseur 1, légende = expression (9818). [Web] Elle est **jointe** par défaut, et `gamma` ou une concentration va à droite quand pH occupe déjà la gauche.

Couleurs par défaut [Web], assez contrastées sur blanc, à la place de la série d’origine qui contient du jaune, du vert vif et du cyan : #0000FF, #C00000, #007A00, #A04A00, #A000A0, #006D77, #000080, #5A5A5A, #000000, puis reprise. Les couleurs d’un fichier ne sont pas modifiées ; un trait de contraste inférieur à 3:1 avec le fond reçoit un liseré sombre de 1 px.

### 12.2 Fiche d’une courbe

Expression, légende, échelle (gauche / droite), couleur (12 pastilles nommées et choix libre), point (disque, croix ×, cercle, croix +), taille 1 à 20, joindre, épaisseur 1 à 20. Aperçu immédiat.

### 12.3 Éditeur d’expression

- Champ de texte, puis deux listes à toucher : « Grandeurs » (depuis `variablesDisponibles`, groupées par famille, avec filtre) et « Opérations et fonctions ». Toucher insère au curseur ; une fonction place le curseur entre les parenthèses.
- Noms explicites affichés et enregistrés : `pH`, `pOH`, `V`, `V0`, `Vtotal`, `gamma`, `[X]`, `p[X]`, `a(X)`, `pa(X)`, `N(X)`, `pN(X)`, `E(X/Y)`, `ECS`, `ESM`, et les dérivées `dpH_dV`, `dpOH_dV`, `d[X]_dV`, `dp[X]_dV`, `da(X)_dV`, `dpa(X)_dV`, `dN(X)_dV`, `dpN(X)_dV`.
- `ECS` : le code de l’original vaut 0,2444 V (`parsexpr.inc:195`), mais sa liste d’aide annonce 0,246 V. Afficher la valeur réellement utilisée par le moteur.
- Fonctions : + − * / ^ ; log10, ln, exp, sqrt, sqr, abs, power, min, max ; sous « Plus de fonctions » : cos, sin, tan, cotan, arctan, cosh, sinh, trunc, heav, sign, inf, infe, sup, supe, naninf, nansup, nanin, nanout.
- Contrôle 300 ms après la frappe : « Expression correcte. De 2,0 à 11,9. » ou l’erreur du moteur. **Valider** inactif tant que l’expression est fausse. La virgule sépare les arguments : un nombre s’écrit avec un point, le rappeler.
- Expression devenue impossible (espèce décochée) : la courbe reste dans la liste, marquée « inutilisable : l’espèce AgI(s) n’est plus présente », et n’est pas tracée. L’original la supprimait en décalant mal les réglages (D5).

### 12.4 Conductivité manquante

`gamma` exige la conductivité de tous les ions présents ; 1 656 espèces chargées de la base n’en ont pas ou portent la valeur 0, qui compte comme absente (cas de Ce[4+]). Boîte listant les ions concernés, une valeur par ion, unité 0,1 mS·m²·mol⁻¹. L’original propose 40 : **ne pas préremplir**, car ce n’est pas une donnée ; afficher « valeur à chercher dans une table ». Valeurs gardées pour la session. Annuler retire `gamma`, sans boucle.

## 13. Lot B — graphique

### 13.1 Tracé

- Surface double (`peindre` sur canvas ou SVG). Densité : `min(devicePixelRatio, 2)`.
- Graduations comme `monbitmap.pas:179` : avec d l’étendue et p = ⌊log10(d/4)⌋, pas de 1, 2 ou 5 × 10^p selon que d ≤ 8·10^p, d ≤ 20·10^p ou au-delà ; sous-graduations au 1/5, 1/4 et 1/5 du pas. Moins de 40 px entre deux nombres : n’en écrire qu’un sur deux.
- Échelle automatique : minimum et maximum des valeurs non nulles, étendus à la sous-graduation. Aucune courbe à gauche : axe gauche 0 à 10 masqué. Courbe constante (étendue ≤ 10⁻¹⁰ du maximum) : l’original refuse de tracer ; [Web] élargir à ± 5 % (ou ± 1 si la valeur est 0) et écrire « valeur constante ».
- Échelle manuelle : bornes échangées si elles sont inversées, refus si elles sont égales.
- Axes titrés « V (mL) », « pH » ; une seule courbe sur un axe : sa légende sert de titre d’axe. Le titre automatique disparaît quand une deuxième courbe arrive (corrige D9) ; un titre écrit à la main reste.
- Axe droit : graduations et titre à droite, grille droite désactivable.
- Un `null` coupe la ligne : jamais de trait par-dessus un trou, jamais de zéro à la place.
- Chaque courbe porte son **numéro** dans une pastille blanche cerclée, à son extrémité droite visible, repris dans la légende : la couleur n’est jamais le seul repère.
- Au-delà de 2 000 points visibles, réduire par colonne de pixels en gardant minimum et maximum.

### 13.2 Légende

« Sur le graphique », « à part » (défaut) ou masquée. Texte = légende de la courbe, partout (corrige D6). Sur le graphique : rectangle déplaçable au doigt, borné au cadre, position `{ x, y }` de 0 à 1 (défaut 1, 1 : en haut à droite, comme l’original) ; au clavier, flèches de 2 %. À part : liste de cases qui masquent ou montrent une courbe sans la supprimer.

### 13.3 Réticule [Web]

- Un doigt posé ou glissé, ou la souris : ligne verticale et lecture des valeurs. La ligne est décalée de 0 px : c’est la **lecture** qui s’affiche hors du doigt (colonne ou ligne sous le graphique), avec un cercle sur chaque courbe.
- Il se place sur le **point calculé** le plus proche, jamais sur une valeur interpolée. Abscisse V : point le plus proche en x. Autre abscisse, qui peut revenir en arrière : point le plus proche à l’écran, en x et y.
- Lecture : « V = 10,0 mL ; 1. pH = 7,00 ; 2. gamma = 0,105 S/m », 3 chiffres significatifs au moins et ceux du réglage au plus ; deux décimales pour un pH.
- Il reste en place quand le doigt se lève. Boutons **Point précédent** et **Point suivant** ; bouton **Calculer à ce volume** qui ouvre le point particulier.
- La pente entre points dépend du pas : près d’un saut de pH, la lecture affiche « points espacés de 0,2 mL ici » si l’écart dépasse 2 % de l’abscisse visible.

### 13.4 Zoom et déplacement [Web]

- Deux doigts : zoom centré entre les doigts, en x et y ensemble ; écartement presque horizontal ou vertical (angle < 25°) : un seul axe. Deux doigts qui glissent : déplacement.
- Souris : molette, et Maj + glisser pour déplacer. Boutons +, −, **Tout voir**. Double toucher : tout voir.
- Les deux axes verticaux gardent leur correspondance. Zoom de 1 à 200, vue bornée à l’étendue de départ.
- Le deuxième doigt posé annule le réticule en cours ; il ne revient qu’après le lever des deux doigts. `pointercancel` et `lostpointercapture` nettoient l’état.
- Le zoom ne change pas les échelles enregistrées ; bouton **Garder cette vue** pour les fixer en manuel.

### 13.5 Outils

Colonne ou menu « Outils » : Échelles, Présentation (titre, labels et unités des trois axes, grilles, graduations, cadre, couleurs), Légende, Indicateur coloré, Point particulier, Faisceau, Superposer, Courbe expérimentale, Tableau de valeurs, Exporter, Film.

### 13.6 Indicateur coloré

- Liste des 27 indicateurs : « Hélianthine, zone de virage 3,1 à 4,4 » (nom et zones fournis par le moteur, non recopiés ici), et « Aucun ».
- Bande selon le pH si le pH est sur un axe vertical ; selon le volume si l’abscisse est V. Si les deux sont possibles, choix proposé. Sinon : « L’indicateur demande le pH sur un axe, ou V en abscisse. »
- Largeur 5 % de l’axe, centrée à 50 % au départ, déplaçable au doigt ; poignée de 44 px. Une prise sur la bande déplace la bande, pas le réticule.
- Couleur calculée comme l’original (837) : α = 1/(1+10^(−(pH−centre)/demi-zone)), interpolation en teinte, saturation et valeur.
- Écrit à côté : « teinte acide », « zone de virage », « teinte basique », avec traits aux limites. Lecture du réticule : « Indicateur : teinte basique ». Mention : « Couleurs approchées. »
- Couleur « incolore » : hachures claires et le mot « incolore ».

### 13.7 Point particulier

Panneau : volume versé (départ Vmax/2 ou volume du réticule), glissière, boutons ± 1 %, 0,1 %, 0,01 % et 0,001 % de Vmax. Équilibre recalculé exactement à ce volume, 200 ms après le dernier changement. Affiche : volume total, pH et pOH, concentrations, activités, quantités des solides (« absent », « traces »), grandeurs tracées. Volume borné entre 0 et Vmax. Échec : « L’équilibre n’a pas été trouvé pour ce volume. » Le point est marqué sur le graphique. [Web] Faisceau et superposition restent possibles.

### 13.8 Tableau de valeurs

Bouton **Tableau de valeurs** à côté du graphique, lié au canvas par `aria-describedby`. Colonnes : abscisse puis chaque courbe tracée, numéro et légende en en-tête, avec les points du graphique visible. La ligne du réticule est surlignée et marquée « lecture ». Phrase de résumé au-dessus, faite seulement de valeurs calculées : « 120 points. pH : de 2,00 à 11,85. Variation la plus forte du pH entre 9,9 et 10,1 mL. » Ne pas écrire « équivalence » : l’application ne la détermine pas.

## 14. Lot B — film et comparaisons

### 14.1 Film de la simulation

Deux temps :

1. **Les étapes** [Original] : chaque écran s’affiche avec sa phrase, pendant la pause réglée : « Choix des réactifs du bécher », « Choix des réactifs de la burette », « Espèces présentes à l’équilibre », « Constantes de réaction », « Résultats bruts », « Grandeurs à tracer ».
2. **La courbe** [Web] : le tracé avance avec le volume versé ; volume, pH et indicateur suivent.

Commandes toujours visibles : **Pause / Lecture**, **Recommencer**, **Passer à la courbe**, **Quitter**, et une glissière de volume pour le second temps. Durée du tracé : 10 s, vitesses 0,5, 1 et 2. Calcul fait avant le départ. Pendant le film, les champs sont en lecture seule. Quitter laisse la simulation complète, au graphique. Avec `prefers-reduced-motion` : pas d’animation, des boutons **Étape suivante** et la glissière.

### 14.2 Faisceau de courbes

- Paramètre : volume du bécher, volume maximal de la burette, concentration d’une espèce du bécher, d’une espèce de la burette, log K d’une réaction. Les espèces de la burette modifient bien la burette (corrige D1).
- Suite : arithmétique (première valeur, pas ≠ 0) ou géométrique (première valeur, raison > 0 et ≠ 1). Nombre de courbes : 2 à 10 [Web] ; l’original n’a pas de maximum lu. Liste des valeurs affichée avant le calcul. Volumes > 0, concentrations ≥ 0.
- Changer la concentration d’un ion rompt l’électroneutralité : le signaler et proposer, coché par défaut, « Ajuster aussi <ion de charge opposée> » [Web] quand un seul ion spectateur le permet.
- Chaque courbe : dégradé de la couleur d’origine vers le gris argent, **et** étiquette de valeur à son extrémité. Lecture du réticule pour toutes les courbes.
- Volume maximal variable : étendre l’axe à la plus grande valeur.
- **Retirer le faisceau** rend l’état initial. La simulation de départ n’est jamais modifiée : on travaille sur des copies.

### 14.3 Superposition

Chaque dosage tracé depuis l’ouverture est gardé en mémoire (10 au plus, le plus ancien partant ; perdu à la fermeture). Liste à cases, le plus récent d’abord : titre, abscisse, ordonnées, heure. Échelles = réunion. Trait pointillé et préfixe « A1 », « A2 » pour les courbes superposées. Abscisses différentes : refuser avec « Ces dosages n’ont pas la même abscisse (V et pH). » Faisceau et superposition ne vont pas ensemble : proposer de retirer le premier.

### 14.4 Courbe expérimentale

- Fichier .txt ou .csv, 1 Mo au plus. Aperçu des premières lignes, puis réglages devinés et modifiables : première ligne de données (2 par défaut), séparateur (« ; », tabulation, espaces), virgule ou point décimal, colonne d’abscisse (1), unité attendue (mL pour V).
- Pour chaque autre colonne : nom, échelle, point, taille, couleur, joindre (non par défaut), « Ne pas représenter ».
- Erreur : « Ligne 12, colonne 2 : “abc” n’est pas un nombre. » Dix erreurs affichées au plus, avec le total. Une case vide est un trou.
- Case « Recalculer les échelles ». Bouton **Retirer**. Mention permanente dans la légende : « mesures ».
- Saisie directe d’un petit tableau (V ; pH), 30 lignes au plus [Web] : utile en TP, sans fichier.

## 15. Messages

Forme : ce qui se passe, puis quoi faire. Erreur de champ : texte sous le champ, `aria-invalid`, focus sur le premier champ fautif. Jamais de boîte pour une simple faute de frappe.

| Cas | Texte |
|---|---|
| Nombre illisible | « “0,0.1” n’est pas un nombre. Exemple : 0,01 ou 1e-3. » |
| Valeur ≤ 0 | « La valeur doit être plus grande que 0. » |
| Aucune espèce | « Ajoutez au moins une espèce dans le bécher ou dans la burette. » |
| Conductivité absente | « La conductivité de <ion> n’est pas dans la base. » |
| Aucune courbe | « Choisissez au moins une courbe à tracer. » |
| Expression fausse | « Cette expression n’est pas correcte : » puis le détail du moteur |
| Fichier étranger | « Ce fichier n’est pas un dosage Dozzzaqueux (.doz). » |
| Fichier incomplet | « Fichier ancien ou incomplet. Valeurs par défaut utilisées pour : … » |
| Espèce inconnue de la base | « L’espèce <id> du fichier n’existe pas dans la base. Elle a été retirée ; le résultat sera différent. » |
| Calcul impossible | « Le calcul n’a pas abouti. Vérifiez les espèces présentes et les constantes. » |
| Résultat périmé | « Le dosage a changé. Recalculez pour mettre la courbe à jour. » |

## 16. Exports

| Export | Contenu |
|---|---|
| PNG | 1600 × 1000 par défaut, 800 × 500 ou 2400 × 1500 ; fond opaque ; titre, légende, numéros ; sans réticule sauf case cochée. Échec de mémoire : proposer la petite taille |
| SVG | Mêmes éléments en vecteurs, texte en police générique, aucune ressource externe, `<title>` et `<desc>` |
| CSV des résultats | Deux lignes d’en-tête comme l’original (noms, puis unités), « NC » pour une valeur non calculée |
| CSV des courbes | Abscisse et courbes tracées, comparaisons comprises |

CSV en UTF-8 avec BOM, fins de ligne CRLF, séparateur et virgule selon les réglages. Un texte qui commence par =, +, − ou @ est précédé d’une apostrophe. Le lot B vérifie que « , » n’est jamais à la fois séparateur et virgule décimale. L’export suit la vue zoomée seulement si la case « Vue actuelle » est cochée. Si le téléchargement est bloqué dans l’iframe, afficher l’image avec « Appuyez longuement pour l’enregistrer ».

## 17. Clavier et accessibilité

| Touche | Effet |
|---|---|
| Tab, Maj + Tab | Ordre visuel ; `#panneau` est le premier arrêt après les étapes |
| Entrée | Valide la fiche ou la boîte |
| Échap | Arrête un calcul, sinon ferme la boîte, sinon retire le réticule |
| ← → sur les étapes | Change d’onglet (`role="tablist"`) |
| Graphique : ← → | Réticule d’un point ; avec Maj, de dix ; Début et Fin aux extrémités |
| Graphique : + − 0 | Zoom avant, arrière, tout voir |
| Ctrl + O, Ctrl + S | Ouvrir, enregistrer |

- Contraste : 4,5:1 pour le texte, 3:1 pour les contours et icônes. Contour de focus de 3 px, visible partout.
- Boîtes : `role="dialog"`, `aria-modal`, focus enfermé, retour au bouton d’origine.
- Canvas : `role="img"`, `tabindex="0"`, nom = titre et courbes. La lecture du réticule est annoncée 400 ms après l’arrêt.
- Formules : texte lu avec nom et charge, par exemple « ion sulfate, SO4, charge 2 moins ».
- Tout état porté par une couleur a aussi un mot ou une forme. Aucun émoji.
- Lisible à 200 % de taille de texte, sans contenu coupé.

## 18. Vocabulaire

| À écrire | Au lieu de |
|---|---|
| espèce, identifiant, formule, benzène, aminoacides, bécher | « espéce », « indentifiant », « fomule », « Benzéne », « Amminoacides », « bêcher » |
| dosage (titrage), solution dosée, solution titrante | réactif du bécher, réactif de la burette (dans l’aide seulement) |
| quantité de matière (mol) | « Nbe de moles » |
| conductivité (S/m) | « gamma » seul ; garder `gamma` dans les expressions |
| précipité (solide) | minéral |
| Oxydoréduction (rédox) | « redox », « rédox. » sans explication |
| volume versé | volume ajouté |

Nombres : virgule décimale et espace avant l’unité. Exception : les expressions, avec un point. L’application vise le lycée ; aucune promesse de niveau collège dans les textes.

## 19. Défauts de l’original à ne pas reproduire

| N° | Lieu | Défaut lu | Version web |
|---|---|---|---|
| D1 | 15199-15200, 16495 | Faisceau sur une espèce de la burette : écrit dans le tableau du bécher | Copie de la simulation, bonne solution modifiée |
| D2 | 9341, 9351, 9558, 9568 | Test « solide absent » d’un potentiel rédox avec un indice de précipité au lieu de soluté | À corriger par le moteur ; le signaler à CALCUL |
| D3 | 15106, 15123 | `faut_superposer` lu sans être initialisé | Sans objet |
| D4 | 1051-1053 | .rw3 : « non calculé » devient 0 | Export abandonné, « NC » en CSV |
| D5 | 9098-9114 | Ordonnée invalide retirée : échelles et légendes ne semblent pas décalées avec le reste | Courbe gardée et marquée, un objet par courbe |
| D6 | 18291, 18750 | Légende personnelle ignorée dans certains affichages | Même texte partout |
| D7 | 7482 et 11123 | Nombre de points lu dans une boîte, pas dans le fichier | Valeur du fichier |
| D8 | 1731, 1754 | Agir sur la burette revalide un bécher à refaire | `etapeMax` = le plus petit des deux |
| D9 | 9193-9196 | Titre d’axe d’une courbe unique conservé avec plusieurs courbes | Recalculé |
| D10 | libellés | Fautes et accents manquants | § 18 |
| D11 | option rédox | Changer l’option ne périme rien ; l’aide demande de revalider la burette | Invalidation `chimie` |

## 20. Scénarios d’acceptation

Sauf mention contraire, à 1024×768 en tactile émulé, et sans aucune requête réseau hors des fichiers de l’app. « Réf. » : valeur tirée du fichier d’exemple ou d’un calcul de stœchiométrie.

**Démarrage et fichiers (lot A)**

1. Ouverture en `http://` puis en `file://` : accueil affiché, console sans erreur.
2. Accueil > Composer un dosage > Tracer le pH : une courbe en 2 touchers, sans rien saisir. Saut de pH vers 20 mL (réf. : 20 mL × 0,01 / 0,01).
3. Accueil > Ouvrir un exemple > Acide fort par la soude : courbe en 3 touchers.
4. `#exemple=acide_fort_par_soude.doz` : graphique ouvert directement.
5. `#exemple=` avec le nom encodé du fichier qui contient une espace : ouvert.
6. `#exemple=inconnu.doz` puis `#exemple=%E0%A4%A` : message, accueil, pas d’exception.
7. Les 15 exemples s’ouvrent, se calculent et se tracent sans erreur.
8. Exemple enregistré puis rouvert : `simulation` identique champ par champ.
9. Fichier texte quelconque renommé .doz : message, simulation en cours intacte.
10. Modifier, recharger la page, Reprendre : mêmes espèces, constantes, courbes et étape.
11. `localStorage` qui lève une exception : l’app fonctionne, un seul message.
12. Lien vers un exemple avec un travail enregistré : le travail est toujours là après rechargement sans modification.

**Réactifs et parcours (lot A)**

13. Chercher « ethanoique » : `Acide éthanoïque(aq)` visible sans défiler. « acetique » le trouve aussi.
14. Chercher « SO4[2-] » : cette espèce en première ligne. « soude » : OH[-] proposé.
15. Recherche par formule exacte BaSO4 : au moins une réponse ; « baso4 » : erreur de casse expliquée.
16. Quantité : 0,5 mmol saisie « 5e-4 mol » dans 50 mL donne 0,01 mol/L.
17. « 0,01 » et « 0.01 » donnent la même simulation. « 0 », « -1 » et « abc » sont refusés, chacun avec son message.
18. H[+] seul à 0,01 mol/L puis Suivant : boîte d’électroneutralité. Ajouter Cl[-] : 0,01 mol/L ajouté.
19. Ajouter 50 mL d’eau à 50 mL à 0,01 mol/L : 100 mL à 0,005 mol/L.
20. Depuis le graphique, retour au bécher et Suivant sans modification : graphique toujours accessible, sans recalcul.
21. Même parcours en changeant une concentration : étapes suivantes « à refaire », ancien graphique masqué, espèces décochées toujours décochées.
22. Modifier un log K, revenir au bécher, changer le volume, avancer : valeur modifiée conservée et signalée. Rétablir : valeur de la base.
23. Toucher une étape grisée : message, pas de changement.
24. Autoriser le rédox à l’étape « Graphique » : l’étape « Espèces » est à refaire.
25. Calcul de 10 000 points : progression visible, « Arrêter » agit en moins de 200 ms, l’app reste utilisable et un nouveau calcul aboutit.

**Graphique (lot B)**

26. `acide_fort_par_soude.doz` : pH initial 2,00 ; échelles automatiques gauche 2,000 à 11,854, droite 0,1053305 à 0,4259600 S/m, à 0,1 % près (réf. : valeurs du fichier) ; saut de pH vers 10 mL (réf. : 50 × 0,01 / 0,05).
27. `H3PO4_par_soude.doz` : sauts de pH vers 10 et 20 mL (réf. : stœchiométrie).
28. `ions_ferreux_par_permanganate.doz` : variation du potentiel vers 10 mL (réf. : 0,5 mmol / 5 / 0,01 mol/L).
29. Réticule au doigt : les valeurs lues sont exactement celles d’un point du tableau de valeurs.
30. Exemple avec le pH en abscisse : le réticule suit la courbe, y compris si le pH revient en arrière.
31. Pincement : zoom ; double toucher : vue entière. Pincer puis lever un doigt ne laisse pas de réticule parasite.
32. Un glissement vertical commencé hors du canvas fait défiler le panneau ; sur le canvas, il ne fait défiler ni l’app ni la page qui la contient.
33. Déplacer la légende dans les quatre coins : jamais hors du cadre.
34. Indicateur : bande déplacée au doigt, texte de teinte cohérent avec le pH lu de part et d’autre de la zone de virage.
35. Valeurs `null` : ligne coupée, « NC » au tableau et au CSV, jamais 0.
36. Courbe constante : tracée, avec « valeur constante ».
37. `gamma` avec un ion sans conductivité (I3[-]) : boîte ; Annuler retire la courbe sans boucle.
38. Expression `pH+` : refusée, bouton Valider inactif. `-log10([H[+]])` : acceptée.
39. Décocher un solide utilisé par une courbe : courbe marquée inutilisable, les autres gardent couleur, échelle et légende.
40. Faisceau sur la concentration de OH[-] dans la **burette**, 3 valeurs : trois sauts à des volumes différents ; bécher inchangé ; Retirer rend la courbe de départ.
41. Superposer deux dosages d’abscisse V : échelles réunies, préfixe A1 lisible. Avec une abscisse pH : refus expliqué.
42. Fichier expérimental avec « ; » et virgule, puis avec espaces et point : mêmes points. Ligne fautive : numéro de ligne exact.
43. Point particulier à 10 mL : mêmes valeurs qu’un point calculé au même volume, à 10⁻⁶ près en relatif.
44. Film : pause, reprise, glissière, Quitter à chaque étape ; l’état final est celui du fichier.
45. PNG et SVG ouverts hors de l’app : mêmes courbes, titre, légende, numéros ; SVG sans référence externe.
46. CSV ouvert dans un tableur français : colonnes et nombres reconnus.

**Affichage et accessibilité (les deux lots)**

47. À 1366×768, 1024×768, 768×1024, 640×360 et 360×640 : aucun défilement de page, aucun débordement horizontal, bouton principal visible à chaque étape (au graphique, sous 420 px de haut : bouton des étapes visible).
48. À ces cinq tailles, toute cible interactive mesure au moins 44 × 44 px.
49. Rotation de 768×1024 à 1024×768 : étape, saisie en cours, zoom et réticule conservés.
50. Scénario 2 entièrement au clavier, focus toujours visible.
51. En niveaux de gris, les courbes de l’exemple « Chlorure, iodure et bromure » restent identifiables par leur numéro.
52. `prefers-reduced-motion` : aucun mouvement automatique dans le film.
53. Aucun caractère d’Unicode 11 ou plus dans les fichiers de l’interface.

Ce que ces scénarios ne prouvent pas : le comportement sur une vraie Galaxy Tab A sous Android 8.1 (vitesse, clavier virtuel, téléchargement dans l’iframe) et l’accord numérique avec l’original exécuté.

## 21. Ordre de construction conseillé

1. **Lot A** : outils, adaptateur, état, coquille, calcul, exemples et lien direct ; puis réactifs et recherche ; puis reprise locale et finitions.
2. **Lot B** : `peindre` et graphique avec un résultat enregistré, réticule et zoom ; puis choix des courbes, résultats, exports ; puis indicateur, point particulier, film, comparaisons.
3. **Premier assemblage** dès que les scénarios 3, 4 et 26 passent. Les comparaisons (§ 14.2 à 14.4) viennent en dernier : leur absence n’empêche pas d’utiliser l’app.
