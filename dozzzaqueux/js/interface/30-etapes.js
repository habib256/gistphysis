/*
 * Dozzzaqueux web — interface, partie 30 : parcours des sept étapes, espèces présentes,
 * réactions et constantes, réglages du calcul.
 */
(function (racine) {
  'use strict';
  var ui = racine.Dozzz.ui, el = ui.el;
  var etapes = ui.etapes = {}, ecrans = {}, verrou = false;

  // [titre long, nom court, texte du bouton « Suivant »]
  var NOMS = {
    becher: ['Bécher', 'Bécher', 'Suivant'], burette: ['Burette', 'Burette', 'Suivant'],
    especes: ['Espèces présentes', 'Espèces', 'Suivant'], reactions: ['Réactions et constantes', 'Réactions', 'Calculer'],
    resultats: ['Résultats', 'Résultats', 'Choisir les courbes'], courbes: ['Choix des courbes', 'Courbes', 'Tracer'],
    graphique: ['Graphique', 'Graphique', '']
  };
  function rang(id) { return ui.ETAPES.indexOf(id); }
  etapes.nom = function (id) { return NOMS[id][1]; };

  /** def : { titre, monter(conteneur), afficher(), masquer(), valider(o), verifier(), secondaire: { texte, fn }, suivant }.
   *  verifier (facultatif) : contrôle immédiat des champs de l'écran affiché avant d'avancer. */
  etapes.enregistrer = function (id, def) { ecrans[id] = { def: def, conteneur: null }; };

  /* -------------------------------------------------------- Affichage */

  function etatDe(i) {
    var e = ui.etat;
    if (i === rang(e.etape)) return i > e.etapeMax ? 'refaire' : 'cours';
    if (i < e.etapeMax || (i === e.etapeMax && e.etapeMax === 6)) return 'fait';
    if (i <= e.etapeMax) return 'ouverte';
    return i <= e.etapeAtteinte ? 'refaire' : 'fermee';
  }
  var ETATS = { cours: 'en cours', fait: 'fait', ouverte: 'à faire', refaire: 'à refaire', fermee: 'pas encore' };

  function toucher(id) {
    var i = rang(id), e = ui.etat;
    if (etatDe(i) === 'fermee') {
      ui.message('Terminez d’abord l’étape « ' + NOMS[ui.ETAPES[Math.min(i - 1, e.etapeMax)]][1] + ' ».');
      return;
    }
    etapes.aller(id);
  }
  function onglet(id, i) {
    var etat = etatDe(i), actif = id === ui.etat.etape;
    return el('button', { role: 'tab', id: 'onglet-' + id, classe: 'onglet ' + etat, 'aria-selected': String(actif), 'aria-controls': 'panneau',
      tabindex: actif ? '0' : '-1', 'aria-disabled': etat === 'fermee' ? 'true' : null, title: NOMS[id][0], on: { click: function () { toucher(id); } } }, [
      el('span', { classe: 'numero', 'aria-hidden': 'true' }, etat === 'fait' ? ui.icone('valider') : (etat === 'refaire' ? '!' : String(i + 1))),
      el('span', { classe: 'noms' }, [el('span', { classe: 'long', texte: NOMS[id][0] }), el('span', { classe: 'court', 'aria-hidden': 'true', texte: NOMS[id][1] }),
        el('small', { classe: etat === 'refaire' ? '' : 'lu', texte: ETATS[etat] })])
    ]);
  }
  function listeCompacte() {
    var boite;
    boite = ui.dialogue({ titre: 'Étapes du dosage', boutons: [{ texte: 'Fermer', annuler: true }], corps: el('div', { classe: 'liste-choix' },
      ui.ETAPES.map(function (id, i) {
        var etat = etatDe(i);
        return el('button', { classe: 'bouton choix-etape ' + etat, 'aria-disabled': etat === 'fermee' ? 'true' : null, 'aria-current': id === ui.etat.etape ? 'step' : null,
          on: { click: function () { boite.fermer(); toucher(id); } } }, [el('span', { texte: (i + 1) + '. ' + NOMS[id][0] }), el('small', { texte: ETATS[etat] })]);
      })) });
  }
  function clavierOnglets(ev) {
    var l = Array.prototype.slice.call(document.querySelectorAll('#etapes [role=tab]')), i = l.indexOf(document.activeElement);
    var pas = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
    if (!pas || i < 0) return;
    ev.preventDefault();
    var cible = l[(i + pas + l.length) % l.length];
    l.forEach(function (o) { o.tabIndex = o === cible ? 0 : -1; });
    cible.focus();
  }
  function dessinerOnglets() {
    var nav = document.getElementById('etapes'), i = rang(ui.etat.etape), focus = nav.contains(document.activeElement) && document.activeElement.id;
    ui.vider(nav);
    nav.appendChild(el('div', { classe: 'onglets', role: 'tablist', 'aria-label': 'Étapes', on: { keydown: clavierOnglets } }, ui.ETAPES.map(onglet)));
    nav.appendChild(el('button', { id: 'etapes-compactes', classe: 'bouton', 'aria-haspopup': 'dialog', on: { click: listeCompacte } },
      [el('span', { texte: (i + 1) + '/7 ' + NOMS[ui.etat.etape][1] }), ui.icone('bas')]));
    if (focus && document.getElementById(focus)) document.getElementById(focus).focus();
    ajusterOnglets();
  }
  /** Onglets trop étroits pour leurs noms (texte agrandi) : on passe au bouton unique, comme sur un téléphone. */
  function ajusterOnglets() {
    var app = document.getElementById('app'), l = Array.prototype.slice.call(document.querySelectorAll('#etapes .onglet')), actif = document.activeElement;
    function coupe(e) { return e.clientWidth > 1 && e.scrollWidth > e.clientWidth + 1; }
    app.classList.remove('serrees');
    if (!l.length || !l[0].getClientRects().length) return;
    if (!l.some(function (o) { return coupe(o) || Array.prototype.some.call(o.querySelectorAll('.noms, .noms > span'), coupe); })) return;
    app.classList.add('serrees');
    if (l.indexOf(actif) >= 0) document.getElementById('etapes-compactes').focus();
  }
  ui.sur('taille', ajusterOnglets);

  function dessinerPied() {
    var pied = document.getElementById('pied'), id = ui.etat.etape, i = rang(id), def = (ecrans[id] || {}).def || {};
    var suivant = NOMS[id][2], perime = i > ui.etat.etapeMax, focus = pied.contains(document.activeElement) && document.activeElement.className;
    ui.vider(pied);
    ui.ajouter(pied, [
      ui.bouton('Retour', function () { if (i > 0) etapes.aller(ui.ETAPES[i - 1]); }, { icone: 'gauche', disabled: i === 0, classe: 'retour' }),
      el('span', { classe: 'etat-pied', texte: 'Étape ' + (i + 1) + ' sur 7' }),
      def.secondaire && !perime && ui.bouton(def.secondaire.texte, def.secondaire.fn, { classe: 'secondaire' }),
      suivant && !perime && ui.bouton(suivant, function () { etapes.aller(ui.ETAPES[i + 1]); }, { classe: 'principal suivant' })
    ]);
    var b = focus && pied.querySelector('.' + focus.split(' ').pop());
    if (b && !b.disabled) b.focus();
    var saut = document.getElementById('evitement'), cible = pied.querySelector('.principal') || pied.querySelector('.bouton:not(:disabled)');
    saut.hidden = !cible;
    if (cible) saut.textContent = ui.typo('Aller au bouton « ' + cible.textContent + ' »');
  }
  function dessinerTitre() {
    var e = ui.etat, t = e.simulation.presentation.titre || (e.fichier.nom || '').replace(/\.doz$/i, '');
    if (e.fichier.exemple) t = ui.fichiers.titreExemple(e.fichier.exemple) + (e.modifie ? ' (modifié)' : '');
    document.getElementById('titre-simulation').textContent = e.accueil ? 'Dozzzaqueux' : ui.typo(t || 'Nouveau dosage');
  }
  /** Remet onglets, pied et titre en accord avec l'état. */
  etapes.rafraichir = function () {
    dessinerTitre();
    if (ui.etat.accueil) return;
    dessinerOnglets(); dessinerPied(); montrerPerime();
  };

  /* « Le dosage a changé » à la place d'un écran dont les données sont périmées */
  function sectionPerime() {
    var s = document.getElementById('perime');
    if (s) return s;
    s = el('section', { id: 'perime', classe: 'ecran centre', hidden: true }, [ui.icone('alerte'), el('h2', { texte: 'Le dosage a changé.' }),
      el('p', { texte: 'Recalculez pour mettre cette étape à jour. Vos choix (espèces cochées, constantes, courbes) sont conservés.' }),
      ui.bouton('Recalculer', function () { etapes.aller(ui.etat.etape); }, { classe: 'principal' })]);
    document.getElementById('panneau').appendChild(s);
    return s;
  }
  function montrerPerime() {
    var id = ui.etat.etape, x = ecrans[id], perime = rang(id) > ui.etat.etapeMax, s = sectionPerime(), avant = !s.hidden;
    s.hidden = !perime;
    if (x && x.conteneur) x.conteneur.hidden = perime;
    if (avant && !perime && x && x.def.afficher) x.def.afficher();
  }

  function conteneurDe(id) {
    var x = ecrans[id] || (ecrans[id] = { def: { monter: function (c) { c.appendChild(el('p', { classe: 'vide', texte: 'Écran en construction' })); } } });
    if (x.conteneur) return x;
    x.conteneur = el('section', { id: 'etape-' + id, classe: 'ecran', role: 'tabpanel', 'aria-labelledby': 'onglet-' + id });
    document.getElementById('panneau').appendChild(x.conteneur);
    if (x.def.monter) x.def.monter(x.conteneur);
    return x;
  }
  function afficher(id) {
    var e = ui.etat, de = e.etape, panneau = document.getElementById('panneau'), quitte = ecrans[de];
    if (!e.accueil && de !== id && quitte && quitte.conteneur && quitte.def.masquer) quitte.def.masquer();
    e.accueil = false; e.etape = id;
    var app = document.getElementById('app');
    app.classList.remove('accueil'); app.setAttribute('data-etape', id);
    Array.prototype.forEach.call(panneau.children, function (c) { c.hidden = true; });
    var x = conteneurDe(id);
    x.conteneur.hidden = false;
    etapes.rafraichir();
    if (rang(id) <= e.etapeMax && x.def.afficher) x.def.afficher();
    panneau.scrollTop = 0;
    panneau.classList.add('sans-contour');                 // focus donné par le programme : pas de cadre bleu
    panneau.focus({ preventScroll: true });
    panneau.addEventListener('blur', function () { panneau.classList.remove('sans-contour'); }, { once: true });
    ui.emettre('etape', { de: de, vers: id });
  }

  /* ---------------------------------------------------------- Parcours */

  async function valider(id, o) {
    var def = (ecrans[id] || {}).def;
    if (!def || !def.valider) return true;
    try { return (await def.valider(o)) !== false; } catch (e) {
      console.error(e);
      ui.message('L’étape « ' + NOMS[id][1] + ' » n’a pas pu être validée : ' + e.message, { type: 'erreur' });
      return false;
    }
  }
  function courbeParDefaut() {
    if (ui.etat.simulation.trace.ordonnees.length || !ui.courbes || !ui.courbes.parDefaut) return;
    ui.courbes.parDefaut(ui.etat.simulation);
  }
  async function traverser(cible, o) {
    var e = ui.etat, courante = rang(e.etape), def = (ecrans[e.etape] || {}).def;
    if (!e.accueil && cible > courante && def && def.verifier && !def.verifier()) return false;
    for (var i = e.etapeMax; i < cible; i++) {
      if (ui.ETAPES[i] === 'courbes') courbeParDefaut();
      if (!(await valider(ui.ETAPES[i], o))) {
        if (e.accueil || e.etape !== ui.ETAPES[i]) afficher(ui.ETAPES[i]); else etapes.rafraichir();
        return false;
      }
      e.etapeMax = Math.max(e.etapeMax, i + 1);
      e.etapeAtteinte = Math.max(e.etapeAtteinte, e.etapeMax);
    }
    afficher(ui.ETAPES[cible]);
    return true;
  }
  /** Attend la fin d'un parcours ou d'un calcul en cours, après l'avoir arrêté. */
  etapes.liberer = async function () {
    ui.calcul.arreter();
    while (verrou || ui.calcul.enCours()) await new Promise(function (r) { setTimeout(r, 10); });
  };
  /** Recule librement ; avance en validant chaque étape traversée. o.silencieux : sans boîte (exemple, film). */
  etapes.aller = async function (id, o) {
    if (verrou || ui.calcul.enCours()) return false;
    verrou = true;
    try { return await traverser(rang(id), o || {}); } finally { verrou = false; }
  };

  ui.sur('change', function () { etapes.rafraichir(); });
  ui.sur('simulation', function () { etapes.rafraichir(); });

  /* -------------------------------------------------- Espèces présentes */

  etapes.enregistrer('becher', ui.especes.ecran('becher'));
  etapes.enregistrer('burette', ui.especes.ecran('burette'));

  /** Compare deux identifiants sans tenir compte des espaces : d'anciens fichiers écrivent « MnCl2 (aq) ». */
  function cle(id) { return id.replace(/\s/g, ''); }
  function estRetenue(id) {
    var v = ui.etat.simulation.validation;
    return !Object.keys(v).some(function (k) { return v[k] === false && cle(k) === cle(id); });
  }
  function retenir(liste, oui) {
    ui.modifier('validation', function (sim) {
      liste.forEach(function (e) {
        Object.keys(sim.validation).forEach(function (k) { if (k !== e.id && cle(k) === cle(e.id)) delete sim.validation[k]; });
        sim.validation[e.id] = oui;
      });
    });
  }
  (function () {
    var zone, filtre, champ;
    function ligne(e) {
      var nom = ui.especes.nom(e.id), fiche = ui.moteur.espece(e.id);
      var contenu = el('span', { classe: 'texte-case' }, [ui.formule(e.id), el('small', null, nom || (ui.estFormule(e.id) ? '' : ['formule : ', ui.formule(ui.especes.formuleDe(fiche))])),
        e.obligatoire && el('small', { classe: 'marque', texte: 'toujours présente' })]);
      return el('li', null, ui.caseACocher(contenu, e.obligatoire || estRetenue(e.id), function (oui) { retenir([e], oui); }, { disabled: e.obligatoire, 'data-id': e.id }));
    }
    function groupe(titre, liste) {
      var q = ui.especes.serrer(champ.value);
      var vus = liste.filter(function (e) { return !q || [e.id, ui.especes.nom(e.id), e.formule || ''].some(function (t) { return ui.especes.serrer(t).indexOf(q) >= 0; }); });
      return el('section', { classe: 'colonne' }, [el('h3', { texte: titre + ' (' + liste.length + ')' }),
        vus.length ? el('ul', { classe: 'liste-cases' }, vus.map(ligne)) : el('p', { classe: 'vide', texte: liste.length ? 'Aucune espèce ne correspond au filtre.' : 'Aucun solide ne peut se former.' })]);
    }
    function dessiner() {
      var e = ui.etat.especes;
      if (!zone || !e) return;
      filtre.hidden = e.toutes.length <= 15;
      if (filtre.hidden) champ.value = '';
      ui.vider(zone);
      ui.ajouter(zone, [groupe('En solution', e.toutes.filter(function (x) { return x.nature !== 'precipite'; })), groupe('Solides (précipités)', e.precipites)]);
    }
    function tout(oui) {
      retenir(ui.etat.especes.toutes.filter(function (e) { return !e.obligatoire; }), oui);
      dessiner();
    }
    etapes.enregistrer('especes', {
      titre: NOMS.especes[0],
      monter: function (c) {
        var id = ui.identifiant('filtre');
        champ = el('input', { type: 'search', id: id, autocomplete: 'off', on: { input: dessiner } });
        filtre = el('div', { classe: 'champ' }, [el('label', { 'for': id, texte: 'Filtrer la liste' }), champ]);
        zone = el('div', { classe: 'deux-colonnes simples' });
        ui.ajouter(c, [el('h2', { texte: 'Espèces présentes à l’équilibre' }),
          el('p', { texte: 'Voici les espèces que la base permet de former à partir de vos solutions.' }),
          el('details', null, [el('summary', { texte: 'Faut-il en décocher ?' }),
            el('p', { texte: 'Décochez une espèce si sa formation est trop lente pour être observée. Le calcul suppose que toutes les réactions possibles ont le temps de se faire.' })]),
          el('div', { classe: 'boutons' }, [ui.bouton('Tout cocher', function () { tout(true); }), ui.bouton('Tout décocher', function () { tout(false); })]), filtre, zone]);
      },
      afficher: dessiner,
      valider: function (o) { return preparerReactions(o); }
    });
  })();

  /* --------------------------------------------- Réactions et constantes */

  function normaliser(equation) {
    return equation.split(' = ').map(function (c) { return c.trim().split(' + ').sort().join(' + '); }).join(' = ');
  }
  /** Constantes à garder : celles du fichier ouvert, puis celles changées pendant la session. */
  function constantesVoulues() {
    var c = ui.etat.constantesModifiees;
    return Object.keys(c).map(function (k) { return { equation: k, logK: c[k] }; });
  }
  function preparerReactions(o) {
    var e = ui.etat, sim = e.simulation, essai = sim;
    if (!(o && o.silencieux)) { essai = Object.assign({}, sim, { reactions: constantesVoulues() }); }
    e.reactions = ui.moteur.reactions(essai);
    if (o && o.silencieux) {
      var reprise = Object.keys(e.constantesModifiees).length > 0;
      e.reactions.forEach(function (r) {
        if (!r.modifiee) return;
        if (!reprise) e.constantesFichier[r.equation] = r.logK;
        e.constantesModifiees[r.equation] = r.logK;
      });
      if (sim.reactions.length) return true;                       // le fichier ouvert reste tel quel
    }
    sim.reactions = e.reactions.map(function (r) { return { equation: r.equation, logK: r.logK }; });
    return true;
  }
  function changerConstante(r, logK) {
    ui.modifier('constantes', function (sim, e) {
      Object.keys(e.constantesModifiees).forEach(function (k) { if (normaliser(k) === normaliser(r.equation)) delete e.constantesModifiees[k]; });
      if (logK !== null) e.constantesModifiees[r.equation] = logK;
      r.logK = logK === null ? r.logKDefaut : logK;
      r.modifiee = r.logK !== r.logKDefaut;
      sim.reactions = e.reactions.map(function (x) { return { equation: x.equation, logK: x.logK }; });
    });
  }
  /** « 2 H[+] + CO3[2-] = … » en formules lisibles. */
  ui.equation = function (texte) {
    var f = document.createDocumentFragment();
    texte.split(' = ').forEach(function (cote, i) {
      if (i) f.appendChild(document.createTextNode(' = '));
      cote.split(' + ').forEach(function (terme, j) {
        var m = /^(\d+(?:\.\d+)?) (.+)$/.exec(terme.trim());
        ui.ajouter(f, [j ? ' + ' : '', m ? m[1].replace('.', ',') + ' ' : '', ui.formule(m ? m[2] : terme.trim())]);
      });
    });
    return f;
  };
  (function () {
    var zone;
    function boiteConstante(r) {
      var champ = ui.champNombre({ etiquette: 'log K', valeur: r.logK, libre: true });
      ui.dialogue({ titre: 'Modifier la constante', corps: [el('p', { classe: 'equation' }, ui.equation(r.equation)), champ.element,
        el('p', { classe: 'note', texte: 'Valeur de la base : ' + ui.nombreSaisie(r.logKDefaut) + ', à 25 °C.' })],
      boutons: [{ texte: 'Annuler', annuler: true }, { texte: 'Valider', principal: true, action: function () {
        var x = champ.lire();
        if (isNaN(x)) return false;
        if (x !== r.logK) { changerConstante(r, x === r.logKDefaut ? null : x); dessiner(); }
      } }] });
    }
    function ligne(r) {
      return el('tr', null, [el('td', { classe: 'equation' }, ui.equation(r.equation)),
        el('td', { classe: 'logk' }, [el('span', { texte: ui.nombreSaisie(r.logK).replace('-', '−') }), r.modifiee && el('small', { classe: 'marque', texte: ui.etat.constantesFichier[r.equation] === r.logK ? 'du fichier' : 'modifiée' })]),
        el('td', { classe: 'actions' }, [ui.bouton('Modifier', function () { boiteConstante(r); }),
          r.modifiee && ui.bouton('Rétablir', function () { changerConstante(r, null); dessiner(); }, { title: 'Valeur de la base : ' + ui.nombreSaisie(r.logKDefaut) })])]);
    }
    function dessiner() {
      var l = ui.etat.reactions;
      if (!zone || !l) return;
      ui.vider(zone);
      if (!l.length) { zone.appendChild(el('p', { classe: 'vide', texte: 'Aucune réaction possible : les espèces se mélangent sans réagir.' })); return; }
      var n = l.filter(function (r) { return r.modifiee; }).length;
      ui.ajouter(zone, [n > 0 && el('p', { classe: 'note', texte: (n === 1 ? 'Une constante diffère' : n + ' constantes diffèrent') + ' de la base : valeur changée par vous ou lue dans le fichier.' }),
        el('table', { classe: 'reactions' }, [el('thead', null, el('tr', null, ['Réaction', 'log K', 'Action'].map(function (t) { return el('th', { scope: 'col', texte: t }); }))),
          el('tbody', null, l.map(ligne))])]);
    }
    etapes.enregistrer('reactions', {
      titre: NOMS.reactions[0],
      monter: function (c) {
        zone = el('div');
        ui.ajouter(c, [el('h2', { texte: 'Réactions et constantes' }),
          el('p', { texte: 'Ces réactions suffisent à décrire l’équilibre entre les espèces retenues. Ce ne sont pas toujours les plus habituelles : toute autre réaction s’obtient en les combinant.' }), zone]);
      },
      afficher: dessiner,
      valider: async function () {
        var p = ui.moteur.preparerDosage(ui.etat.simulation);
        if (!p.ok) { ui.calcul.montrerErreurs(p.erreurs); return false; }
        return (await ui.calcul.lancer({ direct: true })).ok;
      }
    });
  })();

  /* ------------------------------------------------------------ Réglages */

  function avertirRedox() {
    ui.dialogue({ titre: 'Réactions rédox autorisées', corps: [
      el('p', { texte: 'Beaucoup de réactions rédox possibles en théorie sont trop lentes pour se produire. Vérifiez les espèces présentes.' }),
      ui.caseACocher('Ne plus afficher', false, function (oui) { ui.reglerPreference('avertirRedox', !oui); })] });
  }
  function appliquer(o, choix) {
    var redox = o.empecherRedox === choix.redox, change = redox, sim = ui.etat.simulation;
    var valeurs = { pasAdaptatif: choix.adaptatif, variationLogMax: choix.variation, limiteInferieurePas: choix.limite, nombrePoints: choix.points,
      debyeHuckel: choix.debye, calculDerivees: choix.derivees, diviseurDerivee: choix.diviseur };
    Object.keys(valeurs).forEach(function (k) { if (o[k] !== valeurs[k]) change = true; });
    if (choix.chiffresConstantes !== ui.reglages.chiffresConstantes) {
      ui.reglerPreference('chiffresConstantes', choix.chiffresConstantes);
      ui.modifier('validation', ui.appliquerChiffres);
    }
    if (change) ui.modifier(redox ? 'chimie' : 'calcul', function () { Object.assign(sim.options, valeurs, { empecherRedox: !choix.redox }); });
    if (redox && choix.redox && ui.reglages.avertirRedox) avertirRedox();
  }
  /** Boîte « Réglages » (§ 8.3). */
  etapes.reglages = function () {
    var o = ui.etat.simulation.options, r = ui.reglages;
    var c = { adaptatif: o.pasAdaptatif !== false, redox: !o.empecherRedox, debye: !!o.debyeHuckel, derivees: !!o.calculDerivees };
    var variation = ui.champNombre({ etiquette: 'Variation maximale du log', valeur: o.variationLogMax });
    var limite = ui.champNombre({ etiquette: 'Pas minimal', valeur: o.limiteInferieurePas, unite: 'mL' });
    var points = ui.champNombre({ etiquette: 'Nombre de points', valeur: o.nombrePoints, min: 2, max: 10000, entier: true });
    var diviseur = ui.champNombre({ etiquette: 'Diviseur du pas des dérivées', valeur: o.diviseurDerivee || 1000000, min: 10, max: 10000000, entier: true });
    var kC = ui.champNombre({ etiquette: 'Constantes', valeur: r.chiffresConstantes, min: 1, max: 15, entier: true });
    var kR = ui.champNombre({ etiquette: 'Résultats', valeur: r.chiffresResultats, min: 1, max: 15, entier: true });
    var pause = ui.champNombre({ etiquette: 'Pause du film', valeur: r.pauseFilm, min: 200, max: 5000, unite: 'ms' });
    var zoneA = el('div', { classe: 'filtres' }, [variation.element, limite.element]), zoneC = el('div', null, points.element);
    var separateur = r.separateur, virgule = r.virgule;
    function montrer() { zoneA.hidden = !c.adaptatif; zoneC.hidden = c.adaptatif; diviseur.element.hidden = !c.derivees; }
    montrer();
    var corps = [
      el('h3', { texte: 'Calcul' }),
      ui.radios('Points calculés', [{ valeur: 'a', texte: 'Pas adaptatif : plus serré là où la courbe varie vite' }, { valeur: 'c', texte: 'Pas constant' }], c.adaptatif ? 'a' : 'c',
        function (v) { c.adaptatif = v === 'a'; montrer(); }), zoneA, zoneC,
      ui.caseACocher('Autoriser les réactions d’oxydoréduction (rédox)', c.redox, function (v) { c.redox = v; }),
      ui.caseACocher('Tenir compte des activités (Debye et Hückel)', c.debye, function (v) { c.debye = v; }),
      ui.caseACocher('Calculer les dérivées', c.derivees, function (v) { c.derivees = v; montrer(); }), diviseur.element,
      el('h3', { texte: 'Chiffres significatifs' }), el('div', { classe: 'filtres' }, [kC.element, kR.element]),
      el('p', { classe: 'note', texte: 'Comme dans Dozzzaqueux 3.51, le nombre de chiffres des constantes agit aussi sur le calcul.' }),
      el('h3', { texte: 'Export des tableaux' }),
      el('div', { classe: 'filtres' }, [
        ui.radios('Séparateur', [{ valeur: ';', texte: 'Point-virgule' }, { valeur: ' ', texte: 'Espace' }], separateur, function (v) { separateur = v; }),
        ui.radios('Décimales', [{ valeur: 'v', texte: 'Virgule' }, { valeur: 'p', texte: 'Point' }], virgule ? 'v' : 'p', function (v) { virgule = v === 'v'; })]),
      el('h3', { texte: 'Film' }), pause.element];
    ui.dialogue({ titre: 'Réglages', large: true, corps: corps, boutons: [{ texte: 'Annuler', annuler: true }, { texte: 'Appliquer', principal: true, action: function () {
      var actifs = [kC, kR, pause].concat(c.adaptatif ? [variation, limite] : [points], c.derivees ? [diviseur] : []);
      var faux = actifs.filter(function (x) { return isNaN(x.lire()); })[0];
      if (faux) { faux.champ.focus(); return false; }
      function lu(champ, ancien) { return actifs.indexOf(champ) < 0 ? ancien : champ.valeur(); }
      c.variation = lu(variation, o.variationLogMax); c.limite = lu(limite, o.limiteInferieurePas); c.points = lu(points, o.nombrePoints);
      c.diviseur = lu(diviseur, o.diviseurDerivee); c.chiffresConstantes = kC.valeur();
      ui.reglerPreference('chiffresResultats', kR.valeur()); ui.reglerPreference('pauseFilm', pause.valeur());
      ui.reglerPreference('separateur', separateur); ui.reglerPreference('virgule', virgule);
      appliquer(o, c);
    } }] });
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
