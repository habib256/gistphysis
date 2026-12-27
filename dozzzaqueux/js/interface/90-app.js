/*
 * Dozzzaqueux web — interface, partie 90 : accueil, menu, aide, clavier, démarrage.
 */
(function (racine) {
  'use strict';
  var ui = racine.Dozzz.ui, el = ui.el;

  /* ------------------------------------------------------------ Accueil */

  function dateLisible(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    function deux(n) { return ('0' + n).slice(-2); }
    return ', enregistré le ' + deux(d.getDate()) + '/' + deux(d.getMonth() + 1) + ' à ' + d.getHours() + ' h ' + deux(d.getMinutes());
  }
  function bandeauReprise() {
    var t = ui.fichiers.travail(), b;
    if (!t) return null;
    ui.fichiers.suspendre();
    b = el('section', { classe: 'reprise', 'aria-label': 'Travail enregistré' }, [el('p', { texte: 'Reprendre « ' + t.nom + ' »' + dateLisible(t.date) + ' ?' }),
      el('div', { classe: 'boutons' }, [ui.bouton('Reprendre', function () { ui.fichiers.reprendre(t); }, { classe: 'principal' }),
        ui.bouton('Effacer', function () { ui.fichiers.oublier(); b.parentNode.removeChild(b); ui.message('Travail enregistré effacé.'); })])]);
    return b;
  }
  function carte(icone, titre, texte, fn) {
    return el('button', { classe: 'carte', on: { click: fn } }, [ui.icone(icone), el('strong', { texte: titre }), el('span', { texte: texte })]);
  }
  ui.accueil = function () {
    var panneau = document.getElementById('panneau'), ancien = document.getElementById('accueil'), app = document.getElementById('app');
    ui.etat.accueil = true;
    if (ancien) panneau.removeChild(ancien);
    Array.prototype.forEach.call(panneau.children, function (c) { c.hidden = true; });
    app.classList.add('accueil');
    app.removeAttribute('data-etape');
    panneau.appendChild(el('section', { id: 'accueil', classe: 'ecran' }, [
      el('h2', { texte: 'Simuler un dosage en solution aqueuse' }),
      el('p', { texte: 'Choisissez ce que contiennent le bécher et la burette : l’application calcule l’équilibre chimique pour chaque volume versé, puis trace le pH ou une autre grandeur.' }),
      bandeauReprise(),
      el('div', { classe: 'cartes' }, [
        carte('courbe', 'Ouvrir un exemple', '15 dosages prêts à explorer', ui.fichiers.boiteExemples),
        carte('burette', 'Composer un dosage', 'Choisir deux solutions et tracer la courbe', ui.especes.composer)]),
      el('div', { classe: 'liens' }, [
        ui.bouton('Choisir les espèces une par une', function () {
          ui.fichiers.avantRemplacer().then(function (oui) { if (oui) { ui.remplacer(ui.simulationNeuve()); ui.etapes.aller('becher'); } });
        }, { classe: 'lien' }),
        ui.bouton('Ouvrir un fichier .doz', ui.fichiers.choisir, { classe: 'lien' })])]));
    ui.etapes.rafraichir();
    panneau.scrollTop = 0;
  };
  function nouvelle() {
    ui.fichiers.avantRemplacer({ accueil: true }).then(function (oui) {
      if (!oui) return;
      ui.remplacer(ui.simulationNeuve());
      ui.accueil();
    });
  }

  /* --------------------------------------------------------------- Aide */

  function aide() {
    var cadre = el('iframe', { classe: 'cadre-aide', src: 'aide/index.html', title: 'Aide de Dozzzaqueux' });
    ui.dialogue({ titre: 'Aide', large: true, classe: 'pleine', corps: cadre, boutons: [{ texte: 'Fermer', annuler: true, principal: true }] });
  }
  function aPropos() {
    ui.dialogue({ titre: 'À propos', corps: [
      el('p', { texte: 'Dozzzaqueux web, d’après Dozzzaqueux 3.51 de Jean-Marie Biansan.' }),
      el('p', { texte: 'Portage web réalisé pour M. Verhille. Logiciel libre sous licence GNU GPL, version 2 ou ultérieure.' }),
      el('p', { texte: 'L’original utilise un évaluateur d’expressions de Marco van de Voort (licence LGPL).' }),
      el('p', { texte: 'Base de constantes : base.equ, version 147, ' + ui.moteur.toutes().length + ' entrées, à 25 °C.' }),
      el('p', { texte: 'Les calculs se font sur cet appareil. Aucune donnée n’est envoyée.' }),
      el('p', null, el('a', { href: 'LICENSE.txt', target: '_blank', rel: 'noopener', classe: 'bouton lien', texte: 'Lire la licence' }))] });
  }

  /* --------------------------------------------------------------- Menu */

  function menu() {
    var boite, l = [], calcule = !!ui.etat.resultat && !ui.etat.accueil, x = ui.exporter || {};
    function section(titre) { l.push(el('h3', { texte: titre })); }
    function item(texte, fn, icone, actif) {
      if (fn) l.push(ui.bouton(texte, function () { boite.fermer(); fn(); }, { icone: icone, disabled: actif === false }));
    }
    section('Fichier');
    item('Nouvelle simulation', nouvelle, 'plus');
    item('Ouvrir un exemple…', ui.fichiers.boiteExemples, 'courbe');
    item('Ouvrir un fichier .doz…', ui.fichiers.choisir, 'ouvrir');
    item('Enregistrer (.doz)', ui.fichiers.enregistrer, 'enregistrer', !ui.etat.accueil);
    if (ui.film) item('Jouer le film', function () { ui.film.jouer(ui.etat.simulation, { nom: ui.etat.fichier.nom }); }, 'lecture', calcule);
    if (ui.exporter) {
      section('Exporter');
      item('Image PNG', x.png, 'image', calcule);
      item('Image SVG', x.svg, 'image', calcule);
      item('Tableau des résultats (.csv)', x.csvResultats, 'tableau', calcule);
      item('Tableau des courbes (.csv)', x.csvCourbes, 'tableau', calcule);
    }
    section('Application');
    item('Réglages…', ui.etapes.reglages, 'reglages', !ui.etat.accueil);
    item('Aide', aide, 'aide');
    item('À propos', aPropos, 'aide');
    boite = ui.dialogue({ titre: 'Menu', classe: 'menu', corps: el('div', { classe: 'liste-choix' }, l), boutons: [{ texte: 'Fermer', annuler: true }] });
    boite.corps.querySelector('button').focus();
  }

  /* -------------------------------------------- Plein écran et clavier */

  function pleinEcran() {
    var b = document.getElementById('bouton-plein-ecran'), d = document.documentElement;
    if (!document.fullscreenEnabled || !d.requestFullscreen) return;
    b.hidden = false;
    b.addEventListener('click', function () {
      var p = document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen();
      if (p && p.catch) p.catch(function () { ui.message('Le plein écran n’est pas disponible ici.'); });
    });
    document.addEventListener('fullscreenchange', function () {
      b.querySelector('span').textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran';
    });
  }
  document.addEventListener('keydown', function (ev) {
    if (!(ev.ctrlKey || ev.metaKey) || ev.altKey || ev.shiftKey || ui.boiteOuverte() || ui.calcul.enCours()) return;
    var touche = ev.key.toLowerCase();                     // « O » si Verr. Maj est actif
    if (touche === 'o') { ev.preventDefault(); ui.fichiers.choisir(); }
    if (touche === 's') { ev.preventDefault(); if (!ui.etat.accueil) ui.fichiers.enregistrer(); }
  });
  // Clavier virtuel : le champ actif reste visible.
  document.addEventListener('focusin', function (ev) {
    var t = ev.target;
    if (!/^(text|search)$/.test(t.type || '') || !racine.matchMedia('(pointer: coarse)').matches) return;
    setTimeout(function () { if (document.activeElement === t) t.scrollIntoView({ block: 'center' }); }, 350);
  });

  /* ----------------------------------------------------------- Démarrage */

  function surveillerTaille() {
    var app = document.getElementById('app'), attente = false;
    function prevenir() {
      if (attente) return;
      attente = true;
      requestAnimationFrame(function () {
        attente = false;
        var champ = /^(text|search)$/.test((document.activeElement || {}).type || '');
        app.classList.toggle('bas', champ && app.clientHeight < 300);
        ui.emettre('taille', { largeur: app.clientWidth, hauteur: app.clientHeight });
      });
    }
    if (typeof ResizeObserver === 'function') new ResizeObserver(prevenir).observe(document.getElementById('panneau'));
    racine.addEventListener('resize', prevenir);
  }
  function brancher(id, icone, fn) {
    var b = document.getElementById(id);
    b.insertBefore(ui.icone(icone), b.firstChild);
    if (fn) b.addEventListener('click', fn);
  }
  document.getElementById('evitement').addEventListener('click', function () {
    var pied = document.getElementById('pied'), b = pied.querySelector('.principal') || pied.querySelector('.bouton:not(:disabled)');
    if (b) b.focus();
  });
  brancher('bouton-menu', 'menu', menu);
  brancher('bouton-reglages', 'reglages', function () { if (ui.etat.accueil) ui.message('Ouvrez ou composez d’abord un dosage.'); else ui.etapes.reglages(); });
  brancher('bouton-plein-ecran', 'pleinecran');
  pleinEcran();
  surveillerTaille();
  racine.addEventListener('hashchange', function () { ui.fichiers.lireLien(); });
  ui.accueil();
  ui.fichiers.lireLien({ demarrage: true });
})(typeof globalThis !== 'undefined' ? globalThis : self);
