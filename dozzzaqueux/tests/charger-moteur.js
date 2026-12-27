/*
 * Charge les scripts du moteur Dozzzaqueux (scripts classiques) dans un contexte vm de Node,
 * dans l'ordre des numéros, comme le ferait un navigateur. Aucune dépendance.
 *
 *   const { charger } = require('./charger-moteur.js');
 *   const Dozzz = charger();            // ou charger({ seulement: /^[0-4]\d-/ })
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const DOSSIER_MOTEUR = path.join(__dirname, '..', 'js', 'moteur');
const EXEMPLES_EMBARQUES = 'exemples-embarques.js';

function fichiersMoteur() {
  const tous = fs.readdirSync(DOSSIER_MOTEUR);
  const numerotes = tous.filter((f) => /^\d\d-.*\.js$/.test(f)).sort();
  return tous.includes(EXEMPLES_EMBARQUES) ? numerotes.concat([EXEMPLES_EMBARQUES]) : numerotes;
}

function charger(options) {
  const filtre = (options && options.seulement) || /./;
  const contexte = vm.createContext({ console, performance });
  for (const f of fichiersMoteur().filter((n) => filtre.test(n))) {
    vm.runInContext(fs.readFileSync(path.join(DOSSIER_MOTEUR, f), 'utf8'), contexte, { filename: f });
  }
  return contexte.Dozzz;
}

module.exports = { charger, fichiersMoteur, DOSSIER_MOTEUR };
