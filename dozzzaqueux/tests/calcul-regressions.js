/* Un test par point de la relecture indépendante du moteur (27/12/2026) : B1, B2, G1 à G4, M1 à M3, M6. */
'use strict';
const D = require('./charger-moteur.js').charger();
const { verifier, proche, bilan, lois } = require('./calcul-outils.js');

const liste = (o) => Object.entries(o).map(([id, concentration]) => ({ id, concentration }));
function dosage(becher, volumeBecher, burette, volumeBurette, options) {
  const s = D.simulationVide();
  s.becher = { volume: volumeBecher, especes: liste(becher) };
  s.burette = { volume: volumeBurette, especes: liste(burette) };
  Object.assign(s.options, options || {});
  return s;
}
const avecRedox = { empecherRedox: false };
function complet(nom, s) {
  const r = D.calculerDosage(s), l = lois(D, s, r);
  verifier(r.ok && r.points.length > 10, nom + ' : ' + r.erreurs.join());
  verifier(r.points.every((p) => p.calcule), nom + ' : ' + r.points.filter((p) => !p.calcule).length + ' point(s) vide(s) sur ' + r.points.length);
  verifier(l.matiere < 1e-10 && l.charge < 1e-10 && l.action < 1e-8 && l.negatif >= 0 && l.saturation < 1e-7, nom + ' : ' + JSON.stringify(l));
  return r;
}
const pH = (r, p) => -p.logActivites[r.indiceH];

// B1. Les potentiels rendent les constantes demandées, même sur un grand système.
const fer = dosage({ 'Fe[3+]': 0.01, 'NO3[-]': 0.03 }, 20, { 'SCN[-]': 0.01, 'K[+]': 0.01 }, 20, avecRedox);
const prep = D.preparerDosage(fer);
let ecart = 0;
prep.reactions.forEach((x) => { ecart = Math.max(ecart, Math.abs(D.logKReaction(x.coefficients, prep.g) - x.logK)); });
verifier(prep.reactions.length > 100 && ecart <= 1e-6, 'B1 : écart de ' + ecart + ' sur log K');
const rFer = complet('B1 Fe3+/SCN-', fer);
proche(pH(rFer, rFer.points[0]), 4.192, 0, 5e-4, 'B1 : pH initial');
verifier(D.determinerPotentiels([[1, -1, 0], [1, -1, 0]], [1, 2], 3) === null, 'B1 : constantes contradictoires acceptées');
const g = D.determinerPotentiels([[1, -1, 1], [1, 1, -1], [2, 1, 1]], [1, 2, 3], 3);
[[1, -1, 1], [1, 1, -1], [2, 1, 1]].forEach((c, k) => proche(D.logKReaction(c, g), k + 1, 0, 1e-9, 'B1 : cas sans espèce propre'));

// B2. Aucun point vide, même quand des espèces passent sous le plus petit double.
const mn = dosage({ 'Fe[2+]': 0.01, 'SO4[2-]': 0.51, 'H[+]': 1 }, 50, { 'K[+]': 0.01, 'MnO4[-]': 0.01 }, 20, avecRedox);
const rMn = complet('B2 Fe2+/MnO4-', mn);
verifier(rMn.points.some((p) => p.logActivites.some((x) => x < -308)), 'B2 : le cas ne descend plus sous le plus petit double');
// Au volume 0, MnO4- et K+ sont vraiment absents : log a = -Infinity. Ensuite, tout est fini.
verifier(rMn.points.every((p) => p.logActivites.every((x) => (p.V > 0 ? isFinite(x) : x < 5))), 'B2 : logarithme d’activité non fini');
complet('B2 Hg2+/CN-', dosage({ 'Hg[2+]': 0.01, 'NO3[-]': 0.02 }, 20, { 'CN[-]': 0.1, 'K[+]': 0.1 }, 10, avecRedox));
complet('B2 acide éthanoïque', dosage({ 'Acide éthanoïque(aq)': 0.1 }, 20, { 'Na[+]': 0.1, 'OH[-]': 0.1 }, 20, avecRedox));
// Espèces d'un groupe qui n'est pas encore versé, puis solides incompatibles : trouvés au tirage au hasard.
complet('B2 H2O2 dans la burette', dosage({ 'Acide éthanoïque(aq)': 0.102 }, 20, { 'H2O2(aq)': 0.0533 }, 20));
complet('B2 solides incompatibles', dosage({ 'SO4[2-]': 0.0000609, 'Ca[2+]': 0.0000208 }, 20, { 'SO4[2-]': 0.00656, 'Cu(s)': 0.0000753 }, 20,
  { empecherRedox: false, debyeHuckel: true, pasAdaptatif: false, nombrePoints: 20 }));

// G1. Dosage de Mohr.
const rMohr = complet('G1 Mohr', dosage({ 'Na[+]': 0.012, 'Cl[-]': 0.01, 'CrO4[2-]': 0.001 }, 50, { 'Ag[+]': 0.05, 'NO3[-]': 0.05 }, 20));
verifier(rMohr.points.some((p) => p.molesPrecipites.filter((n) => n > 0).length === 2), 'G1 : AgCl et Ag2CrO4 ne coexistent jamais');

// G2 et R2. Rédox empêché : une réaction calculée qui échange des électrons est nommée ; sinon, un
// oxydant et un réducteur usuels saisis ensemble sont signalés ; rien dans les autres cas.
const annoncesRedox = (s) => D.preparerDosage(s).avertissements.filter((x) => /rédox/.test(x));
const soude = { 'Na[+]': 0.1, 'OH[-]': 0.1 }, deuxFers = { 'Fe[2+]': 0.01, 'Fe[3+]': 0.01 };
const nomme = (b, u, motif, o) => {
  const a = annoncesRedox(dosage(b, 20, u, 20, o)), quoi = Object.keys(b) + ' par ' + Object.keys(u) + ' : ' + a.join(' ');
  verifier(motif ? a.length === 1 && motif.test(a[0]) : !a.length, 'R2 : ' + quoi);
};
nomme(deuxFers, { 'Ag[+]': 0.1, 'Ag(s)': 0.1 }, /sera calculée : .*Ag\(s\)/);
nomme({ 'Cu(s)': 0.1, 'Cu[2+]': 0.1, 'Cu[+]': 0.1 }, { 'Cl[-]': 0.1 }, /sera calculée : .*Cu\(s\)/);
nomme({ 'Fe[2+]': 0.1 }, { 'MnO4[-]': 0.1 }, /MnO4\[-\] \(oxydant\) et Fe\[2\+\] \(réducteur\)/);
nomme({ 'I3[-]': 0.1 }, { 'S2O3[2-]': 0.1 }, /I3\[-\] \(oxydant\) et S2O3\[2-\]/);
nomme({ 'Zn(s)': 0.1 }, { 'H[+]': 0.1 }, /H\[\+\] \(oxydant\) et Zn\(s\)/);
nomme({ 'Fe[2+]': 0.1 }, { 'MnO4[-]': 0.1 }, /autorisées/, avecRedox);
[[{ 'EDTA[4-]': 0.1 }, { 'NH3(aq)': 0.1 }], [{ Glycine: 0.1 }, soude], [{ 'NO3[-]': 0.1, 'NH4[+]': 0.1 }, soude], [{ 'Hg[2+]': 0.1 }, { 'CN[-]': 0.1 }],
  [deuxFers, soude], [{ 'Cu(s)': 0.1 }, { 'H[+]': 0.1 }], [{ 'I[-]': 0.1 }, { 'Ag[+]': 0.1 }], [{ 'I3[-]': 0.1 }, { 'I[-]': 0.1 }],
  [{ 'Fe[3+]': 0.1 }, { 'SCN[-]': 0.1 }], [{ 'CrO4[2-]': 0.1, 'Cl[-]': 0.1 }, { 'Ag[+]': 0.1 }],
  [{ 'Fe3O4(s)': 0.1, 'Fe[2+]': 0.1, 'Fe[3+]': 0.1 }, { 'H[+]': 0.1 }]].forEach(([b, u]) => nomme(b, u, null));

// G3. avancer() rend la main au milieu d'un point, sans changer le résultat ; la mémoire non plus.
const cal = D.creerCalcul(fer);
let appels = 0;
while (!cal.avancer(0).fini) appels++;
verifier(appels > cal.resultat.points.length, 'G3 : ' + appels + ' appels pour ' + cal.resultat.points.length + ' points');
verifier(JSON.stringify(cal.resultat.points) === JSON.stringify(rFer.points), 'G3 : le découpage change le résultat');
[0, 60, 120, rFer.points.length - 1].forEach((k) => {
  const p = rFer.points[k], q = D.equilibreAuVolume(prep, p.V, {});
  let pire = 0;
  q.logActivites.forEach((x, j) => { if (x !== p.logActivites[j]) pire = Math.max(pire, Math.abs(x - p.logActivites[j])); });
  verifier(q.calcule && pire < 1e-6, 'G3 : écart de ' + pire + ' sur log a, avec ou sans mémoire, point ' + k);
});
const debut = Date.now();
D.calculerDosage(fer);
verifier(Date.now() - debut < 8000, 'G3 : ' + (Date.now() - debut) + ' ms pour Fe3+/SCN-');

// G4. Bornes de l'exemple fer/permanganate : ECS = 0,246 V, E° à 298 K, données à 298,15 K.
const ex = D.lireDoz(D.exemples().filter((e) => e.fichier === 'ions_ferreux_par_permanganate.doz')[0].texte).simulation;
const rEx = D.calculerDosage(ex), e0O2 = 1.2715;
rEx.couplesRedox.forEach((c) => { c.e0 = e0O2 + (c.e0 - e0O2) * 298.15 / 298; });
ex.trace.ordonnees.forEach((o) => { o.expression = o.expression.replace(/\bECS\b/g, '0.246'); });
const bornes = D.calculerCourbes(ex, rEx).echelles;
proche(bornes.yminGauche, ex.trace.echelles.yminGauche, 1e-12, 0, 'G4 : borne basse');
proche(bornes.ymaxGauche, ex.trace.echelles.ymaxGauche, 1e-12, 0, 'G4 : borne haute');

// M1. Valeurs non finies.
const base = () => dosage({ 'Cl[-]': 0.01, 'Na[+]': 0.01 }, 20, { 'Ag[+]': 0.01, 'NO3[-]': 0.01 }, 20);
['1e999', Infinity, NaN, ''].forEach((x) => {
  const a = base(), b = base(), c = base();
  a.becher.especes[0].concentration = x; b.burette.volume = x;
  c.reactions = [{ equation: D.reactions(c)[0].equation, logK: x }];
  [a, b, c].forEach((s, k) => verifier(!D.calculerDosage(s).ok, 'M1 : valeur « ' + x + ' » acceptée, cas ' + k));
});

// M2. Concentration irréaliste : avertissement, sans refus.
const fort = base(); fort.becher.especes.forEach((e) => { e.concentration = 25; });
const pFort = D.preparerDosage(fort);
verifier(pFort.ok && pFort.avertissements.some((x) => /irréaliste/.test(x)), 'M2 : pas d’avertissement à 25 mol/L');
verifier(!D.preparerDosage(base()).avertissements.length, 'M2 : avertissement à 0,01 mol/L');

// M3 et R3. Espèce inconnue de la base, cochée ou non.
const texte = D.exemples().filter((e) => e.fichier === 'acide_fort_par_soude.doz')[0].texte, fin = texte.includes('\r\n') ? '\r\n' : '\n', lignes = texte.split(fin);
const iv = lignes.indexOf('Validation des espéces');
['TRUE', 'FALSE'].forEach((etat) => {
  const l = lignes.slice(); l[iv + 1] = String(Number(l[iv + 1]) + 1); l.splice(iv + 2, 0, 'Inventium[9+]', etat);
  const lu = D.lireDoz(l.join(fin));
  verifier(lu.ok && lu.avertissements.length === 1 && /inconnue.*Inventium\[9\+\]/.test(lu.avertissements[0]), 'R3 : pas d’avertissement, ' + etat);
});
D.exemples().forEach((e) => {
  const l = D.lireDoz(e.texte);
  // Le seul nom inconnu des 15 fichiers : Na2P2O7[2-], décoché ; la base écrit NaP2O7[3-].
  const attendu = e.fichier === 'H3PO4_par_soude.doz' ? /Na2P2O7\[2-\]/ : null;
  verifier(l.ok && (attendu ? l.avertissements.length === 1 && attendu.test(l.avertissements[0]) : !l.avertissements.length), e.fichier + ' : ' + l.avertissements.join(' '));
  verifier(l.simulation.options.empecherRedox === false || !annoncesRedox(l.simulation).length, 'R2 : avertissement sur ' + e.fichier);
});

// M6. Constantes non renseignées dans la base.
const inconnues = D.catalogue().toutes.filter((e) => D.espece(e.id).constanteInconnue).map((e) => e.id);
verifier(inconnues.length === 19 && inconnues.includes('HCr2O7[-]') && !D.espece('H[+]').constanteInconnue, 'M6 : ' + inconnues.length + ' espèces');
const chrome = { 'Cr2O7[2-]': 0.01, 'K[+]': 0.02, 'H[+]': 1, 'Cl[-]': 1 }, ferreux = { 'Fe[2+]': 0.1, 'Cl[-]': 0.2 };
const annonceConstante = (s) => D.preparerDosage(s).avertissements.some((x) => /non renseignée/.test(x) && x.includes('HCr2O7[-]'));
const sChrome = dosage(chrome, 20, ferreux, 20, avecRedox);
verifier(annonceConstante(sChrome), 'M6 : pas d’avertissement pour HCr2O7[-]');
sChrome.validation = { 'HCr2O7[-]': false };
verifier(!annonceConstante(sChrome), 'M6 : avertissement pour une espèce décochée');

// R1. Recherche des solides, rédox autorisé, toutes espèces : elle tournait en rond.
const cuivre = { 'Cu[2+]': 0.03, 'SO4[2-]': 0.03 }, sel = { 'Na[+]': 0.01, 'Cl[-]': 0.01 };
[['Zn(s) et Cu2+, eau', { 'Zn(s)': 0.01, ...cuivre }, {}]]
  .concat(['Mg', 'Pb', 'Ni'].map((m) => [m + '(s) et Cu2+', { [m + '(s)']: 0.01, ...cuivre }, sel]))
  .concat([['Cu(s) et Cu2+', { 'Cu(s)': 0.05, ...cuivre }, sel], ['Cu2+ par Zn(s)', cuivre, { 'Zn(s)': 0.01 }]]).forEach(([nom, b, u]) => {
    const s = dosage(b, 20, u, 20, avecRedox), r = complet('R1 ' + nom, s);
    [0, 5, 20].forEach((v) => {
      const q = D.calculerPoint(s, v), p = r.points.find((x) => Math.abs(x.V * 1000 - v) < 1e-9);
      verifier(q.ok && q.point.calcule, 'R1 ' + nom + ' : calculerPoint échoue à ' + v + ' mL');
      if (q.ok && p) q.point.molesPrecipites.forEach((n, i) => proche(n, p.molesPrecipites[i], 1e-9, 1e-12, 'R1 ' + nom + ' : solide ' + r.precipites[i].id));
    });
  });
// Même famille d'échecs, trouvée au tirage au hasard : une espèce utile tombait à l'état de trace.
verifier(D.calculerPoint(dosage({ 'NH3(aq)': 0.00211 }, 20, { 'SO4[2-]': 0.0139 }, 20, avecRedox), 0).ok, 'R1 : NH3 seul');

// R4. Un solide qui consomme toute l'eau : pas d'équilibre, et non un solvant négatif.
const sec = D.calculerPoint(dosage({ 'B2O3(s)': 30 }, 20, sel, 20), 0);
verifier(!sec.ok || !sec.point.calcule || sec.point.solvant > 0, 'R4 : solvant ' + (sec.point && sec.point.solvant));

// R5. p[X] et pa(X) restent définis quand la quantité passe sous le plus petit double.
const sR5 = dosage({ 'Fe[2+]': 0.01, 'SO4[2-]': 0.51, 'H[+]': 1 }, 50, { 'K[+]': 0.01, 'MnO4[-]': 0.01 }, 20, { empecherRedox: false, debyeHuckel: true, pasAdaptatif: false, nombrePoints: 10 });
const rR5 = D.calculerDosage(sR5), noms = D.variablesDisponibles(sR5, rR5);
let infimes = 0;
rR5.solutes.forEach((e, j) => {
  if (!rR5.points.some((p) => p.V > 0 && p.logActivites[j] < -308)) return;
  ['pc', 'pa'].forEach((cle) => {
    const v = D.evaluerCourbe(sR5, rR5, noms.filter((x) => x.interne === cle + (j + 1))[0].nom).valeurs;
    rR5.points.forEach((p, k) => {
      if (!(p.V > 0)) return;
      infimes++;
      proche(v[k], -(p.logActivites[j] - (cle === 'pc' ? p.logGammas[j] : 0)), 1e-9, 0, 'R5 : ' + cle + ' de ' + e.id);
    });
  });
});
verifier(infimes > 0, 'R5 : aucune quantité infime dans le cas d’essai');

// Solutions très diluées, rédox autorisé, toutes espèces : NH3 à 1e-6 mol/L, H3PO4 avec des traces d'AgCl.
[1e-9, 1e-7, 1e-6, 1e-5, 1e-3, 1e-2].forEach((c) => {
  [[{ 'NH3(aq)': c }, {}], [{ 'NH4[+]': c, 'Cl[-]': c }, {}], [{ 'NO3[-]': c, 'Na[+]': c }, {}], [{ 'AgCl(s)': c }, {}],
    [{ 'NH3(aq)': c }, { 'H[+]': 0.01, 'Cl[-]': 0.01 }], [{ 'H3PO4(aq)': c }, { 'Na[+]': 0.00645, 'AgCl(s)': 3.49e-7 }],
    [{ 'H3PO4(aq)': 7.8e-4 }, { 'Na[+]': 0.00645, 'AgCl(s)': c }]].forEach(([b, u]) => {
    const s = dosage(b, 20, u, 20, { empecherRedox: false, pasAdaptatif: false, nombrePoints: 11 });
    complet('dilué ' + JSON.stringify([b, u]), s);
    [0, 1, 4, 20].forEach((v) => verifier(D.calculerPoint(s, v).ok, 'dilué ' + JSON.stringify([b, u]) + ' : calculerPoint à ' + v + ' mL'));
  });
});
// Le bilan des électrons s'équilibre même sous 1e-20 mol : H2 = H2O2 + 2 O2 + ..., P(+III) compté avec H2.
const sP = dosage({ 'H3PO4(aq)': 7.8e-4 }, 20, { 'AgCl(s)': 3.49e-7 }, 20, avecRedox), qP = D.calculerPoint(sP, 4), nP = {};
qP.solutes.forEach((e, j) => { nP[e.id] = qP.point.molesSolutes[j]; });
proche(nP['H2(aq)'] + nP['H2PO3[-]'] + nP['H3PO3(aq)'] + nP['HPO3[2-]'],
  nP['H2O2(aq)'] + nP['HO2[-]'] + 2 * nP['O2(aq)'] + nP['Ag[2+]'] / 2 + nP['HClO(aq)'] + nP['ClO[-]'], 1e-9, 0, 'dilué : bilan des électrons');
// Sulfure encore dans la burette : exactement absent au volume 0, donc pas de Ag2S sursaturé.
const sS = dosage({ 'S2O3[2-]': 1.59e-4, 'Ag[+]': 0.00505 }, 20, { 'S[2-]': 6.42e-4 }, 20);
complet('groupe non versé, Ag+/S2O3', sS);
const qS = D.calculerPoint(sS, 0), jS = qS.solutes.findIndex((e) => e.id === 'S[2-]');
verifier(qS.ok && qS.point.molesSolutes[jS] === 0 && qS.point.logActivites[jS] === -Infinity, 'groupe non versé : sulfure non nul');

bilan('Régressions');
