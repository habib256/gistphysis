/*
 * Petit lecteur de .doz pour les seuls tests du moteur de calcul (le vrai est js/moteur/60-doz.js).
 * Exécuté par tous.js, il vérifie qu'il sait lire les 15 exemples.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const DOSSIER = process.env.DOZ_EXEMPLES ||
  path.join(process.env.HOME || '', 'src/dozzzaqueux-amont/src/dozzaqueux-3.51/Exemples');

function lister(dossier) {
  let r = [];
  if (!fs.existsSync(dossier)) return r;
  for (const e of fs.readdirSync(dossier, { withFileTypes: true })) {
    const p = path.join(dossier, e.name);
    if (e.isDirectory()) r = r.concat(lister(p));
    else if (e.name.endsWith('.doz')) r.push(p);
  }
  return r.sort();
}

function texte(fichier) {
  const octets = fs.readFileSync(fichier);
  const t = octets.toString('utf8');
  return (t.includes(String.fromCharCode(0xfffd)) ? octets.toString('latin1') : t).replace(/\r/g, '');
}

function lire(contenu) {
  const l = contenu.split('\n');
  const apres = (cle, depart) => { const i = l.indexOf(cle, depart || 0); return i < 0 ? undefined : l[i + 1].trim(); };
  const especes = (debut, fin) => {
    const r = [];
    for (let i = l.indexOf(debut); i >= 0 && i < l.indexOf(fin); i++) {
      if (l[i] === 'Identifiant') r.push({ id: l[i + 1], concentration: Number(apres('Concentration', i)) });
    }
    return r;
  };
  const validation = {}, reactions = [], ordonnees = [];
  const iv = l.indexOf('Validation des espéces');
  for (let i = iv + 2, n = Number(l[iv + 1]); iv >= 0 && n > 0; i += 2, n--) validation[l[i]] = l[i + 1].trim() === 'TRUE';
  l.forEach((s, i) => {
    if (s === 'Réaction') reactions.push({ equation: l[i + 1], logK: Number(apres('logk', i)) });
    if (s === 'Expression') ordonnees.push({ expression: l[i + 1], echelle: apres('Echelle', i).toLowerCase() });
  });
  const vrai = (cle) => apres(cle) === 'TRUE', num = (cle) => Number(apres(cle));
  return {
    options: {
      calculDerivees: vrai('Calcul derivees'), debyeHuckel: vrai('Debye Huckel'),
      empecherRedox: vrai('Empecher redox'), avertirRedox: vrai('Afficher avertissement redox'),
      nombrePoints: num('Nombre points calcul'), pasAdaptatif: vrai('Pas adaptatif'),
      variationLogMax: num('Variation log max'), limiteInferieurePas: num('Limite inférieure pas')
    },
    becher: { volume: num('Volume bécher'), especes: especes('Espéces bécher', 'Fin espéces bécher') },
    burette: { volume: num('Volume burette'), especes: especes('Espéces burette', 'Fin espéces burette') },
    validation, reactions,
    trace: {
      abscisse: apres('Abscisse'), ordonnees,
      echelles: {
        xmin: num('Abscisse minimale'), xmax: num('Abscisse maximale'),
        gauche: [num('Ordonnée minimale gauche'), num('Ordonnée maximale gauche'), vrai('Echelle gauche automatique')],
        droite: [num('Ordonnée minimale droite'), num('Ordonnée maximale droite'), vrai('Echelle droite automatique')]
      }
    }
  };
}

const exemples = () => lister(DOSSIER).map((f) => ({ nom: path.basename(f, '.doz'), simulation: lire(texte(f)) }));
module.exports = { exemples, lire, texte };

if (require.main === module) {
  const e = exemples();
  console.log(e.length + ' exemples .doz lus dans ' + DOSSIER);
  const complet = (s) => s.becher.volume > 0 && s.burette.volume > 0 && s.reactions.length && Object.keys(s.validation).length;
  process.exitCode = e.length === 15 && e.every((x) => complet(x.simulation)) ? 0 : 1;
}
