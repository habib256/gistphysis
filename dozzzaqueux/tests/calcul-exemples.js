/* Les 15 exemples .doz de l'original : réactions, nombre de points, bornes automatiques des axes,
 * lois de conservation et d'action de masse à chaque point, durées. */
'use strict';
const D = require('./charger-moteur.js').charger();
const { exemples } = require('./calcul-lecteur-doz.js');
const { verifier, proche, bilan, lois } = require('./calcul-outils.js');

// Écart connu sur les potentiels (voir docs/MOTEUR.md) : le fichier vient d'une version antérieure.
const TOLERANCE_POTENTIEL = 0.002;
const memeReaction = (e) => e.split(' = ').map((c) => c.split(' + ').sort().join('+')).join('=');

exemples().forEach(({ nom, simulation: s }) => {
  const court = nom.slice(0, 46), p = D.preparerDosage(s), redox = !s.options.empecherRedox;
  verifier(p.ok, court + ' préparé');
  const doz = s.reactions.map((r) => memeReaction(r.equation)).sort().join('\n');
  verifier(p.reactions.map((r) => memeReaction(r.equation)).sort().join('\n') === doz, court + ' : mêmes réactions');
  const debut = performance.now(), r = D.calculerDosage(s), duree = performance.now() - debut;
  verifier(r.ok && r.points.every((x) => x.calcule), court + ' : tous les points calculés');
  verifier(r.points.length === s.options.nombrePoints + 1, court + ' : ' + r.points.length + ' points, ' + (s.options.nombrePoints + 1) + ' dans l’original');
  const ecart = bornes(court, s, r, redox);
  const l = lois(D, s, r);
  verifier(l.matiere < 1e-11 && l.charge < 1e-11, court + ' : conservation ' + l.matiere + ' ' + l.charge);
  verifier(l.action < 1e-9 && l.saturation < 1e-8 && l.negatif >= 0, court + ' : lois ' + JSON.stringify(l));
  console.log('  ' + [court.padEnd(46), String(r.points.length).padStart(5) + ' pts', duree.toFixed(0).padStart(5) + ' ms',
    'bornes ' + ecart.toExponential(1), 'matière ' + l.matiere.toExponential(1), 'charge ' + l.charge.toExponential(1), 'action ' + l.action.toExponential(1)].join('  '));
});
bilan('Exemples');

/** Compare les bornes automatiques enregistrées dans le .doz ; rend le plus grand écart rapporté à
 *  l'étendue de l'axe. Une échelle manuelle, ou sans courbe, n'apprend rien. */
function bornes(nom, s, r, redox) {
  const c = D.calculerCourbes(s, r), e = c.echelles, z = s.trace.echelles;
  let pire = 0;
  verifier(c.ok, nom + ' : courbes ' + c.erreurs.join(' '));
  const comparer = (a, b, etendue, quoi) => {
    pire = Math.max(pire, Math.abs(a - b) / etendue);
    proche(a, b, 0, redox ? TOLERANCE_POTENTIEL : 1e-8 * etendue, nom + ' ' + quoi);
  };
  comparer(e.xmin, z.xmin, z.xmax - z.xmin, 'xmin'); comparer(e.xmax, z.xmax, z.xmax - z.xmin, 'xmax');
  [['gauche', e.yminGauche, e.ymaxGauche], ['droite', e.yminDroite, e.ymaxDroite]].forEach(([cote, a, b]) => {
    const d = z[cote];
    if (!d[2] || !s.trace.ordonnees.some((o) => o.echelle === cote)) return;
    comparer(a, d[0], d[1] - d[0], 'min ' + cote); comparer(b, d[1], d[1] - d[0], 'max ' + cote);
  });
  return pire;
}
