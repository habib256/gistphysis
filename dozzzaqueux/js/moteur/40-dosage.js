/* Dozzzaqueux web — préparation et calcul complet d'un dosage.
 * Portage de unit1.pas (BitBtn2Click 7021, BitBtn3Click 7448) et de la recherche des précipités
 * présents (gibbs.pas:1491-1990). Volumes en L, quantités en mol, concentrations en mol/L.
 */
(function (racine) {
  'use strict';
  var Dozzz = racine.Dozzz;
  var C = Dozzz.CONSTANTES, LN10 = Math.LN10;
  var TOLERANCE_SATURATION = 1e-9;     // sur log(produit ionique / Ks)
  var ENUMERATION_MAX = 12;            // au-delà, 2^n essais seraient trop longs
  var ESSAIS_SOLIDES = 400;            // ensembles de solides essayés par la recherche guidée
  var ECHECS_ENUMERATION = 4;          // essais sans convergence avant de renoncer à un volume
  var CONCENTRATION_REALISTE = 20;     // mol/L ; au-delà, avertissement
  var ECHECS_INITIAUX = 5;             // volumes sans solution, dès le départ, avant d'arrêter

  // -------------------------------------------------------------- préparation

  function erreursDeSaisie(simulation) {
    var erreurs = [];
    function fini(x) { var v = Dozzz.lireNombre(x); return isFinite(v) ? v : NaN; }
    [['bécher', simulation.becher], ['burette', simulation.burette]].forEach(function (s) {
      if (!s[1] || !(fini(s[1].volume) > 0)) erreurs.push('Le volume (' + s[0] + ') doit être strictement positif.');
      ((s[1] && s[1].especes) || []).forEach(function (r) {
        if (!Dozzz.espece(r.id)) erreurs.push('Espèce inconnue de la base (' + s[0] + ') : ' + r.id + '.');
        if (!(fini(r.concentration) >= 0)) erreurs.push('Concentration incorrecte (' + s[0] + ') : ' + r.id + '.');
      });
    });
    return erreurs;
  }

  function avertissementsDeSaisie(simulation) {
    var liste = [], o = simulation.options || {};
    [['du bécher', simulation.becher], ['de la burette', simulation.burette]].forEach(function (s) {
      if (!Dozzz.electroneutralite(s[1].especes).neutre) liste.push('La solution ' + s[0] + ' n’est pas électriquement neutre.');
      (s[1].especes || []).forEach(function (r) {
        if (Dozzz.lireNombre(r.concentration) > CONCENTRATION_REALISTE) {
          liste.push('Concentration irréaliste dans la solution ' + s[0] + ' : ' + r.id + ', plus de ' + CONCENTRATION_REALISTE + ' mol/L. Le modèle des solutions aqueuses ne s’applique plus.');
        }
      });
    });
    if (o.empecherRedox === false && o.avertirRedox !== false) {
      liste.push('Réactions rédox autorisées : elles sont supposées à l’équilibre, alors que beaucoup sont lentes ou bloquées en réalité.');
    }
    return liste;
  }

  /** Atomes rencontrés, dans l'ordre des espèces, et matrice [atome][espèce] (unit1.pas:7084-7291). */
  function matriceDes(especes) {
    var atomes = [], matrice = [];
    especes.forEach(function (e, i) {
      e.atomes.forEach(function (a) {
        var l = atomes.indexOf(a.z);
        if (l < 0) { l = atomes.push(a.z) - 1; matrice.push(new Array(especes.length).fill(0)); }
        matrice[l][i] = a.n;
      });
    });
    return { atomes: atomes, matrice: matrice };
  }

  /** Équation indépendante de l'ordre des espèces, pour retrouver une constante enregistrée. */
  function normaliser(equation) {
    return String(equation).split(' = ').map(function (cote) { return cote.trim().split(' + ').sort().join(' + '); }).join(' = ');
  }

  /** Réactions avec leurs constantes : valeur de la base arrondie à 3 chiffres comme dans la grille
   *  de l'original (unit1.pas:7320), ou valeur de simulation.reactions (7316). */
  function reactionsAvecConstantes(prep, simulation) {
    var o = simulation.options || {}, chiffres = o.chiffresConstantes || 3, modifiees = {};
    (simulation.reactions || []).forEach(function (r) { modifiees[normaliser(r.equation)] = r; });
    var noms = prep.especes.map(function (e) { return e.id; });
    var liste = prep.stoechiometrie.reactions.map(function (coefs) {
      var base = Dozzz.logKReaction(coefs, prep.gBase), defaut = Dozzz.arrondirSignificatif(base, chiffres);
      var equation = Dozzz.ecrireReaction(coefs, noms, prep.stoechiometrie.ordre), cle = normaliser(equation);
      var voulu = modifiees[cle] ? Dozzz.lireNombre(modifiees[cle].logK) : defaut;
      if (!isFinite(voulu)) prep.erreurs.push('Constante illisible pour la réaction ' + equation + '.');
      delete modifiees[cle];
      return { equation: equation, logK: voulu, logKDefaut: defaut, logKBase: base, modifiee: voulu !== defaut, coefficients: coefs };
    });
    Object.keys(modifiees).forEach(function (k) {
      prep.avertissements.push('Constante ignorée, la réaction n’existe pas avec les espèces retenues : ' + modifiees[k].equation + '.');
    });
    return liste;
  }

  /** Tout ce qui ne dépend pas du volume versé (unit1.pas:7021-7546). */
  Dozzz.preparerDosage = function (simulation) {
    var prep = { ok: false, erreurs: erreursDeSaisie(simulation), avertissements: [], reactions: [] };
    if (prep.erreurs.length) return prep;
    prep.avertissements = avertissementsDeSaisie(simulation);
    var especes = prep.especes = Dozzz.especesRetenues(simulation), m = matriceDes(especes);
    prep.atomes = m.atomes; prep.matrice = m.matrice;
    prep.gBase = especes.map(function (e) { return e.potentielReduit; });
    prep.stoechiometrie = Dozzz.determinerReactions(prep.matrice, especes.length);
    prep.reactions = reactionsAvecConstantes(prep, simulation);
    prep.g = Dozzz.determinerPotentiels(prep.stoechiometrie.reactions, prep.reactions.map(function (r) { return r.logK; }), especes.length);
    if (!prep.erreurs.length && !prep.g) prep.erreurs.push('Les constantes de réaction ne peuvent pas être respectées avec assez de précision : le calcul est refusé.');
    classer(prep);
    prep.apports = apports(prep, simulation);
    prep.debye = !!(simulation.options && simulation.options.debyeHuckel);
    prep.contextes = {};
    prep.couplesRedox = couplesRedox(prep);
    prep.avertissements = prep.avertissements.concat(avertissementsRedox(prep, simulation), avertissementsConstantes(prep));
    prep.ok = prep.erreurs.length === 0;
    return prep;
  };

  /** Sépare solvant, solutés et précipités (unit1.pas:7494-7546) ; listes de rangs dans « especes ». */
  function classer(prep) {
    prep.solutes = []; prep.precipites = [];
    prep.especes.forEach(function (e, i) {
      if (e.id === Dozzz.SOLVANT) prep.solvant = i;
      else (e.famille === 'mineral' ? prep.precipites : prep.solutes).push(i);
    });
    prep.rangSolute = prep.especes.map(function (e, i) { return prep.solutes.indexOf(i); });
    function indice(id) { return prep.solutes.findIndex(function (i) { return prep.especes[i].id === id; }); }
    prep.indiceH = indice('H[+]');
    prep.indiceOH = indice('OH[-]');
  }

  /** Rédox empêché : l'original croit toute réaction rédox impossible sans O2 ni H2 dans la liste.
   *  Dire quand une réaction calculée échange quand même des électrons ; sinon, dire quand un oxydant
   *  et un réducteur usuels, saisis ensemble, ne réagiront pas. */
  function avertissementsRedox(prep, simulation) {
    if ((simulation.options || {}).empecherRedox === false) return [];
    var echanges = prep.reactions.filter(function (r) { return Dozzz.echangeElectrons(r.coefficients, prep.especes); });
    if (echanges.length) {
      return ['Réactions rédox empêchées, mais une réaction retenue échange des électrons et sera calculée : ' + echanges[0].equation +
        (echanges.length > 1 ? ' (et ' + (echanges.length - 1) + ' autre' + (echanges.length > 2 ? 's' : '') + ')' : '') + '. Décocher une de ses espèces pour l’éviter.'];
    }
    var saisies = simulation.becher.especes.concat(simulation.burette.especes)
      .filter(function (r) { return Dozzz.lireNombre(r.concentration) > 0; }).map(function (r) { return Dozzz.espece(r.id).id; });
    var paire = paireUsuelle(saisies);
    return paire ? ['Réactions rédox empêchées : ' + paire[0] + ' (oxydant) et ' + paire[1] + ' (réducteur) ne réagiront pas ensemble dans ce calcul. Pour un dosage rédox, autoriser les réactions rédox.'] : [];
  }

  // Oxydants et réducteurs usuels, chacun avec l'autre forme de son couple. Les cations métalliques
  // ne sont comparés qu'aux métaux : avec un ion, ils donnent surtout des précipités ou des complexes.
  var OXYDANTS = { 'MnO4[-]': 'Mn[2+]', 'Cr2O7[2-]': 'Cr[3+]', 'HCrO4[-]': 'Cr[3+]', 'H2O2(aq)': 'H2O', 'ClO[-]': 'Cl[-]', 'HClO(aq)': 'Cl[-]',
    'Br2(aq)': 'Br[-]', 'BrO3[-]': 'Br[-]', 'IO3[-]': 'I[-]', 'I3[-]': 'I[-]', 'Ce[4+]': 'Ce[3+]', 'S2O8[2-]': 'SO4[2-]', 'Fe[3+]': 'Fe[2+]' };
  var CATIONS = { 'Cu[2+]': 'Cu(s)', 'Ag[+]': 'Ag(s)', 'Pb[2+]': 'Pb(s)', 'Ni[2+]': 'Ni(s)', 'Fe[2+]': 'Fe(s)', 'Sn[2+]': 'Sn(s)', 'Zn[2+]': 'Zn(s)' };
  var REDUCTEURS = { 'Fe[2+]': 'Fe[3+]', 'Sn[2+]': 'Sn[4+]', 'S2O3[2-]': 'S4O6[2-]', 'SO3[2-]': 'SO4[2-]', 'HSO3[-]': 'SO4[2-]', 'H2SO3(aq)': 'SO4[2-]',
    'H2S(aq)': 'SO4[2-]', 'HS[-]': 'SO4[2-]', 'S[2-]': 'SO4[2-]', 'I[-]': 'I3[-]', 'Oxalate[2-]': 'CO2(aq)', 'H-Oxalate[-]': 'CO2(aq)', 'H2O2(aq)': 'O2(aq)' };
  var METAUX = { 'Zn(s)': 'Zn[2+]', 'Fe(s)': 'Fe[2+]', 'Cu(s)': 'Cu[2+]', 'Mg(s)': 'Mg[2+]', 'Al(s)': 'Al[3+]', 'Pb(s)': 'Pb[2+]', 'Ni(s)': 'Ni[2+]', 'Sn(s)': 'Sn[2+]', 'Ag(s)': 'Ag[+]' };
  var ECART_E0 = 0.1;                  // V ; écart minimal des E° pour annoncer une réaction

  /** [oxydant, réducteur] parmi les espèces saisies, d'après les E° de la base ; null sinon. */
  function paireUsuelle(ids) {
    function e0(id, autre) {
      var a = Dozzz.espece(id), b = Dozzz.espece(autre), d = a && b ? demiReaction(a, b) : null;
      return d ? d.e0 : NaN;
    }
    function potentiels(table) { return ids.filter(function (id) { return table[id]; }).map(function (id) { return { id: id, e0: e0(id, table[id]) }; }); }
    var metaux = potentiels(METAUX), usuels = potentiels(OXYDANTS), choix = null;
    var contreMetaux = usuels.concat(potentiels(CATIONS), ids.indexOf('H[+]') >= 0 ? [{ id: 'H[+]', e0: 0 }] : []);
    function chercher(oxydants, reducteurs) {
      oxydants.forEach(function (o) {
        reducteurs.forEach(function (r) { if (!choix && o.id !== r.id && o.e0 - r.e0 > ECART_E0) choix = [o.id, r.id]; });
      });
    }
    chercher(usuels, potentiels(REDUCTEURS));
    chercher(contreMetaux, metaux);
    return choix;
  }

  /** Espèces de constante inconnue (0 dans la base) qui servent à un potentiel. */
  function avertissementsConstantes(prep) {
    var ids = [];
    prep.couplesRedox.forEach(function (c) {
      [c.espece1, c.espece2].forEach(function (id) { if (Dozzz.espece(id).constanteInconnue && ids.indexOf(id) < 0) ids.push(id); });
    });
    return ids.length ? ['Constante de formation non renseignée dans la base (comptée log K = 0) : ' + ids.join(', ') + '. Les potentiels rédox de ces espèces ne sont pas fiables.'] : [];
  }

  /** Concentrations apportées par le bécher et la burette, par espèce retenue. */
  function apports(prep, simulation) {
    function concentrations(solution) {
      var c = new Float64Array(prep.especes.length);
      (solution.especes || []).forEach(function (r) {
        var i = prep.especes.indexOf(Dozzz.espece(r.id));
        if (i >= 0) c[i] += Dozzz.lireNombre(r.concentration);
      });
      return c;
    }
    return {
      volumeBecher: Dozzz.lireNombre(simulation.becher.volume) / 1000,
      becher: concentrations(simulation.becher), burette: concentrations(simulation.burette)
    };
  }

  /** Réactions indépendantes et constantes, sans lancer le calcul. */
  Dozzz.reactions = function (simulation) { return Dozzz.preparerDosage(simulation).reactions; };

  // ------------------------------------------------------------ couples rédox

  /** Éléments autres que H, O et la charge ; deux espèces d'un même couple ont les mêmes. */
  function elementsPropres(e) {
    return e.atomes.filter(function (a) { return a.z !== 1 && a.z !== 8 && a.z !== Dozzz.CHARGE; });
  }

  function pgcd(a, b) { return b < 1e-9 ? a : pgcd(b, a % b); }

  /** Quantités p et q telles que p a et q b contiennent les mêmes atomes propres ; null sinon. */
  function proportions(a, b) {
    var pa = elementsPropres(a), pb = elementsPropres(b);
    if (a.id === 'H2O2(aq)' && !pb.length) return { p: 1, q: 1 };     // H2O2 et H2O, ou O2
    if (!pa.length || pa.length !== pb.length) return null;
    var p = pb[0].n, q = pa[0].n, d = pgcd(Math.max(p, q), Math.min(p, q));
    var memes = pa.every(function (x, i) { return x.z === pb[i].z && Math.abs(p * x.n - q * pb[i].n) < 1e-9; });
    return memes ? { p: p / d, q: q / d } : null;
  }

  /** Demi-réaction p a = q b, bilans de O, H et charge faits à la main : avec O2 pour la constante,
   *  avec des électrons pour la formule de Nernst. null si aucun électron n'est échangé. */
  function demiReaction(a, b) {
    var r = proportions(a, b);
    if (!r) return null;
    function ecart(z) { return r.p * Dozzz.nombreAtomes(a.atomes, z) - r.q * Dozzz.nombreAtomes(b.atomes, z); }
    var h = ecart(Dozzz.CHARGE), eau = (ecart(1) - h) / 2, o2 = (ecart(8) - eau) / 2;
    var electrons = -4 * o2;                 // O2 = 2 H2O - 4 H+ - 4 e-
    if (Math.abs(o2) < 1e-9) return null;
    function g(id) { return Dozzz.espece(id).potentielReduit; }
    var logK = r.p * a.potentielReduit - r.q * b.potentielReduit - eau * g(Dozzz.SOLVANT) - o2 * g('O2(aq)') - h * g('H[+]');
    return { p: r.p, q: r.q, hplus: h + electrons, electrons: electrons, e0: C.E0_O2_H2O + C.PENTE_NERNST * logK / 4 / o2 };
  }

  function membre(prep, i) {
    var solide = prep.especes[i].famille === 'mineral';
    return { genre: solide ? 'precipite' : 'solute', indice: solide ? prep.precipites.indexOf(i) : prep.rangSolute[i] };
  }

  /** Couple entre les espèces de rangs i et j, ou null ; le réducteur est toujours espece1. */
  function couple(prep, i, j) {
    var d = demiReaction(prep.especes[i], prep.especes[j]);
    if (!d) return null;
    var direct = d.electrons > 0, red = direct ? i : j, ox = direct ? j : i, m1 = membre(prep, red), m2 = membre(prep, ox);
    return {
      espece1: prep.especes[red].id, genre1: m1.genre, indice1: m1.indice, coef1: -(direct ? d.p : d.q),
      espece2: prep.especes[ox].id, genre2: m2.genre, indice2: m2.indice, coef2: direct ? d.q : d.p,
      coefHplus: (direct ? d.hplus : -d.hplus) || 0, coefElectrons: Math.abs(d.electrons), e0: d.e0
    };
  }

  /** Couples rédox entre espèces retenues, dans l'ordre de l'original (unit1.pas:7336-7442) :
   *  E = e0 + PENTE_NERNST / coefElectrons * (coef1 log a1 + coef2 log a2 + coefHplus log aH).
   *  Comme dans l'original, e0 vient de la base et ignore les log K modifiés à la main. */
  function couplesRedox(prep) {
    var couples = [], propres = prep.especes.map(function (e) {
      return elementsPropres(e).map(function (a) { return a.z; }).join(',');
    });
    for (var i = 0; i < propres.length; i++) {
      for (var j = i + 1; j < propres.length; j++) {
        if (propres[i] === '' || propres[i] !== propres[j]) continue;
        var c = couple(prep, i, j);
        if (c) couples.push(c);
      }
    }
    return couples;
  }

  // -------------------------------------------- systèmes utiles à un volume donné

  /** Sous-matrice sans les lignes nulles. */
  function sousMatrice(prep, colonnes) {
    return prep.matrice.map(function (l) { return colonnes.map(function (c) { return l[c]; }); })
      .filter(function (l) { return l.some(function (x) { return x !== 0; }); });
  }

  /** Réaction de formation d'un solide à partir de l'eau et des solutés présents ; null s'il ne
   *  peut pas se former : { coefs (par soluté, négatifs = consommés), solvant, logK } pour 1 mol. */
  function formation(prep, actifs, p) {
    var colonnes = [prep.solvant].concat(actifs, [p]), dernier = colonnes.length - 1;
    var d = Dozzz.determinerReactions(sousMatrice(prep, colonnes), colonnes.length);
    var r = d.reactions.filter(function (x) { return x[dernier] !== 0; })[0];
    if (!r) return null;
    var k = r[dernier];
    return {
      solvant: r[0] / k, coefs: r.slice(1, dernier).map(function (x) { return x / k; }),
      logK: Dozzz.logKReaction(r, colonnes.map(function (c) { return prep.g[c]; })) / k
    };
  }

  /** Espèces en jeu selon les éléments absents (gibbs.pas:516-706) ; gardé en mémoire, car les
   *  éléments absents ne changent guère qu'au volume 0. */
  function* contexte(prep, absents) {
    var cle = absents.join(','), ctx = prep.contextes[cle];
    if (ctx) return ctx;
    function possible(i) { return absents.every(function (l) { return prep.matrice[l][i] === 0; }); }
    ctx = prep.contextes[cle] = { actifs: prep.solutes.filter(possible), solides: [], systemes: {} };
    var candidats = prep.precipites.filter(possible);
    for (var i = 0; i < candidats.length; i++) {
      var f = formation(prep, ctx.actifs, candidats[i]);
      if (f) ctx.solides.push({ espece: candidats[i], formation: f });
      yield;
    }
    return ctx;
  }

  /** Relation entre solides seuls (et l'eau) : règle des phases violée ; coefficients par solide. */
  function dependance(prep, ctx, presents) {
    var colonnes = [prep.solvant].concat(presents.map(function (s) { return ctx.solides[s].espece; }));
    var d = Dozzz.determinerReactions(sousMatrice(prep, colonnes), colonnes.length);
    return d.reactions.length ? d.reactions[0].slice(1) : null;
  }

  /** Système à phases fixées (gibbs.pas:397-792) : retire les solutés spectateurs. */
  function systeme(prep, ctx, presents) {
    var cle = presents.join(',');
    if (ctx.systemes[cle]) return ctx.systemes[cle];
    var s = ctx.systemes[cle] = { dependance: presents.length > 1 ? dependance(prep, ctx, presents) : null };
    if (s.dependance) return s;
    var solides = presents.map(function (x) { return ctx.solides[x].espece; });
    var colonnes = [prep.solvant].concat(ctx.actifs, solides);
    var tout = Dozzz.determinerReactions(sousMatrice(prep, colonnes), colonnes.length);
    s.solutes = ctx.actifs.filter(function (e, i) { return tout.reactions.some(function (r) { return r[1 + i] !== 0; }); });
    colonnes = [prep.solvant].concat(s.solutes, solides);
    var d = Dozzz.determinerReactions(sousMatrice(prep, colonnes), colonnes.length);
    s.g = colonnes.map(function (c) { return prep.g[c]; });
    s.ns = s.solutes.length; s.np = solides.length; s.rang = d.rang;
    s.conservation = d.conservation; s.reactions = d.reactions;
    s.logK = d.reactions.map(function (r) { return Dozzz.logKReaction(r, s.g); });
    s.charges = s.solutes.map(function (e) { return prep.especes[e].charge; });
    s.rayons = s.solutes.map(function (e) { return prep.especes[e].rayon; });
    return s;
  }

  // ---------------------------------------------------- équilibre à un volume donné

  /** Quantités introduites, par espèce retenue (unit1.pas:7940-7974). */
  function melange(prep, volumeVerse) {
    var a = prep.apports, n = new Float64Array(prep.especes.length);
    for (var i = 0; i < n.length; i++) n[i] = a.becher[i] * a.volumeBecher + a.burette[i] * volumeVerse;
    n[prep.solvant] = (a.volumeBecher + volumeVerse) * 1000 / C.MASSE_MOLAIRE_EAU;
    return n;
  }

  /** Rangs des éléments (hors charge) absents du mélange, solides inertes non comptés. */
  function elementsAbsents(prep, n, inertes) {
    var absents = [];
    prep.matrice.forEach(function (l, rang) {
      if (prep.atomes[rang] === Dozzz.CHARGE) return;
      var total = l.reduce(function (s, x, e) { return s + (inertes[e] ? 0 : x * n[e]); }, 0);
      if (!(total > 0)) absents.push(rang);
    });
    return absents;
  }

  /** Contexte du mélange ; les solides introduits qui ne peuvent pas réagir gardent leur quantité,
   *  les autres sont remplacés par leurs constituants dissous (gibbs.pas:1545-1738). */
  function* dissoudre(prep, n) {
    var inertes = {}, ctx, change;
    function reagit(e) { return ctx.solides.some(function (s) { return s.espece === e; }); }
    do {
      change = false;
      ctx = yield* contexte(prep, elementsAbsents(prep, n, inertes));
      prep.precipites.forEach(function (e) {
        if (n[e] > 0 && !inertes[e] && !reagit(e)) { inertes[e] = true; change = true; }
      });
    } while (change);
    ctx.introduits = [];
    ctx.solides.forEach(function (s, x) {
      var q = n[s.espece];
      if (q > 0) ctx.introduits.push(x);
      if (!(q > 0)) return;
      n[prep.solvant] -= s.formation.solvant * q;
      s.formation.coefs.forEach(function (c, i) { n[ctx.actifs[i]] -= c * q; });
      n[s.espece] = 0;
    });
    return ctx;
  }

  /** Force ionique due aux ions spectateurs (gibbs.pas:643-653). */
  function forceSpectateurs(prep, s, n, volume) {
    var force = 0;
    prep.solutes.forEach(function (e) {
      if (s.solutes.indexOf(e) < 0) force += 0.5 * prep.especes[e].charge * prep.especes[e].charge * n[e] / volume;
    });
    return force;
  }

  /** État voisin (volume ou essai précédent) mis sous la forme attendue par l'équilibre. */
  function departDe(prep, s, presents, voisin) {
    if (!voisin) return null;
    var lnN = Float64Array.from(s.solutes, function (e) { return voisin.lnN[prep.rangSolute[e]]; });
    if (!lnN.every(isFinite)) return null;
    return {
      lnN: lnN, solvant: voisin.solvant,
      precipites: Float64Array.from(presents, function (x) { var i = voisin.presents.indexOf(x); return i < 0 ? 0 : voisin.solides[i]; })
    };
  }

  /** Quantités et activités de tous les solutés pour un essai de phases ; null si échec. */
  function* essayer(prep, ctx, presents, n, volume, voisin) {
    var s = systeme(prep, ctx, presents);
    if (s.dependance) return null;
    var lnN = Float64Array.from(prep.solutes, function (e) { return Math.log(n[e]); }), eq = null;
    if (s.reactions.length) {
      yield;
      eq = yield* Dozzz.equilibrerParEtapes(s, {
        solvant: n[prep.solvant], solutes: s.solutes.map(function (e) { return n[e]; }), precipites: new Float64Array(s.np)
      }, { volume: volume, debye: prep.debye, depart: departDe(prep, s, presents, voisin), forceFixe: prep.debye ? forceSpectateurs(prep, s, n, volume) : 0 });
      if (!eq) return null;
      s.solutes.forEach(function (e, j) { lnN[prep.rangSolute[e]] = eq.lnN[j]; });
    }
    return completer(prep, presents, lnN, eq, n, volume);
  }

  function completer(prep, presents, lnN, eq, n, volume) {
    var solutes = lnN.map(Math.exp), lnV = Math.log(volume);
    var charges = prep.solutes.map(function (e) { return prep.especes[e].charge; });
    var force = prep.debye ? Dozzz.forceIonique(solutes, charges, volume) : 0;
    var lnG = Float64Array.from(prep.solutes, function (e) { return Dozzz.lnGamma(prep.especes[e].charge, prep.especes[e].rayon, force); });
    return {
      presents: presents, solutes: solutes, lnN: lnN, solvant: eq ? eq.solvant : n[prep.solvant],
      solides: eq ? eq.precipites : [], lnGamma: lnG,
      logA: lnN.map(function (x, j) { return (x - lnV + lnG[j]) / LN10; }),
      iterations: eq ? eq.iterations : 0, reprises: eq ? eq.reprises : 0
    };
  }

  /** log(produit ionique / produit de solubilité) d'un solide ; positif : sursaturé. */
  function saturation(prep, ctx, x, essai) {
    var f = ctx.solides[x].formation, s = f.logK;
    for (var i = 0; i < f.coefs.length; i++) {
      if (f.coefs[i] !== 0) s -= f.coefs[i] * essai.logA[prep.rangSolute[ctx.actifs[i]]];
    }
    return s;
  }

  /** Solide absent le plus sursaturé, ou -1 (condition « quotient_ok », gibbs.pas:1909-1942). */
  function solideManquant(prep, ctx, essai) {
    var pire = TOLERANCE_SATURATION, choix = -1;
    for (var x = 0; x < ctx.solides.length; x++) {
      if (essai.presents.indexOf(x) >= 0) continue;
      var s = saturation(prep, ctx, x, essai);
      if (s > pire) { pire = s; choix = x; }
    }
    return choix;
  }

  /** Solide de quantité négative la plus forte, ou -1 (« tous_positifs », gibbs.pas:1903). */
  function solideNegatif(essai) {
    var pire = 0, choix = -1;
    for (var i = 0; i < essai.presents.length; i++) if (essai.solides[i] < pire) { pire = essai.solides[i]; choix = i; }
    return choix;
  }

  /** Solide que l'arrivée d'un autre fait disparaître le premier, quand les deux ne peuvent pas
   *  coexister (deux variétés d'un même solide, par exemple). */
  function solideRemplace(relation, essai) {
    var nouveau = relation.length - 1, choix = 0, plusPetit = Infinity;
    for (var i = 0; i < nouveau; i++) {
      var r = -relation[i] / relation[nouveau];
      if (r > 0 && essai.solides[i] / r < plusPetit) { plusPetit = essai.solides[i] / r; choix = i; }
    }
    return choix;
  }

  function sans(liste, i) { return liste.filter(function (x, k) { return k !== i; }); }

  /** Ensemble de solides à essayer après « essai » ; null si l'essai est l'équilibre. */
  function suite(prep, ctx, essai) {
    var i = solideNegatif(essai);
    if (i >= 0) return sans(essai.presents, i);
    var x = solideManquant(prep, ctx, essai);
    if (x < 0) return null;
    var s = systeme(prep, ctx, essai.presents.concat([x]));
    var garde = s.dependance ? sans(essai.presents, solideRemplace(s.dependance, essai)) : essai.presents;
    return garde.concat([x]);
  }

  /** Autres ensembles possibles après « essai » : chaque solide négatif retiré, sinon chaque solide
   *  sursaturé ajouté. Le choix le plus fort peut tourner en rond (Zn(s) et Cu2+, rédox autorisé). */
  function autresChoix(prep, ctx, essai) {
    var negatifs = essai.presents.filter(function (x, i) { return essai.solides[i] < 0; });
    if (negatifs.length) return negatifs.map(function (x) { return sans(essai.presents, essai.presents.indexOf(x)); });
    return avecUnDePlus(ctx, essai.presents).filter(function (l) { return saturation(prep, ctx, l[l.length - 1], essai) > TOLERANCE_SATURATION; });
  }

  function avecUnDePlus(ctx, presents) {
    return ctx.solides.map(function (s, x) { return x; }).filter(function (x) { return presents.indexOf(x) < 0; })
      .map(function (x) { return presents.concat([x]); });
  }

  /** Recherche guidée des solides présents : on ajoute le plus sursaturé, on retire celui qui
   *  serait négatif ; les autres choix, puis les solides introduits, attendent en fin de liste. L'original essaie les 2^n ensembles ; l'état accepté obéit aux mêmes conditions. */
  function* rechercheGuidee(prep, ctx, n, volume, voisin) {
    var pile = [voisin ? voisin.presents : []], vus = {}, proche = voisin;
    if (ctx.introduits.length) pile.push(ctx.introduits);
    for (var nombre = 0; pile.length && nombre < ESSAIS_SOLIDES;) {
      var presents = pile.shift(), cle = presents.slice().sort(function (a, b) { return a - b; }).join(',');
      if (vus[cle]) continue;
      vus[cle] = true; nombre++;
      var essai = yield* essayer(prep, ctx, presents, n, volume, proche);
      if (!essai) {
        pile = pile.concat(remplacements(presents), presents.length < 2 ? avecUnDePlus(ctx, presents) : []);
        continue;
      }
      proche = essai;
      var suivant = suite(prep, ctx, essai);
      if (!suivant) return essai;
      pile.unshift(suivant);
      pile = pile.concat(autresChoix(prep, ctx, essai));
    }
    return null;
  }

  /** Des solides qui ne peuvent pas coexister : le dernier arrivé prend la place d'un des autres. */
  function remplacements(presents) {
    return presents.slice(0, -1).map(function (x, i) { return sans(presents, i); });
  }

  /** Essai de tous les ensembles de solides, dans l'ordre de l'original (gibbs.pas:1843-1977). */
  function* rechercheComplete(prep, ctx, n, volume) {
    var nombre = ctx.solides.length, echecs = 0;
    if (nombre > ENUMERATION_MAX) return null;
    for (var masque = 0; masque < Math.pow(2, nombre) && echecs < ECHECS_ENUMERATION; masque++) {
      var presents = [];
      for (var x = 0; x < nombre; x++) if (masque & (1 << x)) presents.push(x);
      var essai = yield* essayer(prep, ctx, presents, n, volume, null);
      if (!essai && !systeme(prep, ctx, presents).dependance) echecs++;
      if (essai && !suite(prep, ctx, essai)) return essai;
    }
    return null;
  }

  /** État d'équilibre pour un volume versé (L). « memoire » garde l'état du volume précédent, d'où
   *  part le calcul. mode 'complet' : seulement l'énumération de l'original (pour les tests). */
  Dozzz.equilibreAuVolume = function (prep, volumeVerse, memoire, mode) {
    return Dozzz.derouler(equilibreParEtapes(prep, volumeVerse, memoire, mode));
  };

  function* equilibreParEtapes(prep, volumeVerse, memoire, mode) {
    var volume = prep.apports.volumeBecher + volumeVerse, n = melange(prep, volumeVerse), ctx = yield* dissoudre(prep, n);
    var voisin = memoire && memoire.ctx === ctx ? memoire.essai : null, essai = null;
    if (mode !== 'complet') {
      essai = yield* rechercheGuidee(prep, ctx, n, volume, voisin);
      if (!essai && voisin && voisin.presents.length) essai = yield* rechercheGuidee(prep, ctx, n, volume, null);
    }
    if (!essai) essai = yield* rechercheComplete(prep, ctx, n, volume);
    if (!essai || !(essai.solvant > 0)) return pointNonCalcule(prep, volumeVerse, volume);   // plus d'eau : aucun sens
    if (memoire) { memoire.ctx = ctx; memoire.essai = essai; }
    return point(prep, ctx, essai, n, volumeVerse, volume);
  }

  function pointNonCalcule(prep, volumeVerse, volume) {
    function vide(liste) { return liste.map(function () { return NaN; }); }
    return {
      V: volumeVerse, volumeTotal: volume, calcule: false, solvant: NaN,
      molesSolutes: vide(prep.solutes), molesPrecipites: vide(prep.precipites),
      gammas: vide(prep.solutes), logGammas: vide(prep.solutes), logActivites: vide(prep.solutes), potentielsChimiques: vide(prep.solutes)
    };
  }

  function point(prep, ctx, essai, n, volumeVerse, volume) {
    var precipites = prep.precipites.map(function (e) { return n[e]; }), RT = C.R * C.TEMPERATURE;
    essai.presents.forEach(function (x, i) { precipites[prep.precipites.indexOf(ctx.solides[x].espece)] = essai.solides[i]; });
    return {
      V: volumeVerse, volumeTotal: volume, calcule: true, solvant: essai.solvant,
      molesSolutes: Array.from(essai.solutes), molesPrecipites: precipites,
      gammas: Array.from(essai.lnGamma, Math.exp),
      logGammas: Array.from(essai.lnGamma, function (x) { return x / LN10; }),
      logActivites: Array.from(essai.logA),
      potentielsChimiques: prep.solutes.map(function (e, j) {
        return isFinite(essai.logA[j]) ? RT * LN10 * (prep.g[e] + essai.logA[j]) : NaN;
      }),
      iterations: essai.iterations, reprises: essai.reprises
    };
  }

  // ------------------------------------------------------------------- dérivées

  function differences(a, b, h) { return a.map(function (x, i) { return (b[i] - x) / h; }); }
  function concentrations(p) { return p.molesSolutes.map(function (x) { return x / p.volumeTotal; }); }
  function activites(p) { return p.molesSolutes.map(function (x, i) { return x / p.volumeTotal * p.gammas[i]; }); }

  /** dC/dV, da/dV (mol/L par L versé) et dn/dV (mol/L) par différence centrée, à droite au volume 0
   *  (unit1.pas:7644-7932 et 8680-8966). */
  function* deriver(prep, p, pas, memoire) {
    var gauche = p.V > 0 ? yield* equilibreParEtapes(prep, p.V - pas, memoire) : p;
    var droite = yield* equilibreParEtapes(prep, p.V + pas, memoire), h = droite.V - gauche.V;
    p.derivees = {
      concentrations: differences(concentrations(gauche), concentrations(droite), h),
      activites: differences(activites(gauche), activites(droite), h),
      molesPrecipites: differences(gauche.molesPrecipites, droite.molesPrecipites, h)
    };
  }

  // -------------------------------------------------------- balayage des volumes

  function lireOption(o, nom, defaut) {
    var v = Dozzz.lireNombre(o && o[nom]);
    return v > 0 ? v : defaut;
  }

  /** Réglages du balayage (valeurs par défaut : unit1.pas:20180-20296). En pas adaptatif, le pas de
   *  départ est Vmax/100 : l'original relit « Nombre points calcul » dans le .doz mais ne s'en
   *  sert pas (unit1.pas:7482, form5.SpinEdit1 vaut 100). */
  function reglages(simulation) {
    var o = simulation.options || {}, vmax = Dozzz.lireNombre(simulation.burette.volume) / 1000;
    var adaptatif = o.pasAdaptatif !== false, limite = lireOption(o, 'limiteInferieurePas', 0.01) / 1000;
    var points = Math.max(1, Math.round(lireOption(o, adaptatif ? 'nombrePointsBase' : 'nombrePoints', 100)));
    return {
      vmax: vmax, adaptatif: adaptatif, limite: limite, points: points,
      variationMax: lireOption(o, 'variationLogMax', 0.5),
      pasBase: adaptatif ? Math.max(vmax / points, limite) : vmax / points,
      derivees: !!o.calculDerivees,
      pasDerivee: vmax / lireOption(o, 'diviseurDerivee', lireOption(o, 'diviseurPasDerivee', 1e6))
    };
  }

  /** Plus grande variation de log C ou de log n entre deux points (unit1.pas:8556-8579). */
  function variationLog(a, b) {
    var pire = 0, seuil = C.PLUS_PETITE_CONCENTRATION, i;
    if (!a.calcule || !b.calcule) return 0;
    function comparer(x, y) { if (x > seuil && y > seuil) pire = Math.max(pire, Math.abs(Math.log(y / x)) / LN10); }
    for (i = 0; i < a.molesSolutes.length; i++) comparer(a.molesSolutes[i] / a.volumeTotal, b.molesSolutes[i] / b.volumeTotal);
    for (i = 0; i < a.molesPrecipites.length; i++) comparer(a.molesPrecipites[i], b.molesPrecipites[i]);
    return pire;
  }

  /** Volume suivant ; le dernier point tombe exactement sur Vmax. */
  function volumeSuivant(calcul, precedent) {
    var r = calcul.reglages, rang = calcul.resultat.points.length;
    if (!r.adaptatif) return rang >= r.points ? r.vmax : r.vmax * rang / r.points;
    var v = precedent.V + calcul.pas;
    return v > r.vmax - 1e-6 * calcul.pas ? r.vmax : v;
  }

  /** Un essai de point. En pas adaptatif, un saut trop grand divise le pas par deux et fait
   *  recommencer (unit1.pas:8484-8597). */
  function* avancerDUnPoint(calcul) {
    var r = calcul.reglages, points = calcul.resultat.points, precedent = points[points.length - 1];
    var p = yield* equilibreParEtapes(calcul.prep, precedent ? volumeSuivant(calcul, precedent) : 0, calcul.memoire);
    var pasDerivee = r.pasDerivee;
    if (precedent && r.adaptatif) {
      var variation = variationLog(precedent, p);
      if (variation > r.variationMax && calcul.pas / 2 > r.limite) { calcul.pas /= 2; return; }
      pasDerivee = Math.min(pasDerivee, calcul.pas / 100);
      if (variation < r.variationMax / 10) calcul.pas = r.pasBase;
    }
    if (r.derivees) yield* deriver(calcul.prep, p, pasDerivee, calcul.memoire);
    points.push(p);
  }

  /** Description d'un soluté ; la conductivité suit definirConductivite, même après le calcul. */
  function decrireSolute(e) {
    var s = { id: e.id, charge: e.charge, rayon: e.rayon };
    Object.defineProperty(s, 'conductivite', { enumerable: true, get: function () { return e.conductivite; } });
    return s;
  }

  function resultatVide(prep) {
    return {
      ok: false, erreurs: prep.erreurs.slice(), avertissements: prep.avertissements.slice(),
      solutes: (prep.solutes || []).map(function (i) { return decrireSolute(prep.especes[i]); }),
      precipites: (prep.precipites || []).map(function (i) { return { id: prep.especes[i].id }; }),
      indiceH: prep.ok ? prep.indiceH : -1, indiceOH: prep.ok ? prep.indiceOH : -1,
      reactions: prep.reactions.map(function (r) { return { equation: r.equation, logK: r.logK }; }),
      couplesRedox: prep.couplesRedox || [], points: []
    };
  }

  function terminer(calcul) {
    var perdus = calcul.resultat.points.filter(function (p) { return !p.calcule; }).length;
    if (perdus) calcul.resultat.avertissements.push('Équilibre non trouvé pour ' + perdus + ' point(s) : ils sont laissés vides.');
    calcul.resultat.ok = perdus < calcul.resultat.points.length;
    if (!calcul.resultat.ok) {
      calcul.resultat.erreurs.push('Aucun équilibre n’a pu être calculé. Décocher les espèces peu plausibles, ou empêcher les réactions rédox, puis recommencer.');
    }
    calcul.fini = true;
  }

  /** Dernier volume atteint, ou aucun équilibre trouvé depuis le départ : inutile d'insister. */
  function doitTerminer(calcul) {
    var points = calcul.resultat.points;
    if (points[points.length - 1].V >= calcul.reglages.vmax) return true;
    return points.length === ECHECS_INITIAUX && points.every(function (p) { return !p.calcule; });
  }

  function maintenant() { return typeof performance !== 'undefined' ? performance.now() : Date.now(); }

  /** Calcul par tranches : avancer(ms) travaille environ « ms », s'arrête même au milieu d'un point
   *  et rend { fini, progres } ; « resultat » se remplit au fur et à mesure ; ok est fixé à la fin. */
  Dozzz.creerCalcul = function (simulation) {
    var prep = Dozzz.preparerDosage(simulation);
    var calcul = { prep: prep, resultat: resultatVide(prep), memoire: {}, fini: !prep.ok };
    if (prep.ok) { calcul.reglages = reglages(simulation); calcul.pas = calcul.reglages.pasBase; }
    calcul.avancer = function (msMax) {
      var debut = maintenant(), points = calcul.resultat.points;
      while (!calcul.fini) {
        if (!calcul.etapes) calcul.etapes = avancerDUnPoint(calcul);
        if (calcul.etapes.next().done) {
          calcul.etapes = null;
          if (doitTerminer(calcul)) terminer(calcul);
        }
        if (msMax !== undefined && maintenant() - debut >= msMax) break;
      }
      var dernier = points[points.length - 1];
      return { fini: calcul.fini, progres: calcul.fini ? 1 : (dernier ? dernier.V : 0) / calcul.reglages.vmax };
    };
    return calcul;
  };

  /** Calcul complet, sans tranches ; surProgres(0..1), annule() -> vrai pour arrêter. */
  Dozzz.calculerDosage = function (simulation, suivi) {
    var s = suivi || {}, calcul = Dozzz.creerCalcul(simulation), etat = { fini: calcul.fini };
    while (!etat.fini) {
      etat = calcul.avancer(50);
      if (s.surProgres) s.surProgres(etat.progres);
      if (!etat.fini && s.annule && s.annule()) {
        calcul.resultat.erreurs.push('Calcul interrompu.');
        break;
      }
    }
    return calcul.resultat;
  };

  /** Équilibre à un seul volume versé, en mL (« point particulier ») : { ok, erreurs, point },
   *  plus la description des espèces (solutes, precipites, couplesRedox) alignée sur le point. */
  Dozzz.calculerPoint = function (simulation, volumeMl) {
    var prep = Dozzz.preparerDosage(simulation), r = resultatVide(prep), v = Dozzz.lireNombre(volumeMl);
    r.point = null;
    delete r.points;
    if (!(v >= 0 && isFinite(v))) r.erreurs.push('Le volume versé doit être un nombre positif ou nul.');
    if (r.erreurs.length) return r;
    var p = Dozzz.equilibreAuVolume(prep, v / 1000);
    if (!p.calcule) { r.erreurs.push('Équilibre non trouvé pour ce volume.'); return r; }
    var g = reglages(simulation);
    if (g.derivees) Dozzz.derouler(deriver(prep, p, v > 0 ? Math.min(g.pasDerivee, v / 1e5) : g.pasDerivee));
    r.point = p;
    r.ok = true;
    return r;
  };

  // ---------------------------------------------------------------------- titre

  /** Titre proposé pour le graphe (unit1.pas:6880-6901). */
  Dozzz.titreParDefaut = function (simulation) {
    function contenu(solution) {
      var liste = (solution.especes || []).filter(function (r) { return Dozzz.lireNombre(r.concentration) > 0; });
      if (!liste.length) return ' d’eau pure';
      return ' de ' + liste.map(function (r) { return r.id + ' (' + Dozzz.texteNombre(Dozzz.lireNombre(r.concentration)) + ' mol/L)'; }).join(', ');
    }
    function volume(solution) { return Dozzz.texteNombre(Dozzz.lireNombre(solution.volume)) + ' mL'; }
    return 'Dosage de ' + volume(simulation.becher) + contenu(simulation.becher) + ' par ' + volume(simulation.burette) + contenu(simulation.burette);
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
