/*
 * Dozzzaqueux web — interface, partie 35 : calcul par tranches, progression, arrêt (§ 9).
 */
(function (racine) {
  'use strict';
  var ui = racine.Dozzz.ui, el = ui.el;
  var calcul = ui.calcul = {}, enCours = null;
  var TRANCHE = 12;          // ms de calcul entre deux retours au navigateur
  var DELAI_VOILE = 300;     // ms

  /** Rend la main au navigateur puis reprend, sans le délai de 4 ms de setTimeout. */
  var suite = (function () {
    if (typeof MessageChannel === 'undefined') return function (fn) { setTimeout(fn, 0); };
    var canal = new MessageChannel(), file = [];
    canal.port1.onmessage = function () { file.shift()(); };
    return function (fn) { file.push(fn); canal.port2.postMessage(0); };
  })();
  function respirer() { return new Promise(function (r) { suite(r); }); }

  function creerVoile(titre) {
    var barre = el('div', { classe: 'avance' }), texte = el('p', { texte: '0 %' }), palier = 0, origine = document.activeElement;
    var arreter = ui.bouton('Arrêter', function () { calcul.arreter(); }, { classe: 'principal' });
    var progres = el('div', { classe: 'progression', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-label': titre }, barre);
    var voile = el('div', { id: 'voile-calcul', classe: 'voile' }, el('div', { classe: 'dialogue', role: 'dialog', 'aria-modal': 'true', 'aria-label': titre },
      [el('h2', { texte: titre }), el('div', { classe: 'corps' }, [progres, texte]), el('div', { classe: 'pied-boite' }, arreter)]));
    document.body.appendChild(voile);
    arreter.focus();
    return {
      avancer: function (p) {
        var n = Math.floor(100 * p);
        barre.style.width = n + '%'; texte.textContent = ui.typo(n + ' %'); progres.setAttribute('aria-valuenow', String(n));
        if (n >= palier + 25 && n < 100) { palier = n - n % 25; ui.annoncer('Calcul : ' + palier + ' %'); }
      },
      retirer: function () {
        document.body.removeChild(voile);
        if (origine && document.contains(origine) && origine.focus) origine.focus({ preventScroll: true });
      }
    };
  }

  calcul.enCours = function () { return !!enCours; };
  calcul.arreter = function () { if (enCours) enCours.arret = true; };

  async function derouler(tache, simulation, titre) {
    var c = ui.moteur.creerCalcul(simulation), debut = Date.now(), etat = c.fini ? { fini: true, progres: 1 } : c.avancer(TRANCHE);
    while (!etat.fini) {
      await respirer();
      if (tache.arret) return { ok: false, annule: true, erreurs: [], resultat: null };
      if (!tache.voile && Date.now() - debut > DELAI_VOILE) tache.voile = creerVoile(titre);
      etat = c.avancer(TRANCHE);
      if (tache.voile) tache.voile.avancer(etat.progres);
      ui.emettre('calcul', { etat: 'progres', progres: etat.progres });
    }
    return { ok: c.resultat.ok, annule: false, erreurs: c.resultat.erreurs, resultat: c.resultat };
  }
  /** Calcule une simulation (copie possible, pour un faisceau) sans toucher à l'état.
   *  Rend { ok, annule, erreurs, resultat } ; un second calcul simultané est refusé. */
  calcul.executer = async function (simulation, o) {
    if (enCours) return { ok: false, annule: false, erreurs: ['Un calcul est déjà en cours.'], resultat: null };
    var tache = enCours = { arret: false, voile: null }, r;
    ui.emettre('calcul', { etat: 'debut', progres: 0 });
    try { r = await derouler(tache, simulation, (o && o.titre) || 'Calcul du dosage'); } catch (e) {
      console.error(e);
      r = { ok: false, annule: false, erreurs: ['Le calcul a échoué.'], technique: String(e && e.stack || e), resultat: null };
    }
    if (tache.voile) tache.voile.retirer();
    enCours = null;
    ui.emettre('calcul', { etat: r.annule ? 'annule' : (r.ok ? 'fini' : 'erreur'), progres: 1 });
    return r;
  };

  calcul.montrerErreurs = function (erreurs, technique) {
    ui.dialogue({ titre: technique ? 'Le calcul a échoué' : 'Le calcul n’a pas abouti', corps: [
      el('p', { texte: 'Vérifiez les espèces présentes et les constantes.' }), el('ul', null, erreurs.map(function (t) { return el('li', { texte: t }); })),
      technique && el('details', null, [el('summary', { texte: 'Détail technique' }), el('pre', { texte: technique })])] });
  };
  function signalerPointsPerdus(resultat) {
    var n = resultat.points.filter(function (p) { return p.calcule === false; }).length;
    if (n) ui.message(n + (n === 1 ? ' point' : ' points') + ' sur ' + resultat.points.length + (n === 1 ? ' n’a pas pu être calculé.' : ' n’ont pas pu être calculés.'), { duree: 8000 });
  }
  /** Calcule la simulation courante et remplit etat.resultat.
   *  o.direct : appelé pendant le parcours des étapes, qui affiche lui-même l'étape en défaut. */
  calcul.lancer = async function (o) {
    var simulation = ui.etat.simulation, r = await calcul.executer(simulation);
    if (r.ok && ui.etat.simulation === simulation) {
      ui.etat.resultat = r.resultat;
      ui.etat.valeurs = null;
      if (ui.courbes && ui.courbes.evaluer && simulation.trace.ordonnees.length) ui.courbes.evaluer();
      ui.emettre('resultat', {});
      signalerPointsPerdus(r.resultat);
    } else if (r.annule) ui.message('Calcul arrêté.');
    else if (!r.ok) calcul.montrerErreurs(r.erreurs, r.technique);
    if (!r.ok && !(o && o.direct)) ui.etapes.aller('reactions');
    return { ok: r.ok, annule: r.annule, erreurs: r.erreurs };
  };

  document.addEventListener('keydown', function (ev) {
    if (!enCours) return;
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); calcul.arreter(); }
    else if (enCours.voile && ev.key === 'Tab') ev.preventDefault();      // un seul bouton dans le voile
  }, true);
})(typeof globalThis !== 'undefined' ? globalThis : self);
