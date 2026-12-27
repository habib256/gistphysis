'use strict';
/*
 * Exemples calculés par le vrai moteur : les bornes des courbes sont comparées à celles que
 * Dozzzaqueux 3.51 a écrites dans les .doz (échelles automatiques).
 */
const assert = require('assert');
const { charger } = require('./charger-moteur.js');
const D = charger();
if (typeof D.calculerDosage !== 'function') { console.log('fichiers-exemples : moteur de calcul absent, NON FAIT'); process.exit(0); }
const detail = process.argv.includes('--detail');
const TOLERANCE = 0.01;      // part de l'étendue de l'axe
let compares = 0;
const ecarts = [];
D.exemples().forEach((e) => {
  const s = D.lireDoz(e.texte).simulation;
  const r = D.calculerDosage(s);
  assert(r.ok, e.fichier + ' : ' + r.erreurs.join());
  const c = D.calculerCourbes(s, r);
  assert(c.ok, e.fichier + ' : ' + c.erreurs.join());
  const m = s.trace.echelles;
  const axes = [];
  if (m.horizontaleAuto) axes.push(['x', m.xmin, m.xmax, c.echelles.xmin, c.echelles.xmax]);
  if (m.gaucheAuto && c.echelles.existeGauche) axes.push(['gauche', m.yminGauche, m.ymaxGauche, c.echelles.yminGauche, c.echelles.ymaxGauche]);
  if (m.droiteAuto && c.echelles.existeDroite) axes.push(['droite', m.yminDroite, m.ymaxDroite, c.echelles.yminDroite, c.echelles.ymaxDroite]);
  axes.forEach((a) => {
    const d = Math.max(Math.abs(a[1] - a[3]), Math.abs(a[2] - a[4])) / (a[2] - a[1]);
    compares++;
    if (detail) console.log(e.fichier, a.join(' '), 'écart', d.toExponential(1), r.points.length + ' points, original ' + s.doz.nombrePointsCalcules);
    if (!(d <= TOLERANCE)) ecarts.push(e.fichier + ' ' + a.join(' '));
  });
});
assert.deepStrictEqual(ecarts, []);

// Toutes les variables proposées se calculent, avec dérivées et Debye-Hückel ; les exports aussi.
['H3PO4_par_soude_derivee_pH.doz', 'melange_chlorure_iodure_par_ion_argent.doz', 'ions_ferreux_par_permanganate.doz'].forEach((f) => {
  const s = D.lireDoz(D.exemples().filter((e) => e.fichier === f)[0].texte).simulation;
  s.options.calculDerivees = true; s.options.debyeHuckel = true; s.options.pasAdaptatif = false; s.options.nombrePoints = 20;
  const r = D.calculerDosage(s);
  assert(r.ok, f + ' : ' + r.erreurs.join());
  D.variablesDisponibles(s, r).forEach((v) => {
    const e = D.evaluerCourbe(s, r, v.nom);
    assert(e.ok, v.nom + ' : ' + e.erreur);
    assert(e.valeurs.some((x) => x !== null) || /^(d?p|E\()/.test(v.nom), v.nom + ' toujours indéfinie');
    assert.strictEqual(e.valeurs.length, r.points.length);
  });
  assert(D.exporterCsvCourbes(s, r).ok && D.exporterCsvResultats(s, r).ok && D.exporterRw3Courbes(s, r).ok && D.exporterRw3Resultats(s, r).ok);
  // Avant le calcul, la liste des variables est la même.
  assert.deepStrictEqual(D.variablesDisponibles(s).map((v) => v.nom).join(), D.variablesDisponibles(s, r).map((v) => v.nom).join());
});
console.log('fichiers-exemples : réussi, ' + compares + ' axes comparés à l’original');
