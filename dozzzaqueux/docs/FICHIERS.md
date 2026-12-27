# Expressions, fichiers, indicateurs et exemples

Portage de Dozzzaqueux 3.51 (Jean-Marie Biansan, GPL v2 ou ultérieure). Les numéros de ligne renvoient aux sources Pascal de la version 3.51.

| Fichier | Contenu | Sources |
|---|---|---|
| js/moteur/50-expressions.js | analyse et évaluation des expressions, variables, échelles | unitcalculateurfonction.pas, symbolic.pas, parsexpr.inc, symbexpr.inc, teval.inc, unit6.pas, unit1.pas 1128-1360 et 9200-9660 |
| js/moteur/60-doz.js | .doz, CSV, Regressi, mesures, faisceau | unit1.pas 918-1064, 10076-10337, 10355-10608, 11027-11583, 13571-13925, 15135-15215 ; unit19.pas |
| js/moteur/70-indicateurs.js | 27 indicateurs colorés | unit1.pas 767-892, 6211-6272, 18161-18261 ; indic_ph.xml |
| js/moteur/exemples-embarques.js | les 15 exemples (généré) | Exemples/ |

Générateurs : "node outils/embarquer-exemples.js <sources>" et "node outils/embarquer-indicateurs.js <indic_ph.xml>".

## 1. Fonctions pour l'interface

Demandes de SPEC-INTERFACE.md, § 3.2 :

- **Dozzz.exemples()** → [{ fichier, dossier, texte }], triés par dossier puis fichier. Texte à passer à lireDoz.
- **Dozzz.indicateurs()** → [{ nom, zones: [{ de, a, couleurAcide, couleurBase, acideIncolore, baseIncolore }], libelle, nomOrigine }]. Couleurs CSS « #rrggbb » (et non TColor). Deux zones pour le rouge de crésol et le bleu de thymol.
- **Dozzz.lireExperience(texte, reglages)** → { ok, erreurs, points, noms, premiereLigne, separateur, colonneAbscisse, nombreColonnes, apercu, avertissements }. Réglages facultatifs, devinés sinon : nomFichier, premiereLigne et colonneAbscisse (à partir de 1), separateur. L'abscisse est toujours remise en première colonne, dans points et dans noms. Case vide ou NAN : null. Virgule et point décimaux acceptés. Dix erreurs au plus, puis le total. Lit aussi les .rw3. importerExperience est un autre nom de la même fonction.
- **trace.ordonnees[].legende** et **presentation.legendeAPart** : lus et réécrits. Légende absente du fichier : elle vaut l'expression.
- **options.diviseurDerivee** : lu et réécrit (1000000 par défaut).
- **calculerCourbes** : une grandeur constante n'est plus une erreur. L'échelle automatique est élargie de 5 % de la valeur de chaque côté, ou de 1 si elle vaut 0 ; echelles.abscisseConstante, gaucheConstante ou droiteConstante vaut true. Une courbe sans aucune valeur définie donne un avertissement. Deux bornes manuelles égales restent une erreur.

Autres fonctions :

- Dozzz.analyserExpression(texte, contexte) → { ok, erreur, position, longueur, variables, interne, explicite }. position compte à partir de 0 ; le message donne le rang à partir de 1.
- Dozzz.contexteExpressions(simulation, resultat), Dozzz.fonctionsDisponibles(), Dozzz.variablesDisponibles(simulation, resultat).
- Dozzz.evaluerCourbe(simulation, resultat, expression) → { ok, erreur, position, longueur, valeurs, avertissements }.
- Dozzz.calculerCourbes(simulation, resultat, experience) → { ok, erreurs, avertissements, abscisse, ordonnees, echelles }. experience : { points, echelles: ['gauche'|'droite'], masquees, recalculerEchelles }.
- Dozzz.lireDoz(texte) → { ok, erreur, simulation, avertissements } ; simulation vaut null si le fichier est refusé. Dozzz.decoderTexte(octets) accepte UTF-8, UTF-16 et Windows-1252.
- Dozzz.ecrireDoz(simulation, { nombrePointsCalcules, fidele }) → texte. nombrePointsCalcules : resultat.points.length - 1 (l'original compte les intervalles).
- Dozzz.simulationVide(), couleurVersCss(tcolor), cssVersCouleur(css), COULEURS_COURBES, nombrePascal(x).
- Dozzz.exporterCsvCourbes, exporterCsvResultats (simulation, resultat, { separateur, pointDecimal }) → { ok, erreur, texte }.
- Dozzz.exporterRw3Courbes, exporterRw3Resultats (simulation, resultat) → { ok, erreur, texte, avertissements }. Enregistrer les octets de Dozzz.encoderWindows1252(texte), pas le texte.
- Dozzz.parametresFaisceau(simulation), valeursFaisceau(parametre, { type: 'arithmetique'|'geometrique', premiere, pas, nombre }), varianteFaisceau(simulation, parametre, valeur).
- Dozzz.couleurIndicateur(indicateur, pH), etatIndicateur(indicateur, pH), bandeIndicateurPH(indicateur, pHmin, pHmax, nombre), bandeIndicateurVolume(indicateur, volumes, pH).

## 2. Expressions

Ni eval ni Function. Opérateurs + - * / ^ ; ^ est associatif à droite et passe avant le signe moins : -2^2 = -4. Séparateur décimal : le point. Fonctions sans distinction de majuscules, variables avec. Constantes : PI, ECS = 0,2444 V, ESM = 0,6513 V.

Fonctions à un argument : abs sign heav zero trunc ceil floor cos sin tan cotan sqr sqrt exp ln log log10 log2 lnxp1 inv arcsin arccos arctan sinh cosh tanh arcsinh arccosh arctanh. À deux arguments : arctan2 step power hypot logn arg min max inf infe sup supe naninf nansup nanin nanout.

Une valeur non définie (log 0, division par 0, solide absent…) vaut null pour ce point.

| Variable | Autre écriture | Sens | Unité |
|---|---|---|---|
| V | | volume versé | mL |
| V0 | | volume initial du bécher | mL |
| Vtotal | | V + V0 | mL |
| pH, pOH | | −log de l'activité de H⁺, de OH⁻ | |
| [X] | c1 | concentration du soluté X | mol/L |
| N(X) | n1 | quantité du solide X | mol |
| p[X], pN(X) | pc1, pn1 | −log de la concentration, de la quantité | |
| a(X), pa(X) | a1, pa1 | activité, −log de l'activité ; égale à la concentration sans Debye-Hückel | |
| gamma | | conductivité : Σ c·λ·abs(z)·0,1 | S/m |
| dpH_dV, dpOH_dV | | dérivées | 1/L |
| d[X]_dV, dN(X)_dV | dc1_dV, dn1_dV | dérivées de la concentration, de la quantité | mol/L², mol/L |
| da(X)_dV | da1_dV | dérivée de l'activité | 1/L |
| dp[X]_dV, dpN(X)_dV, dpa(X)_dV | dpc1_dV, dpn1_dV, dpa1_dV | dérivées des cologarithmes | 1/L |
| E(réducteur/oxydant) | Po1 | potentiel rédox par rapport à l'ESH | V |

Les dérivées sont **par litre versé**, alors que V est en mL. Elles demandent options.calculDerivees. a et pa ne sont proposées qu'avec Debye-Hückel, mais se lisent toujours. Les numéros suivent l'ordre de resultat.solutes, resultat.precipites et resultat.couplesRedox.

Conductivité : une espèce chargée de conductivité inconnue compte pour 0, avec un avertissement qui la nomme (l'original demande la valeur). simulation.conductivites = { id: valeur } remplace celle de la base.

## 3. Fichier .doz

- Aller-retour lireDoz puis ecrireDoz(…, { fidele: true }) : **identique caractère par caractère pour les 15 exemples**. Chaque nombre garde le texte lu tant que sa valeur n'a pas changé (17 chiffres significatifs parfois).
- Écriture normale : ajoute les balises de la 3.51 absentes des anciens fichiers (Calcul derivees, Debye Huckel, Legende, Legende a part presente). Rien n'est perdu.
- Fichier refusé : vide, d'un autre genre, tronqué, nombre ou booléen illisible, liste incohérente, partie manquante. Le message donne la ligne.
- Nombre points calcul : en pas adaptatif, le fichier contient le nombre d'intervalles obtenu. options.nombrePoints repart alors de 100 comme dans l'original ; la valeur du fichier est dans simulation.doz.nombrePointsCalcules.
- Complément : si besoin seulement, deux lignes « Complément Dozzzaqueux web » gardent le nombre de points demandé, les conductivites saisies et simulation.indicateur. D'après sa source, le lecteur de la 3.51 ignore les lignes inconnues.
- Le format ne contient ni faisceau, ni superposition, ni mesures.

## 4. Écarts volontaires

- CSV brut : une valeur non définie est écrite NAN, comme dans le CSV des courbes.
- « .5 » et « 2^-3 » sont acceptés ; « 2 3 » et « 3! » sont refusés.
- Noms d'indicateurs accentués ; « p-Dimethylaminobenzene (jaune de methyle) » devient « Jaune de méthyle (p-diméthylaminoazobenzène) ». nomOrigine garde le texte du fichier.
- Une espèce du fichier inconnue de la base, cochée ou non, donne un avertissement, sans refus. Un seul exemple est concerné : H3PO4_par_soude.doz, avec Na2P2O7[2-] décochée (la base a NaP2O7[3-]).
- p[X] et pa(X) passent par le logarithme donné par le moteur quand la quantité est trop petite pour un nombre à virgule.
- Import : lignes vides ignorées, séparateur et première ligne devinés, tabulation acceptée.

## 5. Défauts de l'original

| Lieu | Défaut | Ici |
|---|---|---|
| unit1.pas 9341, 9351, 9558, 9568, 16721, 16731, 16937, 16947 | Potentiel rédox : la présence d'un solide est lue à la colonne nombre_precipites_0 + i. Les solides sont à nombre_solutes_0 + i (voir 9427). Le test porte donc souvent sur un soluté. **Confirmé par lecture.** | Quantité du solide lui-même |
| unit1.pas 7361, 7366 avec 6922 | Rédox empêché : O2(aq) est exclu, indexof rend −1 et le tableau est lu hors limites pour E° | Constantes prises dans la base |
| unit1.pas 15199, 16495 | Faisceau sur une concentration de la burette : la valeur est écrite dans la grille du bécher | Écrite dans la burette |
| unit1.pas 13646-13664 | CSV brut : valeur non définie écrite « 0 » sans séparateur ; colonnes de dérivées décalées sans Debye-Hückel | Une colonne par titre |
| unit1.pas 13883 et suivantes | Regressi brut : « 0 » sans espace finale, collé au nombre suivant | Espace ajoutée ; 0 gardé, avec avertissement |
| unit1.pas 8974, 10134, 11123, 7483 | Nombre de points demandé perdu à l'enregistrement | Gardé dans le complément |
| unit1.pas 1348 | Mesures masquées : indice de ligne au lieu de l'indice de colonne | Bon indice |
| uchaines.pas 604, parsexpr.inc 195 | ECS annoncé à 0,246 V, calculé avec 0,2444 V | 0,2444 V, écrit ainsi (l’exemple fer/permanganate a été enregistré avec 0,246 V, voir § 6) |
| parsexpr.inc | Caractère inconnu ignoré sans message ; factorielle lue mais jamais calculée | Message avec position |
| teval.inc 700, 708 | arccosh protégé pour x négatif seulement, arctanh pour x > 1 seulement | null hors du domaine |
| unit1.pas 837 (donne_couleur) | Écart de teinte égal à 220 : mauvaise formule | Corrigé ; aucun des 27 indicateurs n'est dans ce cas |

## 6. Vérifications

Tests : tests/fichiers-expressions.js, fichiers-doz.js, fichiers-indicateurs.js, fichiers-exemples.js (option --detail).

Les 15 exemples sont calculés par le vrai moteur et leurs bornes comparées à celles que la 3.51 a écrites dans les fichiers : 37 axes. Le test accepte 1 % de l'étendue ; l'écart mesuré est inférieur à 10⁻⁸ pour 36 axes.

**ions_ferreux_par_permanganate.doz.** E − ECS va ici de 0,29947 à 1,09954 V, contre 0,29794 à 1,09773 V dans le fichier (1,5 et 1,8 mV d'écart). Démontré : le fichier a été écrit avec ECS = 0,246 V et des E° calculés à 298 K sur des données à 298,15 K. Avec ces deux hypothèses, ses bornes sont retrouvées à 10⁻¹² près (tests/calcul-regressions.js).

**Non vérifié** : ouverture par Dozzzaqueux 3.51 d'un .doz écrit ici ; ouverture d'un .rw3 par Regressi ; couleurs et zones de virage comparées à une autre source ; exécution dans un navigateur ou sur tablette ; bornes de droite ou de gauche des trois exemples de comparaison à échelle manuelle, sans valeur de référence.
