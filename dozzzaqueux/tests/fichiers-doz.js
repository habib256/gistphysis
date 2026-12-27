'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { charger } = require('./charger-moteur.js');
const D = charger();
const j = (x) => JSON.parse(JSON.stringify(x));
const ex = D.exemples();
assert.strictEqual(ex.length, 15);

// Textes embarqués identiques aux originaux, si les sources sont là.
const sources = process.env.DOZ_EXEMPLES || path.join(process.env.HOME || '', 'src/dozzzaqueux-amont/src/dozzaqueux-3.51/Exemples');
if (fs.existsSync(sources)) ex.forEach((e) => assert.strictEqual(e.texte, fs.readFileSync(path.join(sources, e.dossier, e.fichier), 'utf8'), e.fichier));
else console.log('fichiers-doz : sources absentes, comparaison aux originaux NON FAITE');

ex.forEach((e) => {
  const r = D.lireDoz(e.texte);
  assert(r.ok, e.fichier + ' : ' + r.erreur);
  // Un seul exemple nomme une espèce que la base ne connaît pas (décochée).
  if (e.fichier === 'H3PO4_par_soude.doz') assert(r.avertissements.length === 1 && /inconnue\(s\) de la base.*Na2P2O7\[2-\]/.test(r.avertissements[0]), e.fichier);
  else assert.deepStrictEqual(j(r.avertissements), [], e.fichier);
  // Aller-retour fidèle : identique caractère par caractère.
  assert.strictEqual(D.ecrireDoz(r.simulation, { fidele: true }), e.texte, e.fichier);
  // Écriture normale : seules des balises de la 3.51 s'ajoutent, et la simulation relue est la même.
  const complet = D.ecrireDoz(r.simulation);
  const lignes = complet.split(/\r?\n/);
  let k = 0;
  e.texte.split(/\r?\n/).forEach((l) => { while (k < lignes.length && lignes[k] !== l) k++; assert(k < lignes.length, e.fichier + ' perd ' + l); k++; });
  const r2 = D.lireDoz(complet).simulation;
  const nu = (s) => { const x = j(s); delete x.doz; return x; };
  assert.deepStrictEqual(nu(r2), nu(r.simulation), e.fichier);
});

// Fichier tronqué à chaque ligne : toujours refusé, sauf si seule la fin de ligne finale manque.
[ex[0], ex[14]].forEach((e) => {
  const l = e.texte.split(/\r?\n/).filter((x, i, t) => i < t.length - 1);
  for (let n = 0; n < l.length; n++) {
    const r = D.lireDoz(l.slice(0, n).join('\n'));
    assert(!r.ok && r.simulation === null && /[a-zé]/.test(r.erreur), n + ' lignes acceptées');
  }
  assert(D.lireDoz(l.join('\n')).ok);
  // Une ligne supprimée ou remplacée ne lève jamais d'exception.
  for (let n = 0; n < l.length; n++) {
    [l.slice(0, n).concat(l.slice(n + 1)), l.map((x, i) => (i === n ? '###' : x))].forEach((t) => { const r = D.lireDoz(t.join('\n')); assert(r.ok ? r.simulation : r.erreur); });
  }
});
const abime = (a, b) => D.lireDoz(ex[0].texte.replace(a, () => b));
assert(/pas une simulation/.test(D.lireDoz('bonjour').erreur));
assert(/vide/.test(D.lireDoz('').erreur) && /vide/.test(D.lireDoz(null).erreur));
let r = abime(/(Volume bécher\r?\n)[^\r\n]*/, 'Volume bécher\nabc'); assert(/Nombre attendu/.test(r.erreur) && /ligne \d+/.test(r.erreur), r.erreur);
r = abime(/(Espéces bécher\r?\n)[^\r\n]*/, 'Espéces bécher\n99999'); assert(/impossible/.test(r.erreur));

// Champs demandés par l'interface.
const s = D.lireDoz(ex[0].texte).simulation;
s.options.calculDerivees = true; s.options.diviseurDerivee = 5000; s.presentation.legendeAPart = false; s.trace.ordonnees[0].legende = 'Mon pH';
s.options.pasAdaptatif = true; s.options.nombrePoints = 250; s.conductivites = { 'H[+]': 350 }; s.presentation.titre = 'a\nb';
const t = D.lireDoz(D.ecrireDoz(s)).simulation;
assert(t.options.calculDerivees && t.options.diviseurDerivee === 5000 && t.presentation.legendeAPart === false && t.trace.ordonnees[0].legende === 'Mon pH');
assert(t.options.nombrePoints === 250 && t.conductivites['H[+]'] === 350 && t.presentation.titre === 'a b');
assert(D.lireDoz(D.ecrireDoz(s, { fidele: true })).simulation.trace.ordonnees[0].legende === 'Mon pH');
const vide = D.simulationVide(); vide.trace.ordonnees = [{ expression: 'pH', couleur: 0, taillePoint: 2, epaisseur: 1, style: 'plus', joindre: true, echelle: 'droite' }];
assert.deepStrictEqual(j(D.lireDoz(D.ecrireDoz(vide)).simulation.trace.ordonnees[0]), Object.assign({ legende: 'pH' }, j(vide.trace.ordonnees[0])));
[[0.1, '0.1'], [1e-5, '1E-5'], [1.5e-7, '1.5E-7'], [0.0001, '0.0001'], [-12.5, '-12.5'], [1e15, '1E15'], [123456, '123456'], [1 / 3, '0.333333333333333']].forEach(([x, m]) => assert.strictEqual(D.nombrePascal(x), m));
assert(D.couleurVersCss(255) === '#ff0000' && D.cssVersCouleur('#ff0000') === 255);
require('../js/moteur/60-doz.js');       // TextDecoder n'existe pas dans le contexte vm
const D0 = globalThis.Dozzz;
assert.strictEqual(D0.decoderTexte(Uint8Array.from([0x62, 0xE9])), 'bé'); assert.strictEqual(D0.decoderTexte(Buffer.from('bé')), 'bé');

// Exports.
const sim = D.simulationVide();
sim.trace.ordonnees = [{ expression: '[H[+]]', echelle: 'gauche' }, { expression: 'pN(S(s))', echelle: 'droite' }];
const res = { solutes: [{ id: 'H[+]', charge: 1, conductivite: 350 }], precipites: [{ id: 'S(s)' }], couplesRedox: [], points: [
  { V: 0, volumeTotal: 0.01, molesSolutes: [1e-3], molesPrecipites: [0], gammas: [1] }, { V: 0.01, volumeTotal: 0.02, molesSolutes: [1e-3], molesPrecipites: [0.01], gammas: [1] }] };
assert.strictEqual(D.exporterCsvCourbes(sim, res).texte, 'V;[H[+]];pN(S(s))\r\n0;0,1;NAN\r\n10;0,05;2\r\n');
assert.strictEqual(D.exporterCsvResultats(sim, res, { pointDecimal: true }).texte, 'Volume;H[+];S(s)\r\nmL;Conc.(mol/L);Quantité (mol)\r\n0;0.1;0\r\n10;0.05;0.01\r\n');
const rw = D.exporterRw3Courbes(sim, res);
assert(rw.avertissements.length === 1 && rw.texte.startsWith('EVARISTE REGRESSI WINDOWS 1.0\r\n£3 NOM VAR\r\nabscisse\r\nord1\r\nord2\r\n'));
assert.strictEqual(D.encoderWindows1252('£')[0], 163);
const relu = D.lireExperience(rw.texte, { nomFichier: 'a.rw3' });
assert.deepStrictEqual(j([relu.noms, relu.points]), [['abscisse', 'ord1', 'ord2'], [[0, 0.1, 0], [10, 0.05, 2]]]);
assert(D.exporterRw3Resultats(sim, res).ok && !D.exporterCsvCourbes(sim, null).ok);

// Import d'une expérience.
const P = [[0, 2.1], [1, 2.5]];
['V;pH\n0;2,1\n1;2,5\n\n', 'V pH\r\n 0  2.1\r\n1 2.5', '0\t2,1\n1\t2,5', 'x,y\n0,2.1\n1,2.5'].forEach((x) => { const e = D.lireExperience(x); assert(e.ok, e.erreur); assert.deepStrictEqual(j(e.points), P, x); });
r = D.lireExperience('a;b;c\n1;;3\n4;NAN;6\n'); assert.deepStrictEqual(j(r.points), [[1, null, 3], [4, null, 6]]);
r = D.lireExperience('a;b\n1;2\n3;4', { colonneAbscisse: 2 }); assert.deepStrictEqual(j([r.noms, r.points]), [['b', 'a'], [[2, 1], [4, 3]]]);
r = D.lireExperience('a;b\n1;2\n3;abc\n5'); assert(!r.ok); assert.deepStrictEqual(j(r.erreurs), ['Ligne 3, colonne 2 : « abc » n’est pas un nombre.', 'Ligne 4 : 1 valeur(s) au lieu de 2.']);
r = D.lireExperience('1;2\n' + 'x;1\n'.repeat(30)); assert(r.erreurs.length === 11 && /30/.test(r.erreurs[10]));
assert(!D.lireExperience('').ok && !D.lireExperience('bonjour').ok && !D.lireExperience('1;2', { colonneAbscisse: 5 }).ok && !D.lireExperience('EVARISTE REGRESSI WINDOWS 1.0').ok);

// Faisceau.
const f = D.lireDoz(ex[0].texte).simulation;
const params = D.parametresFaisceau(f);
const pb = params.filter((p) => p.cle === 'burette')[0];
const v = D.varianteFaisceau(f, pb, 0.42);
assert(v.burette.especes[0].concentration === 0.42 && f.burette.especes[0].concentration !== 0.42 && v.becher.especes[0].concentration === f.becher.especes[0].concentration);
assert.deepStrictEqual(j(D.valeursFaisceau(pb, { type: 'arithmetique', premiere: 0.1, pas: 0.1, nombre: 3 }).valeurs), [0.1, 0.2, 0.3]);
assert.deepStrictEqual(j(D.valeursFaisceau(pb, { type: 'geometrique', premiere: 1, pas: 0.1, nombre: 3 }).valeurs), [1, 0.1, 0.01]);
assert(!D.valeursFaisceau(pb, { type: 'arithmetique', premiere: 0.1, pas: -0.1, nombre: 3 }).ok);
console.log('fichiers-doz : réussi');
