/*
 * Dozzzaqueux web — 75-comparaisons.js (lot B)
 * Faisceau de courbes, superposition de dosages, courbe expérimentale.
 * D'après Dozzzaqueux 3.51 de Jean-Marie Biansan (GNU GPL v2 ou ultérieure) : unit19.pas, unit1.pas:12219-12304 et 15135-15215.
 * Le faisceau travaille sur des copies : la simulation de départ n'est jamais modifiée (corrige D1).
 */
(function (racine) {
  'use strict';
  const ui = racine.Dozzz.ui, el = ui.el, G = ui.graphique;
  const HISTORIQUE_MAX = 10, COURBES_MAX = 10, TAILLE_MAX = 1048576, SAISIE_MAX = 30;
  let historique = [], numero = 0;

  function change() { ui.emettre('change', { portee: 'vue' }); }
  /** Une simulation remplacée emporte le faisceau, les mesures et le choix des superpositions ; l'historique reste. */
  function vider() { ui.etat.comparaisons = { faisceau: null, superposees: [], experience: null }; }
  function serree(e) { return G.serree(e); }

  // ================================================================== courbes ajoutées au modèle
  /** Reçoit les courbes de la simulation, rend { courbes, base } ; base : abscisses que suit le réticule. */
  function courbes(liste, construire) {
    const c = ui.etat.comparaisons, sim = ui.etat.simulation;
    let r = liste, base = null;
    if (c.faisceau) {
      evaluerFaisceau(c.faisceau);
      const f = c.faisceau, n = f.series.length, seule = sim.trace.ordonnees.length === 1;
      r = [];
      sim.trace.ordonnees.forEach(function (o, k) {
        f.series.forEach(function (s, j) {
          const valeur = ui.nombreSaisie(s.valeur), y = s.ordonnees[k], q = construire(o, {
            nom: (k + 1) + String.fromCharCode(97 + j), rang: k, genre: 'faisceau', x: y ? s.x : [], y: y || [], unite: ui.courbes.uniteDe(o.expression), erreur: s.erreurs[k] || ''
          });
          q.couleur = G.degrade(q.couleur, j, n);
          q.legende0 = q.legende;
          q.suffixe = ', ' + f.court + ' = ' + valeur + (f.unite ? ' ' + f.unite : '');
          q.legende += q.suffixe;
          q.etiquette = seule ? valeur : (k + 1) + ' : ' + valeur;
          r.push(q);
        });
      });
      const max = function (t) { let m = -Infinity; t.forEach(function (v) { if (v !== null && v > m) m = v; }); return m; };
      f.series.forEach(function (s) { if (s.x.length && (!base || max(s.x) > max(base))) base = s.x; });
    }
    (c.superposees || []).forEach(function (h, a) {
      h.courbes.forEach(function (o, k) {
        r = r.concat([construire(o.reglage, { nom: 'A' + (a + 1) + '.' + (k + 1), rang: k, genre: 'superposee', x: o.x, y: o.y, unite: o.unite, tirets: [7, 5], sansPoints: true, legende0: o.reglage.legende || o.reglage.expression,
          prefixe: 'A' + (a + 1) + ' : ', legende: 'A' + (a + 1) + ' : ' + (o.reglage.legende || o.reglage.expression) })]);
      });
    });
    if (c.experience) {
      c.experience.colonnes.forEach(function (o, k) {
        if (o.masquee) return;
        r = r.concat([construire({ expression: o.nom, legende: o.nom + ' (mesures)', couleur: o.couleur, style: o.style, taillePoint: o.taillePoint, epaisseur: o.epaisseur, joindre: o.joindre, echelle: o.echelle },
          { nom: 'm' + (k + 1), rang: k, genre: 'mesures', x: c.experience.x, y: o.y, unite: '', estPH: /^pH$/i.test(o.nom), horsEchelle: !c.experience.recalculer })]);
      });
    }
    return { courbes: r, base: base };
  }

  // ================================================================== faisceau (§ 14.2)
  /** Les courbes changent sans nouveau calcul d'équilibre : on réévalue les résultats gardés. */
  function evaluerFaisceau(f) {
    const t = ui.etat.simulation.trace, cle = JSON.stringify([t.abscisse, t.ordonnees.map(function (o) { return o.expression; }), ui.etat.simulation.conductivites || null]);
    if (f.cle === cle) return;
    f.cle = cle;
    f.series.forEach(function (s) {
      s.simulation.trace = ui.copier(t); s.simulation.conductivites = ui.copier(ui.etat.simulation.conductivites || {});
      const r = ui.moteur.calculerCourbes(s.simulation, s.resultat);
      s.x = r.abscisse.ok ? r.abscisse.valeurs : [];
      s.ordonnees = r.ordonnees.map(function (o) { return o.ok ? o.valeurs : null; });
      s.erreurs = r.ordonnees.map(function (o) { return o.ok ? '' : o.erreur; });
    });
  }
  /** Seul ion spectateur de charge opposée, dans la même solution ; null s'il n'y en a pas ou s'il y en a plusieurs. */
  function ionSpectateur(sim, p) {
    if (p.cle !== 'becher' && p.cle !== 'burette') return null;
    const especes = sim[p.cle].especes, e = ui.moteur.espece(especes[p.rang].id);
    if (!e || !e.charge) return null;
    const reagit = {};
    sim.reactions.forEach(function (r) { r.equation.split(/ [=+] /).forEach(function (t) { reagit[t.trim().replace(/^\d+(\.\d+)? /, '')] = true; }); });
    const l = especes.filter(function (x) { const q = ui.moteur.espece(x.id); return q && q.charge * e.charge < 0 && !reagit[x.id]; });
    return l.length === 1 ? l[0].id : null;
  }
  /** Concentration de l'ion qui rend la solution neutre ; null si elle serait négative. */
  function equilibrer(solution, id) {
    let charge = 0;
    solution.especes.forEach(function (x) { if (x.id !== id) charge += Number(x.concentration) * ui.moteur.espece(x.id).charge; });
    const c = -charge / ui.moteur.espece(id).charge;
    return c >= -1e-15 ? Math.max(0, Number(c.toPrecision(12))) : null;
  }
  function variante(sim, p, valeur, ion) {
    const s = ui.moteur.varianteFaisceau(sim, p, valeur);
    if (!ion) return s;
    const c = equilibrer(s[p.cle], ion);
    if (c === null) return null;
    s[p.cle].especes.forEach(function (x) { if (x.id === ion) x.concentration = c; });
    return s;
  }
  function nomCourt(p, sim) {
    if (p.cle === 'volumeBecher') return 'V0';
    if (p.cle === 'volumeBurette') return 'Vmax';
    if (p.cle === 'logK') return 'log K';
    return 'c(' + sim[p.cle].especes[p.rang].id + ')';
  }
  async function lancerFaisceau(p, valeurs, ion) {
    const sim = ui.etat.simulation, series = [];
    let arret = '';
    for (let j = 0; j < valeurs.length; j++) {
      const s = variante(sim, p, valeurs[j], ion);
      if (!s) { arret = 'La solution ne peut pas être rendue neutre pour la valeur ' + ui.nombreSaisie(valeurs[j]) + '.'; break; }
      const r = await ui.calcul.executer(s, { titre: 'Courbe ' + (j + 1) + ' sur ' + valeurs.length });
      if (sim !== ui.etat.simulation) return false;
      if (!r.ok) { arret = r.annule ? 'Calcul arrêté.' : 'La courbe ' + (j + 1) + ' n’a pas pu être calculée. ' + r.erreurs.join(' '); break; }
      series.push({ valeur: valeurs[j], simulation: s, resultat: r.resultat, x: [], ordonnees: [], erreurs: [] });
    }
    if (series.length) {
      ui.etat.comparaisons.faisceau = { libelle: p.libelle, court: nomCourt(p, sim), unite: p.unite, parametre: p, ion: ion, series: series, cle: null };
      ui.etat.vue.reticule = null; ui.etat.vue.zoom = null; ui.etat.vue.masquees = {}; ui.etat.vue.point = null;
      G.fermerPanneau();
      change();
    }
    if (arret) ui.message(arret + (series.length ? ' Courbes gardées : ' + series.length + ' sur ' + valeurs.length + '.' : ''), { type: series.length ? 'info' : 'erreur', duree: 8000 });
    return series.length > 0;
  }
  function retirerFaisceau() { ui.etat.comparaisons.faisceau = null; ui.etat.vue.reticule = null; ui.etat.vue.masquees = {}; change(); }

  function dialogueFaisceau() {
    const sim = ui.etat.simulation;
    if (!ui.etat.resultat) return;
    if ((ui.etat.comparaisons.superposees || []).length) {
      ui.confirmer({ titre: 'Faisceau ou superposition', texte: 'Un faisceau et des dosages superposés ne vont pas ensemble. Retirer les dosages superposés ?', oui: 'Retirer' }).then(function (oui) {
        if (oui) { ui.etat.comparaisons.superposees = []; change(); dialogueFaisceau(); }
      });
      return;
    }
    const params = ui.moteur.parametresFaisceau(sim), id = ui.identifiant('parametre');
    const choix = el('select', { id: id, 'data-focus': '' }, params.map(function (p, i) { return el('option', { value: String(i), texte: p.libelle }); }));
    let type = 'arithmetique', ajuster = true;
    const premiere = ui.champNombre({ etiquette: 'Première valeur', libre: true, surSaisie: maj }), pas = ui.champNombre({ etiquette: 'Pas', libre: true, surSaisie: maj });
    const nombre = ui.champNombre({ etiquette: 'Nombre de courbes', valeur: 3, min: 2, max: COURBES_MAX, entier: true, surSaisie: maj });
    const apercu = el('p', { classe: 'g-apercu-valeurs', role: 'status' }), neutre = el('div'), unite = el('span', { classe: 'unite' });
    const boutons = [{ texte: 'Annuler', annuler: true }, { texte: 'Tracer le faisceau', principal: true, action: function () {
      const l = lire();
      if (!l.ok) { maj(); return false; }
      const ion = ajuster ? ionSpectateur(sim, l.p) : null;
      setTimeout(function () { lancerFaisceau(l.p, l.valeurs, ion); }, 0);
      return true;
    } }];
    function lire() {
      const p = params[Number(choix.value)], n = nombre.valeur(), a = premiere.valeur(), b = pas.valeur();
      if (isNaN(a) || isNaN(b)) return { ok: false, erreur: 'Écrivez la première valeur et ' + (type === 'arithmetique' ? 'le pas.' : 'la raison.'), p: p };
      if (isNaN(n)) return { ok: false, erreur: 'Entre 2 et ' + COURBES_MAX + ' courbes.', p: p };
      const r = ui.moteur.valeursFaisceau(p, { type: type, premiere: a, pas: b, nombre: n });
      return { ok: r.ok, erreur: r.erreur, valeurs: r.valeurs, p: p };
    }
    function maj() {
      const l = lire();
      apercu.textContent = ui.typo(l.ok ? 'Valeurs : ' + l.valeurs.map(ui.nombreSaisie).join(' ; ') + (l.p.unite ? ' ' + l.p.unite : '') : l.erreur);
      apercu.classList.toggle('faux', !l.ok);
      if (boutons[1].element) boutons[1].element.disabled = !l.ok;
      ui.vider(neutre);
      const p = l.p, solution = p.cle === 'becher' || p.cle === 'burette';
      if (!solution || !(ui.moteur.espece(sim[p.cle].especes[p.rang].id) || {}).charge) return;
      const ion = ionSpectateur(sim, p);
      neutre.appendChild(el('p', { classe: 'g-aide', texte: 'Changer la concentration d’un seul ion rompt l’équilibre des charges de la solution.' }));
      if (ion) neutre.appendChild(ui.caseACocher(el('span', null, ['Ajuster aussi ', ui.formule(ion)]), ajuster, function (v) { ajuster = v; }));
      else neutre.appendChild(el('p', { classe: 'g-aide', texte: 'Aucun ion ne peut être ajusté automatiquement : les résultats ne sont pas garantis.' }));
    }
    function proposer() {
      const p = params[Number(choix.value)], v = Number(p.valeur), log = p.cle === 'logK';
      const court = function (x) { return Number(x.toPrecision(3)); };
      premiere.ecrire(log ? v : court(v || 0.01));
      pas.ecrire(type === 'geometrique' ? 2 : log ? 1 : court((v || 0.01) / 2));
      maj();
    }
    choix.addEventListener('change', proposer);
    const types = ui.radios('Suite des valeurs', [{ valeur: 'arithmetique', texte: 'On ajoute le même pas' }, { valeur: 'geometrique', texte: 'On multiplie par la même raison' }], type, function (v) {
      type = v; pas.element.querySelector('label').textContent = v === 'arithmetique' ? 'Pas' : 'Raison'; proposer();
    });
    ui.dialogue({ titre: 'Faisceau de courbes', boutons: boutons, corps: [el('p', { texte: 'La même courbe, pour plusieurs valeurs d’un paramètre. Votre dosage n’est pas modifié.' }),
      el('div', { classe: 'champ' }, [el('label', { 'for': id, texte: 'Paramètre qui varie' }), choix]), types, el('div', { classe: 'g-bornes' }, [premiere.element, pas.element, nombre.element]), unite, apercu, neutre] });
    proposer();
  }
  function outilFaisceau() {
    const f = ui.etat.comparaisons.faisceau;
    if (!f) { dialogueFaisceau(); return; }
    G.ouvrirPanneau({ titre: 'Faisceau', corps: el('div', null, [el('p', { texte: f.libelle + ' : ' + f.series.map(function (s) { return ui.nombreSaisie(s.valeur); }).join(' ; ') + (f.unite ? ' ' + f.unite : '') + (f.ion ? '. ' + f.ion + ' ajusté pour garder la solution neutre.' : '') }),
      el('div', { classe: 'g-ajouts' }, [ui.bouton('Retirer le faisceau', function () { G.fermerPanneau(); retirerFaisceau(); }, { id: 'g-retirer-faisceau' }), ui.bouton('Autre faisceau…', dialogueFaisceau)])]) });
  }

  // ================================================================== superposition (§ 14.3)
  /** Garde une copie du dosage affiché ; le même calcul remplace sa copie précédente. */
  function memoriser() {
    const e = ui.etat, v = ui.courbes.valeurs();
    if (!e.resultat || !v || !v.x.length || (ui.film && ui.film.enCours())) return;
    const s = e.simulation, copie = {
      resultat: e.resultat, titre: s.presentation.titre || 'Dosage sans titre', abscisse: s.trace.abscisse, date: new Date(),
      courbes: s.trace.ordonnees.map(function (o, k) { return { reglage: ui.copier(o), x: v.x, y: v.ordonnees[k], unite: v.unites[k] }; }).filter(function (o) { return o.y; })
    };
    if (!copie.courbes.length) return;
    const i = historique.map(function (h) { return h.resultat; }).indexOf(e.resultat);
    if (i >= 0) { copie.numero = historique[i].numero; historique[i] = copie; } else { copie.numero = ++numero; historique.push(copie); }
    if (historique.length > HISTORIQUE_MAX) historique.shift();
  }
  function heure(d) { return d.getHours() + ' h ' + ('0' + d.getMinutes()).slice(-2); }
  function dialogueSuperposer() {
    const c = ui.etat.comparaisons;
    if (c.faisceau) {
      ui.confirmer({ titre: 'Faisceau ou superposition', texte: 'Un faisceau et des dosages superposés ne vont pas ensemble. Retirer le faisceau ?', oui: 'Retirer' }).then(function (oui) { if (oui) { retirerFaisceau(); dialogueSuperposer(); } });
      return;
    }
    memoriser();
    const autres = historique.filter(function (h) { return h.resultat !== ui.etat.resultat; }).reverse(), ab = ui.etat.simulation.trace.abscisse;
    // une superposition active reste proposée même si elle a quitté l'historique
    (c.superposees || []).forEach(function (h) { if (autres.indexOf(h) < 0 && !autres.some(function (q) { return q.numero === h.numero; })) autres.push(h); });
    const pris = {};
    (c.superposees || []).forEach(function (h) { pris[h.numero] = true; });
    const erreur = el('p', { classe: 'g-erreur', role: 'alert', hidden: true });
    ui.dialogue({ titre: 'Superposer des dosages', large: true, corps: autres.length ? [el('p', { texte: 'Dosages tracés depuis l’ouverture de l’application, le plus récent d’abord :' }),
      el('div', { classe: 'g-dosages' }, autres.map(function (h) {
        return ui.caseACocher(el('span', { classe: 'g-dosage' }, [el('b', null, ui.courbes.riche(ui.courbes.lisible(h.titre))), el('small', null, ui.courbes.riche(h.courbes.map(function (o) { return ui.courbes.lisible(ui.courbes.nomCourt(o.reglage.legende, o.reglage.expression)); }).join(' ; ') + ' en fonction de ' + ui.courbes.lisible(ui.courbes.nomCourt('', h.abscisse)) + ', à ' + heure(h.date)))]),
          pris[h.numero], function (oui, champ) {
            erreur.hidden = true;
            if (oui && serree(h.abscisse) !== serree(ab)) { champ.checked = false; erreur.textContent = 'Ces dosages n’ont pas la même abscisse (' + ab + ' et ' + h.abscisse + ').'; erreur.hidden = false; return; }
            if (oui) pris[h.numero] = true; else delete pris[h.numero];
          });
      })), erreur] : 'Aucun autre dosage n’a été tracé. Tracez-en un second, puis revenez ici.',
      boutons: autres.length ? [{ texte: 'Annuler', annuler: true }, { texte: 'Valider', principal: true, action: function () {
        c.superposees = autres.filter(function (h) { return pris[h.numero]; });
        ui.etat.vue.reticule = null; ui.etat.vue.zoom = null; change();
      } }] : null });
  }

  // ================================================================== courbe expérimentale (§ 14.4)
  const STYLES = ['croix', 'plus', 'cercle', 'disque'];
  function reglageColonne(nom, y, k) {
    const gauche = ui.etat.simulation.trace.ordonnees.some(function (o) { return o.echelle !== 'droite'; });
    return { nom: nom, y: y, couleur: ui.couleurDoz(ui.courbes.COULEURS[(k + 1) % 9][0]), taillePoint: 4, epaisseur: 1, style: STYLES[k % 4], joindre: false, echelle: gauche || !ui.etat.simulation.trace.ordonnees.length ? 'gauche' : 'droite', masquee: false };
  }
  function poserExperience(x, colonnes, recalculer) {
    ui.etat.comparaisons.experience = { x: x, colonnes: colonnes, recalculer: recalculer };
    ui.etat.vue.reticule = null; ui.etat.vue.zoom = null;
    G.fermerPanneau(); change();
  }
  function dialogueColonnes(titre, x, colonnes, recalculer, avant) {
    let echelles = recalculer;
    const blocs = colonnes.map(function (o, k) {
      const id = ui.identifiant('nom'), vue = ui.courbes.apercu(o);
      const nom = el('input', { id: id, type: 'text', value: o.nom, maxlength: '60', autocomplete: 'off', on: { input: function () { o.nom = nom.value.trim() || 'Mesure ' + (k + 1); } } });
      return el('details', { classe: 'g-replie', open: colonnes.length === 1 }, [el('summary', { texte: 'Colonne « ' + o.nom + ' »' }), ui.caseACocher('Ne pas représenter', o.masquee, function (v) { o.masquee = v; }),
        el('div', { classe: 'champ' }, [el('label', { 'for': id, texte: 'Nom' }), nom])].concat(ui.courbes.aspect(o, function () { vue.maj(); }), [vue]));
    });
    ui.dialogue({ titre: titre, large: true, corps: (avant || []).concat([ui.caseACocher('Recalculer les échelles pour montrer toutes les mesures', echelles, function (v) { echelles = v; })], blocs),
      boutons: [{ texte: 'Annuler', annuler: true }, { texte: 'Tracer', principal: true, action: function () { poserExperience(x, colonnes, echelles); } }] });
  }
  function lireFichier(f) {
    if (f.size > TAILLE_MAX) { ui.message('Ce fichier est trop gros (1 Mo au plus).', { type: 'erreur' }); return; }
    const l = new FileReader();
    l.onerror = function () { ui.message('Ce fichier n’a pas pu être lu.', { type: 'erreur' }); };
    l.onload = function () { dialogueFichier(ui.moteur.decoderTexte(l.result), f.name); };
    l.readAsArrayBuffer(f);
  }
  function dialogueFichier(texte, nomFichier) {
    const reglages = { nomFichier: nomFichier };
    let lu = ui.moteur.lireExperience(texte, reglages);
    const lignes = String(texte).split(/\r\n|\r|\n/), rw3 = /\.rw3$/i.test(nomFichier || '') || /^EVARISTE REGRESSI/.test(lignes[0]);
    const sortie = el('div', { role: 'status' }), id = ui.identifiant('separateur');
    const ligne = ui.champNombre({ etiquette: 'Première ligne de données', valeur: lu.premiereLigne || 2, min: 1, entier: true, surSaisie: function (x) { if (!isNaN(x)) { reglages.premiereLigne = x; relire(); } } });
    const colonne = ui.champNombre({ etiquette: 'Colonne de l’abscisse', valeur: lu.colonneAbscisse || 1, min: 1, entier: true, surSaisie: function (x) { if (!isNaN(x)) { reglages.colonneAbscisse = x; relire(); } } });
    const sep = el('select', { id: id, on: { change: function () { reglages.separateur = sep.value; relire(); } } }, [[';', 'Point-virgule'], ['\t', 'Tabulation'], [' ', 'Espaces'], [',', 'Virgule']].map(function (s) { return el('option', { value: s[0], texte: s[1] }); }));
    sep.value = lu.separateur || ';';
    const boutons = [{ texte: 'Annuler', annuler: true }, { texte: 'Suivant', principal: true, action: function () {
      if (!lu.ok) return false;
      const x = lu.points.map(function (p) { return p[0]; });
      const cols = lu.noms.slice(1).map(function (n, k) { return reglageColonne(n, lu.points.map(function (p) { return p[k + 1]; }), k); });
      setTimeout(function () { dialogueColonnes('Mesures à tracer', x, cols, true); }, 0);
      return true;
    } }];
    function relire() { lu = ui.moteur.lireExperience(texte, reglages); montrer(); }
    function montrer() {
      ui.vider(sortie);
      if (lu.ok) {
        sortie.appendChild(el('p', { texte: lu.points.length + ' lignes de mesures. Abscisse : ' + lu.noms[0] + '. Autres colonnes : ' + lu.noms.slice(1).join(', ') + '.' }));
        lu.avertissements.forEach(function (a) { sortie.appendChild(el('p', { classe: 'g-aide', texte: a })); });
      } else sortie.appendChild(el('ul', { classe: 'g-erreurs' }, lu.erreurs.map(function (e) { return el('li', { texte: e }); })));
      if (boutons[1].element) boutons[1].element.disabled = !lu.ok;
    }
    ui.dialogue({ titre: 'Courbe expérimentale', large: true, boutons: boutons, corps: [el('p', { classe: 'g-aide', texte: 'Début du fichier « ' + nomFichier + ' » :' }), el('pre', { classe: 'g-debut', texte: lignes.slice(0, 6).map(function (l, i) { return (i + 1) + ' | ' + l.slice(0, 120); }).join('\n') }),
      rw3 ? null : el('div', { classe: 'g-bornes' }, [ligne.element, el('div', { classe: 'champ' }, [el('label', { 'for': id, texte: 'Séparateur' }), sep]), colonne.element]),
      el('p', { classe: 'g-aide', texte: 'Virgule et point décimaux sont acceptés.' + (serree(ui.etat.simulation.trace.abscisse) === 'V' ? ' L’abscisse doit être en mL.' : ' L’abscisse doit être ' + ui.etat.simulation.trace.abscisse + '.') }), sortie] });
    montrer();
  }
  function choisirFichier() {
    const champ = el('input', { type: 'file', hidden: true, on: { change: function () { if (champ.files[0]) lireFichier(champ.files[0]); if (champ.parentNode) champ.parentNode.removeChild(champ); } } });
    document.body.appendChild(champ);
    champ.click();
  }
  function dialogueSaisie() {
    const lignes = [], corps = el('tbody'), erreur = el('p', { classe: 'g-erreur', role: 'alert', hidden: true }), ab = ui.etat.simulation.trace.abscisse;
    const plus = ui.bouton('Ajouter une ligne', function () { ajouter(); lignes[lignes.length - 1][0].focus(); }, { icone: 'plus' });
    function ajouter() {
      const n = lignes.length + 1, c = [ab, 'mesure'].map(function (t) { return el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Ligne ' + n + ', ' + t }); });
      lignes.push(c);
      corps.appendChild(el('tr', null, [el('th', { scope: 'row', texte: String(n) }), el('td', null, c[0]), el('td', null, c[1])]));
      plus.disabled = lignes.length >= SAISIE_MAX;
    }
    for (let i = 0; i < 8; i++) ajouter();
    const id = ui.identifiant('nom'), nom = el('input', { id: id, type: 'text', value: 'pH', maxlength: '60', autocomplete: 'off' });
    ui.dialogue({ titre: 'Saisir des mesures', corps: [el('div', { classe: 'champ' }, [el('label', { 'for': id, texte: 'Grandeur mesurée' }), nom]),
      el('table', { classe: 'g-saisie' }, [el('thead', null, el('tr', null, ['', ab + (serree(ab) === 'V' ? ' (mL)' : ''), 'Mesure'].map(function (t) { return el('th', { scope: 'col', texte: t }); }))), corps]), plus, erreur],
      boutons: [{ texte: 'Annuler', annuler: true }, { texte: 'Suivant', principal: true, action: function () {
        const x = [], y = [];
        let faux = null;
        lignes.forEach(function (c, i) {
          c.forEach(function (q) { q.removeAttribute('aria-invalid'); });
          const t = c.map(function (q) { return q.value.trim(); });
          if (!t[0] && !t[1]) return;
          const v = t.map(ui.lireNombre);
          [0, 1].forEach(function (k) { if (isNaN(v[k]) && !(k === 1 && !t[1])) { c[k].setAttribute('aria-invalid', 'true'); faux = faux || { champ: c[k], texte: 'Ligne ' + (i + 1) + ', colonne ' + (k + 1) + ' : « ' + t[k] + ' » n’est pas un nombre.' }; } });
          x.push(v[0]); y.push(t[1] ? v[1] : null);
        });
        if (!faux && x.length < 1) faux = { champ: lignes[0][0], texte: 'Écrivez au moins une mesure.' };
        if (faux) { erreur.textContent = ui.typo(faux.texte); erreur.hidden = false; faux.champ.focus(); return false; }
        const o = reglageColonne(nom.value.trim() || 'Mesure', y, 0);
        setTimeout(function () { dialogueColonnes('Mesures à tracer', x, [o], true); }, 0);
        return true;
      } }] });
  }
  function outilExperience() {
    const e = ui.etat.comparaisons.experience;
    G.ouvrirPanneau({ titre: 'Courbe expérimentale', corps: el('div', null, [
      el('p', { classe: 'g-aide', texte: e ? 'Mesures tracées : ' + e.colonnes.filter(function (c) { return !c.masquee; }).map(function (c) { return c.nom; }).join(', ') + ', ' + e.x.length + ' lignes.' : 'Comparez vos mesures au calcul. Fichier .txt, .csv' + ' ou .rw3 (Regressi) : une ligne par mesure.' }),
      el('div', { classe: 'g-ajouts' }, [ui.bouton('Ouvrir un fichier…', choisirFichier, { icone: 'ouvrir' }), ui.bouton('Saisir un tableau…', dialogueSaisie, { icone: 'tableau' }),
        e ? ui.bouton('Aspect…', function () { dialogueColonnes('Mesures tracées', e.x, e.colonnes.map(function (c) { return Object.assign({}, c); }), e.recalculer); }, { icone: 'modifier' }) : null,
        e ? ui.bouton('Retirer', function () { ui.etat.comparaisons.experience = null; ui.etat.vue.reticule = null; G.fermerPanneau(); change(); }, { icone: 'supprimer' }) : null])]) });
  }

  ui.comparaisons = { vider: vider, courbes: courbes, memoriser: memoriser, historique: function () { return historique; }, lancerFaisceau: lancerFaisceau, retirerFaisceau: retirerFaisceau,
    dialogueFichier: dialogueFichier, ionSpectateur: ionSpectateur, reglageColonne: reglageColonne, poserExperience: poserExperience };
  ui.sur('change', function (d) { if ((d.portee === 'trace' || d.portee === 'presentation') && G.ecran.visible) memoriser(); });
  ui.sur('resultat', function () { if (G.ecran.visible) memoriser(); });
  G.ajouterOutil({ id: 'faisceau', texte: 'Faisceau', icone: 'courbe', visible: function () { return ui.moteur.peut('varianteFaisceau'); }, ouvrir: outilFaisceau });
  G.ajouterOutil({ id: 'superposer', texte: 'Superposer', icone: 'plus', ouvrir: dialogueSuperposer });
  G.ajouterOutil({ id: 'experience', texte: 'Courbe expérimentale', icone: 'image', visible: function () { return ui.moteur.peut('lireExperience'); }, ouvrir: outilExperience });
})(typeof globalThis !== 'undefined' ? globalThis : self);
