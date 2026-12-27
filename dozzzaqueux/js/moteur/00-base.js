/* Dozzzaqueux web — espace de noms, constantes, utilitaires, formules brutes, compositions atomiques.
 * Portage de Dozzzaqueux 3.51 (Jean-Marie Biansan, GPL v2 ou ultérieure) : unit2.pas et gibbs.pas.
 */
(function (racine) {
  'use strict';
  var Dozzz = racine.Dozzz = racine.Dozzz || {};

  /** Constantes de l'original (gibbs.pas:11-14, unit1.pas:7387). */
  Dozzz.CONSTANTES = Object.freeze({
    R: 8.314,                 // J/(mol.K)
    TEMPERATURE: 298.15,      // K ; la base est donnée à 25 °C (voir docs/MOTEUR.md, écart sur 298 K)
    A_DEBYE: 0.5091,          // (L/mol)^(1/2)
    B_DEBYE: 3.286,           // nm^-1.(L/mol)^(1/2)
    PENTE_NERNST: 0.05915,    // V
    E0_O2_H2O: 1.2715,        // V, couple O2(aq)/H2O
    MASSE_MOLAIRE_EAU: 18,    // g/mol, quantité de solvant : V * 1000 / 18 (unit1.pas:7065)
    PLUS_PETITE_CONCENTRATION: 1e-20
  });
  Dozzz.LN10 = Math.LN10;
  Dozzz.SOLVANT = 'H2O';

  /** Numéro « atomique » de la charge dans une composition (unit2.pas:248). */
  var CHARGE = Dozzz.CHARGE = -1;

  // ---------------------------------------------------------------- nombres

  /** Nombre écrit avec un point ou une virgule ; NaN si la syntaxe est mauvaise. */
  Dozzz.lireNombre = function (texte) {
    if (typeof texte === 'number') return texte;
    var t = String(texte == null ? '' : texte).trim().replace(',', '.');
    var x = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t) ? Number(t) : NaN;
    return isFinite(x) ? x : NaN;                 // « 1e999 » dépasse les nombres de JavaScript
  };

  /** Arrondi à n chiffres significatifs (floattostrf ffgeneral, unit1.pas:7320). */
  Dozzz.arrondirSignificatif = function (x, n) {
    return isFinite(x) ? Number(Number(x).toPrecision(n)) : x;
  };

  /** Écriture d'un coefficient, comme floattostr (15 chiffres significatifs). */
  Dozzz.texteNombre = function (x) { return String(Number(Number(x).toPrecision(15))); };

  // --------------------------------------------------- compositions atomiques

  /** Ajoute n atomes z à une composition [{ z, n }] ; l'atome disparaît si le total est nul
   *  (unit2.pas:858). Les sommes sont nettoyées à 1e-9 près : JavaScript n'a que 64 bits. */
  function ajouterAtome(compo, z, n) {
    for (var i = 0; i < compo.length; i++) {
      if (compo[i].z !== z) continue;
      compo[i].n = Math.round((compo[i].n + n) * 1e9) / 1e9;
      if (compo[i].n === 0) compo.splice(i, 1);
      return;
    }
    if (n !== 0) compo.push({ z: z, n: n });
  }
  Dozzz.ajouterAtome = ajouterAtome;

  /** somme += x * terme (unit2.pas:882). */
  Dozzz.ajouterComposition = function (x, somme, terme) {
    for (var i = 0; i < terme.length; i++) ajouterAtome(somme, terme[i].z, x * terme[i].n);
  };

  /** Tri par numéro atomique, la charge (-1) en premier (unit2.pas:424). */
  Dozzz.trierComposition = function (compo) {
    return compo.sort(function (a, b) { return a.z - b.z; });
  };

  /** Nombre d'atomes z dans une composition (unit2.pas:220). */
  Dozzz.nombreAtomes = function (compo, z) {
    for (var i = 0; i < compo.length; i++) if (compo[i].z === z) return compo[i].n;
    return 0;
  };

  // --------------------------------------------------------- formules brutes

  /** Charge écrite entre crochets à la fin : [-], [2-], [+], [2+]... ; null si mal formée. */
  function lireCharge(texte) {
    var m = /^\[(\d*)([+-])\]$/.exec(texte);
    if (!m) return null;
    return (m[2] === '-' ? -1 : 1) * (m[1] === '' ? 1 : Number(m[1]));
  }

  /** Composition atomique d'une formule brute sans parenthèses, « Fe2O3 », « SO4[2-] »
   *  (unit2.pas:607) ; null si la formule est refusée. */
  Dozzz.compositionDeFormule = function (formule) {
    var compo = [], reste = String(formule || ''), numeros = Dozzz.numerosAtomiques();
    if (reste === '') return null;
    while (reste !== '') {
      if (reste.charAt(0) === '[') {
        var charge = lireCharge(reste);
        if (charge === null) return null;
        ajouterAtome(compo, CHARGE, charge);
        break;
      }
      var m = /^([A-Z][a-z]?)(\d+(?:[.,]\d+)?)?/.exec(reste);
      if (!m || !numeros[m[1]]) return null;
      ajouterAtome(compo, numeros[m[1]], m[2] === undefined ? 1 : Dozzz.lireNombre(m[2]));
      reste = reste.slice(m[0].length);
    }
    return Dozzz.trierComposition(compo);
  };

  /** Formule brute d'une composition, charge à la fin (unit1.pas:7096 et 7329). */
  Dozzz.formuleDeComposition = function (compo) {
    var symboles = Dozzz.symbolesAtomiques(), texte = '', charge = 0;
    compo.forEach(function (a) {
      if (a.z === CHARGE) charge = a.n;
      else texte += symboles[a.z] + (a.n === 1 ? '' : Dozzz.texteNombre(a.n));
    });
    if (charge === 0) return texte;
    var valeur = Math.abs(charge) === 1 ? '' : Dozzz.texteNombre(Math.abs(charge));
    return texte + '[' + valeur + (charge > 0 ? '+' : '-') + ']';
  };

  function sansCharge(compo) { return compo.filter(function (a) { return a.z !== CHARGE; }); }

  /** Compare une composition cherchée à celle d'une espèce (unit2.pas:450-595).
   *  mode : 'egal' (charge comprise) ; sans la charge et avec les mêmes éléments :
   *  'sup' (au moins autant d'atomes), 'inf' (au plus autant), 'parmi' (quantités libres). */
  Dozzz.comparerCompositions = function (cherchee, espece, mode) {
    var a = mode === 'egal' ? cherchee : sansCharge(cherchee);
    var b = mode === 'egal' ? espece : sansCharge(espece);
    if (!a.length || a.length !== b.length) return false;
    return a.every(function (x, i) {
      if (x.z !== b[i].z) return false;
      if (mode === 'egal') return x.n === b[i].n;
      return mode === 'parmi' || (mode === 'sup' ? b[i].n >= x.n : b[i].n <= x.n);
    });
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
