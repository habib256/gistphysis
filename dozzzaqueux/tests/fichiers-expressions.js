'use strict';
const assert = require('assert');
const { charger } = require('./charger-moteur.js');
const D = charger();
const j = (x) => JSON.parse(JSON.stringify(x));
const proche = (a, b, t) => assert(Math.abs(a - b) <= (t || 1e-12) * Math.max(1, Math.abs(b)), a + ' au lieu de ' + b);

// Résultat synthétique conforme au contrat : 3 points, un solide absent au premier.
const simulation = D.simulationVide();
simulation.options.calculDerivees = true;
simulation.options.debyeHuckel = true;
const resultat = {
  ok: true, solutes: [
    { id: 'H[+]', charge: 1, conductivite: 350 }, { id: 'OH[-]', charge: -1, conductivite: 198 },
    { id: 'SO4[2-]', charge: -2, conductivite: 80 }, { id: 'X[+]', charge: 1, conductivite: 0 }],
  precipites: [{ id: 'AgCl(s)' }],
  points: [0, 0.005, 0.01].map((V, k) => ({
    V, volumeTotal: 0.01 + V, molesSolutes: [1e-4, 1e-15, 5e-5, 0], molesPrecipites: [k * 1e-5],
    gammas: [0.9, 0.9, 0.7, 0.9],
    derivees: { concentrations: [-1, 2, 3, 4], molesPrecipites: [5], activites: [-0.9, 6, 7, 8] }
  }))
};
const val = (e) => { const r = D.evaluerCourbe(simulation, resultat, e); assert(r.ok, e + ' : ' + r.erreur); return r.valeurs; };
const nombre = (e) => val(e)[1];

[['2+3*4', 14], ['-2^2', -4], ['2^3^2', 512], ['2^-3', 0.125], ['(1+2)*3', 9], ['8/4/2', 1], ['1-2-3', -4], ['.5+1.5e1', 15.5], ['1E-3', 0.001],
  ['PI', Math.PI], ['pi', Math.PI], ['ECS', 0.2444], ['ESM', 0.6513], ['LOG10(100)', 2], ['log(1000)', 3], ['ln(exp(2))', 2], ['0^0', 1],
  ['inf(1,2)', 1], ['inf(2,2)', 0], ['infe(2,2)', 1], ['sup(3,2)', 1], ['supe(2,2)', 1], ['step(1,2)', 1], ['heav(0)', 0], ['zero(3)', 1],
  ['trunc(-2.7)', -2], ['sign(-3)', -1], ['logn(2,8)', 3], ['power(2,10)', 1024], ['min(1,2)+max(1,2)', 3], ['arg(-1,0)', Math.PI], ['cotan(1)', 1 / Math.tan(1)],
  ['naninf(2,1)+7', 7], [' 1 + 1 ', 2], ['hypot(3,4)', 5]
].forEach(([e, v]) => proche(nombre(e), v));
['ln(0)', 'ln(-1)', '1/0', 'sqrt(-1)', '0^-1', '(-8)^0.5', 'inv(0)', 'naninf(1,2)', 'arccosh(0.5)', 'arctanh(-2)', 'exp(1000)', 'arcsin(2)', '0*ln(0)'].forEach((e) => assert.strictEqual(nombre(e), null, e));

// Variables : sens et unités.
assert.deepStrictEqual(j(val('V')), [0, 5, 10]);
proche(nombre('V0'), 10); proche(nombre('Vtotal'), 15);
const c = 1e-4 / 0.015;
proche(nombre('[H[+]]'), c); proche(nombre('c1'), c); proche(nombre('a(H[+])'), 0.9 * c); proche(nombre('a1'), 0.9 * c);
proche(nombre('pH'), -Math.log10(0.9 * c)); proche(nombre('p[H[+]]'), -Math.log10(c)); proche(nombre('pa(H[+])'), nombre('pH'));
proche(nombre('N(AgCl(s))'), 1e-5); proche(nombre('pN(AgCl(s))'), 5); assert.strictEqual(val('pN(AgCl(s))')[0], null);
assert.strictEqual(nombre('p[X[+]]'), null);
proche(nombre('gamma'), (c * 350 + 1e-15 / 0.015 * 198 + 5e-5 / 0.015 * 80 * 2) * 0.1);
proche(nombre('d[H[+]]_dV'), -1); proche(nombre('dN(AgCl(s))_dV'), 5); proche(nombre('da(H[+])_dV'), -0.9);
proche(nombre('dpH_dV'), 0.9 / (Math.LN10 * 0.9 * c)); proche(nombre('dp[H[+]]_dV'), 1 / (Math.LN10 * c)); proche(nombre('dpN(AgCl(s))_dV'), -5 / (Math.LN10 * 1e-5));
proche(nombre('[H[+]]+2*[SO4[2-]]'), c + 2 * 5e-5 / 0.015);
assert(/X\[\+\]/.test(D.evaluerCourbe(simulation, resultat, 'gamma').avertissements[0]));
// Chaque variable proposée se lit, et ses deux écritures donnent la même valeur.
D.variablesDisponibles(simulation, resultat).forEach((v) => assert.deepStrictEqual(j(val(v.nom)), j(val(v.interne)), v.nom));

// Erreurs : message français et position.
[['', 0], ['2+', 2], ['(1+2', 0], ['1+2)', 3], ['ph', 0], ['1 + ph', 4], ['log10(1,5)', 0], ['foo(2)', 0], ['cos', 0], ['3!', 1], ['2 3', 2], ['[Zz]', 0], ['c9', 0],
  ['2*×3', 2], ['1..2', 0], ['()', 0], ['E(a/b)', 0], ['[H[+]', 0], ['1,5', 1], ['[AgCl(s)]', 0], ['N(H[+])', 0], ['alert(1)', 0], ['constructor', 0], ['a;b', 0], ['1;2', 1]
].forEach(([e, p]) => {
  const r = D.evaluerCourbe(simulation, resultat, e);
  assert.strictEqual(r.ok, false, e); assert.strictEqual(r.position, p, e + ' : ' + r.erreur);
  assert(r.erreur.includes('(caractère ' + (p + 1) + ')'), r.erreur);
});
assert(/« pH »/.test(D.evaluerCourbe(simulation, resultat, 'ph').erreur));
assert(!D.analyserExpression('('.repeat(3000)).ok);
const sansDerivee = j(simulation); sansDerivee.options.calculDerivees = false;
assert(/dérivées/.test(D.evaluerCourbe(sansDerivee, resultat, 'dpH_dV').erreur));

// Potentiels : le test porte sur la quantité du solide lui-même (défaut de unit1.pas:9341 et 9351).
const redox = Object.assign({}, resultat, { couplesRedox: [
  { espece1: 'AgCl(s)', genre1: 'precipite', indice1: 0, coef1: -1, espece2: 'SO4[2-]', genre2: 'solute', indice2: 2, coef2: 1, coefHplus: 2, coefElectrons: 2, e0: 0.5 }] });
const E = D.evaluerCourbe(simulation, redox, 'E(AgCl(s)/SO4[2-])').valeurs;
assert.strictEqual(E[0], null);
proche(E[1], 0.5 + 0.05915 / 2 * (Math.log10(0.7 * 5e-5 / 0.015) + 2 * Math.log10(0.9 * c)));
assert.deepStrictEqual(j(D.evaluerCourbe(simulation, redox, 'Po1').valeurs), j(E));

// Échelles : une grandeur constante est tracée.
const s2 = j(simulation);
const courbe = (expression, echelle) => ({ expression, echelle });
s2.trace.ordonnees = [courbe('V0', 'gauche'), courbe('0*V', 'droite')];
let r = D.calculerCourbes(s2, resultat);
assert(r.ok, r.erreurs.join()); assert.deepStrictEqual(j(r.ordonnees[0].valeurs), [10, 10, 10]);
assert(r.echelles.gaucheConstante && r.echelles.droiteConstante && !r.echelles.abscisseConstante);
proche(r.echelles.yminGauche, 9.5); proche(r.echelles.ymaxGauche, 10.5); proche(r.echelles.yminDroite, -1); proche(r.echelles.ymaxDroite, 1);
s2.trace.ordonnees = [courbe('pH', 'droite')];
r = D.calculerCourbes(s2, resultat);
assert(r.echelles.droiteEstPH && r.echelles.abscisseEstV && !r.echelles.existeGauche && r.echelles.ymaxGauche === 10);
s2.trace.echelles.droiteAuto = false; s2.trace.echelles.yminDroite = 14; s2.trace.echelles.ymaxDroite = 2;
r = D.calculerCourbes(s2, resultat); assert(r.ok && r.echelles.yminDroite === 2 && r.echelles.ymaxDroite === 14);
s2.trace.echelles.yminDroite = 2; s2.trace.echelles.ymaxDroite = 2;
assert(!D.calculerCourbes(s2, resultat).ok);
s2.trace.ordonnees = [courbe('ln(0)', 'gauche')];
r = D.calculerCourbes(s2, resultat); assert(r.ok && r.avertissements.length === 1 && !r.echelles.existeGauche);
r = D.calculerCourbes(j(Object.assign({}, simulation, { trace: Object.assign({}, simulation.trace, { ordonnees: [courbe('pH', 'gauche')] }) })), resultat, { points: [[-3, 20], [30, 1]] });
assert(r.echelles.xmin === -3 && r.echelles.xmax === 30 && r.echelles.ymaxGauche === 20);
console.log('fichiers-expressions : réussi');
