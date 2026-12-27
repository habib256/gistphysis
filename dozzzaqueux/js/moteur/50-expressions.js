/*
 * Dozzzaqueux web — 50-expressions.js
 * Analyse et évaluation des expressions portées en abscisse et en ordonnée.
 *
 * Portage de unitcalculateurfonction.pas, symbolic.pas, parsexpr.inc, symbexpr.inc, teval.inc
 * (évaluateur de Marco van de Voort, LGPL, modifié par Jean-Marie Biansan) et des parties de unit6.pas et
 * unit1.pas (Dozzzaqueux 3.51, GPL v2 ou ultérieure) qui donnent leur valeur aux variables.
 *
 * Aucun « eval », aucun « new Function » : le texte est découpé en jetons, mis en arbre, puis l'arbre est
 * transformé en fermetures JavaScript.
 *
 * Une valeur non définie (logarithme de zéro, division par zéro, solide absent…) vaut NaN pendant le calcul
 * et null dans les résultats rendus.
 */
(function (racine) {
  'use strict';
  const D = racine.Dozzz = racine.Dozzz || {};

  // ------------------------------------------------------------------ constantes de l'original
  const CONSTANTES = {
    PI: Math.PI,
    ECS: 0.2444,   // parsexpr.inc:195 (l'aide de la saisie annonce 0,246 V : voir docs/FICHIERS.md)
    ESM: 0.6513    // parsexpr.inc:196
  };
  const RTF_LN10 = 0.05915;       // gibbs.pas:14
  const E0_O2_AQUEUX = 1.2715;    // unit1.pas:7387, couple O2(aq)/H2O
  const LONGUEUR_MAX = 4000;
  const PROFONDEUR_MAX = 100;

  // ------------------------------------------------------------------ fonctions (teval.inc)
  function fini(x) { return isFinite(x) ? x : NaN; }

  const FONCTIONS_1 = {
    ABS: Math.abs,
    SIGN: function (x) { return x > 0 ? 1 : (x < 0 ? -1 : 0); },
    HEAV: function (x) { return x > 0 ? 1 : 0; },
    ZERO: function (x) { return x === 0 ? 0 : 1; },
    TRUNC: function (x) { return x < 0 ? Math.ceil(x) : Math.floor(x); },
    CEIL: Math.ceil,
    FLOOR: Math.floor,
    COS: Math.cos,
    SIN: Math.sin,
    TAN: Math.tan,
    SQR: function (x) { return x * x; },
    SQRT: function (x) { return x < 0 ? NaN : Math.sqrt(x); },
    EXP: Math.exp,
    LN: function (x) { return x <= 0 ? NaN : Math.log(x); },
    INV: function (x) { return x === 0 ? NaN : 1 / x; },
    COTAN: function (x) { const s = Math.sin(x); return s === 0 ? NaN : Math.cos(x) / s; },
    ARCSIN: Math.asin,
    ARCCOS: Math.acos,
    ARCTAN: Math.atan,
    SINH: Math.sinh,
    COSH: Math.cosh,
    TANH: Math.tanh,
    ARCSINH: Math.asinh,
    ARCCOSH: Math.acosh,
    ARCTANH: Math.atanh,
    LOG10: function (x) { return x <= 0 ? NaN : Math.log10(x); },
    LOG: function (x) { return x <= 0 ? NaN : Math.log10(x); },
    LOG2: function (x) { return x <= 0 ? NaN : Math.log2(x); },
    LNXP1: function (x) { return x <= -1 ? NaN : Math.log1p(x); }
  };

  function puissance(x, y) {
    if (x === 0) return y === 0 ? 1 : (y > 0 ? 0 : NaN);
    if (y === 0) return 1;
    if (y === 1) return x;
    if (x < 0 && Math.floor(y) !== y) return NaN;
    return Math.pow(x, y);
  }

  const FONCTIONS_2 = {
    ARCTAN2: function (y, x) { return Math.atan2(y, x); },
    STEP: function (a, b) { return b > a ? 1 : 0; },
    POWER: puissance,
    HYPOT: function (a, b) { return Math.sqrt(a * a + b * b); },
    LOGN: function (n, x) { return (n <= 0 || x <= 0 || n === 1) ? NaN : Math.log(x) / Math.log(n); },
    ARG: function (x, y) {
      if (x < 0) return Math.atan(y / x) + Math.PI;
      if (x > 0) return Math.atan(y / x);
      return y > 0 ? 0.5 * Math.PI : -0.5 * Math.PI;
    },
    MIN: Math.min,
    MAX: Math.max,
    INF: function (a, b) { return a < b ? 1 : 0; },
    INFE: function (a, b) { return a <= b ? 1 : 0; },
    SUP: function (a, b) { return a > b ? 1 : 0; },
    SUPE: function (a, b) { return a >= b ? 1 : 0; },
    NANINF: function (a, b) { return a < b ? NaN : 0; },
    NANSUP: function (a, b) { return a > b ? NaN : 0; },
    NANIN: function (a, b) { return Math.abs(a) < Math.abs(b) ? NaN : 0; },
    NANOUT: function (a, b) { return Math.abs(a) > Math.abs(b) ? NaN : 0; }
  };

  // Liste montrée à l'utilisateur (unit6.pas:742-781). « insertion » et « recul » : texte inséré et nombre de
  // caractères dont le curseur recule pour se placer entre les parenthèses.
  const LISTE_FONCTIONS = [
    ['+', '+', 0, 'somme', 'operateur'],
    ['-', '-', 0, 'différence', 'operateur'],
    ['*', '*', 0, 'produit', 'operateur'],
    ['/', '/', 0, 'quotient', 'operateur'],
    ['^', '^', 0, 'élévation à la puissance', 'operateur'],
    ['log10', 'log10()', 1, 'logarithme décimal (log() est accepté aussi)', 'fonction'],
    ['ln', 'ln()', 1, 'logarithme népérien', 'fonction'],
    ['exp', 'exp()', 1, 'exponentielle', 'fonction'],
    ['cos', 'cos()', 1, 'cosinus (angle en radians)', 'fonction'],
    ['sin', 'sin()', 1, 'sinus (angle en radians)', 'fonction'],
    ['tan', 'tan()', 1, 'tangente (angle en radians)', 'fonction'],
    ['cotan', 'cotan()', 1, 'cotangente (angle en radians)', 'fonction'],
    ['arctan', 'arctan()', 1, 'arctangente', 'fonction'],
    ['cosh', 'cosh()', 1, 'cosinus hyperbolique', 'fonction'],
    ['sinh', 'sinh()', 1, 'sinus hyperbolique', 'fonction'],
    ['sqrt', 'sqrt()', 1, 'racine carrée', 'fonction'],
    ['sqr', 'sqr()', 1, 'carré', 'fonction'],
    ['abs', 'abs()', 1, 'valeur absolue', 'fonction'],
    ['trunc', 'trunc()', 1, 'partie entière (troncature)', 'fonction'],
    ['heav', 'heav()', 1, 'Heaviside : 1 si l’argument est strictement positif, 0 sinon', 'fonction'],
    ['sign', 'sign()', 1, 'signe : 1, 0 ou −1', 'fonction'],
    ['power', 'power(,)', 2, 'premier argument à la puissance du second', 'fonction'],
    ['min', 'min(,)', 2, 'minimum des deux arguments', 'fonction'],
    ['max', 'max(,)', 2, 'maximum des deux arguments', 'fonction'],
    ['inf', 'inf(,)', 2, '1 si le premier argument est strictement inférieur au second, 0 sinon', 'fonction'],
    ['infe', 'infe(,)', 2, '1 si le premier argument est inférieur ou égal au second, 0 sinon', 'fonction'],
    ['sup', 'sup(,)', 2, '1 si le premier argument est strictement supérieur au second, 0 sinon', 'fonction'],
    ['supe', 'supe(,)', 2, '1 si le premier argument est supérieur ou égal au second, 0 sinon', 'fonction'],
    ['naninf', 'naninf(,)', 2, 'non défini si le premier argument est strictement inférieur au second, 0 sinon', 'fonction'],
    ['nansup', 'nansup(,)', 2, 'non défini si le premier argument est strictement supérieur au second, 0 sinon', 'fonction'],
    ['nanin', 'nanin(,)', 2, 'non défini si |premier| est strictement inférieur à |second|, 0 sinon', 'fonction'],
    ['nanout', 'nanout(,)', 2, 'non défini si |premier| est strictement supérieur à |second|, 0 sinon', 'fonction']
  ];

  D.fonctionsDisponibles = function () {
    return LISTE_FONCTIONS.map(function (f) {
      return { nom: f[0], insertion: f[1], recul: f[2], description: f[3], genre: f[4] };
    });
  };

  // ------------------------------------------------------------------ variables
  // Familles indicées : préfixe interne, écriture explicite (avant, après), genre d'espèce, dérivée ?
  const FAMILLES = {
    dpc: { avant: 'dp[', apres: ']_dV', genre: 'solute', derivee: true },
    pc: { avant: 'p[', apres: ']', genre: 'solute' },
    dc: { avant: 'd[', apres: ']_dV', genre: 'solute', derivee: true },
    c: { avant: '[', apres: ']', genre: 'solute' },
    dpa: { avant: 'dpa(', apres: ')_dV', genre: 'solute', derivee: true },
    pa: { avant: 'pa(', apres: ')', genre: 'solute' },
    da: { avant: 'da(', apres: ')_dV', genre: 'solute', derivee: true },
    a: { avant: 'a(', apres: ')', genre: 'solute' },
    dpn: { avant: 'dpN(', apres: ')_dV', genre: 'precipite', derivee: true },
    pn: { avant: 'pN(', apres: ')', genre: 'precipite' },
    dn: { avant: 'dN(', apres: ')_dV', genre: 'precipite', derivee: true },
    n: { avant: 'N(', apres: ')', genre: 'precipite' }
  };
  const ORDRE_FAMILLES = ['dpc', 'pc', 'dc', 'c', 'dpa', 'pa', 'da', 'a', 'dpn', 'pn', 'dn', 'n'];
  const SIMPLES = { V: 0, V0: 0, Vtotal: 0, pH: 0, pOH: 0, gamma: 0, dpH_dV: 1, dpOH_dV: 1 };

  function sansEspaces(s) { return String(s).replace(/\s+/g, ''); }
  function idDe(e) { return typeof e === 'string' ? e : e.id; }

  function erreurExpression(message, debut, longueur) {
    const e = new Error(message);
    e.estExpression = true;
    e.debut = debut;
    e.longueur = longueur || 1;
    return e;
  }

  // ------------------------------------------------------------------ découpage en jetons
  // Le texte est lu sans ses espaces (unit6.pas, enleve_espaces) ; « places » garde la position d'origine.
  function decouper(texte, contexte) {
    const brut = String(texte);
    if (brut.length > LONGUEUR_MAX) throw erreurExpression('L’expression est trop longue (plus de ' + LONGUEUR_MAX + ' caractères)', 0, 1);
    let s = '';
    const places = [];
    for (let k = 0; k < brut.length; k++) {
      if (/\s/.test(brut[k])) continue;
      s += brut[k];
      places.push(k);
    }
    places.push(brut.length);
    const jetons = [];
    function ajouter(type, debut, fin, plus) {
      const j = { type: type, debut: places[debut], longueur: Math.max(1, (fin > debut ? places[fin - 1] + 1 : places[debut] + 1) - places[debut]), texte: s.slice(debut, fin) };
      if (plus) for (const c in plus) j[c] = plus[c];
      jetons.push(j);
    }
    function refuser(message, debut, fin) {
      throw erreurExpression(message, places[debut], Math.max(1, places[Math.max(debut, fin - 1)] + 1 - places[debut]));
    }

    // Fin (exclue) du groupe ouvert en « ouvre » : crochets et parenthèses confondus, comme dans les noms d'espèces.
    function finGroupe(ouvre) {
      const pile = [];
      for (let k = ouvre; k < s.length; k++) {
        const c = s[k];
        if (c === '[' || c === '(') pile.push(c);
        else if (c === ']' || c === ')') {
          const o = pile.pop();
          if ((c === ']') !== (o === '[')) return -1;
          if (pile.length === 0) return k + 1;
        }
      }
      return -1;
    }

    function lireEspece(i) {
      for (let f = 0; f < ORDRE_FAMILLES.length; f++) {
        const cle = ORDRE_FAMILLES[f];
        const fam = FAMILLES[cle];
        if (s.substr(i, fam.avant.length) !== fam.avant) continue;
        const liste = contexte ? (fam.genre === 'solute' ? contexte.solutes : contexte.precipites) : [];
        let meilleur = -1;
        let fin = -1;
        for (let k = 0; k < liste.length; k++) {
          const complet = fam.avant + sansEspaces(idDe(liste[k])) + fam.apres;
          if (i + complet.length > fin && s.substr(i, complet.length) === complet) { meilleur = k; fin = i + complet.length; }
        }
        if (meilleur >= 0) {
          verifierDerivee(cle, i, fin);
          ajouter('variable', i, fin, { famille: cle, indice: meilleur, espece: idDe(liste[meilleur]) });
          return fin;
        }
        const g = finGroupe(i + fam.avant.length - 1);
        if (g < 0) refuser('Il manque « ' + (fam.avant.slice(-1) === '[' ? ']' : ')') + ' » pour fermer le nom de l’espèce', i, s.length);
        const suite = fam.apres.slice(1);
        if (suite && s.substr(g, suite.length) !== suite) {
          if (contexte && !contexte.derivees) continue;
          refuser('Il manque « _dV » à la fin de cette dérivée', i, g);
        }
        const nom = s.slice(i + fam.avant.length, g - 1);
        fin = g + suite.length;
        if (!contexte) { ajouter('variable', i, fin, { famille: cle, indice: -1, espece: nom }); return fin; }
        if (nom === 'H2O' && fam.genre === 'solute') refuser('L’eau est le solvant : elle n’a pas de concentration dans la liste des variables', i, fin);
        const autres = fam.genre === 'solute' ? contexte.precipites : contexte.solutes;
        const ailleurs = autres.some(function (e) { return sansEspaces(idDe(e)) === nom; });
        if (ailleurs) {
          refuser(fam.genre === 'solute'
            ? '« ' + nom + ' » est un solide : utiliser N(' + nom + '), sa quantité de matière'
            : '« ' + nom + ' » est un soluté : utiliser [' + nom + '], sa concentration', i, fin);
        }
        refuser('L’espèce « ' + nom + ' » n’est pas présente à l’équilibre dans cette simulation', i, fin);
      }
      return -1;
    }

    function lireCouple(i) {
      if (s.substr(i, 2) !== 'E(') return -1;
      const g = finGroupe(i + 1);
      if (g < 0) refuser('Il manque « ) » pour fermer le nom du couple redox', i, s.length);
      const nom = s.slice(i + 2, g - 1);
      const couples = contexte ? contexte.couples : [];
      for (let k = 0; k < couples.length; k++) {
        const r = sansEspaces(couples[k].espece1);
        const o = sansEspaces(couples[k].espece2);
        if (nom === r + '/' + o || nom === o + '/' + r) {
          ajouter('variable', i, g, { famille: 'Po', indice: k, espece: couples[k].espece1 + '/' + couples[k].espece2 });
          return g;
        }
      }
      if (nom.indexOf('/') < 0) refuser('Un potentiel s’écrit E(réducteur/oxydant)', i, g);
      if (!contexte) { ajouter('variable', i, g, { famille: 'Po', indice: -1, espece: nom }); return g; }
      refuser('Le couple redox « ' + nom + ' » n’existe pas dans cette simulation', i, g);
    }

    function verifierDerivee(cle, i, fin) {
      const oui = FAMILLES[cle] ? FAMILLES[cle].derivee : SIMPLES[cle];
      if (oui && contexte && !contexte.derivees) {
        refuser('« ' + s.slice(i, fin) + ' » demande le calcul des dérivées : activer d’abord cette option', i, fin);
      }
    }

    function lireNom(i) {
      let fin = i;
      while (fin < s.length && /[A-Za-z0-9_]/.test(s[fin])) fin++;
      const mot = s.slice(i, fin);
      const grand = mot.toUpperCase();
      if (s[fin] === '(') {
        if (FONCTIONS_1[grand] || FONCTIONS_2[grand]) {
          ajouter('fonction', i, fin, { nom: grand, arite: FONCTIONS_1[grand] ? 1 : 2 });
          return fin;
        }
        refuser('La fonction « ' + mot + ' » n’existe pas', i, fin);
      }
      if (FONCTIONS_1[grand] || FONCTIONS_2[grand]) {
        refuser('La fonction « ' + mot + ' » doit être suivie d’une parenthèse, par exemple ' + mot.toLowerCase() + (FONCTIONS_1[grand] ? '(V)' : '(V,1)'), i, fin);
      }
      if (Object.prototype.hasOwnProperty.call(CONSTANTES, grand)) {
        ajouter('nombre', i, fin, { valeur: CONSTANTES[grand] });
        return fin;
      }
      if (Object.prototype.hasOwnProperty.call(SIMPLES, mot)) {
        verifierDerivee(mot, i, fin);
        ajouter('variable', i, fin, { famille: mot, indice: -1 });
        return fin;
      }
      let m = /^(dpc|dpa|dpn|dc|da|dn)(\d+)_dV$/.exec(mot) || /^(pc|pa|pn|c|a|n|Po)(\d+)$/.exec(mot);
      if (m) {
        const cle = m[1];
        const numero = parseInt(m[2], 10);
        if (cle !== 'Po') verifierDerivee(cle, i, fin);
        if (contexte) {
          const liste = cle === 'Po' ? contexte.couples : (FAMILLES[cle].genre === 'solute' ? contexte.solutes : contexte.precipites);
          if (numero < 1 || numero > liste.length) {
            const quoi = cle === 'Po' ? 'couple(s) redox' : (FAMILLES[cle].genre === 'solute' ? 'soluté(s)' : 'solide(s)');
            refuser('« ' + mot + ' » n’existe pas : cette simulation compte ' + liste.length + ' ' + quoi, i, fin);
          }
          const e = liste[numero - 1];
          ajouter('variable', i, fin, { famille: cle, indice: numero - 1, espece: cle === 'Po' ? e.espece1 + '/' + e.espece2 : idDe(e) });
        } else ajouter('variable', i, fin, { famille: cle, indice: numero - 1 });
        return fin;
      }
      // Faute de majuscule : on propose la bonne écriture.
      const proches = Object.keys(SIMPLES).filter(function (k) { return k.toUpperCase() === grand; });
      m = /^(DPC|DPA|DPN|DC|DA|DN)(\d+)_DV$/.exec(grand) || /^(PC|PA|PN|C|A|N|PO)(\d+)$/.exec(grand);
      if (m) proches.push(m[1] === 'PO' ? 'Po' + m[2] : m[1].toLowerCase() + m[2] + (m[1][0] === 'D' ? '_dV' : ''));
      refuser('Variable inconnue : « ' + mot + ' »' + (proches.length ? '. Écrire « ' + proches[0] + ' » (les majuscules comptent)' : ''), i, fin);
    }

    let i = 0;
    while (i < s.length) {
      const c = s[i];
      let suite = lireEspece(i);
      if (suite < 0) suite = lireCouple(i);
      if (suite >= 0) { i = suite; continue; }
      if (/[0-9.]/.test(c)) {
        const m = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(s.slice(i));
        if (!m) refuser('Nombre mal écrit', i, i + 1);
        const fin = i + m[0].length;
        if (/[0-9.]/.test(s[fin] || '')) refuser('Nombre mal écrit : « ' + s.slice(i, fin + 1) + ' »', i, fin + 1);
        // « 2 3 » n'est pas 23 : l'original efface toutes les espaces avant d'analyser.
        for (let k = i + 1; k < fin; k++) if (places[k] !== places[k - 1] + 1) refuser('Espace au milieu d’un nombre, ou opérateur manquant', k, fin);
        const valeur = parseFloat(m[0]);
        if (!isFinite(valeur)) refuser('Nombre trop grand', i, fin);
        ajouter('nombre', i, fin, { valeur: valeur });
        i = fin;
        continue;
      }
      if (/[A-Za-z_]/.test(c)) { i = lireNom(i); continue; }
      if ('+-*/^(),'.indexOf(c) >= 0) { ajouter(c, i, i + 1); i++; continue; }
      if (c === '!') refuser('La factorielle « ! » n’est pas disponible', i, i + 1);
      if (c === ';') refuser('Séparer les arguments d’une fonction par une virgule', i, i + 1);
      if (c === '−' || c === '–') refuser('Utiliser le signe moins du clavier « - »', i, i + 1);
      if (c === '×' || c === '·') refuser('La multiplication s’écrit « * »', i, i + 1);
      if (c === '÷' || c === ':') refuser('La division s’écrit « / »', i, i + 1);
      refuser('Caractère inattendu : « ' + c + ' »', i, i + 1);
    }
    return { jetons: jetons, fin: brut.length };
  }

  // ------------------------------------------------------------------ arbre
  // Priorités de l'original : + - (1), * / (2), moins unaire (4), ^ (5, associatif à droite) : -2^2 = -4.
  function construireArbre(jetons, longueurTexte) {
    let k = 0;
    let profondeur = 0;
    function voir() { return jetons[k]; }
    function nom(j) { return '« ' + j.texte + ' »'; }
    function manque(message) {
      const j = voir();
      if (j) throw erreurExpression(message + ' avant ' + nom(j), j.debut, j.longueur);
      throw erreurExpression(message + ' à la fin de l’expression', longueurTexte, 1);
    }
    function descendre(f) {
      if (++profondeur > PROFONDEUR_MAX) { const j = voir() || jetons[jetons.length - 1]; throw erreurExpression('Trop de parenthèses imbriquées', j.debut, j.longueur); }
      const r = f();
      profondeur--;
      return r;
    }
    function somme() {
      let g = produit();
      while (voir() && (voir().type === '+' || voir().type === '-')) { const op = jetons[k++].type; g = { op: op, g: g, d: produit() }; }
      return g;
    }
    function produit() {
      let g = unaire();
      while (voir() && (voir().type === '*' || voir().type === '/')) { const op = jetons[k++].type; g = { op: op, g: g, d: unaire() }; }
      return g;
    }
    function unaire() {
      if (voir() && voir().type === '-') { k++; return descendre(function () { return { op: 'moins', g: unaire() }; }); }
      return exposant();
    }
    function exposant() {
      const base = element();
      if (voir() && voir().type === '^') { k++; return descendre(function () { return { op: '^', g: base, d: unaire() }; }); }
      return base;
    }
    function element() {
      const j = voir();
      if (!j) manque('Il manque une valeur');
      if (j.type === 'nombre') { k++; return { op: 'nombre', valeur: j.valeur }; }
      if (j.type === 'variable') { k++; return { op: 'variable', famille: j.famille, indice: j.indice, espece: j.espece }; }
      if (j.type === '(') {
        k++;
        if (voir() && voir().type === ')') throw erreurExpression('Parenthèses vides', j.debut, 2);
        const r = descendre(somme);
        fermer(j);
        return r;
      }
      if (j.type === 'fonction') {
        k++;
        const ouvre = jetons[k++];
        const args = [];
        if (voir() && voir().type !== ')') {
          args.push(descendre(somme));
          while (voir() && voir().type === ',') { k++; args.push(descendre(somme)); }
        }
        fermer(ouvre);
        if (args.length !== j.arite) {
          throw erreurExpression('La fonction ' + nom(j) + ' attend ' + (j.arite === 1 ? 'un argument' : 'deux arguments') + ' et en reçoit ' + args.length
            + (args.length > j.arite ? ' (le séparateur décimal est le point)' : ''), j.debut, j.longueur);
        }
        return { op: 'fonction', nom: j.nom, args: args };
      }
      return manque('Il manque une valeur');
    }
    function fermer(ouvre) {
      const j = voir();
      if (j && j.type === ')') { k++; return; }
      if (!j) throw erreurExpression('Cette parenthèse n’est pas refermée', ouvre.debut, 1);
      surplus(j);
    }
    function surplus(j) {
      if (j.type === ')') throw erreurExpression('Parenthèse fermante en trop', j.debut, 1);
      if (j.type === ',') throw erreurExpression('Virgule inattendue (le séparateur décimal est le point)', j.debut, 1);
      throw erreurExpression('Il manque un opérateur (+, -, *, / ou ^) avant ' + nom(j), j.debut, j.longueur);
    }
    if (!jetons.length) throw erreurExpression('L’expression est vide', 0, 1);
    const arbre = somme();
    if (k < jetons.length) surplus(jetons[k]);
    return arbre;
  }

  // ------------------------------------------------------------------ fermetures
  function log10n(x) { return x > 0 ? -Math.log10(x) : NaN; }
  function deriveeCologarithme(x, dx) { return x === 0 ? NaN : -dx / (Math.LN10 * x); }

  const INFIME = 1e-290;     // en dessous, le nombre perd ses chiffres puis devient 0 : on passe par le logarithme du moteur
  function cologarithme(log) { return isFinite(log) ? -log : NaN; }

  // Chaque fonction reçoit un « point » préparé par preparerPoint.
  function lecteurVariable(famille, i, contexte) {
    switch (famille) {
      case 'V': return function (p) { return p.V; };
      case 'V0': return function (p) { return p.V0; };
      case 'Vtotal': return function (p) { return p.V + p.V0; };
      case 'pH': return function (p) { return log10n(p.a[p.iH]); };
      case 'pOH': return function (p) { return log10n(p.a[p.iOH]); };
      case 'dpH_dV': return function (p) { return deriveeCologarithme(p.a[p.iH], p.da[p.iH]); };
      case 'dpOH_dV': return function (p) { return deriveeCologarithme(p.a[p.iOH], p.da[p.iOH]); };
      case 'gamma': return function (p) {
        let s = 0;
        for (let k = 0; k < p.c.length; k++) s += p.c[k] * p.lambda[k] * Math.abs(p.z[k]) * 0.1;
        return s;
      };
      case 'c': return function (p) { return p.c[i]; };
      case 'a': return function (p) { return p.a[i]; };
      case 'n': return function (p) { return p.n[i]; };
      case 'pc': return function (p) { return p.logA && p.logG && p.c[i] < INFIME ? cologarithme(p.logA[i] - p.logG[i]) : log10n(p.c[i]); };
      case 'pa': return function (p) { return p.logA && p.a[i] < INFIME ? cologarithme(p.logA[i]) : log10n(p.a[i]); };
      case 'pn': return function (p) { return log10n(p.n[i]); };
      case 'dc': return function (p) { return p.dc[i]; };
      case 'da': return function (p) { return p.da[i]; };
      case 'dn': return function (p) { return p.dn[i]; };
      case 'dpc': return function (p) { return deriveeCologarithme(p.c[i], p.dc[i]); };
      case 'dpa': return function (p) { return deriveeCologarithme(p.a[i], p.da[i]); };
      case 'dpn': return function (p) { return deriveeCologarithme(p.n[i], p.dn[i]); };
      case 'Po': return function (p) { return potentiel(p, contexte.couples[i]); };
    }
    throw new Error('Famille de variable inconnue : ' + famille);
  }

  // Une activité sous 1e-308 vaut 0 en double, alors que son logarithme, donné par le moteur, reste juste.
  function logActivite(p, i) { return p.logA ? p.logA[i] : (p.a[i] > 0 ? Math.log10(p.a[i]) : NaN); }

  // Formule de Nernst (unit1.pas:9330-9388). Un solide absent ou un soluté absent rend le potentiel indéfini.
  function potentiel(p, couple) {
    let e = couple.e0;
    const k = RTF_LN10 / couple.coefElectrons;
    const membres = [[couple.genre1, couple.indice1, couple.coef1], [couple.genre2, couple.indice2, couple.coef2]];
    for (let m = 0; m < 2; m++) {
      if (membres[m][0] === 'precipite') {
        if (!(p.n[membres[m][1]] > 0)) return NaN;
      } else {
        const la = logActivite(p, membres[m][1]);
        if (!isFinite(la)) return NaN;
        e += k * membres[m][2] * la;
      }
    }
    if (couple.coefHplus !== 0) {
      const lh = logActivite(p, p.iH);
      if (!isFinite(lh)) return NaN;
      e += k * couple.coefHplus * lh;
    }
    return e;
  }

  function compiler(n, contexte) {
    if (n.op === 'nombre') { const v = n.valeur; return function () { return v; }; }
    if (n.op === 'variable') return lecteurVariable(n.famille, n.indice, contexte);
    if (n.op === 'moins') { const f = compiler(n.g, contexte); return function (p) { return -f(p); }; }
    if (n.op === 'fonction') {
      const a = compiler(n.args[0], contexte);
      if (n.args.length === 1) {
        const f1 = FONCTIONS_1[n.nom];
        return function (p) { const x = a(p); return x !== x ? NaN : fini(f1(x)); };
      }
      const b = compiler(n.args[1], contexte);
      const f2 = FONCTIONS_2[n.nom];
      return function (p) { const x = a(p); const y = b(p); return (x !== x || y !== y) ? NaN : fini(f2(x, y)); };
    }
    const g = compiler(n.g, contexte);
    const d = compiler(n.d, contexte);
    switch (n.op) {
      case '+': return function (p) { return fini(g(p) + d(p)); };
      case '-': return function (p) { return fini(g(p) - d(p)); };
      case '*': return function (p) { return fini(g(p) * d(p)); };
      case '/': return function (p) { const y = d(p); return y === 0 ? NaN : fini(g(p) / y); };
      case '^': return function (p) { const x = g(p); const y = d(p); return (x !== x || y !== y) ? NaN : fini(puissance(x, y)); };
    }
    throw new Error('Opération inconnue : ' + n.op);
  }

  function nomInterne(j) {
    if (Object.prototype.hasOwnProperty.call(SIMPLES, j.famille)) return j.famille;
    if (j.indice < 0) return j.texte;
    return j.famille + (j.indice + 1) + (FAMILLES[j.famille] && FAMILLES[j.famille].derivee ? '_dV' : '');
  }
  function nomExplicite(j) {
    if (Object.prototype.hasOwnProperty.call(SIMPLES, j.famille)) return j.famille;
    if (!j.espece) return j.texte;
    if (j.famille === 'Po') return 'E(' + j.espece + ')';
    return FAMILLES[j.famille].avant + j.espece + FAMILLES[j.famille].apres;
  }

  /**
   * Analyse une expression.
   * contexte (facultatif) : voir Dozzz.contexteExpressions. Sans contexte, seule l'écriture est vérifiée.
   * Rend { ok, erreur, position, longueur, variables, interne, explicite, arbre }.
   * « position » est comptée à partir de 0 (setSelectionRange) ; le message donne le rang à partir de 1.
   */
  D.analyserExpression = function (texte, contexte) {
    try {
      const d = decouper(texte === null || texte === undefined ? '' : texte, contexte || null);
      const arbre = construireArbre(d.jetons, d.fin);
      const vues = {};
      const variables = [];
      let interne = '';
      let explicite = '';
      d.jetons.forEach(function (j) {
        if (j.type === 'variable') {
          const ni = nomInterne(j);
          const ne = nomExplicite(j);
          interne += ni;
          explicite += ne;
          if (!vues[ne]) { vues[ne] = true; variables.push({ nom: ne, interne: ni, famille: j.famille, espece: j.espece || '' }); }
        } else { interne += j.texte; explicite += j.texte; }
      });
      return { ok: true, erreur: '', position: -1, longueur: 0, variables: variables, interne: interne, explicite: explicite, arbre: arbre };
    } catch (e) {
      if (!e.estExpression) throw e;
      return {
        ok: false, erreur: e.message + ' (caractère ' + (e.debut + 1) + ').', position: e.debut, longueur: e.longueur,
        variables: [], interne: '', explicite: '', arbre: null
      };
    }
  };

  // ------------------------------------------------------------------ couples redox
  // Noyau d'une petite matrice (colonnes = espèces) : rend le vecteur s'il est unique, sinon null.
  function noyauUnique(colonnes) {
    const lignes = {};
    colonnes.forEach(function (c) { for (const e in c) lignes[e] = true; });
    const m = Object.keys(lignes).map(function (e) { return colonnes.map(function (c) { return c[e] || 0; }); });
    const n = colonnes.length;
    const pivots = [];
    let r = 0;
    for (let c = 0; c < n && r < m.length; c++) {
      let p = r;
      for (let i = r + 1; i < m.length; i++) if (Math.abs(m[i][c]) > Math.abs(m[p][c])) p = i;
      if (Math.abs(m[p][c]) < 1e-9) continue;
      const t = m[p]; m[p] = m[r]; m[r] = t;
      for (let i = 0; i < m.length; i++) {
        if (i === r) continue;
        const q = m[i][c] / m[r][c];
        if (q !== 0) for (let k = c; k < n; k++) m[i][k] -= q * m[r][k];
      }
      pivots.push(c);
      r++;
    }
    if (n - r !== 1) return null;
    let libre = 0;
    while (pivots.indexOf(libre) >= 0) libre++;
    const v = new Array(n).fill(0);
    v[libre] = 1;
    pivots.forEach(function (c, i) { v[c] = -m[i][libre] / m[i][c]; });
    return v.map(function (x) { return Math.abs(x) < 1e-9 ? 0 : x; });
  }

  /**
   * Couples redox (unit1.pas:7336-7442). especes : [{ id, genre, indice, composition, mu0 }] dans l'ordre des
   * espèces retenues ; reference : { eau, o2, h } avec composition et mu0 ; rtln10 : R·T·ln(10) dans l'unité de mu0.
   * composition : { symbole: nombre, charge: z }. Rend la liste numérotée comme l'original (Po1, Po2…).
   */
  D.trouverCouplesRedox = function (especes, reference, rtln10) {
    const exclues = { 'H2O': 1, 'O2(aq)': 1, 'H2(aq)': 1, 'H[+]': 1 };
    const liste = especes.filter(function (e) { return !exclues[e.id] && e.composition; });
    const couples = [];
    const electron = { charge: -1 };
    for (let i = 0; i < liste.length; i++) {
      for (let j = i + 1; j < liste.length; j++) {
        const a = liste[i];
        const b = liste[j];
        const v = noyauUnique([reference.eau.composition, reference.o2.composition, reference.h.composition, a.composition, b.composition]);
        if (!v || v[1] === 0 || v[3] === 0 || v[4] === 0) continue;
        const w = noyauUnique([reference.eau.composition, electron, reference.h.composition, a.composition, b.composition]);
        if (!w || w[1] === 0) continue;
        const somme = v[0] * reference.eau.mu0 + v[1] * reference.o2.mu0 + v[2] * reference.h.mu0 + v[3] * a.mu0 + v[4] * b.mu0;
        const logK = -somme / rtln10;
        if (w[1] < 0) for (let k = 0; k < 5; k++) w[k] = -w[k];
        // Le réducteur (coefficient négatif quand les électrons sont produits) est toujours l'espèce 1.
        const premier = w[3] < 0;
        const red = premier ? a : b;
        const ox = premier ? b : a;
        couples.push({
          espece1: red.id, genre1: red.genre, indice1: red.indice, coef1: premier ? w[3] : w[4],
          espece2: ox.id, genre2: ox.genre, indice2: ox.indice, coef2: premier ? w[4] : w[3],
          coefHplus: w[2], coefElectrons: w[1],
          e0: E0_O2_AQUEUX + RTF_LN10 * logK / 4 / v[1]
        });
      }
    }
    return couples;
  };

  const memoire = typeof WeakMap === 'function' ? new WeakMap() : null;

  function compositionPour(e) {
    const c = {};
    e.atomes.forEach(function (a) { c[a.z] = a.n; });
    if (c[-1] !== undefined) { c.charge = c[-1]; delete c[-1]; }
    return c;
  }

  // Couples de la simulation, calculés avec les constantes de la base (Dozzz.espece, 20-especes.js) :
  // potentielReduit = mu0 / (R·T·ln 10). Sans la base, la liste est vide.
  function couplesDe(simulation, contexte, resultat) {
    if (resultat && resultat.couplesRedox) return resultat.couplesRedox;
    if (memoire && resultat && memoire.has(resultat)) return memoire.get(resultat);
    if (typeof D.espece !== 'function' || !D.donnees) return [];
    function fiche(id, genre, indice) {
      const e = D.espece(id);
      return e && e.atomes ? { id: id, genre: genre, indice: indice, composition: compositionPour(e), mu0: e.potentielReduit } : null;
    }
    const eau = fiche('H2O');
    const o2 = fiche('O2(aq)');
    const h = fiche('H[+]');
    if (!eau || !o2 || !h) return [];
    const especes = contexte.solutes.map(function (e, k) { return fiche(idDe(e), 'solute', k); })
      .concat(contexte.precipites.map(function (e, k) { return fiche(idDe(e), 'precipite', k); }))
      .filter(function (e) { return e; });
    const couples = D.trouverCouplesRedox(especes, { eau: eau, o2: o2, h: h }, 1);
    if (memoire && resultat) memoire.set(resultat, couples);
    return couples;
  }

  // ------------------------------------------------------------------ contexte et points
  D.contexteExpressions = function (simulation, resultat) {
    const options = (simulation && simulation.options) || {};
    let solutes = [];
    let precipites = [];
    if (resultat && resultat.solutes) {
      solutes = resultat.solutes;
      precipites = resultat.precipites || [];
    } else if (simulation) {
      const r = especesRetenues(simulation);
      solutes = r.solutes;
      precipites = r.precipites;
    }
    const contexte = { solutes: solutes, precipites: precipites, couples: [], derivees: !!options.calculDerivees, debye: !!options.debyeHuckel };
    contexte.couples = couplesDe(simulation, contexte, resultat);
    return contexte;
  };

  function especesRetenues(simulation) {
    const validation = simulation.validation || {};
    let precipites = null;
    let solutes = null;
    if (typeof D.especesRetenues === 'function' && D.donnees) {
      const liste = D.especesRetenues(simulation).filter(function (e) { return e.id !== 'H2O'; });
      solutes = liste.filter(function (e) { return e.famille !== 'mineral'; });
      precipites = liste.filter(function (e) { return e.famille === 'mineral'; });
    }
    if (!solutes) {
      const gardees = Object.keys(validation).filter(function (id) { return validation[id] && id !== 'H2O'; });
      precipites = gardees.filter(function (id) { return /\(s\)/.test(id); }).map(function (id) { return { id: id }; });
      solutes = gardees.filter(function (id) { return !/\(s\)/.test(id); }).map(function (id) { return { id: id }; });
    }
    return { solutes: solutes, precipites: precipites };
  }

  // Un null (résultat passé par du JSON) reste une valeur manquante, jamais un zéro.
  function tableau(t, n) { return t && t.length ? Array.from(t, function (x) { return x === null ? NaN : x; }) : new Array(n).fill(NaN); }

  // Met un point du résultat sous la forme attendue par les variables (volumes en mL, concentrations en mol/L).
  function preparateurDePoints(simulation, resultat) {
    const solutes = resultat.solutes || [];
    const precipites = resultat.precipites || [];
    const ns = solutes.length;
    const np = precipites.length;
    const V0 = Number(simulation.becher.volume);
    const iH = solutes.findIndex(function (e) { return idDe(e) === 'H[+]'; });
    const iOH = solutes.findIndex(function (e) { return idDe(e) === 'OH[-]'; });
    const propres = simulation.conductivites || {};
    const lambda = solutes.map(function (e) {
      const p = propres[idDe(e)];
      return Number(p !== undefined && p !== null ? p : e.conductivite) || 0;
    });
    const z = solutes.map(function (e) { return Number(e.charge) || 0; });
    return function (pt) {
      const c = tableau(pt.molesSolutes, ns).map(function (x) { return x / pt.volumeTotal; });
      const g = pt.gammas;
      const d = pt.derivees || {};
      return {
        logA: pt.logActivites && pt.logActivites.length ? pt.logActivites : null,
        logG: pt.logGammas && pt.logGammas.length ? pt.logGammas : null,
        V: pt.V * 1000, V0: V0, iH: iH, iOH: iOH, lambda: lambda, z: z,
        c: c,
        n: tableau(pt.molesPrecipites, np),
        a: pt.activites && pt.activites.length ? pt.activites : (g && g.length ? c.map(function (x, k) { return x * g[k]; }) : c),
        dc: tableau(d.concentrations, ns), dn: tableau(d.molesPrecipites, np), da: tableau(d.activites, ns)
      };
    };
  }

  // ------------------------------------------------------------------ liste des variables (unit6.pas:643-737)
  D.variablesDisponibles = function (simulation, resultat) {
    const x = D.contexteExpressions(simulation, resultat);
    const l = [];
    function v(nom, interne, description, unite, famille) { l.push({ nom: nom, interne: interne, description: description, unite: unite, famille: famille }); }
    function serie(cle, liste, description, unite, famille) {
      liste.forEach(function (e, k) {
        const id = idDe(e);
        v(FAMILLES[cle].avant + id + FAMILLES[cle].apres, cle + (k + 1) + (FAMILLES[cle].derivee ? '_dV' : ''), description.replace('%', id), unite, famille);
      });
    }
    v('V', 'V', 'volume versé', 'mL', 'Volumes');
    v('V0', 'V0', 'volume de la solution présente initialement dans le bécher', 'mL', 'Volumes');
    v('Vtotal', 'Vtotal', 'somme des deux volumes précédents', 'mL', 'Volumes');
    v('pH', 'pH', '−log(activité de H⁺)', '', 'pH et pOH');
    v('pOH', 'pOH', '−log(activité de OH⁻)', '', 'pH et pOH');
    serie('c', x.solutes, 'concentration en %', 'mol/L', 'Concentrations');
    serie('n', x.precipites, 'quantité de matière du solide %', 'mol', 'Quantités de solide');
    serie('pc', x.solutes, 'cologarithme de la concentration en % (rapportée à 1 mol/L)', '', 'Cologarithmes');
    serie('pn', x.precipites, 'cologarithme de la quantité de matière du solide % (rapportée à 1 mol)', '', 'Cologarithmes');
    if (x.debye) {
      serie('a', x.solutes, 'activité de %', '', 'Activités');
      serie('pa', x.solutes, 'cologarithme de l’activité de %', '', 'Activités');
    }
    v('gamma', 'gamma', 'conductivité de la solution', 'S/m', 'Conductivité');
    if (x.derivees) {
      v('dpH_dV', 'dpH_dV', 'dérivée du pH par rapport au volume versé', '1/L', 'Dérivées');
      v('dpOH_dV', 'dpOH_dV', 'dérivée du pOH par rapport au volume versé', '1/L', 'Dérivées');
      serie('dc', x.solutes, 'dérivée, par rapport au volume versé, de la concentration en %', 'mol/L²', 'Dérivées');
      serie('dn', x.precipites, 'dérivée, par rapport au volume versé, de la quantité de matière du solide %', 'mol/L', 'Dérivées');
      serie('dpc', x.solutes, 'dérivée, par rapport au volume versé, du cologarithme de la concentration en %', '1/L', 'Dérivées');
      serie('dpn', x.precipites, 'dérivée, par rapport au volume versé, du cologarithme de la quantité de matière du solide %', '1/L', 'Dérivées');
      if (x.debye) {
        serie('da', x.solutes, 'dérivée, par rapport au volume versé, de l’activité de %', '1/L', 'Dérivées');
        serie('dpa', x.solutes, 'dérivée, par rapport au volume versé, du cologarithme de l’activité de %', '1/L', 'Dérivées');
      }
    }
    if (x.couples.length) {
      x.couples.forEach(function (c, k) {
        v('E(' + c.espece1 + '/' + c.espece2 + ')', 'Po' + (k + 1), 'potentiel redox du couple ' + c.espece2 + ' / ' + c.espece1, 'V', 'Potentiels');
      });
      v('ECS', 'ECS', 'potentiel de l’électrode au calomel saturé : 0,2444 V', 'V', 'Potentiels');
      v('ESM', 'ESM', 'potentiel de l’électrode au sulfate mercureux : 0,6513 V', 'V', 'Potentiels');
    }
    return l;
  };

  // ------------------------------------------------------------------ évaluation
  function evaluer(simulation, resultat, expression, points, contexte) {
    const analyse = D.analyserExpression(expression, contexte);
    if (!analyse.ok) return { ok: false, erreur: analyse.erreur, position: analyse.position, longueur: analyse.longueur, valeurs: [], avertissements: [] };
    const f = compiler(analyse.arbre, contexte);
    const valeurs = points.map(function (p) { const y = f(p); return isFinite(y) ? y : null; });
    const avertissements = [];
    if (points.length && analyse.variables.some(function (v) { return v.famille === 'gamma'; })) {
      const p = points[0];
      const inconnues = contexte.solutes.map(idDe).filter(function (id, k) { return p.z[k] !== 0 && p.lambda[k] === 0; });
      if (inconnues.length) avertissements.push('Conductivité ionique inconnue, comptée nulle : ' + inconnues.join(', ') + '.');
    }
    return { ok: true, erreur: '', position: -1, longueur: 0, valeurs: valeurs, avertissements: avertissements, variables: analyse.variables, explicite: analyse.explicite, interne: analyse.interne };
  }

  D.evaluerCourbe = function (simulation, resultat, expression) {
    if (!resultat || !resultat.points) return { ok: false, erreur: 'Le dosage n’est pas encore calculé.', position: -1, longueur: 0, valeurs: [], avertissements: [] };
    return evaluer(simulation, resultat, expression, resultat.points.map(preparateurDePoints(simulation, resultat)), D.contexteExpressions(simulation, resultat));
  };

  // Toutes les courbes de la simulation, et les échelles (unit1.pas:1128-1360, calcule_echelles).
  // experience (facultatif) : { points: [[x, y1, y2…]], echelles: ['gauche'|'droite'], masquees: [bool], recalculerEchelles }
  D.calculerCourbes = function (simulation, resultat, experience) {
    const trace = simulation.trace;
    const vide = { ok: false, erreurs: ['Le dosage n’est pas encore calculé.'], avertissements: [], abscisse: null, ordonnees: [], echelles: null };
    if (!resultat || !resultat.points) return vide;
    const contexte = D.contexteExpressions(simulation, resultat);
    const points = resultat.points.map(preparateurDePoints(simulation, resultat));
    const erreurs = [];
    const avertissements = [];
    function une(expression, quoi) {
      const r = evaluer(simulation, resultat, expression, points, contexte);
      if (!r.ok) erreurs.push(quoi + ' : ' + r.erreur);
      r.avertissements.forEach(function (a) { if (avertissements.indexOf(a) < 0) avertissements.push(a); });
      return r;
    }
    const abscisse = une(trace.abscisse, 'Abscisse');
    const ordonnees = trace.ordonnees.map(function (o, k) { return une(o.expression, 'Ordonnée ' + (k + 1)); });
    const echelles = calculerEchelles(trace, abscisse, ordonnees, experience, erreurs, avertissements);
    return { ok: erreurs.length === 0, erreurs: erreurs, avertissements: avertissements, abscisse: abscisse, ordonnees: ordonnees, echelles: echelles };
  };

  function etendue(listes) {
    let min = Infinity;
    let max = -Infinity;
    listes.forEach(function (l) { l.forEach(function (x) { if (x !== null && isFinite(x)) { if (x < min) min = x; if (x > max) max = x; } }); });
    return min <= max ? { min: min, max: max } : null;
  }
  function plate(e) { return Math.abs(e.min - e.max) <= Math.max(Math.abs(e.min), Math.abs(e.max)) * 1e-10; }

  function calculerEchelles(trace, abscisse, ordonnees, experience, erreurs, avertissements) {
    const m = trace.echelles || {};
    const exp = experience && experience.points && experience.points.length && experience.recalculerEchelles !== false ? experience : null;
    const parCote = { gauche: [], droite: [] };
    trace.ordonnees.forEach(function (o, k) { parCote[o.echelle === 'droite' ? 'droite' : 'gauche'].push(ordonnees[k].valeurs); });
    function manuelle(a, b, quoi) {
      if (a === null || b === null || a === '' || b === '' || !isFinite(a) || !isFinite(b)) { erreurs.push('Bornes incorrectes pour ' + quoi + '.'); return null; }
      return { min: Math.min(a, b), max: Math.max(a, b) };
    }
    // Une grandeur constante n'est pas une erreur (l'original refuse de tracer, unit1.pas:1174, 1241 et 1299) : l'échelle
    // automatique est élargie de 5 % de part et d'autre, ou de 1 autour de zéro.
    function finir(auto, e, liste, quoi) {
      let r = e;
      if (liste.length) { const x = etendue(liste.concat(r ? [[r.min, r.max]] : [])); if (x) r = x; }
      if (!r) { if (auto) avertissements.push('Aucune valeur définie pour ' + quoi + '.'); return null; }
      if (!plate(r)) return r;
      if (!auto) { erreurs.push('Les deux bornes choisies pour ' + quoi + ' sont égales.'); return r; }
      const c = (r.min + r.max) / 2;
      const marge = c === 0 ? 1 : Math.abs(c) * 0.05;
      return { min: c - marge, max: c + marge, constante: true };
    }
    const expX = exp ? [exp.points.map(function (l) { return l[0]; })] : [];
    const autoX = m.horizontaleAuto !== false;
    const x = finir(autoX, autoX ? etendue([abscisse.valeurs]) : manuelle(m.xmin, m.xmax, 'l’axe horizontal'), expX, 'l’abscisse');
    function cote(nom, auto, a, b) {
      const mesures = [];
      if (exp) for (let j = 1; j < exp.points[0].length; j++) {
        if (exp.masquees && exp.masquees[j - 1]) continue;
        if (((exp.echelles && exp.echelles[j - 1]) || 'gauche') === nom) mesures.push(exp.points.map(function (l) { return l[j]; }));
      }
      if (!parCote[nom].length && !mesures.length) return null;
      if (!parCote[nom].length) return finir(true, null, mesures, 'l’ordonnée de ' + nom);
      return finir(auto, auto ? etendue(parCote[nom]) : manuelle(a, b, 'l’axe de ' + nom), mesures, 'l’ordonnée de ' + nom);
    }
    const g = cote('gauche', m.gaucheAuto !== false, m.yminGauche, m.ymaxGauche);
    const d = cote('droite', m.droiteAuto !== false, m.yminDroite, m.ymaxDroite);
    const estPH = function (o) { return sansEspaces(o.expression) === 'pH'; };
    return {
      xmin: x ? x.min : null, xmax: x ? x.max : null,
      existeGauche: !!g, existeDroite: !!d,
      // Sans courbe à gauche, l'original garde un axe de 0 à 10 (unit1.pas:1191).
      yminGauche: g ? g.min : 0, ymaxGauche: g ? g.max : 10,
      yminDroite: d ? d.min : null, ymaxDroite: d ? d.max : null,
      abscisseConstante: !!(x && x.constante), gaucheConstante: !!(g && g.constante), droiteConstante: !!(d && d.constante),
      gaucheEstPH: trace.ordonnees.some(function (o) { return o.echelle !== 'droite' && estPH(o); }),
      droiteEstPH: trace.ordonnees.some(function (o) { return o.echelle === 'droite' && estPH(o); }),
      abscisseEstV: sansEspaces(trace.abscisse) === 'V'
    };
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
