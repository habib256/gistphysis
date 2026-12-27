/*
 * Dozzzaqueux web — interface, partie 10 : état, modifications, évènements.
 * Personne ne change ui.etat.simulation autrement que par ui.modifier ou ui.remplacer.
 */
(function (racine) {
  'use strict';
  var ui = racine.Dozzz.ui;
  ui.ETAPES = ['becher', 'burette', 'especes', 'reactions', 'resultats', 'courbes', 'graphique'];

  /* ------------------------------------------------ Réglages conservés */

  var DEFAUTS = { chiffresConstantes: 3, chiffresResultats: 3, separateur: ';', virgule: true, pauseFilm: 1000, avertirRedox: true };
  /** Préférences qui ne sont pas dans le .doz (§ 10.4, clé « reglages »). */
  ui.reglages = Object.assign({}, DEFAUTS, ui.stockage.lire('reglages'));
  ui.reglerPreference = function (cle, valeur) {
    ui.reglages[cle] = valeur;
    ui.stockage.ecrire('reglages', ui.reglages);
    ui.emettre('change', { portee: 'vue' });
  };

  /* --------------------------------------------------------------- État */

  /** Simulation vide : celle du moteur, avec les volumes de départ de l'interface (§ 7.1). */
  ui.simulationNeuve = function () {
    var s = ui.moteur.simulationVide();
    s.becher.volume = 20; s.burette.volume = 20;
    s.options.avertirRedox = ui.reglages.avertirRedox;
    ui.appliquerChiffres(s);
    return s;
  };
  /** Le nombre de chiffres des constantes agit sur le calcul, comme dans l'original (unit1.pas:7320) :
   *  il accompagne la simulation, sauf s'il a sa valeur habituelle (3). */
  ui.appliquerChiffres = function (simulation) {
    if (ui.reglages.chiffresConstantes === 3) delete simulation.options.chiffresConstantes;
    else simulation.options.chiffresConstantes = ui.reglages.chiffresConstantes;
  };
  ui.copier = function (x) { return JSON.parse(JSON.stringify(x)); };
  function vueNeuve() { return { reticule: null, zoom: null, indicateur: null, legende: { x: 1, y: 1 }, valeursVisibles: false }; }

  ui.etat = {
    simulation: ui.simulationNeuve(), etape: 'becher', etapeMax: 0,
    etapeAtteinte: 0,                 // la plus loin déjà atteinte : distingue « à refaire » de « pas encore »
    especes: null, reactions: null, resultat: null, valeurs: null,
    constantesModifiees: {}, constantesFichier: {}, vue: vueNeuve(),
    comparaisons: { faisceau: null, superposees: [], experience: null },
    fichier: { nom: '', exemple: '' }, titreAuto: '', modifie: false, accueil: true
  };

  /* --------------------------------------------------------- Évènements */

  var ecouteurs = {};
  ui.sur = function (evenement, fn) {
    (ecouteurs[evenement] = ecouteurs[evenement] || []).push(fn);
    return function () { ecouteurs[evenement] = ecouteurs[evenement].filter(function (f) { return f !== fn; }); };
  };
  ui.emettre = function (evenement, detail) {
    (ecouteurs[evenement] || []).slice().forEach(function (f) {
      try { f(detail || {}); } catch (e) { console.error(e); }      // un écran en défaut ne bloque pas les autres
    });
  };

  /* ------------------------------------------- Invalidation (§ 6.2) */

  // plafond : étape la plus avancée encore accessible ; efface : ce qui devient périmé
  var PORTEES = {
    becher: { plafond: 0, efface: ['especes', 'reactions', 'resultat'] },
    burette: { plafond: 1, efface: ['especes', 'reactions', 'resultat'] },
    chimie: { plafond: 1, efface: ['especes', 'reactions', 'resultat'] },
    validation: { plafond: 2, efface: ['reactions', 'resultat'] },
    constantes: { plafond: 3, efface: ['resultat'] },
    calcul: { plafond: 3, efface: ['resultat'] },
    trace: { plafond: 6, efface: [] }, presentation: { plafond: 6, efface: [] }, vue: { plafond: 6, efface: [] }
  };
  function invalider(portee, etat) {
    var p = PORTEES[portee];
    p.efface.forEach(function (k) { etat[k] = null; });
    if (p.efface.length || portee === 'trace') etat.valeurs = null;
    etat.etapeMax = Math.min(etat.etapeMax, p.plafond);
    if (p.efface.length && etat.comparaisons.faisceau) {
      etat.comparaisons.faisceau = null;
      ui.message('Le faisceau a été retiré, car le dosage a changé.');
    }
  }
  /** Après un réglage de calcul, refait le calcul si l'élève avait déjà des résultats. */
  function recalculer(avant) {
    ui.calcul.lancer().then(function (r) {
      if (!r.ok) return;
      ui.etat.etapeMax = Math.max(ui.etat.etapeMax, avant);
      ui.emettre('change', { portee: 'vue' });
    });
  }
  /** ui.modifier('becher', function (simulation, etat) { ... }) : seule voie de changement. */
  ui.modifier = function (portee, fn) {
    if (!PORTEES[portee]) throw new Error('Portée inconnue : ' + portee);
    var etat = ui.etat, avant = etat.etapeMax;
    fn(etat.simulation, etat);
    invalider(portee, etat);
    if (portee !== 'vue') etat.modifie = true;
    ui.emettre('change', { portee: portee });
    if (portee === 'calcul' && avant >= 4 && ui.calcul) recalculer(avant);
  };
  /** Remplace toute la simulation (fichier, exemple, nouvelle). o : { nom, exemple, constantesModifiees, vue }. */
  ui.remplacer = function (simulation, o) {
    var e = ui.etat, opt = o || {};
    ui.fermerMessage();                                    // un « Annuler » affiché visait l'ancien dosage
    e.simulation = simulation;
    e.titreAuto = '';                                      // dernier titre écrit par l'application, voir 20-especes.js
    ui.appliquerChiffres(simulation);
    Object.keys(simulation.conductivites || {}).forEach(function (id) { ui.moteur.definirConductivite(id, simulation.conductivites[id]); });
    e.especes = e.reactions = e.resultat = e.valeurs = null;
    e.etapeMax = e.etapeAtteinte = 0; e.etape = 'becher';
    e.constantesModifiees = opt.constantesModifiees || {};
    e.constantesFichier = {};         // valeurs lues dans un .doz et différentes de la base
    e.vue = Object.assign(vueNeuve(), opt.vue);
    e.fichier = { nom: opt.nom || '', exemple: opt.exemple || '' };
    if (ui.comparaisons && ui.comparaisons.vider) ui.comparaisons.vider();
    else e.comparaisons = { faisceau: null, superposees: [], experience: null };
    e.modifie = false;
    ui.emettre('simulation', {});
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
