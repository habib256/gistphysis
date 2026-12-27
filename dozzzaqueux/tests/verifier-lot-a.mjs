// tests/verifier-lot-a.mjs — scénarios d'acceptation 1 à 25 et 47 à 53 (docs/SPEC-INTERFACE.md, § 20),
// joués dans Chrome sans écran, au tactile émulé.
// Usage : node tests/verifier-lot-a.mjs [numéros séparés par des virgules]
// Variables : CHROME_PATH ; CAPTURES=<dossier> pour garder une image de chaque écran aux cinq tailles.
import {readFileSync, readdirSync, mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {servir, lancerChrome, ouvrirOnglet, ev, jusqua, pause, capture, toucher, touche, redimensionner, fermer} from './cdp.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CAPTURES = process.env.CAPTURES || '';
const VOULUS = (process.argv[2] || '').split(',').filter(Boolean).map(Number);
const TAILLES = [[1366, 768], [1024, 768], [768, 1024], [640, 360], [360, 640]];
if (CAPTURES) mkdirSync(CAPTURES, {recursive: true});

const serveur = await servir(RACINE), chrome = lancerChrome(), bilan = [];
const URL_APP = serveur.base + '/index.html';

function vrai(condition, message) { if (!condition) throw new Error(message); }
const J = JSON.stringify;

// Fonctions ajoutées à la page pour trouver un élément par son texte, dans la boîte du dessus s'il y en a une.
const AIDES = String.raw`(() => {
  const net = t => String(t || '').replace(/\s+/g, ' ').trim();
  const visible = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const dessus = () => { const v = document.querySelectorAll('.voile'); return v.length ? v[v.length - 1] : document; };
  window.T = {
    net, visible, dessus,
    trouver(texte, sel) {
      const l = [...dessus().querySelectorAll(sel || 'button, a, label.case, summary')].filter(visible);
      return l.find(e => net(e.innerText) === texte) || l.find(e => net(e.innerText).startsWith(texte)) || null;
    },
    centre(e) { e.scrollIntoView({block: 'center'}); const r = e.getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2}; },
    boite() { const v = document.querySelector('.voile'); return v ? net(dessus().innerText) : ''; },
    message() { const m = document.getElementById('message'); return m.hidden ? '' : net(m.innerText); },
    e() { return Dozzz.ui.etat; }
  };
  return true;
})()`;

async function ouvrir(suffixe = '', w = 1024, h = 768, url = URL_APP) {
  const o = await ouvrirOnglet(chrome, url + suffixe, w, h, {tactile: true});
  await jusqua(o, 'window.Dozzz && Dozzz.ui && document.getElementById("accueil") || Dozzz.ui.etat.etape');
  await ev(o, AIDES);
  // Chaque scénario part sans travail enregistré : un onglet qui se ferme peut en avoir écrit un.
  if (await ev(o, '!!localStorage.getItem("dozzzaqueux:travail")')) { await ev(o, 'Dozzz.ui.etat.modifie = false; localStorage.clear()'); await recharger(o); }
  return o;
}
async function recharger(o) {
  await o.c.send('Page.reload', {}, o.s);
  await pause(400);
  await jusqua(o, 'document.readyState === "complete" && window.Dozzz && Dozzz.ui && Dozzz.ui.accueil');
  await ev(o, AIDES);
}
async function appuyer(o, texte, sel) {
  const p = await jusqua(o, '(() => { const e = T.trouver(' + J(texte) + (sel ? ',' + J(sel) : '') + '); return e && !e.disabled && T.centre(e); })()', 40)
    .catch(() => { throw new Error('bouton introuvable : ' + texte); });
  await toucher(o, p.x, p.y, 30);
  await pause(120);
}
async function appuyerSur(o, sel) {
  const p = await jusqua(o, '(() => { const e = T.dessus().querySelector(' + J(sel) + '); return e && T.centre(e); })()', 40);
  await toucher(o, p.x, p.y, 30);
  await pause(120);
}
/** Remplace le contenu du champ dont l'étiquette commence par ce texte. */
async function saisir(o, etiquette, valeur) {
  await jusqua(o, '(() => { const l = [...T.dessus().querySelectorAll("label")].find(x => T.visible(x) && T.net(x.innerText).startsWith(' + J(etiquette) + '));' +
    'const c = l && document.getElementById(l.htmlFor); if (!c) return false; c.focus(); c.select(); return true; })()', 30);
  await o.c.send('Input.insertText', {text: valeur}, o.s);
  await pause(60);
}
const etat = (o, champ) => ev(o, 'JSON.parse(JSON.stringify(' + champ + ' === undefined ? null : ' + champ + '))');
const graphiquePret = o => jusqua(o, '!Dozzz.ui.calcul.enCours() && T.e().etape === "graphique" && T.e().etapeMax === 6 && !!T.e().resultat', 200);
/** Volume (mL) du plus fort saut de pH, calculé depuis les points. */
const SAUT = '(() => { const e = T.e(), r = e.resultat, i = r.indiceH; const pH = r.points.map(p => -Math.log10(p.molesSolutes[i] / p.volumeTotal));' +
  'let m = 0, v = 0; for (let k = 1; k < pH.length; k++) { const p = Math.abs((pH[k] - pH[k-1]) / (r.points[k].V - r.points[k-1].V)); if (p > m) { m = p; v = 500 * (r.points[k].V + r.points[k-1].V); } } return v; })()';
async function vide(o, w) {                       // départ : bécher vide
  await appuyer(o, 'Choisir les espèces une par une');
  await jusqua(o, 'T.e().etape === "becher" && !T.e().accueil');
}
async function ajouterEspece(o, texte, id, quantite) {
  await saisir(o, 'Nom ou formule', texte);
  await pause(250);
  await appuyerSur(o, '.recherche [data-id="' + id + '"]');
  await saisir(o, 'Valeur', quantite);
  await appuyer(o, 'Valider');
}
async function deposer(o, nom, contenu) {
  await ev(o, '(() => { const d = new DataTransfer(); d.items.add(new File([' + J(contenu) + '], ' + J(nom) + ')); document.dispatchEvent(new DragEvent("drop", {dataTransfer: d, bubbles: true, cancelable: true})); })()');
  await pause(300);
}
const ordonner = x => Array.isArray(x) ? x.map(ordonner) : (x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, ordonner(x[k])])) : x);
// Champs propres à la lecture du fichier (textes bruts, clés absentes, fin de fichier, nombre calculé), exclus de la comparaison.
const sansTextes = s => { const c = ordonner(s); if (c.doz) { delete c.doz.textes; delete c.doz.absentes; delete c.doz.finFinale; delete c.doz.nombrePointsCalcules; } return J(c); };

/** Du bécher au graphique avec le bouton principal de chaque étape. */
async function parcourirEtapes(o, valider, nom) {
  for (const e of ['becher', 'burette', 'especes', 'reactions', 'resultats', 'courbes']) {
    await jusqua(o, '!Dozzz.ui.calcul.enCours() && T.e().etape === "' + e + '" && !T.boite()', 60).catch(async () => { throw new Error('étape ' + e + ' non atteinte : ' + await ev(o, 'T.e().etape + " / " + T.boite()')); });
    await pause(200);
    if (CAPTURES) await capture(o, path.join(CAPTURES, 'parcours-' + e + '-' + nom + '.png'));
    await valider();
  }
  await graphiquePret(o); await pause(300);
  const v = await ev(o, SAUT); vrai(Math.abs(v - 20) < 0.3, 'saut à ' + v + ' mL');
  vrai((await etat(o, 'T.e().simulation.trace.ordonnees')).length === 1, 'une courbe attendue');
}
/** Un réticule est posé, et le pH affiché est celui du point calculé. */
async function lectureJuste(o, nom) {
  if (CAPTURES) await capture(o, path.join(CAPTURES, 'parcours-graphique-' + nom + '.png'));
  const r = await ev(o, '(() => { const e = T.e(), i = e.vue.reticule; if (i === null) return null; const p = e.resultat.points[i]; return {pH: -Math.log10(p.molesSolutes[e.resultat.indiceH] / p.volumeTotal), texte: T.net(document.getElementById("g-lecture").innerText)}; })()');
  vrai(r, 'aucun réticule');
  const lu = /pH[^0-9]*([0-9]+(?:,[0-9]+)?)/.exec(r.texte);
  vrai(lu && Math.abs(Number(lu[1].replace(',', '.')) - r.pH) < 0.06, 'lecture : ' + J(r));
}

const scenarios = {
  1: ['ouverture en http et en file', async () => {
    for (const url of [URL_APP, pathToFileURL(path.join(RACINE, 'index.html')).href]) {
      const o = await ouvrir('', 1024, 768, url);
      vrai(await ev(o, 'T.visible(document.getElementById("accueil"))'), 'accueil absent : ' + url);
      return0(o); await fermer(o);
    }
  }],
  2: ['composer un dosage en deux touchers', async () => {
    const o = await ouvrir();
    await appuyer(o, 'Composer un dosage'); await appuyer(o, 'Tracer le pH');
    await graphiquePret(o);
    const v = await ev(o, SAUT);
    vrai(Math.abs(v - 20) < 0.3, 'saut à ' + v + ' mL');
    vrai((await etat(o, 'T.e().simulation.trace.ordonnees')).length === 1, 'une courbe attendue');
    return0(o); await fermer(o);
    // Le même dosage en passant par les sept écrans, au doigt.
    let q;
    for (const [w, h] of [[360, 640], [1366, 768]]) {
      if (q) { return0(q); await fermer(q); }
      q = await ouvrir('', w, h);
      await appuyer(q, 'Composer un dosage'); await appuyer(q, 'Voir les étapes');
      await parcourirEtapes(q, () => appuyerSur(q, '#pied .principal'), w + 'x' + h);
      const c = await ev(q, '(() => { const r = document.getElementById("graphe").getBoundingClientRect(); return {x: r.left + r.width / 2, y: r.top + r.height / 2}; })()');
      await toucher(q, c.x, c.y, 60); await pause(300);
      await lectureJuste(q, w + 'x' + h + '-doigt');
    }
    return q;
  }],
  3: ['ouvrir un exemple', async () => {
    const o = await ouvrir();
    await appuyer(o, 'Ouvrir un exemple'); await appuyer(o, 'Acide fort par la soude');
    await graphiquePret(o);
    return o;
  }],
  4: ['lien direct', async () => { const o = await ouvrir('#exemple=acide_fort_par_soude.doz'); await graphiquePret(o); return o; }],
  5: ['lien avec espace', async () => {
    const o = await ouvrir('#exemple=' + encodeURIComponent('solubilite_aluminium3_en_fonction_du_ph_en_gardant _le_seul_complexe_avec_4_OH.doz'));
    await graphiquePret(o);
    return o;
  }],
  6: ['liens faux', async () => {
    let o;
    for (const lien of ['#exemple=inconnu.doz', '#exemple=%E0%A4%A']) {
      if (o) await fermer(o);
      o = await ouvrir(lien);
      vrai(/n’existe pas/.test(await ev(o, 'T.message()')), 'message absent pour ' + lien);
      vrai(await etat(o, 'T.e().accueil'), 'accueil attendu');
      return0(o);
    }
    return o;
  }],
  7: ['les 15 exemples', async () => {
    const o = await ouvrir();
    const noms = await ev(o, 'Dozzz.exemples().map(e => e.fichier)');
    vrai(noms.length === 15, noms.length + ' exemples');
    for (const n of noms) {
      await ev(o, '(async () => { await Dozzz.ui.fichiers.ouvrirExemple(' + J(n) + '); })()');
      await graphiquePret(o);
      const r = await ev(o, '({ok: T.e().resultat.ok, n: T.e().resultat.points.length, perdus: T.e().resultat.points.filter(p => !p.calcule).length, boite: T.boite(), valeurs: !!T.e().valeurs})');
      vrai(r.ok && r.n > 50 && !r.perdus && !r.boite, n + ' : ' + J(r));
    }
    return o;
  }],
  8: ['enregistrer puis rouvrir', async () => {
    const o = await ouvrir();
    await ev(o, 'Dozzz.ui.telecharger = (nom, texte) => { window.enregistre = {nom, texte}; }');
    for (const n of await ev(o, 'Dozzz.exemples().map(e => e.fichier)')) {
      await ev(o, '(async () => { await Dozzz.ui.fichiers.ouvrirExemple(' + J(n) + '); })()'); await graphiquePret(o);
      const avant = await etat(o, 'T.e().simulation');
      await ev(o, 'Dozzz.ui.fichiers.enregistrer()');
      await ev(o, '(async () => { await Dozzz.ui.fichiers.ouvrirTexte(enregistre.texte, {nom: enregistre.nom}).pret; })()'); await graphiquePret(o);
      const apres = await etat(o, 'T.e().simulation');
      if (sansTextes(avant) !== sansTextes(apres)) {
        const a = ordonner(avant), b = ordonner(apres);
        throw new Error(n + ' diffère : ' + Object.keys(a).filter(k => J(a[k]) !== J(b[k])).map(k => k + ' ' + J(a[k]).slice(0, 300) + ' / ' + J(b[k]).slice(0, 300)).join(' ; '));
      }
    }
    vrai(/^[\w+-]{1,60}\.doz$/.test(await ev(o, 'enregistre.nom')), 'nom proposé : ' + await ev(o, 'enregistre.nom'));
    return o;
  }],
  9: ['fichier étranger', async () => {
    const o = await ouvrir('#exemple=acide_fort_par_soude.doz'); await graphiquePret(o);
    const avant = J(await etat(o, 'T.e().simulation'));
    await deposer(o, 'liste.doz', 'pain, beurre\nlait\n');
    vrai(/n’est pas un dosage/.test(await ev(o, 'T.message()')), 'message absent');
    vrai(avant === J(await etat(o, 'T.e().simulation')), 'simulation modifiée');
    vrai(await etat(o, 'T.e().etape') === 'graphique', 'étape changée');
    return o;
  }],
  10: ['reprise après rechargement', async () => {
    const o = await ouvrir('#exemple=H3PO4_par_soude.doz'); await graphiquePret(o);
    await ev(o, 'Dozzz.ui.etapes.aller("becher")');
    await saisir(o, 'Volume de la solution', '60'); await appuyer(o, 'Suivant'); await appuyer(o, 'Suivant');
    await jusqua(o, 'T.e().etape === "especes"'); await appuyer(o, 'Suivant');
    await jusqua(o, 'T.e().etape === "reactions"'); await appuyer(o, 'Modifier'); await saisir(o, 'log K', '-3'); await appuyer(o, 'Valider');
    await pause(1300);
    const avant = await etat(o, 'T.e().simulation'), k = await etat(o, 'T.e().constantesModifiees');
    await o.c.send('Page.navigate', {url: URL_APP + '?r'}, o.s); await pause(500); await jusqua(o, 'window.Dozzz && Dozzz.ui.accueil'); await ev(o, AIDES);
    await appuyer(o, 'Reprendre'); await jusqua(o, 'T.e().etape === "reactions"');
    const apres = await etat(o, 'T.e().simulation');
    ['becher', 'burette', 'validation', 'reactions', 'trace', 'presentation'].forEach(c => vrai(J(ordonner(avant[c])) === J(ordonner(apres[c])), c + ' perdu : ' + J(avant[c]) + ' / ' + J(apres[c])));
    vrai(J(ordonner(k)) === J(ordonner(await etat(o, 'T.e().constantesModifiees'))), 'constantes perdues');
    await ev(o, 'localStorage.clear()');
    return o;
  }],
  11: ['stockage interdit', async () => {
    const o = await ouvrir();
    await o.c.send('Page.addScriptToEvaluateOnNewDocument', {source: 'Object.defineProperty(window, "localStorage", {get() { throw new Error("interdit"); }}); window.vus = 0; document.addEventListener("DOMContentLoaded", () => { new MutationObserver(() => { if (/Sauvegarde automatique impossible/.test(document.getElementById("message").textContent)) vus++; }).observe(document.getElementById("message"), {childList: true}); });'}, o.s);
    await recharger(o);
    await appuyer(o, 'Composer un dosage'); await appuyer(o, 'Tracer le pH'); await graphiquePret(o);
    await pause(1300);
    vrai(await ev(o, 'vus') === 1, await ev(o, 'vus') + ' message(s)');
    await ev(o, 'Dozzz.ui.modifier("presentation", s => { s.presentation.titre = "x"; })'); await pause(1300);
    vrai(await ev(o, 'vus') === 1, 'message répété');
    return o;
  }],
  12: ['un lien ne perd pas le travail', async () => {
    const o = await ouvrir();
    await appuyer(o, 'Composer un dosage'); await appuyer(o, 'Voir les étapes'); await pause(1300);
    const t = await ev(o, 'localStorage.getItem("dozzzaqueux:travail")');
    vrai(t, 'travail non enregistré');
    await o.c.send('Page.navigate', {url: URL_APP + '?a#exemple=acide_fort_par_soude.doz'}, o.s); await pause(500); await jusqua(o, 'window.Dozzz && Dozzz.ui.accueil'); await ev(o, AIDES);
    await graphiquePret(o); await pause(1300);
    await o.c.send('Page.navigate', {url: URL_APP + '?b'}, o.s); await pause(500); await jusqua(o, 'window.Dozzz && Dozzz.ui.accueil'); await ev(o, AIDES);
    vrai(t === await ev(o, 'localStorage.getItem("dozzzaqueux:travail")'), 'travail écrasé');
    vrai(await ev(o, '!!T.trouver("Reprendre")'), 'bandeau absent');
    await ev(o, 'localStorage.clear()');
    return o;
  }],
  13: ['recherche par nom', async () => {
    const o = await ouvrir('', 1024, 768); await vide(o);
    for (const t of ['ethanoique', 'acetique']) {
      await saisir(o, 'Nom ou formule', t); await pause(300);
      const r = await ev(o, '(() => { const e = document.querySelector(\'.recherche [data-id="Acide éthanoïque(aq)"]\'); if (!e) return null; const b = e.getBoundingClientRect(), p = document.getElementById("panneau").getBoundingClientRect(); return b.bottom <= p.bottom; })()');
      vrai(r === true, t + ' : ' + r);
    }
    return o;
  }],
  14: ['recherche SO4[2-] et soude', async () => {
    const o = await ouvrir(); await vide(o);
    await saisir(o, 'Nom ou formule', 'SO4[2-]'); await pause(300);
    vrai(await ev(o, 'document.querySelector(".recherche [data-id]").dataset.id') === 'SO4[2-]', 'première ligne');
    await saisir(o, 'Nom ou formule', 'soude'); await pause(300);
    vrai(await ev(o, '!!document.querySelector(\'.recherche [data-id="OH[-]"]\')'), 'OH[-] absent');
    return o;
  }],
  15: ['recherche par formule', async () => {
    const o = await ouvrir(); await vide(o); await appuyer(o, 'Par formule');
    await saisir(o, 'Formule brute', 'BaSO4'); await pause(300);
    vrai(await ev(o, 'document.querySelectorAll(".recherche [data-id]").length') >= 1, 'aucune réponse');
    await saisir(o, 'Formule brute', 'baso4'); await pause(300);
    vrai(/majuscules/.test(await ev(o, 'document.querySelector(".recherche [role=status]").textContent')), 'casse non expliquée');
    return o;
  }],
  16: ['quantité en mol', async () => {
    const o = await ouvrir(); await vide(o);
    await saisir(o, 'Volume de la solution', '50'); await saisir(o, 'Nom ou formule', 'Cl[-]'); await pause(250); await appuyerSur(o, '.recherche [data-id="Cl[-]"]');
    await appuyer(o, 'Quantité de matière (mol)'); await saisir(o, 'Valeur', '5e-4');
    vrai(/0,0100 mol\/L dans 50/.test(await ev(o, 'T.boite()')), 'conversion : ' + await ev(o, 'T.boite()'));
    await appuyer(o, 'Valider');
    vrai(await etat(o, 'T.e().simulation.becher.especes[0].concentration') === 0.01, 'concentration fausse');
    return o;
  }],
  17: ['virgule, point, valeurs refusées', async () => {
    const o = await ouvrir(); await vide(o); const lus = [];
    for (const v of ['0,01', '0.01']) { await ajouterEspece(o, 'Cl[-]', 'Cl[-]', v); lus.push(J(await etat(o, 'T.e().simulation.becher'))); }
    vrai(lus[0] === lus[1], lus.join(' / '));
    await appuyerSur(o, '.recherche [data-id="Na[+]"], .recherche [data-id]'); const messages = [];
    for (const v of ['0', '-1', 'abc']) { await saisir(o, 'Valeur', v); await appuyer(o, 'Valider'); messages.push(await ev(o, 'T.net(T.dessus().querySelector(".erreur-champ").textContent)')); }
    vrai(/plus grande que 0/.test(messages[0]) && /plus grande que 0/.test(messages[1]) && /n’est pas un nombre/.test(messages[2]), J(messages));
    return o;
  }],
  18: ['électroneutralité', async () => {
    const o = await ouvrir(); await vide(o); await ajouterEspece(o, 'H[+]', 'H[+]', '0,01'); await appuyer(o, 'Suivant');
    vrai(/pas électriquement neutre/.test(await ev(o, 'T.boite()')), 'boîte absente');
    await appuyer(o, 'Ajouter Cl⁻'); await jusqua(o, 'T.e().etape === "burette"');
    const cl = (await etat(o, 'T.e().simulation.becher.especes')).find(e => e.id === 'Cl[-]');
    vrai(cl && Math.abs(cl.concentration - 0.01) < 1e-12, J(cl));
    return o;
  }],
  19: ['dilution', async () => {
    const o = await ouvrir(); await vide(o); await saisir(o, 'Volume de la solution', '50'); await ajouterEspece(o, 'Cl[-]', 'Cl[-]', '0,01');
    await appuyer(o, 'Modifier la solution'); await appuyer(o, 'Diluer…'); await saisir(o, 'Volume d’eau', '50'); await appuyer(o, 'Diluer', '.pied-boite button');
    const b = await etat(o, 'T.e().simulation.becher');
    vrai(b.volume === 100 && b.especes[0].concentration === 0.005, J(b));
    await appuyer(o, 'Annuler', '#message button');
    vrai((await etat(o, 'T.e().simulation.becher')).volume === 50, 'annulation sans effet');
    return o;
  }],
  20: ['retour sans modification', async () => {
    const o = await ouvrir('#exemple=acide_fort_par_soude.doz'); await graphiquePret(o);
    await ev(o, 'window.temoin = T.e().resultat; window.calculs = 0; Dozzz.ui.sur("calcul", d => { if (d.etat === "debut") calculs++; }); 1');
    await appuyer(o, 'Bécher', '[role=tab]'); await appuyer(o, 'Suivant'); await jusqua(o, 'T.e().etape === "burette"');
    await appuyer(o, 'Graphique', '[role=tab]'); await jusqua(o, 'T.e().etape === "graphique"');
    vrai(await ev(o, 'temoin === T.e().resultat && calculs === 0'), 'recalcul inutile');
    return o;
  }],
  21: ['retour avec modification', async () => {
    const o = await ouvrir('#exemple=acide_fort_par_soude.doz'); await graphiquePret(o);
    await appuyer(o, 'Espèces', '[role=tab]');
    vrai(await ev(o, 'Dozzz.ui.etat.simulation.validation["Halite(s)"] === false'), 'Halite(s) devait être décochée dans cet exemple');
    await appuyer(o, 'Bécher', '[role=tab]'); await appuyerSur(o, '.liste-solution .ligne-espece'); await saisir(o, 'Valeur', '0,02'); await appuyer(o, 'Valider');
    vrai(await ev(o, '[...document.querySelectorAll("[role=tab].refaire")].length') >= 5, 'onglets « à refaire »');
    vrai(await ev(o, 'T.e().resultat === null && T.e().etapeMax === 0'), 'ancien résultat gardé');
    await appuyer(o, 'Suivant'); if (await ev(o, 'T.boite()')) await appuyer(o, 'Ajouter Cl⁻');
    await jusqua(o, 'T.e().etape === "burette"'); await appuyer(o, 'Suivant'); await jusqua(o, 'T.e().etape === "especes"');
    vrai(await ev(o, '!document.querySelector(\'#etape-especes [data-id="Halite(s)"]\').checked'), 'espèce recochée');
    return o;
  }],
  22: ['constante modifiée conservée', async () => {
    const o = await ouvrir('#exemple=acide_fort_par_soude.doz'); await graphiquePret(o);
    await appuyer(o, 'Réactions', '[role=tab]'); await appuyer(o, 'Modifier'); await saisir(o, 'log K', '-13'); await appuyer(o, 'Valider');
    await appuyer(o, 'Bécher', '[role=tab]'); await saisir(o, 'Volume de la solution', '40'); await appuyer(o, 'Suivant'); await jusqua(o, 'T.e().etape === "burette"');
    await appuyer(o, 'Suivant'); await jusqua(o, 'T.e().etape === "especes"'); await appuyer(o, 'Suivant'); await jusqua(o, 'T.e().etape === "reactions"');
    vrai(/−13.*modifiée/.test(await ev(o, 'T.net(document.querySelector("#etape-reactions").innerText)')), 'valeur perdue');
    await appuyer(o, 'Rétablir');
    vrai(await ev(o, 'T.e().reactions[0].logK === T.e().reactions[0].logKDefaut && T.e().simulation.reactions[0].logK === T.e().reactions[0].logKDefaut'), 'valeur de la base non rétablie');
    return o;
  }],
  23: ['étape grisée', async () => {
    const o = await ouvrir(); await vide(o); await appuyerSur(o, '#onglet-graphique');
    vrai(/Terminez d’abord l’étape/.test(await ev(o, 'T.message()')), 'message absent');
    vrai(await etat(o, 'T.e().etape') === 'becher', 'étape changée');
    return o;
  }],
  24: ['autoriser le rédox depuis le graphique', async () => {
    const o = await ouvrir('#exemple=acide_fort_par_soude.doz'); await graphiquePret(o);
    await appuyer(o, 'Réglages'); await appuyer(o, 'Autoriser les réactions'); await appuyer(o, 'Appliquer');
    vrai(await ev(o, 'T.e().etapeMax') === 1, 'etapeMax ' + await ev(o, 'T.e().etapeMax'));
    vrai(await ev(o, 'document.getElementById("onglet-especes").className.includes("refaire") && T.visible(document.getElementById("perime"))'), 'état « à refaire » absent');
    if (await ev(o, 'T.boite()')) await appuyer(o, 'Fermer');
    return o;
  }],
  25: ['10 000 points, arrêt', async () => {
    const o = await ouvrir('#exemple=melange_chlorure_iodure_bromure_par_ion_argent.doz'); await graphiquePret(o);
    await appuyer(o, 'Réglages'); await appuyer(o, 'Pas constant'); await saisir(o, 'Nombre de points', '10000'); await appuyer(o, 'Appliquer');
    await jusqua(o, '!!document.getElementById("voile-calcul") && document.querySelector(".avance").style.width > "0%"', 60);
    if (CAPTURES) await capture(o, path.join(CAPTURES, 'calcul.png'));
    const ms = await ev(o, '(async () => { const t = performance.now(); T.trouver("Arrêter").click(); while (Dozzz.ui.calcul.enCours()) await new Promise(r => setTimeout(r, 2)); return performance.now() - t; })()');
    vrai(ms < 200, 'arrêt en ' + ms + ' ms');
    await jusqua(o, 'T.e().etape === "reactions"'); vrai(/Calcul arrêté/.test(await ev(o, 'T.message()')), 'message absent');
    await ev(o, 'Dozzz.ui.modifier("constantes", s => { s.options.nombrePoints = 200; })');
    await appuyer(o, 'Calculer'); await jusqua(o, 'T.e().etape === "resultats" && T.e().resultat.points.length === 201', 100);
    return o;
  }],
  47: ['cinq tailles : débordements, bouton principal', async () => { await parcourirTailles(mesurerDebordements); }],
  48: ['cinq tailles : cibles de 44 px', async () => { await parcourirTailles(mesurerCibles); }],
  49: ['rotation', async () => {
    const o = await ouvrir('', 768, 1024); await vide(o); await saisir(o, 'Volume de la solution', '35');
    await redimensionner(o, 1024, 768, {tactile: true}); await pause(300);
    vrai(await ev(o, 'T.e().etape === "becher" && document.querySelector("#etape-becher .saisie input").value === "35" && T.e().simulation.becher.volume === 35'), 'saisie perdue');
    vrai(await ev(o, 'T.visible(document.querySelector(".laterale .recherche"))'), 'recherche latérale absente après rotation');
    // Zoom et réticule du graphique, posés avec les vrais boutons.
    await redimensionner(o, 768, 1024, {tactile: true});
    await ev(o, '(async () => { await Dozzz.ui.fichiers.ouvrirExemple("acide_fort_par_soude.doz"); })()'); await graphiquePret(o); await pause(300);
    await appuyerSur(o, '#g-plus'); await appuyerSur(o, '#g-apres');
    const vue = () => etat(o, '({zoom: T.e().vue.zoom, reticule: T.e().vue.reticule, etape: T.e().etape})'), avant = await vue();
    vrai(avant.zoom && avant.reticule !== null, 'zoom ou réticule non posé : ' + J(avant));
    await redimensionner(o, 1024, 768, {tactile: true}); await pause(400);
    vrai(J(avant) === J(await vue()), 'vue perdue : ' + J(avant) + ' / ' + J(await vue()));
    return o;
  }],
  50: ['scénario 2 au clavier', async () => {
    const o = await ouvrir();
    const contour = () => ev(o, '(() => { const s = getComputedStyle(document.activeElement); return document.activeElement !== document.body && s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 3; })()');
    for (let i = 0; i < 15 && !/^Composer un dosage/.test(await ev(o, 'T.net(document.activeElement.innerText)')); i++) { await touche(o, 'Tab', 'Tab', 9); vrai(await contour(), 'focus invisible : ' + await ev(o, 'document.activeElement.outerHTML.slice(0, 120)')); }
    await touche(o, 'Enter', 'Enter', 13, 0, '\r'); await jusqua(o, '/Composer/.test(T.boite())');
    for (let i = 0; i < 15 && await ev(o, 'T.net(document.activeElement.innerText)') !== 'Tracer le pH'; i++) { await touche(o, 'Tab', 'Tab', 9); vrai(await contour(), 'focus invisible dans la boîte'); }
    await touche(o, 'Enter', 'Enter', 13, 0, '\r'); await graphiquePret(o);
    return0(o); await fermer(o);
    // Le même dosage en passant par les sept écrans, sans souris ni doigt.
    const q = await ouvrir('', 1366, 768);
    const tabuler = async (test, quoi) => {
      for (let i = 0; i < 90; i++) {
        if (await ev(q, '(() => { const a = document.activeElement; return ' + test + '; })()')) return;
        await touche(q, 'Tab', 'Tab', 9);
        vrai(await ev(q, '(() => { const a = document.activeElement, s = getComputedStyle(a); return a === document.body || s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2; })()'), 'focus invisible : ' + await ev(q, 'document.activeElement.outerHTML.slice(0, 160)'));
      }
      throw new Error('jamais atteint au clavier : ' + quoi);
    };
    const entrer = () => touche(q, 'Enter', 'Enter', 13, 0, '\r');
    await tabuler('/^Composer un dosage/.test(T.net(a.innerText))', 'Composer'); await entrer(); await jusqua(q, '/Composer/.test(T.boite())');
    await tabuler('T.net(a.innerText) === "Voir les étapes"', 'Voir les étapes'); await entrer();
    await parcourirEtapes(q, async () => { await tabuler('a.matches("#pied .principal")', 'bouton principal'); await entrer(); }, 'clavier');
    await tabuler('a.id === "graphe"', 'graphique');
    for (let i = 0; i < 3; i++) await touche(q, 'ArrowRight', 'ArrowRight', 39);
    await pause(200); await lectureJuste(q, 'clavier');
    return q;
  }],
  53: ['caractères récents', async () => {
    const fautes = [];
    const parcourir = d => readdirSync(path.join(RACINE, d), {withFileTypes: true}).forEach(f => {
      const n = path.join(d, f.name);
      if (f.isDirectory()) return parcourir(n);
      if (/\.(js|css|html)$/.test(f.name)) for (const c of readFileSync(path.join(RACINE, n), 'utf8')) if (c.codePointAt(0) >= 0x2E80 && c.codePointAt(0) !== 0xFEFF) fautes.push(n + ' : U+' + c.codePointAt(0).toString(16));
    });
    ['js/interface', 'css', 'aide'].forEach(parcourir);
    vrai(!fautes.length, fautes.join(' ; '));
  }],
  /* Défauts relevés par la relecture indépendante (G1 à G7, puis points mineurs). */
  101: ['G1 : conductivité molaire vraie, saisie accordée au moteur', async () => {
    const o = await ouvrir(); await vide(o);
    for (const [id, attendu] of [['SO4[2-]', '160'], ['Ca[2+]', '118,94'], ['Cl[-]', '76,31']]) {
      await saisir(o, 'Nom ou formule', id); await pause(250); await appuyerSur(o, '.recherche [data-id="' + id + '"]');
      const t = await ev(o, 'T.net(T.dessus().querySelector(".fiche").textContent)');
      vrai(t.includes('Conductivité molaire' + attendu + ' × 10⁻⁴ S·m²/mol'), id + ' : ' + t);
      await appuyer(o, 'Annuler');
    }
    // La même valeur, donnée à la main dans la grandeur que la boîte demande, rend la même conductivité.
    await ev(o, '(async () => { await Dozzz.ui.fichiers.ouvrirExemple("dosage_Al3_par_soude.doz"); })()'); await graphiquePret(o);
    const gamma = () => ev(o, 'Dozzz.evaluerCourbe(T.e().simulation, T.e().resultat, "gamma").valeurs[0]'), base = await gamma();
    await ev(o, 'Dozzz.definirConductivite("SO4[2-]", 0); Dozzz.ui.modifier("trace", s => { s.trace.ordonnees.push(Object.assign({}, s.trace.ordonnees[0], {expression: "gamma", legende: "gamma"})); }); 1');
    if (!(await ev(o, 'Dozzz.ui.courbes.ionsSansConductivite().includes("SO4[2-]")'))) throw new Error('ion sans conductivité non détecté');
    await ev(o, 'void Dozzz.ui.courbes.demanderConductivites()'); await jusqua(o, '/Conductivité/.test(T.boite())');
    const t = await ev(o, 'T.boite()'); vrai(/divisée par la charge|conductivité molaire/i.test(t), 'grandeur non dite : ' + t);
    await ev(o, '(() => { const c = [...T.dessus().querySelectorAll("label")].find(l => /SO4|sulfate|SO₄/i.test(l.textContent)); const i = document.getElementById(c.htmlFor); i.focus(); i.select(); })()');
    await o.c.send('Input.insertText', {text: /divisée par la charge/.test(t) ? '80' : '160'}, o.s); await appuyer(o, 'Valider');
    vrai(Math.abs((await gamma()) - base) < 1e-9 * base, 'conductivité ' + await gamma() + ' au lieu de ' + base);
    return o;
  }],
  102: ['G2 : titre automatique de 3.51 suivi, titre personnel gardé', async () => {
    const o = await ouvrir(), titre = () => ev(o, 'T.e().simulation.presentation.titre');
    const perso = 'Diagramme de prédominance pour CO2(aq)/HCO3[-]/CO3[2-]';
    for (const n of await ev(o, 'Dozzz.exemples().map(e => e.fichier)')) {
      await ev(o, '(async () => { await Dozzz.ui.fichiers.ouvrirExemple(' + J(n) + '); })()'); await graphiquePret(o);
      const avant = await titre();
      await ev(o, 'Dozzz.ui.modifier("becher", s => { s.becher.volume = 37; })');
      const apres = await titre();
      if (avant === perso) vrai(apres === perso, n + ' : titre personnel changé en ' + apres);
      else vrai(/^Dosage de 37 mL /.test(apres), n + ' : ' + apres);
    }
    await ev(o, 'Dozzz.ui.modifier("presentation", s => { s.presentation.titre = "Mon dosage de 20 mL"; }); Dozzz.ui.modifier("burette", s => { s.burette.volume = 11; })');
    vrai(await titre() === 'Mon dosage de 20 mL', 'titre personnel perdu : ' + await titre());
    for (const [t, auto] of [['Dosage de 20 mL de vinaigre par la soude', false], ['Dosage de 20 mL d’acide éthanoïque (0,1 mol/L) par 10 mL de soude (0,1 mol/L)', false], ['Dosage de 50mL de H[+] (0.01 mol/L),  par 20mL  de OH[-] (0.05 mol/L)', true]])
      vrai(await ev(o, 'Dozzz.ui.especes.estTitreAuto(' + J(t) + ', T.e().simulation)') === auto, 'mal classé : ' + t);
    await pause(1300);
    return o;
  }],
  103: ['G3 : aucune annulation sur un autre dosage', async () => {
    const o = await ouvrir(); await vide(o); await ajouterEspece(o, 'Cl[-]', 'Cl[-]', '0,01');
    await appuyerSur(o, '#etape-becher .bouton-icone'); vrai(/Annuler/.test(await ev(o, 'T.message()')), 'annulation absente');
    await ev(o, 'window.vieux = [...document.querySelectorAll("#message button")].find(b => /Annuler/.test(b.textContent)); Dozzz.ui.remplacer(Dozzz.ui.simulationNeuve()); 1');
    vrai(await ev(o, 'T.message()') === '', 'message resté ouvert');
    await ev(o, 'vieux.click()');
    vrai((await etat(o, 'T.e().simulation.becher.especes')).length === 0, 'ancienne solution remise dans le nouveau dosage');
    vrai(/n’est plus possible/.test(await ev(o, 'T.message()')), 'refus non expliqué');
    // Une modification ultérieure périme aussi l'annulation.
    await ev(o, 'Dozzz.ui.etapes.aller("becher")'); await ajouterEspece(o, 'Cl[-]', 'Cl[-]', '0,01'); await appuyerSur(o, '#etape-becher .bouton-icone'); await ajouterEspece(o, 'Na[+]', 'Na[+]', '0,02');
    vrai(!/Annuler/.test(await ev(o, 'T.message()')), 'annulation encore proposée');
    return o;
  }],
  104: ['G4 : un seul défilement par colonne', async () => {
    let o;
    for (const [w, h] of [[900, 700], [1024, 768], [1366, 768]]) {
      if (o) { return0(o); await fermer(o); }
      o = await ouvrir('#exemple=melange_chlorure_iodure_bromure_par_ion_argent.doz', w, h); await graphiquePret(o);
      for (const e of ['becher', 'burette']) {
        await ev(o, 'Dozzz.ui.etapes.aller("' + e + '")'); await pause(200);
        const r = await ev(o, '(() => { const p = document.getElementById("panneau"); return [p.scrollHeight, p.clientHeight]; })()');
        vrai(r[0] <= r[1], w + ' ' + e + ' : le panneau défile, ' + r.join(' > '));
      }
    }
    return o;
  }],
  105: ['G5 : progression du film ni gardée ni reprise', async () => {
    const o = await ouvrir(); await appuyer(o, 'Composer un dosage'); await appuyer(o, 'Tracer le pH'); await graphiquePret(o);
    await ev(o, 'T.e().vue.progres = 7; Dozzz.ui.modifier("presentation", s => { s.presentation.titre = "x"; })'); await pause(1300);
    const t = await ev(o, 'JSON.parse(localStorage.getItem("dozzzaqueux:travail"))');
    vrai(t && !('progres' in t.vue), 'progres enregistré : ' + J(t && t.vue));
    await ev(o, '(() => { const t = JSON.parse(localStorage.getItem("dozzzaqueux:travail")); t.vue.progres = 7; localStorage.setItem("dozzzaqueux:travail", JSON.stringify(t)); })()');
    await o.c.send('Page.navigate', {url: URL_APP + '?g5'}, o.s); await pause(500); await jusqua(o, 'window.Dozzz && Dozzz.ui.accueil'); await ev(o, AIDES);
    await appuyer(o, 'Reprendre'); await graphiquePret(o);
    vrai(await ev(o, 'T.e().vue.progres === undefined || T.e().vue.progres === null'), 'progres repris');
    return o;
  }],
  106: ['G6 : nombres non finis refusés, plus de 20 mol/L signalé', async () => {
    const o = await ouvrir(); await vide(o); await saisir(o, 'Nom ou formule', 'Cl[-]'); await pause(250); await appuyerSur(o, '.recherche [data-id="Cl[-]"]');
    vrai(await ev(o, '["1e999", "-1e999", "Infinity", "NaN"].every(t => isNaN(Dozzz.ui.lireNombre(t)))'), 'lireNombre rend un nombre non fini');
    for (const [v, m] of [['1e999', /trop grand/], ['', /Écrivez une valeur/]]) {
      await saisir(o, 'Valeur', v || ' '); await appuyer(o, 'Valider');
      vrai(m.test(await ev(o, 'T.net(T.dessus().querySelector(".erreur-champ").textContent)')), J(v) + ' : ' + await ev(o, 'T.boite()'));
    }
    await saisir(o, 'Valeur', '1e308'); await appuyer(o, 'Quantité de matière (mol)'); await appuyer(o, 'Valider');
    vrai(/trop grand/.test(await ev(o, 'T.boite()')) && !(await etat(o, 'T.e().simulation.becher.especes')).length, 'débordement après conversion');
    await appuyer(o, 'Concentration molaire'); await saisir(o, 'Valeur', '25');
    vrai(/Plus de 20 mol/.test(await ev(o, 'T.boite()')), 'alerte absente'); await appuyer(o, 'Valider');
    vrai((await etat(o, 'T.e().simulation.becher.especes'))[0].concentration === 25, 'valeur bloquée');
    await ev(o, 'Dozzz.ui.modifier("becher", s => { s.becher.especes[0].concentration = 1e308; })');
    await appuyer(o, 'Modifier la solution'); await appuyer(o, 'Concentrations × 10');
    vrai(await ev(o, 'T.e().simulation.becher.especes[0].concentration') === 1e308, 'concentration infinie posée');
    return o;
  }],
  107: ['G7 : le travail proposé n’est jamais perdu en silence', async () => {
    const lire = () => ev(o, 'localStorage.getItem("dozzzaqueux:travail")');
    const revenir = async s => { await o.c.send('Page.navigate', {url: URL_APP + s}, o.s); await pause(500); await jusqua(o, 'window.Dozzz && Dozzz.ui.accueil'); await ev(o, AIDES); };
    const o = await ouvrir(); await appuyer(o, 'Composer un dosage'); await appuyer(o, 'Voir les étapes'); await jusqua(o, 'T.e().etape === "becher" && !T.boite()'); await pause(1300);
    const t = await lire(); vrai(t, 'travail non enregistré');
    await revenir('?g7a');
    // Chaque chemin demande ; Annuler ne touche à rien.
    for (const chemin of [['Composer un dosage', 'Tracer le pH'], ['Ouvrir un exemple', 'Acide fort par la soude'], ['Choisir les espèces une par une']]) {
      for (const b of chemin) await appuyer(o, b);
      await jusqua(o, '/Abandonner le travail/.test(T.boite())', 30).catch(() => { throw new Error('pas de question : ' + chemin[0]); });
      await appuyer(o, 'Annuler'); while (await ev(o, 'T.boite()')) await appuyer(o, 'Annuler');
      vrai(await lire() === t && await etat(o, 'T.e().accueil'), 'travail touché par : ' + chemin[0]);
    }
    const doz = await ev(o, 'Dozzz.exemples()[0].texte'); await deposer(o, 'a.doz', doz);
    vrai(/Abandonner le travail/.test(await ev(o, 'T.boite()')), 'pas de question : fichier'); await appuyer(o, 'Annuler'); vrai(await lire() === t, 'travail touché par un fichier');
    // Lien direct : rien n'est effacé, et la première modification demande lequel garder.
    await revenir('?g7b#exemple=acide_fort_par_soude.doz'); await graphiquePret(o);
    await ev(o, 'Dozzz.ui.modifier("presentation", s => { s.presentation.titre = "y"; })');
    await jusqua(o, '/Un autre travail/.test(T.boite())', 40); vrai(await lire() === t, 'écrasé avant la question');
    await appuyer(o, 'Garder l’ancien'); await ev(o, 'Dozzz.ui.modifier("presentation", s => { s.presentation.titre = "z"; })'); await pause(1300);
    vrai(await lire() === t && !(await ev(o, 'T.boite()')), 'ancien travail non gardé');
    await revenir('?g7c'); await appuyer(o, 'Composer un dosage'); await appuyer(o, 'Tracer le pH'); await appuyer(o, 'Abandonner'); await graphiquePret(o); await pause(1300);
    const neuf = await lire(); vrai(neuf && neuf !== t, 'nouveau travail non enregistré');
    return o;
  }],
  108: ['la question sur l’autre travail attend la fin d’un film, d’un calcul, d’un geste', async () => {
    const o = await ouvrir(); await appuyer(o, 'Composer un dosage'); await appuyer(o, 'Voir les étapes'); await jusqua(o, 'T.e().etape === "becher" && !T.boite()'); await pause(1300);
    const ouverte = '[...document.querySelectorAll(".voile h2")].some(h => /Un autre travail/.test(h.textContent))';
    const modifier = 'Dozzz.ui.modifier("presentation", s => { s.presentation.titre += "."; });';
    const cas = {
      film: [modifier + 'void Dozzz.ui.film.jouer(T.e().simulation, {}); 1', 'Dozzz.ui.film.enCours()', () => ev(o, 'Dozzz.ui.film.quitter(); 1')],
      calcul: ['Dozzz.ui.modifier("constantes", s => { s.options.pasAdaptatif = false; s.options.nombrePoints = 10000; }); void Dozzz.ui.etapes.aller("graphique"); 1', 'Dozzz.ui.calcul.enCours()', () => ev(o, 'Dozzz.ui.calcul.arreter(); 1')],
      geste: [modifier + '1', 'true', () => o.c.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}, o.s)]
    };
    for (const nom of Object.keys(cas)) {
      const [debut, occupe, fin] = cas[nom];
      await o.c.send('Page.navigate', {url: URL_APP + '?' + nom + '#exemple=melange_chlorure_iodure_bromure_par_ion_argent.doz'}, o.s); await pause(500); await jusqua(o, 'window.Dozzz && Dozzz.ui.accueil'); await ev(o, AIDES); await graphiquePret(o);
      if (nom === 'geste') { const c = await ev(o, 'T.centre(document.getElementById("graphe"))'); await o.c.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: c.x, y: c.y}]}, o.s); }
      // Machine ralentie : le calcul doit durer plus que la seconde d'attente de la sauvegarde.
      await o.c.send('Emulation.setCPUThrottlingRate', {rate: nom === 'calcul' ? 6 : 1}, o.s);
      await ev(o, debut);
      for (let i = 0; i < 12; i++) { await pause(200); const r = await ev(o, '[' + occupe + ', ' + ouverte + ']'); vrai(r[0], nom + ' déjà fini : essai sans valeur'); vrai(!r[1], 'boîte ouverte pendant : ' + nom); }
      await fin(); await o.c.send('Emulation.setCPUThrottlingRate', {rate: 1}, o.s);
      await jusqua(o, ouverte, 60).catch(() => { throw new Error('question jamais posée après : ' + nom); });
      await appuyer(o, 'Garder l’ancien');
    }
    return o;
  }],
  109: ['R1 : aucune boîte pour un exemple, message bref sans conséquence, boîte sinon', async () => {
    const o = await ouvrir();
    for (const n of await ev(o, 'Dozzz.exemples().map(e => e.fichier)')) {
      await ev(o, 'void Dozzz.ui.fichiers.ouvrirExemple(' + J(n) + ')'); await pause(100); await graphiquePret(o); await pause(300);
      const b = await ev(o, 'T.boite()'); vrai(!b, n + ' ouvre une boîte : ' + b);
    }
    const doz = await ev(o, 'Dozzz.exemples().find(e => e.fichier === "H3PO4_par_soude.doz").texte');
    await deposer(o, 'moi.doz', doz); await jusqua(o, 'T.e().fichier.nom === "moi.doz"'); await graphiquePret(o); await pause(300);
    vrai(!(await ev(o, 'T.boite()')) && /Na2P2O7/.test(await ev(o, 'T.message()')), 'message bref attendu : ' + await ev(o, 'T.boite() + " / " + T.message()'));
    // Une espèce du bécher absente de la base change le résultat : la boîte reste.
    const casse = await ev(o, 'Dozzz.ecrireDoz((() => { const s = Dozzz.lireDoz(Dozzz.exemples().find(e => e.fichier === "acide_fort_par_soude.doz").texte).simulation; s.becher.especes.push({id: "Xy9[+]", concentration: 0.01}); return s; })(), {})');
    await deposer(o, 'casse.doz', casse); await jusqua(o, '/Fichier ouvert, avec des remarques/.test(T.boite())', 60); vrai(/Xy9/.test(await ev(o, 'T.boite()')), 'espèce non nommée');
    return o;
  }],
  110: ['R2 : la question n’interrompt jamais une saisie', async () => {
    const o = await ouvrir(); await appuyer(o, 'Composer un dosage'); await appuyer(o, 'Voir les étapes'); await jusqua(o, 'T.e().etape === "becher" && !T.boite()'); await pause(1300);
    await o.c.send('Page.navigate', {url: URL_APP + '?r2#exemple=acide_fort_par_soude.doz'}, o.s); await pause(500); await jusqua(o, 'window.Dozzz && Dozzz.ui.accueil'); await ev(o, AIDES); await graphiquePret(o);
    await ev(o, 'Dozzz.ui.etapes.aller("becher")'); await saisir(o, 'Volume de la solution', '4');
    await pause(2600); vrai(!(await ev(o, 'T.boite()')), 'boîte ouverte alors que le champ a le focus');
    await o.c.send('Input.insertText', {text: '2'}, o.s);
    vrai(await ev(o, 'document.activeElement.value') === '42' && (await etat(o, 'T.e().simulation.becher')).volume === 42, 'frappe perdue');
    await ev(o, 'document.activeElement.blur()'); await touche(o, 'Shift', 'ShiftLeft', 16); await pause(1200);
    vrai(!(await ev(o, 'T.boite()')), 'boîte ouverte juste après une frappe');
    await jusqua(o, '/Un autre travail/.test(T.boite())', 60).catch(() => { throw new Error('question jamais posée'); });
    await appuyer(o, 'Garder l’ancien');
    return o;
  }],
  111: ['M1 et M5 : lien pendant un calcul, raccourci avec Verr. Maj', async () => {
    const o = await ouvrir('#exemple=melange_chlorure_iodure_bromure_par_ion_argent.doz'); await graphiquePret(o);
    await ev(o, 'Dozzz.ui.modifier("constantes", s => { s.options.pasAdaptatif = false; s.options.nombrePoints = 10000; }); T.e().modifie = false; void Dozzz.ui.etapes.aller("graphique"); 1');
    await jusqua(o, 'Dozzz.ui.calcul.enCours()'); await ev(o, 'location.hash = "exemple=acide_fort_par_soude.doz"');
    await jusqua(o, 'T.e().fichier.exemple === "acide_fort_par_soude.doz"', 60); await graphiquePret(o); vrai(!(await ev(o, 'T.boite()')), await ev(o, 'T.boite()'));
    await ev(o, 'window.pris = 0; Dozzz.ui.telecharger = () => { pris++; }; document.dispatchEvent(new KeyboardEvent("keydown", {key: "S", ctrlKey: true, bubbles: true, cancelable: true}))');
    vrai(await ev(o, 'pris') === 1, 'Ctrl+S ignoré avec Verr. Maj');
    return o;
  }],
  112: ['M2 et M3 : focus après suppression, lien d’évitement', async () => {
    const o = await ouvrir(); await vide(o); await ajouterEspece(o, 'Cl[-]', 'Cl[-]', '0,01'); await ajouterEspece(o, 'Na[+]', 'Na[+]', '0,01');
    const actif = () => ev(o, 'document.activeElement.getAttribute("aria-label") || T.net(document.activeElement.textContent)');
    await ev(o, 'document.querySelector("#etape-becher .bouton-icone").click()'); vrai(/^Supprimer.*Na/.test(await actif()), 'focus : ' + await actif());
    await ev(o, 'document.querySelector("#etape-becher .bouton-icone").click()'); vrai(await actif() === 'Ajouter une espèce', 'focus : ' + await actif());
    await ev(o, 'Dozzz.ui.fermerMessage(); document.getElementById("panneau").focus()'); await touche(o, 'Tab', 'Tab', 9);
    vrai(await actif() === 'Aller au bouton « Suivant »', 'évitement : ' + await actif()); if (CAPTURES) await capture(o, path.join(CAPTURES, 'evitement.png'));
    await touche(o, 'Enter', 'Enter', 13, 0, '\r'); vrai(await actif() === 'Suivant', 'cible : ' + await actif());
    return o;
  }],
  113: ['M4, M7 à M10 : filtre sans accents, formules, titres', async () => {
    const o = await ouvrir('#exemple=acide_ethanoique_par_soude_comparaison_henderson.doz'); await graphiquePret(o);
    await ev(o, '(async () => { Dozzz.ui.modifier("chimie", s => { s.options.empecherRedox = false; }); await Dozzz.ui.etapes.aller("especes"); })()'); await jusqua(o, 'T.e().etape === "especes" && T.e().especes');
    await saisir(o, 'Filtrer la liste', 'ETHANOIQUE'); await pause(200);
    vrai(await ev(o, '!!document.querySelector(\'#etape-especes [data-id="Acide éthanoïque(aq)"]\')'), 'filtre sensible aux accents');
    await ev(o, 'void Dozzz.ui.especes.demanderQuantite("Acide éthanoïque(aq)", {volume: 20, lieu: "becher"})');
    let t = await ev(o, 'T.boite()'); vrai(/^Quantité d’acide éthanoïque/.test(t) && !/brute/.test(t) && !/tout le bécher/.test(t), t);
    vrai(await ev(o, 'T.dessus().querySelectorAll(".fiche sub").length') > 0, 'formule sans indices');
    await appuyer(o, 'Masse (g)'); vrai(/dans tout le bécher/.test(await ev(o, 'T.boite()')), 'précision absente pour une masse'); if (CAPTURES) await capture(o, path.join(CAPTURES, 'fiche.png'));
    await appuyer(o, 'Annuler');
    const s = await ev(o, '({t: Dozzz.ui.especes.titre({becher: {volume: 20, especes: [{id: "Acide éthanoïque(aq)", concentration: 0.1}]}, burette: {volume: 30, especes: [{id: "Na[+]", concentration: 0.1}, {id: "SO4[2-]", concentration: 0.05}]}}), e: Dozzz.ui.formuleTexte("Ethanoate(aq)")})');
    vrai(s.t === 'Dosage de 20 mL d’acide éthanoïque (0,1 mol/L) par 30 mL de Na⁺ (0,1 mol/L), SO₄²⁻ (0,05 mol/L)' && s.e === 'éthanoate', J(s));
    await ev(o, 'void Dozzz.ui.especes.choisir({})'); await saisir(o, 'Nom ou formule', 'NO3[-]'); await pause(300);
    t = await ev(o, 'T.net(T.dessus().querySelector(\'[data-id="NO3[-]"]\').innerText)'); vrai(!/acide/.test(t) && /ion$/.test(t), t);
    return o;
  }],
  114: ['M6 : texte du navigateur doublé', async () => {
    let o; const fautes = [];
    for (const [w, h] of [[1366, 768], [768, 1024], [360, 640]]) {
      if (o) { return0(o); await fermer(o); }
      o = await ouvrir('', w, h); await o.c.send('Page.setFontSizes', {fontSizes: {standard: 32, fixed: 26}}, o.s); await pause(300);
      for (const e of ['accueil', 'becher', 'especes', 'reactions']) {
        if (e === 'becher') { await ev(o, '(async () => { await Dozzz.ui.fichiers.ouvrirExemple("melange_chlorure_iodure_par_ion_argent.doz"); })()'); await graphiquePret(o); }
        if (e !== 'accueil') await ev(o, 'Dozzz.ui.etapes.aller("' + e + '")');
        await ev(o, 'Dozzz.ui.fermerMessage()'); await pause(200);
        vrai(await ev(o, 'parseFloat(getComputedStyle(document.body).fontSize)') === 32, 'le texte ne suit pas');
        if (CAPTURES) await capture(o, path.join(CAPTURES, 'texte200-' + e + '-' + w + 'x' + h + '.png'));
        const d = await ev(o, '[document.getElementById("panneau"), ...document.querySelectorAll(".colonne")].filter(x => T.visible(x) && x.scrollWidth > x.clientWidth + 1).map(x => (x.id || x.className) + " " + x.scrollWidth + ">" + x.clientWidth)');
        if (d.length) fautes.push(w + ' ' + e + ' : ' + d);
      }
    }
    vrai(!fautes.length, fautes.join(' ; '));
    return o;
  }],
  116: ['m2 et fiche : noms d’étapes jamais coupés à 200 %, « Autre nom »', async () => {
    let o; const fautes = [];
    for (const [w, h] of [[1366, 768], [1024, 768], [768, 1024], [360, 640]]) for (const taille of ['100%', '200%']) {
      if (o) { return0(o); await fermer(o); }
      o = await ouvrir('#exemple=acide_fort_par_soude.doz', w, h); await graphiquePret(o);
      await ev(o, 'document.documentElement.style.fontSize = "' + taille + '"; Dozzz.ui.modifier("chimie", () => {}); 1'); await pause(300);
      const r = await ev(o, '({onglets: T.visible(document.querySelector(".onglet")), compact: T.visible(document.getElementById("etapes-compactes")), coupes: [...document.querySelectorAll(".onglet, .onglet .noms, .onglet .noms > span")].filter(e => e.clientWidth > 1 && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)})');
      if (r.coupes.length || r.onglets === r.compact || (taille === '100%' && r.onglets !== (w >= 700))) fautes.push(w + ' ' + taille + ' : ' + J(r));
      if (CAPTURES) await capture(o, path.join(CAPTURES, 'etapes-' + parseInt(taille, 10) + '-' + w + '.png'));
    }
    vrai(!fautes.length, fautes.join(' ; '));
    for (const [id, attendu] of [['Acide éthanoïque(aq)', 'Autre nomAcide acétique'], ['Cl[-]', 'Nomion chlorure']]) {
      await ev(o, 'void Dozzz.ui.especes.demanderQuantite(' + J(id) + ', {volume: 20, lieu: "becher"})');
      const t = await ev(o, 'T.net(T.dessus().querySelector(".fiche").textContent)'); vrai(t.startsWith(attendu), id + ' : ' + t); await touche(o, 'Escape', 'Escape', 27);
    }
    return o;
  }],
  115: ['M12 et aide : titres d’exemples, thème clair', async () => {
    const o = await ouvrir(), titres = await ev(o, 'Dozzz.ui.fichiers.GROUPES.reduce((l, g) => l.concat(g[1].map(x => x[1])), [])');
    const web = readFileSync(path.join(RACINE, 'aide/web.html'), 'utf8').replace(/&nbsp;/g, ' ').match(/l’exemple « ([^»]+) »/);
    vrai(web && titres.includes(web[1]), 'titre inconnu : ' + (web && web[1]));
    vrai(!/dark/.test(readdirSync(path.join(RACINE, 'aide')).map(f => readFileSync(path.join(RACINE, 'aide', f), 'utf8')).join('')), 'thème sombre dans l’aide');
    return o;
  }],
  117: ['titres automatiques des exemples refaits dès l’ouverture', async () => {
    const o = await ouvrir(), perso = 'Diagramme de prédominance pour CO2(aq)/HCO3[-]/CO3[2-]', fautes = [], vus = [];
    const lire = () => ev(o, '({titre: T.e().simulation.presentation.titre, attendu: Dozzz.ui.especes.titre(T.e().simulation), auto: T.e().titreAuto, modifie: T.e().modifie, boite: T.boite(), svg: T.net(new DOMParser().parseFromString(Dozzz.ui.exporter.texteSvg({}), "image/svg+xml").querySelector("title").textContent), barre: T.net(document.getElementById("titre-simulation").textContent), exposants: Dozzz.ui.courbes.lisible(T.e().simulation.presentation.titre)})');
    await ev(o, 'Dozzz.ui.telecharger = (nom, texte) => { window.enregistre = {nom, texte}; }');
    const exemples = await ev(o, 'Dozzz.exemples().map(e => e.fichier)'); vrai(exemples.length === 15, exemples.length + ' exemples');
    for (const n of exemples) {
      await ev(o, '(async () => { await Dozzz.ui.fichiers.ouvrirExemple(' + J(n) + '); })()'); await graphiquePret(o);
      const a = await lire(), estPerso = a.titre === perso; vus.push(n + ' : ' + a.titre);
      if (estPerso ? !/predominance/.test(n) || a.auto : a.titre !== a.attendu || a.auto !== a.titre || !/^Dosage de [\d,]+ mL (de |d’)/.test(a.titre) || /\d\.\d|\dmL|\[/.test(a.titre)) fautes.push(n + ' : ' + J(a));
      if (a.modifie || a.boite || !a.barre || a.svg !== a.exposants.replace(/\s+/g, ' ')) fautes.push(n + ' : modifié, boîte ou export ' + J(a));
      await ev(o, 'Dozzz.ui.fichiers.enregistrer()');
      vrai((await ev(o, 'Dozzz.lireDoz(enregistre.texte).simulation.presentation.titre')) === a.titre, n + ' : titre du .doz enregistré');
      // Le fichier d'origine, ouvert comme un .doz personnel, puis l'ouverture suivante : aucune question.
      await ev(o, '(async () => { await Dozzz.ui.fichiers.ouvrirTexte(Dozzz.exemples().find(e => e.fichier === ' + J(n) + ').texte, {nom: "a.doz"}).pret; })()'); await graphiquePret(o);
      const b = await lire(); if (b.titre !== a.titre || b.modifie) fautes.push(n + ' en .doz : ' + J(b));
      vrai(await ev(o, 'Promise.race([Dozzz.ui.fichiers.avantRemplacer(), new Promise(r => setTimeout(() => r("question"), 300))])') === true, n + ' : question posée');
    }
    if (process.env.DETAIL) console.log(vus.join('\n'));
    vrai(!fautes.length, fautes.join('\n'));
    return o;
  }],
  118: ['espaces insécables : heure, unités, ponctuation, guillemets', async () => {
    const mauvais = '/« | »| [:;?!](?=\\s|$)|\\d (?:mL|mol|mV|nm|°C|%)(?![a-z])|\\d h \\d|\\d h\\xa0|\\xa0h \\d/';
    const chercher = o => ev(o, '(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), f = []; while (w.nextNode()) { const n = w.currentNode; if (!n.parentElement.closest("script, style, code, .lu") && ' + mauvais + '.test(n.data)) f.push(n.data.trim().slice(0, 90)); } return f; })()');
    const fautes = [], noter = async (o, nom) => (await chercher(o)).forEach(t => fautes.push(nom + ' : ' + t));
    let o = await ouvrir('', 360, 640);
    for (const [nom, preparer] of ECRANS) {
      while (await ev(o, 'T.boite()')) { await touche(o, 'Escape', 'Escape', 27); await pause(100); }
      if (preparer) await preparer(o);
      await pause(150); await noter(o, nom);
    }
    while (await ev(o, 'T.boite()')) { await touche(o, 'Escape', 'Escape', 27); await pause(100); }
    await ev(o, 'Dozzz.ui.etapes.aller("graphique")'); await graphiquePret(o);
    vrai(!new RegExp('\\d (mL|mol)').test(await ev(o, 'Dozzz.ui.exporter.texteSvg({}).replace(/<[^>]*>/g, "\\n")')), 'unité séparée dans le titre du SVG');
    await ev(o, 'Dozzz.ui.modifier("becher", s => { s.becher.volume = 37; })'); await pause(1300); await recharger(o);
    const b = await ev(o, 'document.querySelector(".reprise p").textContent');
    vrai(/ à \d{1,2}\xa0h\xa0\d\d\xa0\?$/.test(b) && /«\xa0.+\xa0»/.test(b), 'bandeau : ' + J(b));
    await noter(o, 'reprise');
    if (CAPTURES) await capture(o, path.join(CAPTURES, 'reprise-360.png'));
    for (const f of readdirSync(path.join(RACINE, 'aide')).filter(f => /html$/.test(f))) {
      const t = readFileSync(path.join(RACINE, 'aide', f), 'utf8').replace(/<(code|pre|title|script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, '\n').replace(/&nbsp;/g, '\xa0');
      const m = /.{0,20}(?:« | »| [:;?!](?=\s|$)|\d (?:mL|mol|mV|nm|°C|%)).{0,20}/.exec(t); if (m) fautes.push('aide/' + f + ' : ' + m[0]);
    }
    vrai(!fautes.length, fautes.join('\n'));
    return o;
  }],
  119: ['indices des complexes à ligand nommé, noms numérotés intacts', async () => {
    const o = await ouvrir(), fautes = [];
    for (const [id, html, texte] of [['UO2(Acac)[+]', 'UO<sub>2</sub>(Acac)<sup>+</sup>', 'UO₂(Acac)⁺'], ['UO2(salicylate)[+]', 'UO<sub>2</sub>(salicylate)<sup>+</sup>', 'UO₂(salicylate)⁺'],
      ['Fe(Pent)2(aq)', 'Fe(Pent)<sub>2</sub>(aq)', 'Fe(Pent)₂'], ['Be(H2Citrate)[+]', 'Be(H<sub>2</sub>Citrate)<sup>+</sup>', 'Be(H₂Citrate)⁺'], ['AgGly2[-]', 'AgGly<sub>2</sub><sup>−</sup>', 'AgGly₂⁻'],
      ['UO3(alpha)(s)', 'UO<sub>3</sub>(alpha)(s)', 'UO₃(alpha)(s)'], ['SO4[2-]', 'SO<sub>4</sub><sup>2−</sup>', 'SO₄²⁻'],
      ['1-Butanol(aq)', '1-Butanol(aq)', '1-Butanol'], ['Amesite-14A(s)', 'Amesite-14A(s)', 'amesite-14A(s)'], ['Acide 2-hydroxybutanoïque(aq)', 'Acide 2-hydroxybutanoïque(aq)', 'acide 2-hydroxybutanoïque'], ['Cristobalite(alpha)(s)', 'Cristobalite(alpha)(s)', 'cristobalite(alpha)(s)']]) {
      const r = await ev(o, '(() => { const d = document.createElement("div"); d.appendChild(Dozzz.ui.formule(' + J(id) + ')); return [!!Dozzz.espece(' + J(id) + '), d.querySelector(".formule").innerHTML, Dozzz.ui.formuleTexte(' + J(id) + ')]; })()');
      if (!r[0] || r[1] !== html || r[2] !== texte) fautes.push(id + ' : ' + J(r));
    }
    vrai(!fautes.length, fautes.join('\n'));
    return o;
  }]
};

/* ------------------------------------------------- Mesures aux cinq tailles */

function return0(o) {
  const j = o.journal, hors = j.requetes.filter(u => !u.startsWith(serveur.base) && !/^(file|data|blob|about):/.test(u));
  vrai(!j.erreurs.length && !j.console.length && !j.echecs.length, 'console : ' + J([...j.erreurs, ...j.console, ...j.echecs]).slice(0, 700));
  vrai(!hors.length, 'requêtes extérieures : ' + hors.join(' '));
}
const ECRANS = [
  ['accueil', null], ['composer', async o => { await appuyer(o, 'Composer un dosage'); }], ['exemples', async o => { await appuyer(o, 'Ouvrir un exemple'); }],
  ...['becher', 'burette', 'especes', 'reactions', 'resultats', 'courbes', 'graphique'].map(e => [e, async o => {
    await ev(o, '(async () => { await Dozzz.ui.fichiers.ouvrirExemple("melange_chlorure_iodure_par_ion_argent.doz"); await Dozzz.ui.etapes.aller("' + e + '"); })()');
    await jusqua(o, 'T.e().etape === "' + e + '"');
  }]),
  ['menu', async o => { await appuyerSur(o, '#bouton-menu'); }], ['reglages', async o => { await appuyerSur(o, '#bouton-reglages'); }],
  ['quantite', async o => { await ev(o, 'Dozzz.ui.etapes.aller("becher")'); await pause(150); await appuyerSur(o, '.liste-solution .ligne-espece'); }],
  ['recherche', async o => { await ev(o, 'void Dozzz.ui.especes.choisir({titre: "Ajouter une espèce"})'); await pause(200); await appuyer(o, 'Par formule'); await saisir(o, 'Formule brute', 'Ag[+]'); await pause(250); }],
  ['aide', async o => { await appuyerSur(o, '#bouton-menu'); await appuyer(o, 'Aide'); await pause(500); }]
];
async function parcourirTailles(mesurer) {
  const fautes = [];
  for (const [w, h] of TAILLES) {
    const o = await ouvrir('', w, h);
    for (const [nom, preparer] of ECRANS) {
      while (await ev(o, 'T.boite()')) { await touche(o, 'Escape', 'Escape', 27); await pause(100); }
      if (preparer) await preparer(o);
      await ev(o, 'Dozzz.ui.fermerMessage()'); await pause(150);
      if (CAPTURES && mesurer === mesurerDebordements) await capture(o, path.join(CAPTURES, nom + '-' + w + 'x' + h + '.png'));
      (await mesurer(o, nom)).forEach(f => fautes.push(w + '×' + h + ' ' + nom + ' : ' + f));
    }
    return0(o);
    await fermer(o);
  }
  vrai(!fautes.length, fautes.length + ' défauts\n      ' + fautes.slice(0, 40).join('\n      '));
}
const mesurerDebordements = (o, nom) => ev(o, '(() => { const f = [], W = innerWidth, H = innerHeight, nom = ' + J(nom) + ';' +
  'const d = document.documentElement; if (d.scrollWidth > W || d.scrollHeight > H || document.body.scrollHeight > H) f.push("la page défile");' +
  'for (const e of document.querySelectorAll("#panneau, .dialogue .corps, .colonne")) if (T.visible(e) && e.scrollWidth > e.clientWidth + 1) f.push("débordement horizontal de " + (e.id || e.className) + " : " + e.scrollWidth + " > " + e.clientWidth);' +
  'for (const e of T.dessus().querySelectorAll("button, input, select, h2, p")) { if (!T.visible(e) || e.closest(".lu, .tableau-defilant, table") || (T.dessus() === document && e.closest(".voile"))) continue; const r = e.getBoundingClientRect(); if (r.right > W + 1 || r.left < -1) f.push("hors écran : " + T.net(e.innerText || e.id).slice(0, 40)); }' +
  'const p = document.querySelector("#pied .principal"), pied = T.dessus() === document && !T.e().accueil;' +
  'for (const t of document.querySelectorAll(".onglet")) { if (!T.visible(t)) continue; const v = [...t.querySelectorAll(".long, .court")].filter(e => e.getBoundingClientRect().width > 1), voulu = W >= 1200 ? "long" : "court";' +
  'if (v.length !== 1 || !v[0].classList.contains(voulu)) f.push("onglet : " + v.map(e => e.textContent).join(" + ") + ", nom " + voulu + " seul attendu"); else if (v[0].scrollWidth > v[0].clientWidth + 1) f.push("onglet tronqué : " + v[0].textContent); }' +
  'if (pied && nom !== "graphique" && !(p && T.visible(p) && p.getBoundingClientRect().bottom <= H)) f.push("bouton principal invisible");' +
  'if (nom === "graphique" && H < 420 && !T.visible(document.getElementById("etapes-compactes"))) f.push("bouton des étapes invisible");' +
  'const b = T.dessus() !== document && T.dessus().querySelector(".pied-boite"); if (b && b.getBoundingClientRect().bottom > H) f.push("pied de boîte hors écran"); return f; })()');
const mesurerCibles = o => ev(o, '(() => { const f = []; for (const e of T.dessus().querySelectorAll("button, input, select, textarea, a[href], summary, [role=tab]")) {' +
  'if (!T.visible(e) || e.closest(".lu")) continue; const c = /^(checkbox|radio|color)$/.test(e.type) ? (e.closest("label") || e) : e, r = c.getBoundingClientRect();' +
  'if (r.width < 43.5 || r.height < 43.5) f.push(Math.round(r.width) + "×" + Math.round(r.height) + " " + T.net(e.innerText || e.getAttribute("aria-label") || e.id || e.className).slice(0, 40)); } return f; })()');

/* ------------------------------------------------------------ Déroulement */

try {
  for (const n of Object.keys(scenarios).map(Number)) {
    if (VOULUS.length && VOULUS.indexOf(n) < 0) continue;
    const [titre, jouer] = scenarios[n];
    let o;
    try {
      o = await jouer();
      if (o) return0(o);
      bilan.push(true);
      console.log('ok     ' + n + '  ' + titre);
    } catch (e) { bilan.push(false); console.log('ÉCHEC  ' + n + '  ' + titre + ' — ' + e.message); }
    // Un onglet neuf par scénario ; le stockage local est commun à tous.
    if (o) { await ev(o, 'Dozzz.ui.etat.modifie = false; try { localStorage.clear(); } catch (e) {}').catch(() => {}); await fermer(o); }
  }
} finally { chrome.quit(); await serveur.close(); }
console.log(bilan.filter(Boolean).length + ' scénarios réussis sur ' + bilan.length);
process.exitCode = bilan.every(Boolean) ? 0 : 1;
