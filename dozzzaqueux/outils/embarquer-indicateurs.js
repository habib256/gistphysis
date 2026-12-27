#!/usr/bin/env node
/*
 * Réécrit les données des indicateurs colorés dans js/moteur/70-indicateurs.js, entre les deux repères.
 * Usage : node outils/embarquer-indicateurs.js <chemin de indic_ph.xml>
 */
'use strict';
const fs = require('fs');
const path = require('path');

if (!process.argv[2]) { console.error('Usage : node outils/embarquer-indicateurs.js <indic_ph.xml>'); process.exit(2); }
const texte = fs.readFileSync(process.argv[2], 'utf8');

// Noms sans accents dans le fichier d'origine : seul le nom affiché change, l'original est gardé.
const NOMS = {
  'Erythrosine, sel de disodium': 'Érythrosine, sel de disodium',
  'p-Dimethylaminobenzene (jaune de methyle)': 'Jaune de méthyle (p-diméthylaminoazobenzène)',
  'Methylorange ou helianthine': 'Méthylorange ou hélianthine',
  'Bleu de bromophenol': 'Bleu de bromophénol',
  'Rouge congo': 'Rouge Congo',
  'Rouge de cresol (1-crésolsulfonephtaléine)': 'Rouge de crésol (1-crésolsulfonephtaléine)',
  'Vert de bromocresol': 'Vert de bromocrésol',
  'Rouge de methyle': 'Rouge de méthyle',
  'Pourpre de bromocresol': 'Pourpre de bromocrésol',
  'Rouge de chlorophenol': 'Rouge de chlorophénol',
  'Rouge de bromophenol': 'Rouge de bromophénol',
  'Rouge de phenol': 'Rouge de phénol',
  'Phenolphtaleine': 'Phénolphtaléine',
  'Thymolphtaleine': 'Thymolphtaléine',
  'Bleu de nil': 'Bleu de Nil'
};
function champ(bloc, nom) {
  const m = new RegExp('<' + nom + '>\\s*([^<]*?)\\s*</' + nom + '>').exec(bloc);
  if (!m) throw new Error('Champ absent : ' + nom);
  return m[1];
}
function nombres(bloc, noms) {
  return noms.map(function (n) {
    const x = Number(champ(bloc, n));
    if (!isFinite(x)) throw new Error('Nombre illisible : ' + n);
    return x;
  });
}
const blocs = texte.match(/<Indicateur>[\s\S]*?<\/Indicateur>/g) || [];
if (blocs.length !== Number(champ(texte, 'Nombre indicateurs'))) throw new Error('Nombre d’indicateurs incohérent');
const lignes = blocs.map(function (b) {
  const deux = champ(b, 'Nombre de saut') === '2';
  const nom = champ(b, 'Nom');
  const d = [NOMS[nom] || nom, nom, nombres(b, ['pH debut', 'pH fin'].concat(deux ? ['pH debut2', 'pH fin2'] : [])),
    [nombres(b, ['H acide', 'S acide', 'V acide']), nombres(b, ['H base', 'S base', 'V base'])]];
  if (deux) d[3].push(nombres(b, ['H base2', 'S base2', 'V base2']));
  return '    ' + JSON.stringify(d);
});
const cible = path.join(__dirname, '..', 'js', 'moteur', '70-indicateurs.js');
const avant = fs.readFileSync(cible, 'utf8');
const apres = avant.replace(/(\/\/ <donnees>[^\n]*\n)[\s\S]*?( *\/\/ <\/donnees>)/, function (t, a, z) {
  return a + '  const DONNEES = [\n' + lignes.join(',\n') + '\n  ];\n' + z;
});
if (apres.indexOf(lignes[0]) < 0) throw new Error('Repères introuvables dans 70-indicateurs.js');
fs.writeFileSync(cible, apres);
console.log(lignes.length + ' indicateurs');
