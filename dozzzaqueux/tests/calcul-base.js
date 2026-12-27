/* Base de données, formules, recherches, électroneutralité, dilution, fonctions ajoutées pour l'interface. */
'use strict';
const D = require('./charger-moteur.js').charger();
const { verifier, proche, bilan } = require('./calcul-outils.js');
const s = (x) => JSON.stringify(x);

const toutes = D.catalogue().toutes;
verifier(toutes.length === 3762, 'nombre d’espèces : ' + toutes.length);
['Ag[+]', 'H2O', 'OH[-]', 'AgCl(s)', 'H3PO4(aq)', 'Acide éthanoïque(aq)'].forEach((id) => verifier(D.espece(id), id + ' présent'));

// Charge déclarée = charge calculée par la composition ; masse molaire positive ; formule relue.
const ecarts = toutes.filter((e) => Math.abs(D.nombreAtomes(e.atomes, -1) - e.charge) > 1e-6).map((e) => e.id);
console.log('  charge différente de la charge calculée : ' + ecarts.length + (ecarts.length ? ' (' + ecarts.slice(0, 12).join(', ') + ')' : ''));
verifier(ecarts.length === 0, 'charges cohérentes');
verifier(D.espece('GlycH[+]').charge === 1 && D.espece('Cu(SCN)4[2-]').charge === -2, 'erreurs de charge de la base corrigées');
// La charge écrite dans l'identifiant est celle de la composition.
toutes.forEach((e) => { const m = /\[(\d*)([+-])\]$/.exec(e.id); if (m) verifier(e.charge === (m[2] === '-' ? -1 : 1) * (m[1] ? Number(m[1]) : 1), 'charge de ' + e.id + ' : ' + e.charge); });
const masses = toutes.filter((e) => !(e.masseMolaire > 0)).map((e) => e.id);
console.log('  masse molaire nulle ou négative : ' + masses.length + (masses.length ? ' (' + masses.slice(0, 12).join(', ') + ')' : ''));
proche(D.espece('AgCl(s)').masseMolaire, 143.321, 1e-4, 0, 'masse molaire de AgCl');
proche(D.espece('H3PO4(aq)').masseMolaire, 97.995, 1e-3, 0, 'masse molaire de H3PO4');

// Identifiants qui ne diffèrent que par la casse : l'original les confond (IndexOf de TStringList).
const casse = {}; toutes.forEach((e) => { const k = e.id.toLowerCase(); (casse[k] = casse[k] || new Set()).add(e.id); });
const doubles = Object.values(casse).filter((x) => x.size > 1).map((x) => [...x].join(' / '));
console.log('  identifiants différant par la seule casse : ' + doubles.length + (doubles.length ? ' (' + doubles.slice(0, 8).join(' ; ') + ')' : ''));

verifier(s(D.compositionDeFormule('SO4[2-]')) === s([{ z: -1, n: -2 }, { z: 8, n: 4 }, { z: 16, n: 1 }]), 'formule SO4[2-]');
verifier(D.compositionDeFormule('Xx2') === null && D.compositionDeFormule('Fe(OH)2') === null && D.compositionDeFormule('') === null, 'formules refusées');
verifier(D.formuleDeComposition(D.compositionDeFormule('Fe2O3')) === 'O3Fe2', 'formule réécrite par numéro atomique');
verifier(D.chercherParFormuleBrute('SO4[2-]', 'egal').some((e) => e.id === 'SO4[2-]'), 'recherche exacte par formule');
verifier(D.chercherParFormuleBrute('CO2', 'parmi').every((e) => e.atomes.filter((a) => a.z !== -1).length === 2), 'recherche « mêmes éléments »');
verifier(D.chercherEspeces('ethano').some((e) => e.id === 'Acide éthanoïque(aq)'), 'recherche sans accent');
verifier(D.chercherEspeces('AgCl')[0].id.indexOf('AgCl') === 0, 'réponses les plus proches d’abord');

const acide = [{ id: 'H[+]', concentration: 0.02 }];
verifier(s(D.electroneutralite(acide).propositions) === s(['Cl[-]']), 'charge positive : chlorure proposé');
verifier(D.electroneutralite(D.neutraliser(acide, 'Cl[-]')).neutre, 'solution neutralisée');
verifier(s(D.neutraliser(acide, 'Na[+]')) === s(acide), 'ion de mauvais signe refusé');
const sol = { volume: 10, especes: [{ id: 'Cl[-]', concentration: 0.1 }] };
verifier(D.diluer(sol, 'ajouter', 40).especes[0].concentration === 0.02 && D.diluer(sol, 'porter', 100).especes[0].concentration === 0.01 &&
  D.diluer(sol, 'multiplier', 2).especes[0].concentration === 0.2 && D.diluer(sol, 'porter', 0) === null, 'dilutions');

// Fiches : genre et conductivité absente.
verifier(toutes.some((e) => e.genre) && toutes.every((e) => !e.genre || e.famille === 'organique'), 'genre des seules espèces organiques');
verifier(D.espece('Ag[+]').conductivite === 61.9 && D.espece('AgCl2[-]').conductivite === null && D.espece('AgCl(aq)').conductivite === 0, 'conductivité connue, absente, nulle');
verifier(D.definirConductivite('AgCl2[-]', '50,5') && D.espece('AgCl2[-]').conductivite === 50.5, 'conductivité de session');
verifier(D.definirConductivite('AgCl2[-]', null) && D.espece('AgCl2[-]').conductivite === null, 'retour à la base');
verifier(!D.definirConductivite('AgCl(aq)', 3) && !D.definirConductivite('inconnue', 3) && !D.definirConductivite('Ag[+]', -1), 'conductivités refusées');
bilan('Base');
