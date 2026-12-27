/* Comparaison avec des calculs indépendants : bilans écrits à la main et résolus par dichotomie. */
'use strict';
const D = require('./charger-moteur.js').charger();
const { exemples } = require('./calcul-lecteur-doz.js');
const { verifier, proche, bilan, lois, dichotomie } = require('./calcul-outils.js');

const sim = (becher, vb, burette, vv, options, autres) => Object.assign({
  options: Object.assign({ pasAdaptatif: false, nombrePoints: 40, empecherRedox: true }, options),
  becher: { volume: vb, especes: liste(becher) }, burette: { volume: vv, especes: liste(burette) }, validation: {}, reactions: []
}, autres);
const liste = (o) => Object.keys(o).map((id) => ({ id, concentration: o[id] }));
/** Ne garde que les espèces citées. */
function seulement(s, ids) {
  D.especesPossibles(s).toutes.forEach((e) => { s.validation[e.id] = e.obligatoire || ids.indexOf(e.id) >= 0; });
  return s;
}
const logK = (s, equation, valeur) => { s.reactions.push({ equation, logK: valeur }); return s; };
const conc = (r, p, id) => p.molesSolutes[r.solutes.findIndex((e) => e.id === id)] / p.volumeTotal;
const solide = (r, p, id) => p.molesPrecipites[r.precipites.findIndex((e) => e.id === id)];
const pH = (r, p) => -Math.log10(conc(r, p, 'H[+]'));

/** pH d'un bilan de charge croissant avec le pH : somme des anions - cations. */
const pHparDichotomie = (bilanCharge) => dichotomie(bilanCharge, -2, 16);

// 1. Acide fort par base forte (Ke = 1e-14).
{
  const s = seulement(sim({ 'H[+]': 0.01, 'Cl[-]': 0.01 }, 10, { 'OH[-]': 0.1, 'Na[+]': 0.1 }, 2), ['Na[+]', 'Cl[-]']), r = D.calculerDosage(s);
  r.points.forEach((p) => {
    const vt = 10 + p.V * 1000, delta = (0.1 * p.V * 1000 - 0.1) / vt;
    proche(pH(r, p), pHparDichotomie((x) => 10 ** (x - 14) - 10 ** -x - delta), 0, 1e-9, 'acide fort V=' + p.V);
  });
}
// 2. Acide éthanoïque (pKa 4,76) et H3PO4 (constantes imposées) par la soude.
function polyacide(nom, s, id, pKa) {
  const r = D.calculerDosage(s), ca = s.becher.especes[0].concentration, vb = s.becher.volume, cb = s.burette.especes[0].concentration;
  r.points.forEach((p) => {
    const v = p.V * 1000, a = ca * vb / (vb + v), na = cb * v / (vb + v);
    const attendu = pHparDichotomie((x) => {
      const t = [1]; pKa.forEach((k, i) => t.push(t[i] * 10 ** (x - k)));
      const somme = t.reduce((u, w) => u + w, 0), charge = t.reduce((u, w, i) => u + i * w, 0) / somme;
      return a * charge + 10 ** (x - 14) - 10 ** -x - na;
    });
    proche(pH(r, p), attendu, 0, 1e-9, nom + ' V=' + p.V);
  });
}
polyacide('acide éthanoïque', logK(seulement(sim({ 'Acide éthanoïque(aq)': 0.01 }, 10, { 'OH[-]': 0.1, 'Na[+]': 0.1 }, 2),
  ['Na[+]', 'Ethanoate(aq)']), 'Acide éthanoïque(aq) = H[+] + Ethanoate(aq)', -4.76), 'Acide éthanoïque(aq)', [4.76]);
{
  const s = seulement(sim({ 'H3PO4(aq)': 0.01 }, 50, { 'OH[-]': 0.05, 'Na[+]': 0.05 }, 40), ['Na[+]', 'H2PO4[-]', 'HPO4[2-]', 'PO4[3-]']);
  logK(logK(logK(s, 'HPO4[2-] + H[+] = H2PO4[-]', 7.2), 'HPO4[2-] + 2 H[+] = H3PO4(aq)', 9.32), 'HPO4[2-] = H[+] + PO4[3-]', -12.3);
  verifier(D.reactions(s).every((x) => x.equation.indexOf('PO4') < 0 || x.modifiee || x.logK === x.logKDefaut), 'constantes imposées reconnues');
  polyacide('H3PO4', s, 'H3PO4(aq)', [2.12, 7.2, 12.3]);
}
// 3. Ag+ sur Cl- et I- : deux précipités, sans complexes.
{
  const s = seulement(sim({ 'Cl[-]': 0.01, 'I[-]': 0.02, 'Na[+]': 0.03 }, 50, { 'Ag[+]': 0.05, 'NO3[-]': 0.05 }, 50),
    ['Na[+]', 'NO3[-]', 'AgCl(s)', 'AgI(s)']);
  logK(logK(s, 'Ag[+] + Cl[-] = AgCl(s)', 9.75), 'Ag[+] + I[-] = AgI(s)', 16);
  const r = D.calculerDosage(s);
  r.points.forEach((p) => {
    const vt = p.volumeTotal, ag = 0.05 * p.V / vt, cl = 0.0005 / vt, i = 0.001 / vt;
    // x = pAg ; ce qui reste dissous de chaque ion est limité par son produit de solubilité.
    const pAg = -dichotomie((y) => 10 ** y + Math.max(0, cl - 10 ** (-9.75 - y)) + Math.max(0, i - 10 ** (-16 - y)) - ag, -30, 1);
    if (p.V > 0) proche(-Math.log10(conc(r, p, 'Ag[+]')), pAg, 0, 1e-6, 'pAg V=' + p.V);
    proche(solide(r, p, 'AgCl(s)'), p.V > 0 ? Math.max(0, cl - 10 ** (-9.75 + pAg)) * vt : 0, 1e-9, 1e-13, 'n(AgCl) V=' + p.V);
    proche(solide(r, p, 'AgI(s)'), p.V > 0 ? Math.max(0, i - 10 ** (-16 + pAg)) * vt : 0, 1e-9, 1e-13, 'n(AgI) V=' + p.V);
  });
}
// 4. Fe2+ par MnO4- : action de masse, bilans du fer, du manganèse et des électrons.
{
  const s = seulement(sim({ 'Fe[2+]': 0.01, 'Cl[-]': 1.02, 'H[+]': 1 }, 50, { 'MnO4[-]': 0.01, 'K[+]': 0.01 }, 20, { empecherRedox: false }),
    ['Fe[3+]', 'Mn[2+]', 'K[+]', 'Cl[-]']);
  logK(s, '5 Fe[3+] + 4 H2O + Mn[2+] = 8 H[+] + 5 Fe[2+] + MnO4[-]', -62.7);
  const r = D.calculerDosage(s);
  verifier(r.ok && r.couplesRedox.length === 2, 'deux couples rédox');
  r.points.slice(1).forEach((p) => {
    const vt = p.volumeTotal, fe = 0.0005 / vt, mn = 0.01 * p.V / vt;
    const lf = Math.log10(conc(r, p, 'Fe[3+]') / conc(r, p, 'Fe[2+]')), lm = Math.log10(conc(r, p, 'MnO4[-]') / conc(r, p, 'Mn[2+]'));
    proche(5 * lf - lm + 8 * pH(r, p), 62.7, 0, 1e-9, 'loi d’action de masse V=' + p.V);
    proche(conc(r, p, 'Fe[3+]'), 5 * conc(r, p, 'Mn[2+]'), 1e-11, 1e-13, 'bilan d’électrons V=' + p.V);
    proche(conc(r, p, 'Fe[3+]') + conc(r, p, 'Fe[2+]'), fe, 1e-11, 0, 'fer total V=' + p.V);
    proche(conc(r, p, 'MnO4[-]') + conc(r, p, 'Mn[2+]'), mn, 1e-11, 0, 'manganèse total V=' + p.V);
  });
}
// 5. Debye-Hückel : acide éthanoïque, activités par point fixe sur la force ionique.
{
  const s = seulement(sim({ 'Acide éthanoïque(aq)': 0.1 }, 10, { 'OH[-]': 0.1, 'Na[+]': 0.1 }, 20, { debyeHuckel: true }), ['Na[+]', 'Ethanoate(aq)']);
  const r = D.calculerDosage(s), ka = 10 ** D.reactions(s).filter((x) => /thano/.test(x.equation))[0].logK, ke = 10 ** D.reactions(s).filter((x) => x.equation === 'H2O = H[+] + OH[-]')[0].logK;
  const ln = (id, f) => { const e = D.espece(id), q = Math.sqrt(f); return 10 ** (-0.5091 * e.charge ** 2 * q / (1 + 3.286 * e.rayon * q)); };
  r.points.forEach((p) => {
    const vt = 10 + p.V * 1000, a = 1 / vt, na = 0.1 * p.V * 1000 / vt;
    let f = 0.01, h = 0;
    for (let i = 0; i < 300; i++) {
      const gh = ln('H[+]', f), go = ln('OH[-]', f), ga = ln('Ethanoate(aq)', f);
      const oh = (x) => ke / (x * gh * go), ac = (x) => a * ka / (ka + x * gh * ga);
      h = 10 ** -dichotomie((x) => oh(10 ** -x) + ac(10 ** -x) - 10 ** -x - na, -2, 16);
      f = 0.5 * (h + oh(h) + ac(h) + na);
    }
    proche(pH(r, p), -Math.log10(h), 0, 1e-8, 'Debye-Hückel V=' + p.V);
  });
}
// 6. Dérivées : comparées à une différence d'ordre 4 sur des points séparés.
{
  const s = seulement(sim({ 'Acide éthanoïque(aq)': 0.01 }, 10, { 'OH[-]': 0.1, 'Na[+]': 0.1 }, 2, { calculDerivees: true, nombrePoints: 10 }), ['Na[+]', 'Ethanoate(aq)']);
  const r = D.calculerDosage(s), h = 1e-3, c = (v) => { const q = D.calculerPoint(s, v); return q.point.molesSolutes.map((n) => n / q.point.volumeTotal); };
  r.points.slice(1, -1).forEach((p) => {
    const v = p.V * 1000, a = c(v - 2 * h), b = c(v - h), d = c(v + h), e = c(v + 2 * h);
    r.solutes.forEach((x, i) => {
      if (Math.abs(p.V - 0.001) < 1e-9) return;      // équivalence : variation trop brutale pour ce pas
      proche(p.derivees.concentrations[i], (a[i] - 8 * b[i] + 8 * d[i] - e[i]) / (12 * h / 1000), 1e-4, 1e-7, 'd[' + x.id + ']/dV V=' + v);
    });
  });
}
// 7. Un seul point = le même point du balayage ; volumes refusés ; calcul par tranches = calcul direct.
exemples().filter((x) => /H3PO4_par_soude$|melange_chlorure_iodure_par|permanganate/.test(x.nom)).forEach(({ nom, simulation: s }) => {
  const r = D.calculerDosage(s), p = r.points[Math.floor(r.points.length / 2)], q = D.calculerPoint(s, p.V * 1000);
  verifier(q.ok, nom + ' : point particulier');
  p.molesSolutes.forEach((n, i) => proche(q.point.molesSolutes[i], n, 1e-9, 1e-16, nom + ' : point ' + r.solutes[i].id));
  verifier(!D.calculerPoint(s, -1).ok && !D.calculerPoint(s, 'x').ok && D.calculerPoint(s, 0).ok, 'volumes refusés ou acceptés');
  const c = D.creerCalcul(s); let tranches = 0, avant = 0;
  for (let e = { fini: false }; !e.fini; tranches++) { e = c.avancer(0); verifier(e.progres >= avant, 'progression croissante'); avant = e.progres; }
  verifier(tranches >= r.points.length && JSON.stringify(c.resultat.points) === JSON.stringify(r.points), nom + ' : tranches identiques');
});
// 8. Recherche guidée des solides = énumération de tous les ensembles (méthode de l'original).
exemples().filter((x) => /argent|Al3|Hg2/.test(x.nom)).forEach(({ nom, simulation: s }) => {
  const p = D.preparerDosage(s), memoire = {};
  for (let k = 0; k <= 25; k++) {
    const v = s.burette.volume / 1000 * k / 25, a = D.equilibreAuVolume(p, v, memoire), b = D.equilibreAuVolume(p, v, null, 'complet');
    a.molesPrecipites.forEach((n, i) => proche(n, b.molesPrecipites[i], 1e-9, 1e-15, nom + ' solide ' + i + ' V=' + v));
    a.molesSolutes.forEach((n, i) => proche(n, b.molesSolutes[i], 1e-8, 1e-18, nom + ' soluté ' + i + ' V=' + v));
  }
});
// 9. Toutes les espèces cochées, sans et avec rédox, sans et avec Debye-Hückel.
let durees = [];
exemples().forEach(({ nom, simulation: s }) => [[true, false], [false, false], [true, true]].forEach(([sansRedox, debye]) => {
  const t = Object.assign({}, s, { validation: {}, reactions: [], options: { pasAdaptatif: false, nombrePoints: 30, empecherRedox: sansRedox, debyeHuckel: debye } });
  const debut = performance.now(), r = D.calculerDosage(t), quoi = nom.slice(0, 40) + (sansRedox ? '' : ' +rédox') + (debye ? ' +Debye' : '');
  durees.push([performance.now() - debut, quoi, r.precipites.length]);
  const perdus = r.points.filter((p) => !p.calcule).length, l = lois(D, t, r);
  verifier(perdus === 0, quoi + ' : ' + perdus + ' point(s) sans solution');
  verifier(l.matiere < 1e-10 && l.charge < 1e-10 && l.action < 1e-8 && l.negatif >= 0, quoi + ' : ' + JSON.stringify(l));
}));
durees.sort((a, b) => b[0] - a[0]).slice(0, 4).forEach((d) => console.log('  plus long, toutes espèces, 31 points : ' + d[0].toFixed(0) + ' ms, ' + d[2] + ' solides, ' + d[1]));
bilan('Calculs indépendants');
