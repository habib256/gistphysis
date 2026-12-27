#!/usr/bin/env node
/* Dozzzaqueux web — génère js/moteur/10-donnees.js à partir de base.equ et atomes.ato (3.51).
 *
 * Usage : node outils/embarquer-base.js [dossier des sources 3.51]
 *
 * Reprend la lecture de unit2.pas:1588-2976 (lecture_base) : les composants d'une espèce sont
 * cherchés parmi les espèces de base, puis aqueuses, puis minérales, puis organiques, par
 * identifiant ou par formule. Les gaz (blocage_gaz est toujours vrai, unit1.pas:6924) ne
 * servent à aucun calcul de l'original : ils sont comptés, mais pas embarqués.
 */
'use strict';
var fs = require('fs');
var chemin = require('path');

var SOURCES = process.argv[2] || chemin.join(process.env.HOME || '', 'src/dozzzaqueux-amont/src/dozzaqueux-3.51');
var SORTIE = chemin.join(__dirname, '..', 'js', 'moteur', '10-donnees.js');
var ILLISIBLE = String.fromCharCode(0xfffd);
var RESERVES = ['|', '`', String.fromCharCode(92), '$' + '{'];

/** Texte d'un fichier : UTF-8 s'il est valide, latin-1 sinon (charencstreams.pas). */
function lireTexte(nom) {
  var octets = fs.readFileSync(chemin.join(SOURCES, nom));
  var texte = octets.toString('utf8');
  if (texte.indexOf(ILLISIBLE) >= 0) texte = octets.toString('latin1');
  if (texte.charCodeAt(0) === 0xfeff) texte = texte.slice(1);
  return texte.replace(/\r/g, '');
}

function nombre(texte) {
  var v = Number(String(texte).trim().replace(',', '.'));
  if (!isFinite(v)) throw new Error('nombre illisible : ' + texte);
  return v;
}

/** atomes.ato : numéro, symbole, nom sur trois lignes (unit2.pas:1623). */
function lireAtomes() {
  var lignes = lireTexte('atomes.ato').split('\n');
  var atomes = [];
  for (var i = 0; i + 2 < lignes.length; i += 3) {
    if (lignes[i].trim() === '') break;
    atomes.push([Number(lignes[i]), lignes[i + 1].trim(), lignes[i + 2].trim()]);
  }
  atomes.sort(function (a, b) { return a[0] - b[0]; });
  // Deux retouches du fichier d'origine : krypton en double, « aluminum » pour aluminium.
  return atomes.filter(function (a, i) { return !i || atomes[i - 1][0] !== a[0]; })
    .map(function (a) { return a[0] === 13 ? [13, 'Al', 'aluminium'] : a; });
}

/** Lit les blocs <Element> : { champ: [lignes] }, noms de balises en minuscules sans espaces. */
function lireElements() {
  var lignes = lireTexte('base.equ').split('\n');
  var elements = [], courant = null, balise = null;
  for (var i = 0; i < lignes.length; i++) {
    var l = lignes[i];
    var m = /^\s*<(\/?)([^<>]+)>\s*$/.exec(l);
    if (m && !m[1]) {
      var nom = m[2].toLowerCase().replace(/[^a-z]/g, '');
      if (nom === 'element') courant = {};
      else if (courant && nom !== 'thermo') { balise = nom; courant[nom] = []; }
      else if (!courant) elements[nom] = lignes[i + 1];
    } else if (m) {
      if (/^element$/i.test(m[2])) { elements.push(courant); courant = null; }
      balise = null;
    } else if (courant && balise && l !== '') courant[balise].push(l);
  }
  return elements;
}

function champ(e, nom) { return e[nom] && e[nom].length ? e[nom][0] : ''; }
function champNombre(e, nom) { return champ(e, nom) === '' ? 0 : nombre(champ(e, nom)); }

/** Paires « coefficient, élément » lues sur des lignes alternées. */
function paires(lignes) {
  var r = [];
  for (var i = 0; i + 1 < (lignes || []).length; i += 2) r.push([nombre(lignes[i]), lignes[i + 1]]);
  return r;
}

/** log K à 25 °C : paires « valeur, température » (unit2.pas:2065) ; la dernière gagne. */
function logK25(e) {
  var l = e.logk || [], v = null;
  for (var i = 0; i + 1 < l.length; i += 2) if (l[i + 1] === '25') v = nombre(l[i]);
  return v;
}

/** Table nom -> rang, dans l'ordre de recherche de l'original (base, aqueux, minéral, organique). */
function indexer(familles, ordre, alertes) {
  var parNom = Object.create(null), rang = 0;
  ordre.forEach(function (f) {
    var local = Object.create(null);
    familles[f].forEach(function (e) {
      var id = champ(e, 'identifiant');
      var formule = f === 'de_base' ? '' : champ(e, 'formulebrute');
      e.rang = rang++;
      if (id in local || id in parNom) alertes.push('identifiant déjà pris (' + f + ') : ' + id);
      [id, formule].forEach(function (n) { if (n && !(n in local)) local[n] = e.rang; });
    });
    Object.keys(local).forEach(function (n) { if (!(n in parNom)) parNom[n] = local[n]; });
  });
  return parNom;
}

function construire() {
  var elements = lireElements();
  var familles = { de_base: [], aqueux: [], mineral: [], organique: [], gazeux: [] };
  var ordre = ['de_base', 'aqueux', 'mineral', 'organique'], alertes = [], lignes = {};
  elements.forEach(function (e) {
    var type = champ(e, 'typegenerique');
    if (!familles[type]) throw new Error('type générique inconnu : ' + type);
    familles[type].push(e);
  });
  var parNom = indexer(familles, ordre, alertes);
  ordre.forEach(function (f) {
    lignes[f] = familles[f].map(function (e) { return ligne(f, e, parNom, alertes); });
  });
  return { version: elements.version, date: elements.date, lignes: lignes, gaz: familles.gazeux.length, alertes: alertes };
}

function compositionBase(e) {
  var atomes = paires(e.atomesconstitutifs || e.formulebrute);
  if (!atomes.length) atomes = [[1, champ(e, 'representantdelelement')]];
  return atomes.map(function (p) { return p[0] + ' ' + p[1].trim(); }).join(',');
}

function compositionAutre(e, id, parNom) {
  var liste = paires(e.composition);
  // Erreur de base.equ : « 1 SCN[-] + 4 Cu[2+] » pour Cu(SCN)4[2-] ; coefficients intervertis.
  if (id === 'Cu(SCN)4[2-]' && Number(liste[1][0]) === 4) liste = [[4, liste[0][1]], [1, liste[1][1]]];
  return liste.map(function (p) {
    if (!(p[1] in parNom)) throw new Error(id + ' : composant introuvable « ' + p[1] + ' »');
    return p[0] + ' ' + parNom[p[1]].toString(36);
  }).join(',');
}

/** Une espèce sur une ligne, champs séparés par une barre (voir l'en-tête du fichier produit). */
function ligne(famille, e, parNom, alertes) {
  var id = champ(e, 'identifiant'), base = famille === 'de_base';
  var logK = base ? 0 : logK25(e);
  if (logK === null) alertes.push('pas de log K à 25 °C (0 dans l’original) : ' + id);
  var champs = [id, champ(e, 'synonyme'), champ(e, famille === 'organique' ? 'genre' : 'soustype'),
    champNombre(e, 'charge'), champNombre(e, 'conductivite'), champNombre(e, 'rayon'),
    champNombre(e, base ? 'massemolaire' : 'massevolumique'),
    base ? '' : champ(e, 'formulebrute'), logK === null ? '' : logK,
    base ? compositionBase(e) : compositionAutre(e, id, parNom)];
  champs = champs.map(function (c) { return c === 0 ? '' : String(c); });
  champs.forEach(function (c) {
    RESERVES.forEach(function (r) { if (c.indexOf(r) >= 0) throw new Error('caractère réservé dans ' + id + ' : ' + c); });
  });
  return champs.join('|');
}

function ecrire() {
  var d = construire(), atomes = lireAtomes(), q = RESERVES[1];
  var texte = [
    '/* Dozzzaqueux web — base de données de Dozzzaqueux 3.51 (base.equ version ' + d.version + ' du ' + d.date + ', atomes.ato).',
    ' * Jean-Marie Biansan, GPL v2 ou ultérieure. FICHIER GÉNÉRÉ par outils/embarquer-base.js : ne pas modifier.',
    ' * Une espèce par ligne : identifiant|synonyme|sous-type ou genre|charge|conductivité|rayon (Å)|',
    ' *   masse molaire (base) ou masse volumique (minéraux)|formule brute|log K à 25 °C|composition.',
    ' * Composition : « coefficient symbole » (base) ou « coefficient rang en base 36 » (rang : base, aqueux, minéral, organique).',
    ' * Gaz non embarqués : ' + d.gaz + '. */',
    '(function (racine) {',
    "  'use strict';",
    '  var Dozzz = racine.Dozzz;',
    '  Dozzz.donnees = {',
    '    version: ' + Number(d.version) + ',',
    '    date: ' + JSON.stringify(d.date) + ',',
    '    atomes: ' + q + atomes.map(function (a) { return a.join('|'); }).join('\n') + q + ',',
    '    base: ' + q + d.lignes.de_base.join('\n') + q + ',',
    '    aqueux: ' + q + d.lignes.aqueux.join('\n') + q + ',',
    '    mineral: ' + q + d.lignes.mineral.join('\n') + q + ',',
    '    organique: ' + q + d.lignes.organique.join('\n') + q,
    '  };',
    "})(typeof globalThis !== 'undefined' ? globalThis : self);",
    ''
  ].join('\n');
  fs.writeFileSync(SORTIE, texte);
  console.log(SORTIE + ' : ' + Math.round(Buffer.byteLength(texte) / 1024) + ' Kio');
  Object.keys(d.lignes).forEach(function (f) { console.log('  ' + f + ' : ' + d.lignes[f].length); });
  console.log('  gazeux (non embarqués) : ' + d.gaz);
  d.alertes.forEach(function (a) { console.log('  à noter : ' + a); });
}

ecrire();
