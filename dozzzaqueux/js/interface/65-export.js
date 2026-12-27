/*
 * Dozzzaqueux web — 65-export.js (lot B)
 * Exports : image PNG ou SVG du graphique, CSV et Regressi des résultats et des courbes.
 * Tout est fabriqué sur l'appareil ; rien n'est envoyé.
 */
(function (racine) {
  'use strict';
  const ui = racine.Dozzz.ui, el = ui.el, G = ui.graphique;
  const TAILLES = [[800, 500], [1600, 1000], [2400, 1500]];
  const choix = { taille: 1, vueActuelle: false, reticule: false };

  function nul(v) { return v === null || v === undefined || v !== v; }
  /** Nom de fichier tiré du titre : sans accents ni signes interdits, 60 caractères au plus. */
  function nomFichier(suffixe) {
    if (ui.fichiers && ui.fichiers.nomPropose) return ui.fichiers.nomPropose().replace(/\.doz$/i, '') + suffixe;
    let t = String(ui.etat.simulation.presentation.titre || ui.etat.fichier.nom || 'dosage').replace(/\.doz$/i, '');
    if (t.normalize) t = t.normalize('NFD').replace(/[\u{300}-\u{36F}]/gu, '');
    t = t.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60).replace(/_+$/, '') || 'dosage';
    return t + suffixe;
  }

  // ================================================================== image
  /** Graphique complet d'un export ; une légende « à part » est écrite sous le graphique. */
  function peindreExport(s, o) {
    const m = G.construireModele({ zoom: o.vueActuelle ? ui.etat.vue.zoom : null, reticule: o.reticule });
    if (!m) return null;
    const L = o.largeur, H = o.hauteur, k = L / 800, T = 13 * k;
    const c = m.legende.mode === 'part' ? m.courbes.filter(function (q) { return q.visible; }) : [];
    let bande = 0;
    if (c.length) {
      const textes = c.map(function (q) { return q.nom + '. ' + q.texte; }), trait = 34 * k;
      const plus = Math.max.apply(null, textes.map(function (t) { return s.mesurer(t, T); })) + trait + 3 * T;
      const colonnes = Math.max(1, Math.min(c.length, Math.floor((L - 2 * T) / plus))), lignes = Math.ceil(c.length / colonnes), h = Math.min(1.55 * T, 0.45 * H / lignes);
      bande = lignes * h + 0.6 * T;
      s.forme(function (f) { f.R(0, H - bande - 1, L, bande + 1); }, { fond: '#ffffff' });
      c.forEach(function (q, i) {
        const x = T + (i % colonnes) * ((L - 2 * T) / colonnes), y = H - bande + (Math.floor(i / colonnes) + 0.5) * h + 0.2 * T, taille = Math.min(T, h * 0.8);
        G.echantillon(s, q, x, y, trait - 8 * k, k);
        let t = textes[i];
        const place = (L - 2 * T) / colonnes - trait - T * 0.5;
        t = G.tronquer(s, t, taille, place);
        s.texte(t, x + trait, y, { taille: taille, couleur: '#1b1f24' });
      });
    }
    const geo = G.peindre(s, m, { largeur: L, hauteur: H - bande, echelleTexte: k, lignesTitre: 3 });
    return { modele: m, geo: geo };
  }
  function options(o) { return Object.assign({ largeur: TAILLES[choix.taille][0], hauteur: TAILLES[choix.taille][1], vueActuelle: choix.vueActuelle, reticule: choix.reticule }, o); }
  function canevas(o) {
    const q = options(o), c = document.createElement('canvas');
    c.width = q.largeur; c.height = q.hauteur;
    const x = c.getContext('2d');
    if (!x) return null;
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
    return peindreExport(new G.SurfaceCanvas(x), q) ? c : null;
  }
  function texteSvg(o) {
    const q = options(o), s = new G.SurfaceSvg(q.largeur, q.hauteur);
    s.forme(function (f) { f.R(0, 0, q.largeur, q.hauteur); }, { fond: '#ffffff' });
    const r = peindreExport(s, q);
    if (!r) return '';
    const m = r.modele;
    return s.resultat(m.titre || 'Courbe de dosage', 'Abscisse : ' + ui.etat.simulation.trace.abscisse + '. Courbes : ' + m.courbes.filter(function (c) { return c.visible; }).map(function (c) { return c.nom + ', ' + c.texte; }).join(' ; ') +
      '. Calculé avec Dozzzaqueux web, d’après Dozzzaqueux 3.51 de Jean-Marie Biansan.');
  }
  function voir(blob) {
    const url = racine.URL.createObjectURL(blob);
    ui.dialogue({ titre: 'Image du graphique', large: true, corps: [el('p', { classe: 'g-aide', texte: 'Appuyez longuement sur l’image pour l’enregistrer.' }), el('img', { src: url, alt: 'Graphique : ' + (ui.etat.simulation.presentation.titre || 'courbe de dosage'), classe: 'g-image' })],
      surFermeture: function () { racine.URL.revokeObjectURL(url); } });
  }
  function rienATracer() { ui.message('Rien à exporter : calculez d’abord le dosage.', { type: 'erreur' }); return false; }
  function enBlob(o) {
    return new Promise(function (resolve) {
      let c = null;
      try { c = canevas(o); } catch (e) { c = null; }
      if (!c || !c.toBlob) { resolve(null); return; }
      try { c.toBlob(resolve, 'image/png'); } catch (e) { resolve(null); }
    });
  }
  function png(o) {
    if (!ui.etat.resultat) return Promise.resolve(rienATracer());
    return enBlob(o).then(function (b) {
      if (!b) { ui.message('Image trop grande pour cet appareil.', { type: 'erreur', action: { texte: 'Faire la petite taille', fn: function () { choix.taille = 0; png(); } } }); return false; }
      ui.telecharger(nomFichier('.png'), b, 'image/png');
      ui.message('Image PNG enregistrée. Rien ne s’est passé ?', { action: { texte: 'Voir l’image', fn: function () { voir(b); } } });
      return true;
    });
  }
  function svg(o) {
    if (!ui.etat.resultat) return rienATracer();
    const b = new Blob([texteSvg(o)], { type: 'image/svg+xml;charset=utf-8' });
    ui.telecharger(nomFichier('.svg'), b, 'image/svg+xml');
    ui.message('Image SVG enregistrée. Rien ne s’est passé ?', { action: { texte: 'Voir l’image', fn: function () { voir(b); } } });
    return true;
  }
  function copiable() { return !!(racine.navigator.clipboard && racine.navigator.clipboard.write && racine.ClipboardItem); }
  function copier() {
    return enBlob().then(function (b) { return racine.navigator.clipboard.write([new racine.ClipboardItem({ 'image/png': b })]); })
      .then(function () { ui.message('Image copiée.'); }, function () { ui.message('La copie a été refusée par le navigateur. Utilisez PNG.', { type: 'erreur' }); });
  }

  // ================================================================== CSV
  /** Séparateur et virgule selon les réglages ; jamais « , » pour les deux à la fois. */
  function format() {
    const r = ui.reglages || {}, virgule = r.virgule !== false;
    let sep = r.separateur === undefined ? ';' : r.separateur;
    if (sep === ',' && virgule) sep = ';';
    return { sep: sep, virgule: virgule };
  }
  function caseTexte(t, sep) {
    t = String(t);
    if (/^[=+\-@]/.test(t)) t = '\'' + t;
    return t.indexOf(sep) >= 0 || /["\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
  }
  /** o : { entetes: [[...], ...], colonnes: [fn(i) -> nombre|null|undefined], n } ; undefined donne une case vide. */
  function enCsv(o) {
    const f = format(), l = o.entetes.map(function (e) { return e.map(function (t) { return caseTexte(t, f.sep); }).join(f.sep); });
    const nombre = function (v) { if (v === undefined) return ''; if (nul(v)) return 'NC'; const t = String(Number(Number(v).toPrecision(15))); return f.virgule ? t.replace('.', ',') : t; };
    for (let i = 0; i < o.n; i++) l.push(o.colonnes.map(function (c) { return nombre(c(i)); }).join(f.sep));
    return l.join('\r\n') + '\r\n';
  }
  function texteCsvResultats() {
    const r = ui.etat.resultat, c = ui.resultats.colonnes(ui.etat.simulation, r);
    const nom = { a: 'Activité ', dc: 'Dérivée de la concentration ', dn: 'Dérivée de la quantité ', da: 'Dérivée de l’activité ' };
    return enCsv({ entetes: [c.map(function (x) { return (nom[x.cle.split(':')[0]] || '') + x.titre; }), c.map(function (x) { return x.unite; })], colonnes: c.map(function (x) { return x.valeur; }), n: r.points.length });
  }
  /** Abscisse et courbes tracées ; une série qui a ses propres points reçoit sa propre colonne d'abscisse. */
  function texteCsvCourbes() {
    const m = G.construireModele({}), ab = ui.etat.simulation.trace.abscisse, noms = [], unites = [], cols = [];
    let serie = null, n = 0;
    m.courbes.forEach(function (c) {
      if (c.erreur || !c.visible) return;
      const lit = function (t) { return function (i) { return i < t.length ? t[i] : undefined; }; };
      if (c.x !== serie) { serie = c.x; noms.push(ab + (c.genre === 'simulation' ? '' : ' (' + c.nom + ')')); unites.push(m.x.unite); cols.push(lit(c.x)); n = Math.max(n, c.x.length); }
      noms.push(c.legende); unites.push(c.unite || ''); cols.push(lit(c.y));
    });
    return enCsv({ entetes: [noms, unites], colonnes: cols, n: n });
  }
  // La marque d'ordre des octets fait reconnaître l'UTF-8 aux tableurs.
  function enregistrerCsv(texte, suffixe) {
    ui.telecharger(nomFichier(suffixe), new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), texte], { type: 'text/csv;charset=utf-8' }), 'text/csv');
    ui.message('Fichier CSV enregistré.');
    return true;
  }
  function csvResultats() { return ui.etat.resultat ? enregistrerCsv(texteCsvResultats(), '_resultats.csv') : rienATracer(); }
  function csvCourbes() { return ui.etat.resultat ? enregistrerCsv(texteCsvCourbes(), '_courbes.csv') : rienATracer(); }

  // ================================================================== Regressi
  function rw3(quoi) {
    if (!ui.etat.resultat) return rienATracer();
    const r = ui.moteur[quoi === 'courbes' ? 'exporterRw3Courbes' : 'exporterRw3Resultats'](ui.etat.simulation, ui.etat.resultat);
    if (!r.ok) { ui.message(r.erreur, { type: 'erreur' }); return false; }
    ui.telecharger(nomFichier('_' + quoi + '.rw3'), new Blob([ui.moteur.encoderWindows1252(r.texte)], { type: 'application/octet-stream' }));
    ui.message(r.avertissements.length ? 'Fichier Regressi enregistré. ' + r.avertissements.join(' ') : 'Fichier Regressi enregistré.', { duree: r.avertissements.length ? 10000 : 5000 });
    return true;
  }
  function rw3Possible() { return ui.moteur.peut('exporterRw3Courbes') && ui.moteur.peut('encoderWindows1252'); }

  // ================================================================== boîtes
  function reglagesCsv() {
    const f = format();
    return el('details', { classe: 'g-replie' }, [el('summary', { texte: 'Réglages du CSV' }),
      ui.radios('Séparateur des colonnes', [{ valeur: ';', texte: 'Point-virgule' }, { valeur: ' ', texte: 'Espace' }], f.sep, function (v) { ui.reglerPreference('separateur', v); }),
      ui.radios('Nombres', [{ valeur: 'virgule', texte: 'Avec une virgule : 0,05' }, { valeur: 'point', texte: 'Avec un point : 0.05' }], f.virgule ? 'virgule' : 'point', function (v) { ui.reglerPreference('virgule', v === 'virgule'); })]);
  }
  function groupe(titre, aide, boutons) { return el('section', { classe: 'g-export' }, [el('h3', { texte: titre }), aide ? el('p', { classe: 'g-aide', texte: aide }) : null, el('div', { classe: 'g-ajouts' }, boutons)]); }
  function ouvrir() {
    if (!ui.etat.resultat) { rienATracer(); return; }
    let boite = null;
    const b = function (texte, f, id) { return ui.bouton(texte, function () { boite.fermer(); f(); }, { icone: 'enregistrer', id: id }); };
    boite = ui.dialogue({ titre: 'Exporter', large: true, boutons: [{ texte: 'Fermer', annuler: true }], corps: [
      ui.radios('Taille de l’image PNG', TAILLES.map(function (t, i) { return { valeur: i, texte: t[0] + ' × ' + t[1] }; }), choix.taille, function (v) { choix.taille = v; }),
      ui.etat.vue.zoom ? ui.caseACocher('Vue actuelle (zoom)', choix.vueActuelle, function (v) { choix.vueActuelle = v; }) : null,
      nul(ui.etat.vue.reticule) ? null : ui.caseACocher('Avec le réticule', choix.reticule, function (v) { choix.reticule = v; }),
      groupe('Image', 'Le SVG reste net à toutes les tailles.', [b('PNG', png, 'g-png'), b('SVG', svg, 'g-svg'), copiable() ? ui.bouton('Copier l’image', function () { boite.fermer(); copier(); }) : null]),
      groupe('Courbes tracées', 'CSV pour un tableur.' + (rw3Possible() ? ' RW3 pour Regressi.' : ''), [b('CSV', csvCourbes, 'g-csv'), rw3Possible() ? b('RW3 (Regressi)', function () { rw3('courbes'); }, 'g-rw3') : null]),
      groupe('Tous les résultats', '', [b('CSV', csvResultats), rw3Possible() ? b('RW3 (Regressi)', function () { rw3('resultats'); }) : null]),
      reglagesCsv()] });
  }
  function resultats() {
    if (!ui.etat.resultat) { rienATracer(); return; }
    let boite = null;
    const b = function (texte, f) { return ui.bouton(texte, function () { boite.fermer(); f(); }, { icone: 'enregistrer' }); };
    boite = ui.dialogue({ titre: 'Exporter le tableau', boutons: [{ texte: 'Fermer', annuler: true }], corps: [
      groupe('Tous les résultats', 'CSV pour un tableur.' + (rw3Possible() ? ' RW3 pour Regressi.' : ''), [b('CSV', csvResultats), rw3Possible() ? b('RW3 (Regressi)', function () { rw3('resultats'); }) : null]), reglagesCsv()] });
  }

  ui.exporter = { png: png, svg: svg, csvResultats: csvResultats, csvCourbes: csvCourbes, rw3: rw3, ouvrir: ouvrir, resultats: resultats, copier: copier,
    canevas: canevas, texteSvg: texteSvg, texteCsvResultats: texteCsvResultats, texteCsvCourbes: texteCsvCourbes, nomFichier: nomFichier };
  G.ajouterOutil({ id: 'exporter', texte: 'Exporter', icone: 'enregistrer', ouvrir: ouvrir });
})(typeof globalThis !== 'undefined' ? globalThis : self);
