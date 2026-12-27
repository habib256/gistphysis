/* Outils communs aux tests du moteur de calcul : assertions et lois vérifiées à chaque point.
 * Exécuté seul, il ne fait rien d'autre que se charger. */
'use strict';
let echecs = 0, controles = 0;

function verifier(condition, message) {
  controles++;
  if (condition) return true;
  echecs++;
  if (echecs <= 40) console.log('  ÉCHEC : ' + message);
  return false;
}
/** Égalité à une tolérance relative et une tolérance absolue près. */
function proche(a, b, relatif, absolu, message) {
  const ok = Math.abs(a - b) <= Math.max((relatif || 0) * Math.max(Math.abs(a), Math.abs(b)), absolu || 0);
  return verifier(ok, message + ' : ' + a + ' au lieu de ' + b);
}
function bilan(nom) {
  console.log(nom + ' : ' + (controles - echecs) + '/' + controles + ' contrôles réussis');
  process.exitCode = echecs ? 1 : 0;
}

/** Nombre d'atomes de chaque sorte (charge = -1) introduits au volume V (L). */
function introduits(D, s, V) {
  const total = {};
  const ajouter = (e, n) => e.atomes.forEach((a) => { total[a.z] = (total[a.z] || 0) + a.n * n; });
  s.becher.especes.forEach((r) => ajouter(D.espece(r.id), r.concentration * s.becher.volume / 1000));
  s.burette.especes.forEach((r) => ajouter(D.espece(r.id), r.concentration * V));
  ajouter(D.espece('H2O'), (s.becher.volume / 1000 + V) * 1000 / 18);
  return total;
}

/** Écarts maximaux sur tous les points : matière (hors charge), charge, action de masse, saturation.
 *  Rien n'est repris des matrices du moteur : tout vient de la base et des équations écrites. */
function lois(D, s, r) {
  const pire = { matiere: 0, charge: 0, action: 0, saturation: -Infinity, negatif: 0 };
  const especes = r.solutes.concat(r.precipites).map((e) => D.espece(e.id));
  const termes = r.reactions.map((x) => lireEquation(x.equation));
  r.points.filter((p) => p.calcule).forEach((p) => {
    const n = p.molesSolutes.concat(p.molesPrecipites), attendu = introduits(D, s, p.V), trouve = {}, grand = {};
    D.espece('H2O').atomes.forEach((a) => { trouve[a.z] = a.n * p.solvant; grand[a.z] = trouve[a.z]; });
    especes.forEach((e, i) => e.atomes.forEach((a) => {
      trouve[a.z] = (trouve[a.z] || 0) + a.n * n[i];
      grand[a.z] = Math.max(grand[a.z] || 0, Math.abs(a.n * n[i]));
    }));
    Object.keys(trouve).forEach((z) => {
      const ecart = Math.abs(trouve[z] - (attendu[z] || 0)), relatif = grand[z] > 0 ? ecart / grand[z] : ecart;
      if (z === '-1') pire.charge = Math.max(pire.charge, relatif); else pire.matiere = Math.max(pire.matiere, relatif);
    });
    pire.negatif = Math.min(pire.negatif, Math.min.apply(null, n));
    termes.forEach((t, k) => actionDeMasse(t, r, p, r.reactions[k].logK, pire));
  });
  return pire;
}

function lireEquation(equation) {
  const t = [];
  equation.split(' = ').forEach((cote, c) => cote.split(' + ').forEach((x) => {
    const m = /^(\d+(?:\.\d+)?) (.*)$/.exec(x);
    t.push({ id: m ? m[2] : x, nu: (c ? 1 : -1) * (m ? Number(m[1]) : 1) });
  }));
  return t;
}

function actionDeMasse(termes, r, p, logK, pire) {
  let somme = -logK, solideAbsent = 0, solides = 0;
  for (const t of termes) {
    if (t.id === 'H2O') continue;
    const i = r.precipites.findIndex((e) => e.id === t.id);
    if (i >= 0) { solides++; if (p.molesPrecipites[i] <= 0) solideAbsent += t.nu; continue; }
    // Les activités sous 1e-308 n'existent que par leur logarithme ; ailleurs, les deux doivent s'accorder.
    const j = r.solutes.findIndex((e) => e.id === t.id), a = p.molesSolutes[j] / p.volumeTotal * p.gammas[j];
    if (!isFinite(p.logActivites[j])) return;
    if (a > 1e-290 && Math.abs(Math.log10(a) - p.logActivites[j]) > 1e-9) { pire.action = Infinity; return; }
    somme += t.nu * p.logActivites[j];
  }
  if (!solideAbsent) pire.action = Math.max(pire.action, Math.abs(somme));
  // Solide absent, seul dans la réaction : le produit ionique ne dépasse pas la constante.
  else if (solides === 1) pire.saturation = Math.max(pire.saturation, solideAbsent > 0 ? -somme : somme);
}

/** Zéro d'une fonction croissante de x, par dichotomie. */
function dichotomie(f, a, b) {
  for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; }
  return (a + b) / 2;
}

module.exports = { verifier, proche, bilan, lois, dichotomie };
