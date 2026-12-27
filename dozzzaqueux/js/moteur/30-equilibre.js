/* Dozzzaqueux web — réactions indépendantes et équilibre en solution aqueuse avec précipités.
 * Portage de pivotgauss.pas, unitgaussjordan.pas et gibbs.pas (minimisation de l'enthalpie libre
 * par la méthode de Newton sur les multiplicateurs de Lagrange, un par loi de conservation).
 *
 * Écritures : g = mu0/(RT ln10) ; l'activité du solvant et des solides vaut 1.
 */
(function (racine) {
  'use strict';
  var Dozzz = racine.Dozzz;
  var C = Dozzz.CONSTANTES, LN10 = Math.LN10;
  // Raccourcis locaux : nettement plus rapides quand « Math » est cherché dans l'espace global.
  var abs = Math.abs, max = Math.max, min = Math.min, ln = Math.log, exp = Math.exp, round = Math.round, racineCarree = Math.sqrt;
  var FRACMAX = 1e-10;                       // unitgaussjordan.pas:451
  var RESIDU_MAX = 1e-13;                    // unit1.pas:20176-20177
  var ITERATIONS_MAX = 300;                  // unit1.pas:20174
  // L'original calcule sur 80 bits, JavaScript sur 64 : quand le résidu stagne sous 1e-10 sans
  // atteindre 1e-13, l'équilibre est accepté après quelques itérations de plus.
  var RESIDU_PLANCHER = 1e-10, ITERATIONS_PLANCHER = 8;
  var LN_NEGLIGEABLE = Math.log(1e-20);      // unit1.pas:20175
  var PAUSE = 4;                             // itérations entre deux occasions de rendre la main
  var ECART_LOGK = 1e-6;                     // écart toléré entre constante demandée et constante utilisée

  // ------------------------------------------------ système linéaire (pivotgauss.pas)

  /** Résout a.x = b par le pivot de Gauss avec mise à l'échelle des lignes ; la dernière colonne
   *  de a (n lignes, n+1 colonnes) est le second membre ; a est modifiée. null si singulier. */
  Dozzz.resoudreLineaire = function (a, n) {
    var echelle = new Float64Array(n), i, j, k;
    for (i = 0; i < n; i++) {
      for (j = 0; j < n; j++) echelle[i] = max(echelle[i], abs(a[i][j]));
      if (!(echelle[i] > 0)) return null;
    }
    for (i = 0; i < n; i++) {
      var p = i;
      for (j = i + 1; j < n; j++) {
        if (abs(a[j][i] / echelle[j]) > abs(a[p][i] / echelle[p])) p = j;
      }
      if (!(abs(a[p][i] / echelle[p]) > 1e-20)) return null;     // pivotgauss.pas:26
      if (p !== i) {
        var l = a[i]; a[i] = a[p]; a[p] = l;
        var e = echelle[i]; echelle[i] = echelle[p]; echelle[p] = e;
      }
      for (j = i + 1; j < n; j++) {
        var m = a[j][i] / a[i][i];
        if (m === 0) continue;
        for (k = i; k <= n; k++) a[j][k] -= m * a[i][k];
      }
    }
    var x = new Float64Array(n);
    for (i = n - 1; i >= 0; i--) {
      var s = a[i][n];
      for (k = i + 1; k < n; k++) s -= a[i][k] * x[k];
      x[i] = s / a[i][i];
    }
    return x;
  };

  // ------------------------------------- réactions indépendantes (unitgaussjordan.pas)

  function estEntier(x) { return abs(x - round(x)) < FRACMAX; }

  function nettoyer(a) {
    a.forEach(function (l) { for (var j = 0; j < l.length; j++) if (estEntier(l[j])) l[j] = round(l[j]) || 0; });
  }

  /** Pivot non nul à partir de (i, i) : même colonne, puis même ligne, puis ailleurs (483-516). */
  function chercherPivot(a, i, colonnes) {
    var j, k;
    if (a[i][i] !== 0) return [i, i];
    for (j = i + 1; j < a.length; j++) if (a[j][i] !== 0) return [j, i];
    for (k = i + 1; k < colonnes; k++) if (a[i][k] !== 0) return [i, k];
    for (k = i + 1; k < colonnes; k++) for (j = i + 1; j < a.length; j++) if (a[j][k] !== 0) return [j, k];
    return null;
  }

  function echangerColonnes(a, i, k) {
    if (i === k) return;
    a.forEach(function (l) { var t = l[i]; l[i] = l[k]; l[k] = t; });
  }

  /** Réduction de Gauss-Jordan sur les « colonnes » premières colonnes (478-541).
   *  Rend { rang, places, facteur } ; places[c] = numéro d'origine de la colonne c. */
  function reduire(a, colonnes) {
    var places = [], rang = 0, facteur = 1, i, j, k;
    for (k = 0; k < colonnes; k++) places.push(k);
    var entiers = a.every(function (l) { return l.slice(0, colonnes).every(estEntier); });
    for (i = 0; i < min(colonnes, a.length); i++) {
      nettoyer(a);
      var p = chercherPivot(a, i, colonnes);
      if (!p) break;
      var l = a[i]; a[i] = a[p[0]]; a[p[0]] = l;
      echangerColonnes(a, i, p[1]);
      var t = places[i]; places[i] = places[p[1]]; places[p[1]] = t;
      var pivot = a[i][i];
      if (entiers && abs(pivot) > 1) facteur *= abs(pivot);
      for (k = 0; k < a[i].length; k++) a[i][k] /= pivot;
      for (j = 0; j < a.length; j++) {
        var m = a[j][i];
        if (j === i || m === 0) continue;
        for (k = 0; k < a[j].length; k++) a[j][k] -= m * a[i][k];
      }
      rang++;
    }
    nettoyer(a);
    return { rang: rang, places: places, facteur: round(facteur) };
  }

  /** Plus petit multiplicateur (au plus « facteur ») qui rend les nombres entiers, sinon 1. */
  function multiplicateur(nombres, facteur) {
    for (var k = 1; k <= min(facteur, 10000); k++) {
      if (nombres.every(function (x) { return estEntier(k * x); })) return k;
    }
    return 1;
  }

  function arrondi(x) { return estEntier(x) ? round(x) || 0 : x; }

  /** Réactions et lois de conservation indépendantes (DetermineReactions, 434-722).
   *  matrice[atome][espece]. Rend :
   *   conservation[i][espece] : lois de conservation réduites ;
   *   reactions[r][espece]    : coefficients, positifs pour les produits ;
   *   ordre                   : ordre des espèces dans l'écriture des équations. */
  Dozzz.determinerReactions = function (matrice, nombreEspeces) {
    var a = matrice.map(function (l) { return Array.prototype.slice.call(l); });
    var r = reduire(a, nombreEspeces), reactions = [], c, j;
    for (c = r.rang; c < nombreEspeces; c++) {
      var colonne = [];
      for (j = 0; j < r.rang; j++) colonne.push(a[j][c]);
      if (colonne.every(function (x) { return x === 0; })) continue;       // espèce inerte (551)
      var k = multiplicateur(colonne, r.facteur), coefs = new Array(nombreEspeces).fill(0);
      for (j = 0; j < r.rang; j++) coefs[r.places[j]] = arrondi(-colonne[j] * k);
      coefs[r.places[c]] = k;
      reactions.push(coefs);
    }
    var conservation = a.slice(0, r.rang).map(function (l) {
      var m = multiplicateur(l, r.facteur), ligne = new Array(nombreEspeces).fill(0);
      for (var e = 0; e < nombreEspeces; e++) ligne[r.places[e]] = arrondi(m * l[e]);
      return ligne;
    });
    return { rang: r.rang, reactions: reactions, conservation: conservation, ordre: r.places };
  };

  /** Écriture d'une réaction : « H2O = H[+] + OH[-] » (580-612). */
  Dozzz.ecrireReaction = function (coefs, noms, ordre) {
    var gauche = [], droite = [];
    ordre.forEach(function (e) {
      if (coefs[e] === 0) return;
      var n = abs(coefs[e]);
      (coefs[e] < 0 ? gauche : droite).push((n === 1 ? '' : Dozzz.texteNombre(n) + ' ') + noms[e]);
    });
    return gauche.join(' + ') + ' = ' + droite.join(' + ');
  };

  /** log K d'une réaction à partir des potentiels réduits (712). */
  Dozzz.logKReaction = function (coefs, potentiels) {
    var s = 0;
    for (var e = 0; e < coefs.length; e++) s -= coefs[e] * potentiels[e];
    return s;
  };

  /** Potentiels réduits compatibles avec des log K donnés (DetermineMu0, 725-835).
   *  determinerReactions donne à chaque réaction une espèce qui n'est que dans elle : cette espèce
   *  porte la constante, les autres reçoivent 0, et aucune erreur d'arrondi ne s'accumule. Pour des
   *  réactions quelconques, élimination avec le plus grand pivot. null si les constantes demandées
   *  ne sont pas rendues à 1e-6 près. */
  Dozzz.determinerPotentiels = function (reactions, logK, nombreEspeces) {
    var g = new Array(nombreEspeces).fill(0), propres = especesPropres(reactions, nombreEspeces);
    if (propres) reactions.forEach(function (r, i) { g[propres[i]] = -logK[i] / r[propres[i]]; });
    else eliminer(reactions, logK, g);
    var fidele = reactions.every(function (r, i) { return abs(Dozzz.logKReaction(r, g) - logK[i]) <= ECART_LOGK; });
    return fidele ? g : null;
  };

  /** Pour chaque réaction, une espèce absente de toutes les autres ; null si l'une n'en a pas. */
  function especesPropres(reactions, nombreEspeces) {
    var emplois = new Array(nombreEspeces).fill(0), propres = [];
    reactions.forEach(function (r) { r.forEach(function (x, e) { if (x !== 0) emplois[e]++; }); });
    for (var i = 0; i < reactions.length; i++) {
      var e = nombreEspeces - 1;
      while (e >= 0 && !(reactions[i][e] !== 0 && emplois[e] === 1)) e--;
      if (e < 0) return null;
      propres.push(e);
    }
    return propres;
  }

  /** Une solution de somme(coef * g) = -log K, par Gauss-Jordan avec le plus grand pivot. */
  function eliminer(reactions, logK, g) {
    var a = reactions.map(function (r, i) { return r.concat(-logK[i]); }), colonnes = g.length, pivots = [];
    for (var i = 0; i < a.length; i++) {
      var grand = 1e-9, l = -1, c = -1;
      for (var j = i; j < a.length; j++) for (var k = 0; k < colonnes; k++) if (abs(a[j][k]) > grand) { grand = abs(a[j][k]); l = j; c = k; }
      if (l < 0) break;
      var t = a[i]; a[i] = a[l]; a[l] = t;
      pivots.push(c);
      for (j = 0; j < a.length; j++) if (j !== i && a[j][c] !== 0) soustraire(a[j], a[i], a[j][c] / a[i][c], c);
    }
    pivots.forEach(function (p, rang) { g[p] = a[rang][colonnes] / a[rang][p]; });
  }

  /** ligne -= m * pivot, avec un zéro exact dans la colonne c. */
  function soustraire(ligne, pivot, m, c) {
    for (var k = 0; k < ligne.length; k++) ligne[k] -= m * pivot[k];
    ligne[c] = 0;
  }

  // ------------------------------------------------------------------ Debye-Hückel

  /** Force ionique en mol/L (gibbs.pas:1123). */
  function forceIonique(moles, charges, volume) {
    var s = 0;
    for (var j = 0; j < moles.length; j++) s += 0.5 * charges[j] * charges[j] * moles[j] / volume;
    return s;
  }

  /** ln(gamma) d'un ion, loi de Debye-Hückel étendue (gibbs.pas:1131) ; rayon en nm. */
  function lnGamma(charge, rayon, force) {
    if (charge === 0 || !(force > 0)) return 0;
    var r = racineCarree(force);
    return -LN10 * C.A_DEBYE * charge * charge * r / (1 + C.B_DEBYE * rayon * r);
  }
  Dozzz.lnGamma = lnGamma;
  Dozzz.forceIonique = forceIonique;

  // ------------------------------------------ minimisation à phases fixées (gibbs.pas:816-1359)
  //
  // Les inconnues sont les ln(n) : en rédox, certaines quantités (1e-400 mol) sont trop petites pour
  // un nombre de JavaScript. Chaque loi de conservation est rapportée à son plus grand terme, et les
  // lois sont écrites sur les espèces les plus abondantes : une loi qui ne porte que sur des traces
  // garde ainsi toute sa précision.

  /** Structures creuses d'un système : réactions sans les zéros, bases déjà rencontrées. */
  function compiler(s) {
    if (s.bases) return;
    s.termes = s.reactions.map(function (c, r) {
      var indices = [], coefs = [];
      for (var j = 0; j < s.ns; j++) if (c[1 + j] !== 0) { indices.push(j); coefs.push(c[1 + j]); }
      return { indices: indices, coefs: coefs, lnK: LN10 * s.logK[r] };
    });
    s.bases = {};
  }

  /** Colonnes de la base : solvant, solides, puis solutés par quantité décroissante, en ne gardant
   *  que les colonnes indépendantes. */
  function colonnesDeBase(s, lnN) {
    var solutes = [], ordre = [0], j, k, i;
    for (j = 0; j < s.ns; j++) solutes.push(j);
    solutes.sort(function (a, b) { return lnN[b] - lnN[a] || a - b; });
    for (j = 0; j < s.np; j++) ordre.push(1 + s.ns + j);
    for (j = 0; j < s.ns; j++) ordre.push(1 + solutes[j]);
    var reduites = [], pivots = [];
    for (i = 0; i < ordre.length && pivots.length < s.rang; i++) {
      var c = s.conservation.map(function (l) { return l[ordre[i]]; });
      for (k = 0; k < reduites.length; k++) {
        var m = c[reduites[k].ligne];
        if (m !== 0) for (j = 0; j < c.length; j++) c[j] -= m * reduites[k].colonne[j];
        c[reduites[k].ligne] = 0;
      }
      var p = 0;
      for (j = 1; j < c.length; j++) if (abs(c[j]) > abs(c[p])) p = j;
      if (abs(c[p]) < 1e-9) continue;
      var pivot = c[p];
      reduites.push({ ligne: p, colonne: c.map(function (x) { return x / pivot; }) });
      pivots.push(ordre[i]);
    }
    return pivots;
  }

  /** Lois de conservation écrites sur une base : la loi k contient 1 fois l'espèce pivots[k] et
   *  aucune autre espèce de la base. Rangement creux, par soluté. */
  function construireBase(s, pivots) {
    var a = s.conservation.map(function (l) { return Array.prototype.slice.call(l); }), k, j, i;
    for (k = 0; k < pivots.length; k++) {
      var c = pivots[k], p = k;
      for (j = k + 1; j < a.length; j++) if (abs(a[j][c]) > abs(a[p][c])) p = j;
      var t = a[k]; a[k] = a[p]; a[p] = t;
      var d = a[k][c];
      for (i = 0; i < a[k].length; i++) a[k][i] /= d;
      for (j = 0; j < a.length; j++) if (j !== k && a[j][c] !== 0) soustraire(a[j], a[k], a[j][c], c);
      nettoyer(a);
    }
    var debut = [0], lois = [], coefs = [];
    for (j = 0; j < s.ns; j++) {
      for (k = 0; k < a.length; k++) if (abs(a[k][1 + j]) > 1e-9) { lois.push(k); coefs.push(a[k][1 + j]); }
      debut.push(lois.length);
    }
    var memeSigne = a.map(function (l) {
      var plus = l.some(function (x) { return x > 1e-9; }), moins = l.some(function (x) { return x < -1e-9; });
      return !(plus && moins);
    });
    return { lignes: a, memeSigne: memeSigne, pivots: pivots, debut: Int32Array.from(debut), lois: Int32Array.from(lois), coefs: Float64Array.from(coefs) };
  }

  /** La base convient tant qu'aucune espèce ne dépasse de beaucoup le soluté pivot d'une de ses lois. */
  function baseConvient(s, b, lnN) {
    for (var j = 0; j < s.ns; j++) {
      for (var t = b.debut[j]; t < b.debut[j + 1]; t++) {
        var p = b.pivots[b.lois[t]] - 1;
        if (p >= 0 && p < s.ns && lnN[j] > lnN[p] + 1) return false;
      }
    }
    return true;
  }

  /** Total de chaque loi ; une différence réduite à l'erreur d'arrondi vaut exactement zéro. */
  function totauxDe(b, initial) {
    return b.lignes.map(function (l) {
      var ns = initial.solutes.length, t = 0, ampleur = 0;
      for (var e = 0; e < l.length; e++) {
        var x = l[e] * (e === 0 ? initial.solvant : (e <= ns ? initial.solutes[e - 1] : initial.precipites[e - 1 - ns]));
        t += x; ampleur += abs(x);
      }
      return abs(t) <= 4e-16 * ampleur ? 0 : t;
    });
  }

  function choisirBase(s, n, initial) {
    if (n.base && baseConvient(s, n.base, n.lnN)) return;
    var pivots = colonnesDeBase(s, n.lnN), cle = pivots.join(',');
    n.base = s.bases[cle] || (s.bases[cle] = construireBase(s, pivots));
    n.totaux = totauxDe(n.base, initial);
  }

  /** ln du plus grand terme de chaque loi. */
  function echelles(s, n) {
    var b = n.base, L = new Float64Array(s.rang), j, k;
    for (k = 0; k < s.rang; k++) {
      L[k] = max(ln(abs(n.totaux[k])), b.lignes[k][0] !== 0 ? ln(abs(n.solvant)) : -Infinity);
      for (j = 0; j < s.np; j++) if (b.lignes[k][1 + s.ns + j] !== 0) L[k] = max(L[k], ln(abs(n.precipites[j])));
    }
    for (j = 0; j < s.ns; j++) {
      for (k = b.debut[j]; k < b.debut[j + 1]; k++) if (n.lnN[j] > L[b.lois[k]]) L[b.lois[k]] = n.lnN[j];
    }
    return L;
  }

  /** Matrice du système de Newton (824-881). Inconnues : multiplicateurs, variation du solvant,
   *  variations des précipités ; dernière colonne : second membre. Symétrique ; ligne et colonne k
   *  sont multipliées par exp(-L[k]/2), celles des phases par d[p]. */
  function matriceNewton(s, n, mu, L, d) {
    var b = n.base, rang = s.rang, taille = rang + 1 + s.np, m = [], i, j, k, t, u;
    for (i = 0; i < taille; i++) m.push(new Float64Array(taille + 1));
    var racines = new Float64Array(rang);
    for (j = 0; j < s.ns; j++) {
      var demi = n.lnN[j] / 2, second = exp(demi) * (mu[j] - 1), fin = b.debut[j + 1];
      for (t = b.debut[j]; t < fin; t++) racines[t - b.debut[j]] = b.coefs[t] * exp(demi - L[b.lois[t]] / 2);
      for (t = b.debut[j]; t < fin; t++) {
        k = b.lois[t]; var x = racines[t - b.debut[j]], ligne = m[k];
        ligne[taille] += x * second;
        for (u = b.debut[j]; u < fin; u++) ligne[b.lois[u]] += x * racines[u - b.debut[j]];
      }
    }
    for (i = 0; i <= s.np; i++) {
      var e = i === 0 ? 0 : s.ns + i, quantite = i === 0 ? n.solvant : n.precipites[i - 1], grand = 0;
      for (k = 0; k < rang; k++) grand = max(grand, abs(b.lignes[k][e]) * exp(-L[k] / 2));
      d[i] = 1 / grand;
      for (k = 0; k < rang; k++) {
        var y = b.lignes[k][e] * exp(-L[k] / 2);
        m[k][taille] -= y * quantite;
        m[k][rang + i] = m[rang + i][k] = y * d[i];
      }
      m[rang + i][taille] = LN10 * s.g[e] * d[i];
    }
    for (k = 0; k < rang; k++) m[k][taille] += n.totaux[k] * exp(-L[k] / 2);
    return m;
  }

  /** Amortissement du pas (901-927) : variation de ln n au plus égale à 2, et frein sur les
   *  espèces en traces qui augmentent (algorithme de Gordon et McBride, NASA). Les traces ne
   *  freinent plus les autres espèces, sauf avec « strict », la règle exacte de l'original. */
  function amortissement(deltas, lnN, strict) {
    var plusGrand = 0, total = 0, j, fac = 1;
    for (j = 0; j < lnN.length; j++) total += exp(lnN[j]);
    var lnTotal = ln(total), seuil = lnTotal - 18.42068074;                 // 1e-8 du total
    for (j = 0; j < lnN.length; j++) if (strict || lnN[j] > seuil) plusGrand = max(plusGrand, abs(deltas[j]));
    if (plusGrand > 2) fac = 2 / plusGrand;
    for (j = 0; j < lnN.length; j++) {
      if (lnN[j] < seuil && deltas[j] > 0) fac = min(fac, abs((lnTotal - lnN[j] - 9.2103404) / deltas[j]));
    }
    return fac;
  }

  /** Plus grand résidu des lois de conservation, chacun rapporté au plus grand terme (956-1003).
   *  n.loisNulles : lois de total nul dont tous les termes ont le même signe (H2O2 et HO2- quand
   *  l'eau oxygénée n'est pas encore versée). Leurs espèces sont exactement absentes ; l'original les
   *  abandonne sous 1e-20 mol. Une loi à termes des deux signes (bilan des électrons) peut et doit
   *  s'équilibrer, si petites que soient les quantités. */
  function residuConservation(s, n) {
    var b = n.base, L = echelles(s, n), sommes = new Float64Array(s.rang), pire = 0, nulles = n.loisNulles = [], j, k;
    for (j = 0; j < s.ns; j++) {
      for (k = b.debut[j]; k < b.debut[j + 1]; k++) sommes[b.lois[k]] += b.coefs[k] * exp(n.lnN[j] - L[b.lois[k]]);
    }
    for (k = 0; k < s.rang; k++) {
      var fixe = b.lignes[k][0] * n.solvant - n.totaux[k];
      for (j = 0; j < s.np; j++) fixe += b.lignes[k][1 + s.ns + j] * n.precipites[j];
      var residu = abs(sommes[k] + fixe * exp(-L[k]));
      if (fixe === 0 && residu > 0.999 && L[k] < LN_NEGLIGEABLE && b.memeSigne[k]) nulles.push(k); else pire = max(pire, residu);
    }
    return pire;
  }

  /** Plus grand résidu relatif des lois d'action de masse (1007-1031). */
  function residuActionMasse(s, lnA) {
    var pire = 0;
    for (var r = 0; r < s.termes.length; r++) {
      var t = s.termes[r], somme = -t.lnK, grand = abs(t.lnK);
      for (var i = 0; i < t.indices.length; i++) {
        var x = t.coefs[i] * lnA[t.indices[i]];
        somme += x; grand = max(grand, abs(x));
      }
      if (grand > 0 && abs(somme) > 1e-20) pire = max(pire, abs(somme) / grand);
    }
    return pire;
  }

  /** ln des activités ; avec Debye-Hückel, la force ionique suit les quantités courantes. */
  function lnActivites(s, n, o, debye) {
    var force = debye ? (o.forceFixe || 0) + forceIonique(n.lnN.map(exp), s.charges, o.volume) : 0;
    var lnA = new Float64Array(s.ns), lnV = ln(o.volume);
    for (var j = 0; j < s.ns; j++) lnA[j] = n.lnN[j] - lnV + lnGamma(s.charges[j], s.rayons[j], force);
    return lnA;
  }

  /** Une itération de Newton amortie ; faux si le système est singulier. */
  function iterer(s, n, lnA) {
    var b = n.base, mu = new Float64Array(s.ns), deltas = new Float64Array(s.ns), d = [], L = echelles(s, n), j, k;
    for (j = 0; j < s.ns; j++) mu[j] = LN10 * s.g[1 + j] + lnA[j];
    var x = Dozzz.resoudreLineaire(matriceNewton(s, n, mu, L, d), s.rang + 1 + s.np);
    if (!x) return false;
    for (k = 0; k < s.rang; k++) x[k] *= exp(-L[k] / 2);
    for (j = 0; j < s.ns; j++) {
      deltas[j] = -mu[j];
      for (k = b.debut[j]; k < b.debut[j + 1]; k++) deltas[j] += b.coefs[k] * x[b.lois[k]];
    }
    var fac = amortissement(deltas, n.lnN, n.strict);
    for (j = 0; j < s.ns; j++) n.lnN[j] += fac * deltas[j];
    // Un pas minuscule n'est pas une divergence : une espèce utile tombée à l'état de trace (H2 pour
    // NH3 très dilué) demande un pas de l'ordre de 1e25 avant de remonter en une itération.
    if (!(fac > 0)) return false;
    n.solvant += fac * x[s.rang] * d[0];
    for (j = 0; j < s.np; j++) n.precipites[j] += fac * x[s.rang + 1 + j] * d[1 + j];
    return true;
  }

  /** Itère jusqu'aux critères de l'original ; faux après ITERATIONS_MAX (1039). Fonction
   *  génératrice : elle rend la main de temps en temps pour que la page reste vivante. */
  function* converger(s, n, initial, o, debye) {
    var calmes = 0, lnA;
    for (var iter = 1; iter <= ITERATIONS_MAX; iter++) {
      if (iter % PAUSE === 0) yield;
      choisirBase(s, n, initial);
      lnA = lnActivites(s, n, o, debye);
      if (!iterer(s, n, lnA)) return false;
      var r = max(residuConservation(s, n), residuActionMasse(s, lnActivites(s, n, o, debye)));
      if (r !== r) return false;
      calmes = r <= RESIDU_PLANCHER ? calmes + 1 : 0;
      if (r <= RESIDU_MAX || calmes > ITERATIONS_PLANCHER) { n.iterations += iter; return true; }
    }
    return false;
  }

  /** Met à zéro les espèces des lois nulles : la valeur infime où l'itération les laisse n'a pas de
   *  sens, et pourrait faire croire à un solide sursaturé (Ag2S sans sulfure). */
  function annuler(s, n) {
    var b = n.base;
    for (var j = 0; j < s.ns; j++) {
      for (var k = b.debut[j]; k < b.debut[j + 1]; k++) if (n.loisNulles.indexOf(b.lois[k]) >= 0) n.lnN[j] = -Infinity;
    }
  }

  /** État de départ : celui fourni (volume précédent), ou « quantite » mol réparties également. */
  function etatInitial(s, initial, depart, quantite) {
    return {
      lnN: depart ? Float64Array.from(depart.lnN) : new Float64Array(s.ns).fill(ln(quantite / s.ns)),
      solvant: depart ? depart.solvant : initial.solvant,
      precipites: depart ? Float64Array.from(depart.precipites) : new Float64Array(s.np), iterations: 0
    };
  }

  /** Équilibre d'un système aux phases fixées (calcule_equilibre_phase_aqueuse_annexe), par étapes.
   *  systeme : { ns, np, rang, conservation, reactions, logK, g, charges, rayons } ;
   *  initial : { solvant, solutes, precipites } en mol ;
   *  o : { volume, debye, forceFixe, depart: { lnN, solvant, precipites } }.
   *  Rend { solvant, solutes, lnN, precipites, iterations, reprises } ou null. Essais successifs :
   *  l'état fourni, 0,1 mol de solutés (original), presque rien, le mélange introduit, qui
   *  respecte déjà les lois de conservation, puis la règle stricte de l'original. */
  Dozzz.equilibrerParEtapes = function* (s, initial, o) {
    compiler(s);
    var essais = [[0.1, false], [1e-3 * o.volume, false], [1e-6 * o.volume, false, true], [1e-6 * o.volume, true, true], [0.1, true]];
    if (o.depart) essais.unshift([0, false]);
    for (var i = 0; i < essais.length; i++) {
      var n = etatInitial(s, initial, essais[i][0] ? null : o.depart, essais[i][0]);
      n.strict = essais[i][1];
      if (essais[i][2]) n.lnN = Float64Array.from(initial.solutes, function (x) { return ln(max(x, essais[i][0])); });
      // Un départ déjà proche garde Debye-Hückel tout de suite ; sinon, d'abord le cas idéal.
      if ((essais[i][0] || !o.debye) && !(yield* converger(s, n, initial, o, false))) continue;
      if (o.debye && !(yield* converger(s, n, initial, o, true))) continue;
      annuler(s, n);
      n.solutes = n.lnN.map(exp);
      n.reprises = max(0, i - (o.depart ? 1 : 0));
      return n;
    }
    return null;
  };

  /** Déroule une fonction génératrice jusqu'au bout et rend son résultat. */
  Dozzz.derouler = function (etapes) {
    var e;
    do e = etapes.next(); while (!e.done);
    return e.value;
  };

  Dozzz.equilibrePhasesFixees = function (s, initial, o) { return Dozzz.derouler(Dozzz.equilibrerParEtapes(s, initial, o)); };
})(typeof globalThis !== 'undefined' ? globalThis : self);
