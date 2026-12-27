# Dozzzaqueux web — cadre technique

Règles et contrat communs aux modules du portage de Dozzzaqueux 3.51 (Jean-Marie Biansan, GPL v2 ou ultérieure). Présentation et liste des fichiers : `README.md`. Détails : `docs/MOTEUR.md` (calcul), `docs/FICHIERS.md` (expressions, fichiers, indicateurs), `docs/SPEC-INTERFACE.md` (interface). La spécification a été écrite avant le code : si elle diffère du comportement réel, les tests et ce fichier l’emportent.

## Règles

- Tout en français accentué (interface, docs, commentaires). Pas de caractère d’Unicode 11 ou plus, pas d’émoji porteur d’information.
- Scripts classiques (pas de module ES), chargés dans l’ordre des numéros, espace de noms `globalThis.Dozzz`. Aucune bibliothèque, aucune ressource Internet, aucun envoi. L’app s’ouvre aussi en `file://` : pas de `fetch`.
- Cible modeste : Galaxy Tab A de 2016, Android 8.1. Pas de syntaxe ou d’API trop neuve sans repli (`?.`, `??`, `:has`, `structuredClone`, `Array.at`, `gap` en flex…).
- `localStorage` est partagé par tout le site : préfixe `dozzzaqueux:`, petites tailles, essais protégés.
- Ne jamais inventer un résultat, une constante ou une source. Dire ce qui n’est pas vérifié. Un défaut de l’original se corrige et se note (fichier:ligne, avant, après).
- Le type `float` du Pascal d’origine est étendu (80 bits), celui de JavaScript est double : les seuils adaptés sont notés dans `MOTEUR.md`.
- Référence des tests : les 15 exemples contiennent les bornes d’échelle calculées par l’original ; des calculs indépendants les complètent.
- Fichiers générés, à ne pas modifier à la main : `js/moteur/10-donnees.js` et `js/moteur/exemples-embarques.js` (dossier `outils/`).

## Contrat entre les modules
```js
// État d'une simulation (JSON pur) — noms alignés sur le .doz
simulation = {
  options: { calculDerivees, debyeHuckel, empecherRedox, avertirRedox, pointDecimalExport,
             nombrePoints, pasAdaptatif, variationLogMax, limiteInferieurePas, diviseurDerivee, chiffresConstantes },
  becher:  { volume /* mL */, especes: [{ id, concentration /* mol/L */ }] },
  burette: { volume /* mL */, especes: [{ id, concentration }] },
  validation: { [idEspece]: true|false },           // espèces retenues à l'équilibre
  reactions: [{ equation, logK }],                   // constantes, éventuellement modifiées
  trace: { abscisse: 'V', ordonnees: [{ expression, legende, couleur /* TColor BGR entier */, taillePoint, epaisseur, style, joindre, echelle /* 'gauche'|'droite' */ }],
           echelles: { gaucheAuto, droiteAuto, horizontaleAuto, xmin, xmax, yminGauche, ymaxGauche, yminDroite, ymaxDroite } },
  conductivites: { [idIon]: valeur },                // facultatif : valeurs données par l'utilisateur
  presentation: { legende, legendeAPart, titre, labelX, labelYGauche, labelYDroite, uniteX, uniteYGauche, uniteYDroite,
                  grilleGauche, grilleDroite, cadre, graduations, couleurFond, couleurGrilleGauche, couleurGrilleDroite, couleurAxes, couleurGraduations }
}
Dozzz.especesPossibles(simulation) -> { solutes: [...], precipites: [...], retenuesParDefaut: {...} }
Dozzz.reactions(simulation)        -> [{ equation, logK, ... }]
Dozzz.preparerDosage(simulation)   -> { ok, erreurs, avertissements, ... }
Dozzz.calculerDosage(simulation, { surProgres, annule }) -> resultat           // synchrone
Dozzz.creerCalcul(simulation)      -> { avancer(msMax) -> {fini, progres}, resultat }  // par tranches, l'interface reste fluide
resultat = { ok, erreurs, avertissements, solutes: [{id, charge, conductivite, rayon}], precipites: [{id}],
             points: [{ V /* L ajoutés */, volumeTotal /* L */, solvant /* mol */, molesSolutes: [], molesPrecipites: [], gammas: [], logGammas: [], potentielsChimiques, derivees? }] }
Dozzz.variablesDisponibles(simulation, resultat) -> [{ nom, description, unite, famille }]
Dozzz.evaluerCourbe(simulation, resultat, expression) -> { ok, erreur, valeurs: [nombre|null] }  // null : non défini à ce point
Dozzz.lireDoz(texte) -> { ok, erreur, simulation, avertissements } ; Dozzz.ecrireDoz(simulation) -> texte
```
Un module qui enrichit ce contrat ajoute des champs sans renommer ceux-ci, et le documente dans `MOTEUR.md` ou `FICHIERS.md`, qui décrivent toutes les fonctions.

Unités : volumes des solutions et variable `V` des expressions en mL ; `points[].V` et `volumeTotal` en L.
