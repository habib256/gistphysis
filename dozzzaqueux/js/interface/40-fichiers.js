/*
 * Dozzzaqueux web — interface, partie 40 : fichiers .doz, exemples, lien direct, reprise locale (§ 10).
 * Aucune donnée ne quitte l'appareil.
 */
(function (racine) {
  'use strict';
  var ui = racine.Dozzz.ui, el = ui.el;
  var fichiers = ui.fichiers = {};
  var TAILLE_MAX = 1048576, TRAVAIL_MAX = 102400;

  // Titres affichés ; les noms de fichiers restent ceux de l'original.
  var GROUPES = [
    ['Acides et bases', [['acide_fort_par_soude', 'Acide fort par la soude'],
      ['acide_fort_par_soude_comparaison_theorie', 'Acide fort par la soude : comparaison avec le calcul théorique'],
      ['acide_ethanoique_par_soude_comparaison_henderson', 'Acide éthanoïque par la soude : comparaison avec la relation de Henderson'],
      ['acide_chloroethanoique_par_soude_comparaison_henderson', 'Acide chloroéthanoïque par la soude : comparaison avec la relation de Henderson'],
      ['H3PO4_par_soude', 'Acide phosphorique par la soude'], ['H3PO4_par_soude_derivee_pH', 'Acide phosphorique par la soude : dérivée du pH'],
      ['diagramme_predominance_acide_carbonique', 'Acide carbonique : diagramme de prédominance']]],
    ['Complexation', [['Hg2_par_cyanure', 'Ions mercure(II) par les ions cyanure']]],
    ['Hydroxydes amphotères', [['dosage_Al3_par_soude', 'Ions aluminium par la soude'],
      ['solubilite_aluminium3_en_fonction_du_ph', 'Solubilité de l’aluminium(III) selon le pH'],
      ['solubilite_aluminium3_en_fonction_du_ph_en_gardant _le_seul_complexe_avec_4_OH', 'Solubilité de l’aluminium(III) selon le pH, avec le seul complexe à 4 OH'],
      ['solubilite_zn2_en_fonction_du_ph', 'Solubilité du zinc(II) selon le pH']]],
    ['Précipitation', [['melange_chlorure_iodure_par_ion_argent', 'Chlorure et iodure par les ions argent'],
      ['melange_chlorure_iodure_bromure_par_ion_argent', 'Chlorure, iodure et bromure par les ions argent']]],
    ['Oxydoréduction', [['ions_ferreux_par_permanganate', 'Ions fer(II) par le permanganate']]]
  ];
  fichiers.GROUPES = GROUPES;

  function sansDoz(nom) { return String(nom).replace(/\.doz$/i, ''); }
  fichiers.titreExemple = function (fichier) {
    var titre = sansDoz(fichier);
    GROUPES.forEach(function (g) { g[1].forEach(function (x) { if (x[0] === sansDoz(fichier)) titre = x[1]; }); });
    return titre;
  };
  function trouverExemple(nom) {
    var court = sansDoz(String(nom).split('/').pop()), l = ui.moteur.exemples();
    function meme(f) { return function (e) { return f(sansDoz(e.fichier)) === f(court); }; }
    return l.filter(meme(String))[0] || l.filter(meme(function (t) { return t.toLowerCase(); }))[0] || null;
  }

  /* ------------------------------------------------------------- Ouvrir */

  /** Retire les espèces que la base ne connaît pas ; rend leurs identifiants. */
  function retirerInconnues(sim) {
    var perdues = [];
    ['becher', 'burette'].forEach(function (lieu) {
      sim[lieu].especes = sim[lieu].especes.filter(function (r) {
        if (ui.moteur.espece(r.id)) return true;
        perdues.push(r.id);
        return false;
      });
    });
    return perdues;
  }
  function connue(id) {
    function serre(t) { return t.replace(/\s/g, ''); }
    return !!ui.moteur.espece(id) || ui.moteur.toutes().some(function (e) { return serre(e.id) === serre(id); });
  }
  /** Réactions du fichier qui emploient une espèce absente de la base : l'équilibre calculé ne sera pas le même. */
  function reactionsPerdues(sim) {
    return (sim.reactions || []).filter(function (r) {
      return r.equation.split(/ = | \+ /).some(function (t) { return !connue(t.trim().replace(/^\d+(?:[.,]\d+)? /, '')); });
    }).map(function (r) { return 'La réaction « ' + r.equation + ' » du fichier emploie une espèce absente de la base. Elle est ignorée ; le résultat sera différent.'; });
  }
  // Remarques du lecteur sans effet sur le calcul. Toute autre remarque est jugée importante.
  var SANS_EFFET = /inconnue\(s\) de la base|^Ligne \d+ inconnue/;
  /** Boîte pour ce qui change le résultat, message bref pour le reste ; rien pour un exemple, déjà contrôlé. Rend true si quelque chose est dit. */
  function montrerAvertissements(tous, opt) {
    if (opt.exemple) return false;
    var liste = tous.filter(function (t) { return !SANS_EFFET.test(t); }), legers = tous.filter(function (t) { return SANS_EFFET.test(t); });
    if (!liste.length && legers.length && opt.nom) ui.message('Dosage ouvert. Sans effet sur le calcul : ' + legers.join(' '), { duree: 10000 });
    if (!liste.length) return legers.length > 0;
    ui.dialogue({ titre: 'Fichier ouvert, avec des remarques', corps: el('ul', null, liste.map(function (t) { return el('li', { texte: t }); })) });
    return true;
  }
  /** Remplace la simulation par celle d'un texte .doz, puis calcule et affiche le graphique.
   *  o : { nom, exemple, etape, constantesModifiees, vue, titreAuto }. Rend { ok, erreur, avertissements, pret: Promise }. */
  fichiers.ouvrirTexte = function (texte, o) {
    var opt = o || {}, lu = ui.moteur.lireDoz(texte);
    if (!lu.ok) {
      ui.message('Ce fichier n’est pas un dosage Dozzzaqueux (.doz). ' + lu.erreur, { type: 'erreur' });
      return { ok: false, erreur: lu.erreur, avertissements: lu.avertissements, pret: Promise.resolve(false) };
    }
    var avertissements = lu.avertissements.slice();
    retirerInconnues(lu.simulation).forEach(function (id) {
      avertissements.push('L’espèce ' + id + ' du fichier n’existe pas dans la base. Elle a été retirée ; le résultat sera différent.');
    });
    avertissements = avertissements.concat(reactionsPerdues(lu.simulation));
    // Un titre automatique, même celui de 3.51 (« Dosage de 50mL de H[+]… »), est refait d'après les solutions du
    // fichier, avant l'ouverture : le dosage n'est pas « modifié ». Un titre personnel ne change jamais.
    var p = lu.simulation.presentation, titre = p.titre || '', garde = typeof opt.titreAuto === 'string' ? opt.titreAuto : null;
    var auto = garde === null ? ui.especes.estTitreAuto(titre, lu.simulation) : garde !== '' && garde === titre;
    if (auto) p.titre = ui.especes.titre(lu.simulation);
    ui.remplacer(lu.simulation, opt);
    ui.etat.titreAuto = auto ? p.titre : garde || '';
    var pret = ui.etapes.aller(opt.etape || 'graphique', { silencieux: true });
    pret.then(function (ok) {
      var dit = montrerAvertissements(avertissements, opt);
      if (ok && !dit && opt.nom && ui.film) {
        ui.message('Dosage ouvert.', { action: { texte: 'Jouer le film', fn: function () { ui.film.jouer(ui.etat.simulation, { nom: opt.nom }); } } });
      }
    });
    return { ok: true, erreur: '', avertissements: avertissements, pret: pret };
  };
  /** Ouvre un exemple par son nom de fichier, avec ou sans dossier. Rend false s'il n'existe pas. */
  fichiers.ouvrirExemple = function (fichier, o) {
    var e = trouverExemple(fichier);
    if (!e) { ui.message('L’exemple « ' + fichier + ' » n’existe pas.', { type: 'erreur' }); return Promise.resolve(false); }
    return fichiers.ouvrirTexte(e.texte, { exemple: e.fichier, etape: o && o.etape }).pret;
  };

  function lireFichier(f) {
    if (f.size > TAILLE_MAX) { ui.message('Ce fichier est trop gros pour un dosage (1 Mo au plus).', { type: 'erreur' }); return; }
    var lecteur = new FileReader();
    lecteur.onerror = function () { ui.message('Ce fichier n’a pas pu être lu.', { type: 'erreur' }); };
    lecteur.onload = function () {
      var texte = ui.moteur.decoderTexte(lecteur.result);
      // Un fichier étranger est refusé avant de parler de remplacer le dosage en cours.
      if (!ui.moteur.lireDoz(texte).ok) { fichiers.ouvrirTexte(texte, { nom: f.name }); return; }
      fichiers.avantRemplacer().then(function (oui) { if (oui) fichiers.ouvrirTexte(texte, { nom: f.name }); });
    };
    lecteur.readAsArrayBuffer(f);
  }
  /** Choix d'un fichier. Pas de filtre d'extension : Android masque celles qu'il ne connaît pas. */
  fichiers.choisir = function () {
    var champ = el('input', { type: 'file', hidden: true, on: { change: function () {
      if (champ.files[0]) lireFichier(champ.files[0]);
      if (champ.parentNode) document.body.removeChild(champ);
    } } });
    document.body.appendChild(champ);
    champ.click();
  };

  /* -------------------------------------------------------- Enregistrer */

  function nomPropose() {
    var e = ui.etat, base = e.fichier.nom || (e.fichier.exemple ? fichiers.titreExemple(e.fichier.exemple) : e.simulation.presentation.titre) || 'dosage';
    base = sansDoz(base).normalize('NFKD').replace(/[^\x20-\x7e]/g, '').replace(/[^A-Za-z0-9+\-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60);
    return (base || 'dosage') + '.doz';
  }
  fichiers.nomPropose = nomPropose;
  function nonGardes() {
    var e = ui.etat, c = e.comparaisons, l = [];
    if (e.vue.indicateur && !e.simulation.indicateur) l.push('l’indicateur coloré');
    if (e.vue.legende && (e.vue.legende.x !== 1 || e.vue.legende.y !== 1)) l.push('la position de la légende');
    if (c.faisceau) l.push('le faisceau');
    if (c.superposees && c.superposees.some(function (s) { return !s || s.visible !== false; })) l.push('les courbes superposées');
    if (c.experience) l.push('la courbe expérimentale');
    return l;
  }
  function texteDoz() {
    var e = ui.etat;
    return ui.moteur.ecrireDoz(e.simulation, { nombrePointsCalcules: e.resultat ? e.resultat.points.length - 1 : undefined });
  }
  fichiers.enregistrer = function () {
    var e = ui.etat, sim = e.simulation;
    if (!sim.becher.especes.length && !sim.burette.especes.length) {
      ui.message('Ajoutez au moins une espèce avant d’enregistrer.', { type: 'erreur' });
      return false;
    }
    ui.telecharger(nomPropose(), texteDoz(), 'application/octet-stream');
    e.modifie = false;
    var perdus = nonGardes();
    ui.message('Fichier « ' + nomPropose() + ' » enregistré.' + (perdus.length ? ' Le format .doz ne garde pas : ' + perdus.join(', ') + '.' : ''), { duree: 12000 });
    ui.etapes.rafraichir();
    return true;
  };
  /** Avant tout remplacement du dosage. Rend true si l'on peut continuer. Deux travaux sont protégés : le dosage
   *  modifié à l'écran, et celui que l'accueil propose de reprendre. o.accueil : retour à l'accueil, où
   *  « Reprendre » reste proposé ; o.demarrage : lien direct, qui n'efface rien à lui seul (voir sauver). */
  fichiers.avantRemplacer = async function (o) {
    if (ui.etat.modifie) {
      if (!(await demanderRemplacement())) return false;
      if (!enSuspens) fichiers.oublier();                  // la copie locale était celle de ce dosage
    }
    if (enSuspens && !(o && (o.accueil || o.demarrage))) return demanderAbandon();
    return true;
  };
  function demanderAbandon() {
    var t = fichiers.travail();
    if (!t) { enSuspens = false; return Promise.resolve(true); }
    return ui.confirmer({ titre: 'Abandonner le travail enregistré ?', oui: 'Abandonner', danger: true,
      texte: '« ' + t.nom + ' » est gardé sur cet appareil et n’a pas été repris. Si vous continuez, il sera effacé. Pour le retrouver, annulez, puis choisissez « Reprendre » à l’accueil.' })
      .then(function (oui) { if (oui) fichiers.oublier(); return oui; });
  }
  function demanderRemplacement() {
    return new Promise(function (resolve) {
      var oui = false;
      ui.dialogue({ titre: 'Remplacer le dosage ?', corps: 'Votre dosage actuel sera remplacé.', surFermeture: function () { resolve(oui); }, boutons: [
        { texte: 'Annuler', annuler: true },
        { texte: 'Remplacer', action: function () { oui = true; } },
        { texte: 'Enregistrer d’abord', principal: true, action: function () { oui = fichiers.enregistrer(); } }] });
    });
  };

  /* ----------------------------------------------------- Liste d'exemples */

  fichiers.listeExemples = function (surChoix) {
    return el('div', { classe: 'exemples' }, GROUPES.map(function (g) {
      return el('section', null, [el('h3', { texte: g[0] }), el('div', { classe: 'liste-choix' }, g[1].map(function (x) {
        return el('button', { classe: 'bouton', 'data-exemple': x[0] + '.doz', texte: x[1], on: { click: function () { surChoix(x[0] + '.doz'); } } });
      }))]);
    }));
  };
  fichiers.boiteExemples = function () {
    var boite = ui.dialogue({ titre: 'Ouvrir un exemple', large: true, boutons: [{ texte: 'Annuler', annuler: true }],
      corps: fichiers.listeExemples(function (f) {
        boite.fermer();
        fichiers.avantRemplacer().then(function (oui) { if (oui) fichiers.ouvrirExemple(f); });
      }) });
    var premier = boite.corps.querySelector('button');
    if (premier) premier.focus();
  };

  /* --------------------------------------------------------- Lien direct */

  /** #exemple=<nom>.doz&etape=courbes. Rend true si le lien demandait un exemple. */
  fichiers.lireLien = function (o) {
    var p = {};
    racine.location.hash.replace(/^#/, '').split('&').forEach(function (m) {
      var i = m.indexOf('='), v = m.slice(i + 1);
      if (i < 0) return;
      try { v = decodeURIComponent(v); } catch (e) { /* lien mal encodé : gardé tel quel, donc introuvable */ }
      p[m.slice(0, i)] = v;
    });
    if (!p.exemple) return false;
    if (!trouverExemple(p.exemple)) { fichiers.ouvrirExemple(p.exemple); return false; }
    ui.etapes.liberer().then(function () { return fichiers.avantRemplacer(o); }).then(function (oui) {
      if (oui) fichiers.ouvrirExemple(p.exemple, { etape: ui.ETAPES.indexOf(p.etape) >= 0 ? p.etape : 'graphique' });
    });
    return true;
  };

  /* ------------------------------------------------------ Reprise locale */

  var attente = null, prevenu = false;
  var enSuspens = false;            // un travail est proposé par « Reprendre », ni repris ni abandonné
  var sansCopie = false;            // l'utilisateur garde ce travail : pas de copie locale du dosage affiché
  fichiers.suspendre = function () { enSuspens = true; };
  ui.sur('simulation', function () { sansCopie = false; });
  /** Un dosage ouvert par un lien vient d'être modifié alors qu'un autre travail attend. */
  function demanderEcrasement(ancien) {
    var garder = true;
    ui.dialogue({ titre: 'Un autre travail est enregistré', corps: '« ' + ancien.nom + ' » attend d’être repris. La sauvegarde automatique ne garde qu’un travail. Lequel garder ?',
      surFermeture: function () {
        if (garder) { sansCopie = true; ui.message('Le dosage affiché n’est pas sauvegardé automatiquement. Enregistrez-le dans un fichier.', { duree: 12000 }); } else { enSuspens = false; programmer(); }
      },
      boutons: [{ texte: 'Garder le dosage affiché', action: function () { garder = false; } }, { texte: 'Garder l’ancien', principal: true, annuler: true }] });
  }
  /** La progression du film ne se garde pas : reprise telle quelle, elle couperait les courbes. */
  function vueAGarder(vue) { var v = Object.assign({}, vue); delete v.progres; return v; }
  function sauver(depart) {
    if (attente === null) return;                          // rien de neuf depuis la dernière écriture
    clearTimeout(attente);
    attente = null;
    // Le film déplace l'étape et la vue : la copie attend qu'il soit fini, sauf si la page se ferme.
    if (depart !== true && ui.film && ui.film.enCours && ui.film.enCours()) { programmer(); return; }
    var e = ui.etat, sim = e.simulation;
    if (!e.modifie || sansCopie || (!sim.becher.especes.length && !sim.burette.especes.length)) return;
    if (enSuspens) {
      var ancien = fichiers.travail();
      if (depart === true) return;
      if (ui.boiteOuverte() || ui.calcul.enCours() || Object.keys(doigts).length || enSaisie()) { programmer(); return; }
      if (ancien) { demanderEcrasement(ancien); return; }
      enSuspens = false;
    }
    var travail = { version: 1, date: new Date().toISOString(), doz: texteDoz(), etape: e.etape, constantesModifiees: e.constantesModifiees, vue: vueAGarder(e.vue), titreAuto: e.titreAuto,
      nom: e.fichier.nom || sim.presentation.titre || 'Dosage sans titre' };
    if (JSON.stringify(travail).length <= TRAVAIL_MAX && ui.stockage.ecrire('travail', travail)) return;
    if (!prevenu) ui.message('Sauvegarde automatique impossible sur cet appareil. Enregistrez votre fichier.', { type: 'erreur' });
    prevenu = true;
  }
  // Une boîte prendrait le focus, donc la frappe : elle attend la fin de la saisie.
  var derniereFrappe = 0;
  function noterFrappe() { derniereFrappe = Date.now(); }
  document.addEventListener('keydown', noterFrappe, true);
  document.addEventListener('input', noterFrappe, true);
  function enSaisie() {
    var a = document.activeElement, champ = a && (/^(TEXTAREA|SELECT)$/.test(a.tagName) || (a.tagName === 'INPUT' && !/^(checkbox|radio|button|range|color|file)$/.test(a.type)));
    return !!champ || Date.now() - derniereFrappe < 2000;
  }
  // Doigts posés ou bouton de souris enfoncé : aucune boîte ne s'ouvre au milieu d'un geste.
  var doigts = {};
  function lever(ev) { delete doigts[ev.pointerId]; }
  document.addEventListener('pointerdown', function (ev) { doigts[ev.pointerId] = true; }, true);
  document.addEventListener('pointerup', lever, true);
  document.addEventListener('pointercancel', lever, true);
  document.addEventListener('pointermove', function (ev) { if (!ev.buttons) lever(ev); }, true);     // relâché hors de la fenêtre
  function programmer() { if (ui.etat.modifie) { clearTimeout(attente); attente = setTimeout(function () { sauver(); }, 1000); } }
  ui.sur('change', programmer);
  ui.sur('etape', programmer);
  document.addEventListener('visibilitychange', function () { if (document.hidden) sauver(true); });
  racine.addEventListener('pagehide', function () { sauver(true); });

  /** Travail enregistré sur cet appareil, ou null s'il est absent ou illisible. */
  fichiers.travail = function () {
    var t = ui.stockage.lire('travail');
    return t && t.version === 1 && typeof t.doz === 'string' && ui.moteur.lireDoz(t.doz).ok ? t : null;
  };
  fichiers.reprendre = function (t) {
    var etape = ui.ETAPES.indexOf(t.etape) >= 0 ? t.etape : 'becher';
    var r = fichiers.ouvrirTexte(t.doz, { etape: etape, constantesModifiees: t.constantesModifiees, vue: vueAGarder(t.vue), titreAuto: t.titreAuto });
    enSuspens = false;
    ui.etat.modifie = true;
    return r.pret;
  };
  fichiers.oublier = function () { enSuspens = false; ui.stockage.effacer('travail'); };

  /* ------------------------------------------------- Dépôt à la souris */

  document.addEventListener('dragover', function (ev) { ev.preventDefault(); });
  document.addEventListener('drop', function (ev) {
    ev.preventDefault();
    var f = ev.dataTransfer && ev.dataTransfer.files[0];
    if (f && !ui.calcul.enCours() && !ui.boiteOuverte()) lireFichier(f);
  });
})(typeof globalThis !== 'undefined' ? globalThis : self);
