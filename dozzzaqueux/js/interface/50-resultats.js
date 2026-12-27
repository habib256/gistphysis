/*
 * Dozzzaqueux web — 50-resultats.js (lot B)
 * Étape « Résultats » (tableau des résultats bruts), tableau de valeurs du graphique, point particulier.
 * D'après Dozzzaqueux 3.51 de Jean-Marie Biansan (GNU GPL v2 ou ultérieure) : unit1.pas:8000-8070 et 19300-19560.
 */
(function (racine) {
  'use strict';
  const ui = racine.Dozzz.ui, el = ui.el;
  const TRACES = 1e-20;          // « pluspetiteconcentrationsignificative » (gibbs.pas:1994)
  const BLOC = 100;

  function nul(v) { return v === null || v === undefined || v !== v; }
  function chiffres() { return ui.reglages && ui.reglages.chiffresResultats || 3; }

  // ================================================================== colonnes des résultats bruts
  /** Colonnes : [{ cle, groupe, id, titre, unite, valeur(i) }] ; valeurs lues dans les points, sans rien recalculer. */
  function colonnes(simulation, r) {
    const p = r.points, o = simulation.options, l = [{ cle: 'V', groupe: 'Volume versé', titre: 'Volume versé', unite: 'mL', valeur: function (i) { return p[i].V * 1000; } }];
    const nombre = function (x) { return nul(x) || !isFinite(x) ? null : x; };
    const serie = function (liste, cle, groupe, unite, lire) {
      liste.forEach(function (e, k) { l.push({ cle: cle + ':' + e.id, groupe: groupe, id: e.id, titre: e.id, unite: unite, valeur: function (i) { return nombre(lire(p[i], k)); } }); });
    };
    const d = function (q, nom, k) { return q.derivees && q.derivees[nom] ? q.derivees[nom][k] : null; };
    serie(r.solutes, 'c', 'Concentration', 'mol/L', function (q, k) { return q.molesSolutes[k] / q.volumeTotal; });
    serie(r.precipites, 'n', 'Quantité de solide', 'mol', function (q, k) { return q.molesPrecipites[k]; });
    if (o.debyeHuckel) serie(r.solutes, 'a', 'Activité', '', function (q, k) { return q.molesSolutes[k] / q.volumeTotal * q.gammas[k]; });
    if (o.calculDerivees) {
      serie(r.solutes, 'dc', 'Dérivée de la concentration', 'mol/L²', function (q, k) { return d(q, 'concentrations', k); });
      serie(r.precipites, 'dn', 'Dérivée de la quantité', 'mol/L', function (q, k) { return d(q, 'molesPrecipites', k); });
      if (o.debyeHuckel) serie(r.solutes, 'da', 'Dérivée de l’activité', '1/L', function (q, k) { return d(q, 'activites', k); });
    }
    return l;
  }
  /** Espèce absente ou à l'état de traces du début à la fin. */
  function negligeable(c, n) {
    if (c.cle === 'V' || /^d/.test(c.cle)) return false;
    let calcule = false;
    for (let i = 0; i < n; i++) { const v = c.valeur(i); if (v === null) continue; calcule = true; if (Math.abs(v) > TRACES) return false; }
    return calcule;
  }

  // ================================================================== tableau à lignes créées au défilement
  /** o : { colonnes: [{ entete: [noeuds], valeur(i) -> texte }], rangs: [i], marque, legende, id } */
  function tableau(o) {
    const corps = el('tbody'), table = el('table', { classe: 'g-tableau', id: o.id }, [el('caption', { classe: 'lu', texte: o.legende }),
      el('thead', null, el('tr', null, o.colonnes.map(function (c) { return el('th', { scope: 'col' }, c.entete); }))), corps]);
    const boite = el('div', { classe: 'g-defile', tabindex: '0', role: 'region', 'aria-label': o.legende }, table);
    let fait = 0;
    function bloc() {
      const f = document.createDocumentFragment(), fin = Math.min(o.rangs.length, fait + BLOC);
      for (; fait < fin; fait++) {
        const i = o.rangs[fait], marque = i === o.marque;
        f.appendChild(el('tr', { classe: marque ? 'lecture' : null, 'data-rang': i }, o.colonnes.map(function (c, k) {
          return k ? el('td', { texte: c.valeur(i) }) : el('th', { scope: 'row' }, [c.valeur(i), marque ? el('small', { texte: ' lecture' }) : null]);
        })));
      }
      corps.appendChild(f);
    }
    bloc();
    boite.addEventListener('scroll', function () { while (fait < o.rangs.length && boite.scrollTop + boite.clientHeight * 2 > boite.scrollHeight) { bloc(); } }, { passive: true });
    boite.montrer = function (i) {
      const n = o.rangs.indexOf(i);
      while (n >= 0 && fait <= n) bloc();
      const l = corps.querySelector('[data-rang="' + i + '"]');
      if (l) boite.scrollTop = Math.max(0, l.offsetTop - boite.clientHeight / 2);
    };
    return boite;
  }

  // ================================================================== étape « Résultats »
  let zone = null, visible = false, toutes = false, choisies = null, dernier = null;
  function etroit() { return racine.innerWidth < 700; }
  function nomColonne(c) { return (c.cle === 'V' ? c.titre : c.groupe + ' : ' + c.id) + (c.unite ? ' (' + c.unite + ')' : ''); }
  function choisirColonnes(liste, gardees) {
    const coche = {};
    gardees.forEach(function (c) { coche[c.cle] = true; });
    ui.dialogue({ titre: 'Colonnes du tableau', corps: el('div', { classe: 'g-colonnes' }, liste.filter(function (c) { return c.cle !== 'V'; }).map(function (c) { return ui.caseACocher(nomColonne(c), coche[c.cle], function (oui) { coche[c.cle] = oui; }); })),
      boutons: [{ texte: 'Annuler', annuler: true }, { texte: 'Valider', principal: true, action: function () { choisies = coche; remplir(); } }] });
  }
  function remplir() {
    if (!visible || !zone) return;
    const r = ui.etat.resultat, s = ui.etat.simulation;
    ui.vider(zone);
    if (!r) {
      ui.ajouter(zone, el('div', { classe: 'g-perime g-pleine' }, [el('p', { texte: 'Le dosage a changé. Recalculez pour mettre les résultats à jour.' }), ui.bouton('Recalculer', function () { ui.calcul.lancer().then(remplir); }, { classe: 'principal' })]));
      return;
    }
    if (dernier !== r) { dernier = r; choisies = null; }
    const n = r.points.length, liste = colonnes(s, r), absentes = liste.filter(function (c) { return negligeable(c, n); });
    const utiles = toutes ? liste : liste.filter(function (c) { return absentes.indexOf(c) < 0; });
    const gardees = choisies ? liste.filter(function (c) { return c.cle === 'V' || choisies[c.cle]; }) : etroit() ? utiles.slice(0, 4) : utiles;
    const rangs = r.points.map(function (p, i) { return i; }), perdus = r.points.filter(function (p) { return p.calcule === false; }).length;
    const k = chiffres();
    const t = tableau({ rangs: rangs, id: 'g-resultats', legende: 'Résultats du calcul, ' + n + ' points', colonnes: gardees.map(function (c) {
      return { entete: c.cle === 'V' ? ['Volume versé', el('small', { texte: 'mL' })] : [el('small', { texte: c.groupe }), ui.formule(c.id), el('small', { texte: c.unite })],
        valeur: function (i) { return ui.ecrireNombre(c.valeur(i), c.cle === 'V' ? Math.max(4, k) : k); } };
    }) });
    ui.ajouter(zone, [
      el('div', { classe: 'g-outils-tableau' }, [
        ui.bouton('Colonnes', function () { choisirColonnes(liste, gardees); }, { icone: 'tableau' }),
        ui.bouton('Exporter le tableau', function () { ui.exporter.resultats(); }, { icone: 'enregistrer' }),
        absentes.length ? ui.caseACocher('Afficher aussi les espèces négligeables (' + absentes.length + ')', toutes, function (v) { toutes = v; choisies = null; remplir(); }) : null]),
      el('p', { classe: 'g-aide' }, n + ' points calculés' + (gardees.length < utiles.length ? ', ' + gardees.length + ' colonnes sur ' + liste.length : '') + '. NC : valeur non calculée' + (perdus ? ' (' + perdus + (perdus > 1 ? ' points n’ont pas pu être calculés' : ' point n’a pas pu être calculé') + ')' : '') + '.'),
      t]);
  }
  if (ui.etapes) ui.etapes.enregistrer('resultats', {
    titre: 'Résultats',
    monter: function (c) {
      zone = el('div', { classe: 'g-resultats' });
      c.appendChild(zone);
      ui.sur('resultat', remplir);
      ui.sur('change', function (d) { if (d.portee !== 'trace' && d.portee !== 'presentation') remplir(); });
      let large = !etroit();
      racine.addEventListener('resize', function () { if (large === etroit()) { large = !etroit(); if (!choisies) remplir(); } });
    },
    afficher: function () { visible = true; remplir(); },
    masquer: function () { visible = false; },
    valider: function () { if (ui.etat.resultat) return true; ui.message('Lancez d’abord le calcul.', { type: 'erreur' }); return false; }
  });

  // ================================================================== tableau de valeurs du graphique (§ 13.8)
  function resumer(m, rangs) {
    const G = ui.graphique, base = m.courbes.filter(function (c) { return c.visible && c.x === m.base; })[0];
    if (!base || !rangs.length) return rangs.length + ' points.';
    let min = Infinity, max = -Infinity, pente = 0, ou = null;
    rangs.forEach(function (i, k) {
      const y = base.y[i];
      if (nul(y)) return;
      min = Math.min(min, y); max = Math.max(max, y);
      const j = rangs[k - 1];
      if (k && !nul(base.y[j]) && base.x[i] !== base.x[j]) { const p = Math.abs((y - base.y[j]) / (base.x[i] - base.x[j])); if (p > pente) { pente = p; ou = [base.x[j], base.x[i]]; } }
    });
    const nom = base.court, u = base.unite ? ' ' + base.unite : '';
    return rangs.length + ' points. ' + (min <= max ? nom + ' : de ' + G.ecrireValeur(base, min) + ' à ' + G.ecrireValeur(base, max) + u + '.' : nom + ' : aucune valeur.') +
      (ou && m.abscisseV ? ' Variation la plus forte de « ' + nom + ' » entre ' + ui.ecrireNombre(ou[0], 4) + ' et ' + ui.ecrireNombre(ou[1], 4) + ' mL.' : '');
  }
  function ouvrirValeurs() {
    const G = ui.graphique, m = G.construireModele({}), geo = G.ecran.geo;
    if (!m) return;
    const f = geo ? geo.fenetreX : m.x, marge = 1e-9 * (f.max - f.min), rangs = [];
    m.base.forEach(function (x, i) { if (!nul(x) && x >= f.min - marge && x <= f.max + marge) rangs.push(i); });
    const vues = m.courbes.filter(function (c) { return c.visible; });
    const lues = {};
    const lire = function (i) { return lues[i] || (lues[i] = m.lire(i)); };
    const cols = [{ entete: [ui.etat.simulation.trace.abscisse, el('small', { texte: m.x.unite || '' })], valeur: function (i) { return G.ecrireAbscisse(m, m.base[i]); } }].concat(vues.map(function (c, k) {
      return { entete: [el('b', { texte: c.nom + '. ' }), ui.courbes.riche(ui.courbes.lisible(c.legende)), el('small', { texte: c.unite || '' })], valeur: function (i) {
        if (c.x === m.base) return G.ecrireValeur(c, c.y[i]);
        const q = lire(i).courbes[k];
        // une autre série n'a pas les mêmes points : valeur donnée seulement à la même abscisse
        return !nul(q.x) && Math.abs(q.x - m.base[i]) <= 1e-9 * Math.max(1, Math.abs(q.x)) ? G.ecrireValeur(c, q.y) : '–';
      } };
    }));
    const marque = ui.etat.vue.reticule, t = tableau({ rangs: rangs, colonnes: cols, marque: marque, legende: 'Valeurs du graphique', id: 'g-valeurs' });
    ui.dialogue({ titre: 'Tableau de valeurs', large: true, classe: 'g-boite-tableau', corps: [el('p', { id: 'g-resume', texte: resumer(m, rangs) }), t],
      boutons: [{ texte: 'Exporter en CSV', action: function () { ui.exporter.csvCourbes(); return false; } }, { texte: 'Fermer', annuler: true, principal: true }] });
    if (!nul(marque)) t.montrer(marque);
  }

  // ================================================================== point particulier (§ 13.7)
  function ouvrirPoint() {
    const G = ui.graphique, etat = ui.etat, s = etat.simulation, max = Number(s.burette.volume);
    if (!etat.resultat) return;
    const l = G.lecture();
    let v = l && l.modele.abscisseV ? Math.max(0, Math.min(max, l.x)) : max / 2, attente = null, ferme = false;
    const sortie = el('div', { classe: 'g-point', 'aria-live': 'polite' });
    const champ = ui.champNombre({ etiquette: 'Volume versé', unite: 'mL', valeur: v, min: 0, max: max, surSaisie: function (x) { if (!isNaN(x)) poser(x, 'champ'); } });
    const glisse = el('input', { type: 'range', min: '0', max: '1000', step: '1', value: String(Math.round(1000 * v / max)), 'aria-label': 'Volume versé', on: { input: function () { poser(max * Number(glisse.value) / 1000, 'glissiere'); } } });
    const pas = [[1, '1 %'], [0.1, '0,1 %'], [0.01, '0,01 %'], [0.001, '0,001 %']].map(function (p) {
      const b = function (signe, mot) { return el('button', { classe: 'bouton', 'aria-label': mot + ' ' + p[1] + ' du volume maximal', on: { click: function () { poser(v + signe * max * p[0] / 100); } } }, (signe < 0 ? '− ' : '+ ') + p[1]); };
      return el('div', { classe: 'g-pas' }, [b(-1, 'Moins'), b(1, 'Plus')]);
    });
    function poser(x, source) {
      v = Number(Math.max(0, Math.min(max, x)).toPrecision(12));
      if (source !== 'champ') champ.ecrire(v);
      if (source !== 'glissiere') glisse.value = String(Math.round(1000 * v / max));
      clearTimeout(attente);
      attente = setTimeout(calculer, 200);
    }
    function ligne(t, d) { return [el('dt', null, t), el('dd', null, d)]; }
    function quantite(x, unite) { return nul(x) ? 'NC' : ui.ecrireNombre(x, chiffres()) + ' ' + unite + (x > 0 && x <= TRACES ? ' : traces (valeur non significative)' : ''); }
    function calculer() {
      if (ferme) return;
      const r = ui.moteur.calculerPoint(s, v);
      ui.vider(sortie);
      if (!r.ok) {
        etat.vue.point = null;
        sortie.appendChild(el('p', { classe: 'g-erreur', texte: 'L’équilibre n’a pas été trouvé pour ce volume.' }));
        G.demander(); return;
      }
      const p = r.point, c = ui.moteur.calculerCourbes(s, Object.assign({}, r, { points: [p] })), un = function (o) { return o.ok ? o.valeurs[0] : null; };
      const h = ui.moteur.evaluerCourbe(s, Object.assign({}, r, { points: [p] }), 'pH').valeurs[0], oh = ui.moteur.evaluerCourbe(s, Object.assign({}, r, { points: [p] }), 'pOH').valeurs[0];
      etat.vue.point = { x: un(c.abscisse), y: c.ordonnees.map(un), cotes: s.trace.ordonnees.map(function (o) { return o.echelle === 'droite' ? 'd' : 'g'; }), volume: v };
      const deux = function (x) { return nul(x) ? 'NC' : x.toFixed(2).replace('-', '−').replace('.', ','); };
      const details = function (titre, lignes, ouvert) { const d = el('details', { classe: 'g-replie', open: !!ouvert }, [el('summary', { texte: titre }), el('dl', null, lignes)]); return d; };
      const m = G.ecran.modele;
      ui.ajouter(sortie, [el('dl', null, [ligne('Volume total', ui.ecrireNombre(p.volumeTotal * 1000, Math.max(4, chiffres())) + ' mL'), ligne('pH', deux(h)), ligne('pOH', deux(oh))]),
        details('Grandeurs tracées', s.trace.ordonnees.map(function (o, k) {
          const y = un(c.ordonnees[k]), q = m && m.courbes.filter(function (z) { return z.rang === k && z.genre === 'simulation'; })[0] || { estPH: /^pO?H$/.test(o.expression.replace(/\s/g, '')), unite: ui.courbes.uniteDe(o.expression) };
          return ligne(ui.courbes.riche((k + 1) + '. ' + ui.courbes.lisible(ui.courbes.nomCourt(o.legende, o.expression))), G.ecrireValeur(q, y) + (q.unite ? ' ' + q.unite : ''));
        }), true),
        r.precipites.length ? details('Solides', r.precipites.map(function (e, k) { const n = p.molesPrecipites[k]; return ligne(ui.formule(e.id), n === 0 ? 'absent' : quantite(n, 'mol')); }), true) : null,
        details('Concentrations', r.solutes.map(function (e, k) { return ligne(ui.formule(e.id), quantite(p.molesSolutes[k] / p.volumeTotal, 'mol/L')); }), false),
        s.options.debyeHuckel ? details('Activités', r.solutes.map(function (e, k) { return ligne(ui.formule(e.id), ui.ecrireNombre(p.molesSolutes[k] / p.volumeTotal * p.gammas[k], chiffres())); }), false) : null]);
      G.demander();
    }
    G.ouvrirPanneau({ titre: 'Point particulier', surFermeture: function () { ferme = true; clearTimeout(attente); etat.vue.point = null; },
      corps: el('div', null, [champ.element, glisse, el('div', { classe: 'g-tous-pas' }, pas), sortie]) });
    calculer();
  }

  ui.resultats = { colonnes: colonnes, tableau: tableau };
  ui.graphique = ui.graphique || {};
  ui.graphique.ouvrirValeurs = ouvrirValeurs;
  ui.graphique.ouvrirPoint = ouvrirPoint;
})(typeof globalThis !== 'undefined' ? globalThis : self);
