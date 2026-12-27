/* Lance tous les tests du moteur : calcul-*.js et fichiers-*.js. Sortie 1 si l'un échoue. */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

let rates = 0;
fs.readdirSync(__dirname).filter((f) => /^(calcul|fichiers)-.*\.js$/.test(f)).sort().forEach((f) => {
  console.log('\n=== ' + f);
  try { execFileSync(process.execPath, [path.join(__dirname, f)], { stdio: 'inherit' }); } catch (e) { rates++; }
});
console.log(rates ? '\n' + rates + ' fichier(s) de test en échec' : '\nTous les fichiers de test passent');
process.exitCode = rates ? 1 : 0;
