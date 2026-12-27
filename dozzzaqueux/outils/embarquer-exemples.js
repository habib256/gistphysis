#!/usr/bin/env node
/*
 * Embarque les 15 exemples de Dozzzaqueux 3.51 dans js/moteur/exemples-embarques.js, au caractère près.
 * Usage : node outils/embarquer-exemples.js <dossier des sources de Dozzzaqueux 3.51>
 */
'use strict';
const fs = require('fs');
const path = require('path');

const source = process.argv[2];
if (!source) { console.error('Usage : node outils/embarquer-exemples.js <dossier des sources>'); process.exit(2); }

const trouves = [];
(function parcourir(dossier) {
  fs.readdirSync(dossier, { withFileTypes: true }).forEach(function (e) {
    const c = path.join(dossier, e.name);
    if (e.isDirectory()) parcourir(c);
    else if (/\.doz$/i.test(e.name)) trouves.push(c);
  });
})(source);
if (trouves.length !== 15) { console.error('15 fichiers .doz attendus, trouvés : ' + trouves.length); process.exit(1); }

const exemples = trouves.map(function (c) {
  const octets = fs.readFileSync(c);
  const texte = octets.toString('utf8');
  if (!Buffer.from(texte, 'utf8').equals(octets)) throw new Error('Fichier non UTF-8 : ' + c);
  return { fichier: path.basename(c), dossier: path.basename(path.dirname(c)), texte: texte };
}).sort(function (a, b) {
  const x = a.dossier + '/' + a.fichier;
  const y = b.dossier + '/' + b.fichier;
  return x < y ? -1 : (x > y ? 1 : 0);
});

const corps = exemples.map(function (e) { return '    ' + JSON.stringify(e); }).join(',\n');
const sortie = [
  '/* Dozzzaqueux web — les 15 exemples de Dozzzaqueux 3.51 (Jean-Marie Biansan, GPL v2 ou ultérieure).',
  ' * FICHIER GÉNÉRÉ par outils/embarquer-exemples.js : ne pas modifier. Textes identiques aux .doz d’origine. */',
  '(function (racine) {',
  "  'use strict';",
  '  var Dozzz = racine.Dozzz = racine.Dozzz || {};',
  '  var EXEMPLES = [',
  corps,
  '  ];',
  '  /** [{ fichier, dossier, texte }] : une copie, triée par dossier puis par fichier. */',
  '  Dozzz.exemples = function () {',
  '    return EXEMPLES.map(function (e) { return { fichier: e.fichier, dossier: e.dossier, texte: e.texte }; });',
  '  };',
  "})(typeof globalThis !== 'undefined' ? globalThis : self);",
  ''
].join('\n');
const cible = path.join(__dirname, '..', 'js', 'moteur', 'exemples-embarques.js');
fs.writeFileSync(cible, sortie);
console.log(exemples.length + ' exemples, ' + sortie.length + ' caractères');
