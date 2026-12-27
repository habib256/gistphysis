/* Dozzzaqueux web — base des espèces, recherches, espèces possibles à l'équilibre, électroneutralité.
 * Portage de unit2.pas (base, trouve_tous_les_elements), unit26.pas, unit26b.pas, unit_dilution.pas
 * et unit1.pas:6507-7019 (étapes « bécher », « burette », « éliminer »).
 */
(function (racine) {
  'use strict';
  var Dozzz = racine.Dozzz;
  var FAMILLES = ['base', 'aqueux', 'mineral', 'organique'];
  var catalogue = null, symboles = null, numeros = null;

  // ------------------------------------------------------ lecture de la base

  function lireAtomes() {
    symboles = Object.create(null); numeros = Object.create(null);
    Dozzz.donnees.atomes.split('\n').forEach(function (l) {
      var c = l.split('|');
      symboles[c[0]] = c[1]; numeros[c[1]] = Number(c[0]);
    });
  }
  Dozzz.symbolesAtomiques = function () { if (!symboles) lireAtomes(); return symboles; };
  Dozzz.numerosAtomiques = function () { if (!numeros) lireAtomes(); return numeros; };

  /** Une ligne de 10-donnees.js -> une espèce (pas encore reliée à ses composants). */
  function lireEspece(ligne, famille, rang) {
    var c = ligne.split('|');
    return {
      id: c[0], synonyme: c[1], famille: famille, sousType: c[2], rang: rang,
      genre: famille === 'organique' ? c[2] : '',                // balise Genre de base.equ
      charge: Number(c[3]), conductivite: Number(c[4]),
      rayon: Number(c[5]) / 10,                                  // nm (unit1.pas:7093)
      masseMolaire: famille === 'base' ? Number(c[6]) : 0,
      masseVolumique: famille === 'base' ? 0 : Number(c[6]),
      formule: c[7], logK: Number(c[8]), brut: c[9],
      constanteInconnue: famille !== 'base' && Number(c[8]) === 0,   // log K = 0 dans base.equ : non renseigné
      composition: [], atomes: null, potentielReduit: 0
    };
  }

  /** Composition atomique, masse molaire et potentiel standard réduit g = mu0/(RT ln10) :
   *  g = -log K + somme des coef * g(composant) (unit2.pas:2475-2976). */
  function relier(e, toutes) {
    if (e.atomes) return e;
    e.atomes = [];
    e.brut.split(',').forEach(function (terme) {
      var p = terme.split(' '), coef = Number(p[0]);
      if (e.famille === 'base') { Dozzz.ajouterAtome(e.atomes, Dozzz.numerosAtomiques()[p[1]], coef); return; }
      var c = relier(toutes[parseInt(p[1], 36)], toutes);
      e.composition.push({ coef: coef, espece: c });
      e.masseMolaire += coef * c.masseMolaire;
      e.potentielReduit += coef * c.potentielReduit;
      Dozzz.ajouterComposition(coef, e.atomes, c.atomes);
    });
    if (e.famille === 'base') Dozzz.ajouterAtome(e.atomes, Dozzz.CHARGE, e.charge);
    e.potentielReduit -= e.logK;
    Dozzz.trierComposition(e.atomes);
    delete e.brut;
    // Cinq espèces organiques (GlycH[+], EnH[+]...) ont une charge fausse dans base.equ : celle de
    // la composition fait foi.
    e.charge = Dozzz.nombreAtomes(e.atomes, Dozzz.CHARGE);
    // null : conductivité d'un ion que la base ne donne pas, absente ou 0 (unit1.pas:17334).
    if (e.conductivite === 0 && e.charge !== 0) e.conductivite = null;
    return e;
  }

  /** Base complète, construite au premier appel : { toutes, parId }. */
  Dozzz.catalogue = function () {
    if (catalogue) return catalogue;
    var toutes = [];
    FAMILLES.forEach(function (f) {
      Dozzz.donnees[f].split('\n').forEach(function (l) { toutes.push(lireEspece(l, f, toutes.length)); });
    });
    var parId = Object.create(null), parFormule = Object.create(null);
    toutes.forEach(function (e) {
      relier(e, toutes);
      if (!(e.id in parId)) parId[e.id] = e;
      if (e.formule && !(e.formule in parFormule)) parFormule[e.formule] = e;
    });
    catalogue = { toutes: toutes, parId: parId, parFormule: parFormule };
    return catalogue;
  };

  /** Espèce d'un identifiant, ou à défaut d'une formule (unit2.pas:1478-1584) ; null si inconnue. */
  Dozzz.espece = function (id) {
    var c = Dozzz.catalogue();
    return c.parId[id] || c.parFormule[id] || null;
  };

  /** Donne une conductivité à un ion pour la session (rien n'est enregistré) ; valeur null :
   *  retour à celle de la base. Même unité que la base. Vrai si la demande est acceptée. */
  Dozzz.definirConductivite = function (id, valeur) {
    var e = Dozzz.espece(id), effacer = valeur === null || valeur === undefined || valeur === '';
    var v = effacer ? null : Dozzz.lireNombre(valeur);
    if (!e || e.charge === 0 || (!effacer && !(v >= 0 && isFinite(v)))) return false;
    if (e.conductiviteBase === undefined) e.conductiviteBase = e.conductivite;
    e.conductivite = effacer ? e.conductiviteBase : v;
    return true;
  };

  /** Degrés d'oxydation des éléments d'une espèce, repérés par le nombre d'O2 de sa réaction de
   *  formation (0 : même degré que l'ion de base ; une unité = 4 électrons) : [{ z, degre, n }].
   *  H, O, C et N sont laissés de côté. Un complexe a les degrés de ses constituants. Quand le
   *  partage des électrons est ambigu (thiol, MoSe2...), z est l'identifiant de l'espèce. */
  Dozzz.degresOxydation = function (e) {
    if (e.degres) return e.degres;
    var propres = e.atomes.filter(function (a) { return a.z !== Dozzz.CHARGE && [1, 6, 7, 8].indexOf(a.z) < 0; });
    var ambigu = propres.length > 1 || e.atomes.some(function (a) { return a.z === 6 || a.z === 7; }), o2 = 0, liste = [];
    e.composition.forEach(function (c) {
      if (c.espece.id === 'O2(aq)') o2 += c.coef;
      else Dozzz.degresOxydation(c.espece).forEach(function (d) { liste.push({ z: d.z, degre: d.degre, n: d.n * c.coef }); });
    });
    if (!propres.length) liste = [];
    else if (e.famille === 'base') liste = propres.map(function (a) { return { z: a.z, degre: 0, n: a.n }; });
    else if (o2 !== 0) {
      var total = liste.reduce(function (s, d) { return s + d.n * d.degre; }, o2);
      liste = [ambigu ? { z: e.id, degre: 0, n: 1 } : { z: propres[0].z, degre: Math.round(1e6 * total / propres[0].n) / 1e6, n: propres[0].n }];
    }
    return (e.degres = liste);
  };

  /** Vrai si la réaction (coefficients alignés sur « especes ») échange des électrons ; faux aussi
   *  quand la base ne permet pas d'en décider. */
  Dozzz.echangeElectrons = function (coefficients, especes) {
    var bilans = {}, ambigu = false, echange = false;
    especes.forEach(function (e, i) {
      if (coefficients[i]) Dozzz.degresOxydation(e).forEach(function (d) {
        var b = bilans[d.z] = bilans[d.z] || { n: 0, somme: 0, entiers: true, degres: {} }, q = d.n * coefficients[i];
        b.n += q; b.somme += q * d.degre;
        b.degres[d.degre] = (b.degres[d.degre] || 0) + q;
        // Degré moyen (magnétite, I3-) : un simple partage n'est pas un échange.
        if (Math.abs(4 * d.degre - Math.round(4 * d.degre)) > 1e-4) b.entiers = false;
      });
    });
    Object.keys(bilans).forEach(function (z) {
      var b = bilans[z];
      if (Math.abs(b.n) > 1e-6) ambigu = true;
      if (Math.abs(b.somme) > 1e-4 || (b.entiers && Object.keys(b.degres).some(function (k) { return Math.abs(b.degres[k]) > 1e-6; }))) echange = true;
    });
    return echange && !ambigu;
  };

  // ------------------------------------------------------------- recherches

  function simplifier(texte) {
    var t = String(texte || '').toLowerCase();
    return t.normalize ? t.normalize('NFD').replace(/[̀-ͯ]/g, '') : t;
  }

  /** Pertinence d'un champ : 0 égal, 1 début, 2 à l'intérieur, 9 absent. */
  function pertinence(champ, cherche) {
    var i = simplifier(champ).indexOf(cherche);
    return i < 0 ? 9 : (champ.length === cherche.length ? 0 : (i === 0 ? 1 : 2));
  }

  /** Recherche par morceau d'identifiant, de synonyme ou de formule (unit26.pas:43).
   *  L'original ignore la formule et range par famille ; ici, les réponses les plus proches
   *  d'abord. */
  Dozzz.chercherEspeces = function (texte, options) {
    var o = options || {}, cherche = simplifier(String(texte || '').trim());
    if (cherche === '') return [];
    var trouvees = [];
    Dozzz.catalogue().toutes.forEach(function (e) {
      if (o.familles && o.familles.indexOf(e.famille) < 0) return;
      var p = Math.min(pertinence(e.id, cherche), pertinence(e.synonyme, cherche), pertinence(e.formule, cherche));
      if (p < 9) trouvees.push({ p: p, e: e });
    });
    trouvees.sort(function (a, b) { return a.p - b.p || a.e.id.length - b.e.id.length || a.e.rang - b.e.rang; });
    return trouvees.slice(0, o.limite || trouvees.length).map(function (t) { return t.e; });
  };

  /** Espèces d'une formule brute ; mode 'egal', 'sup', 'inf' ou 'parmi' (unit2.pas:337).
   *  null si la formule est mal écrite. */
  Dozzz.chercherParFormuleBrute = function (formule, mode) {
    var compo = Dozzz.compositionDeFormule(formule);
    if (!compo) return null;
    return Dozzz.catalogue().toutes.filter(function (e) {
      return Dozzz.comparerCompositions(compo, e.atomes, mode || 'egal');
    });
  };

  // --------------------------------------------------- espèces à l'équilibre

  function tousPresents(e, presents, signe) {
    return e.composition.every(function (c) { return c.coef * signe <= 0 || presents[c.espece.rang]; });
  }
  function unExclu(e, exclus, signe) {
    return e.composition.some(function (c) { return c.coef * signe > 0 && exclus.indexOf(c.espece.id) >= 0; });
  }
  function ajouterCote(e, presents, signe) {
    e.composition.forEach(function (c) { if (c.coef * signe > 0) presents[c.espece.rang] = true; });
  }

  /** Une réaction de formation peut se faire dans un sens ou dans l'autre : ajoute les espèces
   *  qu'elle apporte (unit2.pas:956-1047) ; vrai si quelque chose a changé. */
  function propager(e, presents, exclus) {
    var gauche = presents[e.rang] && tousPresents(e, presents, -1);
    var droite = tousPresents(e, presents, 1);
    if (gauche && !droite && !unExclu(e, exclus, 1)) { ajouterCote(e, presents, 1); return true; }
    if (droite && !gauche && !unExclu(e, exclus, -1)) {
      ajouterCote(e, presents, -1); presents[e.rang] = true; return true;
    }
    return false;
  }

  /** Toutes les espèces accessibles depuis une liste d'identifiants (unit2.pas:907).
   *  L'original repart du début de la base à chaque ajout ; les ajouts étant sans retour,
   *  des balayages répétés jusqu'à stabilité donnent le même ensemble. */
  Dozzz.especesAccessibles = function (ids, exclus) {
    var toutes = Dozzz.catalogue().toutes, presents = new Uint8Array(toutes.length), change;
    [Dozzz.SOLVANT, 'H[+]'].concat(ids).forEach(function (id) {
      var e = Dozzz.espece(id);
      if (e) presents[e.rang] = 1;
    });
    do {
      change = false;
      for (var i = 0; i < toutes.length; i++) {
        if (toutes[i].famille !== 'base' && propager(toutes[i], presents, exclus)) change = true;
      }
    } while (change);
    return toutes.filter(function (e) { return presents[e.rang] && Dozzz.catalogue().parId[e.id] === e; });
  };

  /** Réactifs de concentration non nulle, bécher puis burette (unit1.pas:6910). */
  Dozzz.reactifs = function (simulation) {
    var ids = [];
    [simulation.becher, simulation.burette].forEach(function (s) {
      ((s && s.especes) || []).forEach(function (r) {
        if (Dozzz.lireNombre(r.concentration) > 0 && ids.indexOf(r.id) < 0) ids.push(r.id);
      });
    });
    return ids;
  };

  function redoxInterdit(simulation) {
    var o = simulation.options || {};
    return o.empecherRedox !== false;       // interdit par défaut (unit1.pas:20202)
  }

  /** Ordre de la liste de l'original : base, aqueux, organiques, solides (unit1.pas:6943-7001). */
  var ORDRE = { base: 0, aqueux: 1, organique: 2, mineral: 3 };

  /** Espèces possibles à l'équilibre (unit1.pas:6907-7019).
   *  « obligatoire » : solvant, H+, HO- et réactifs, que l'original empêche de décocher. */
  Dozzz.especesPossibles = function (simulation) {
    var reactifs = Dozzz.reactifs(simulation);
    var exclus = redoxInterdit(simulation) ? ['H2(aq)', 'O2(aq)'] : [];
    var liste = Dozzz.especesAccessibles(reactifs, exclus);
    liste.sort(function (a, b) { return ORDRE[a.famille] - ORDRE[b.famille] || a.rang - b.rang; });
    var retenues = {};
    var toutes = liste.map(function (e) {
      retenues[e.id] = true;
      return {
        id: e.id, synonyme: e.synonyme, formule: e.formule, famille: e.famille, charge: e.charge,
        nature: e.id === Dozzz.SOLVANT ? 'solvant' : (e.famille === 'mineral' ? 'precipite' : 'solute'),
        obligatoire: [Dozzz.SOLVANT, 'H[+]', 'OH[-]'].concat(reactifs).indexOf(e.id) >= 0
      };
    });
    return {
      toutes: toutes, solvant: Dozzz.SOLVANT,
      solutes: toutes.filter(function (e) { return e.nature === 'solute'; }),
      precipites: toutes.filter(function (e) { return e.nature === 'precipite'; }),
      retenuesParDefaut: retenues
    };
  };

  /** Espèces de la base retenues par l'utilisateur, dans l'ordre de la liste (unit1.pas:7047).
   *  Une espèce absente de « validation » est retenue, comme dans l'original (7010). Les espaces
   *  sont ignorés : d'anciens fichiers écrivent « MnCl2 (aq) » pour « MnCl2(aq) ». */
  Dozzz.especesRetenues = function (simulation) {
    var validation = simulation.validation || {}, refusees = {};
    function cle(id) { return id.replace(/\s/g, ''); }
    Object.keys(validation).forEach(function (id) { if (validation[id] === false) refusees[cle(id)] = true; });
    return Dozzz.especesPossibles(simulation).toutes
      .filter(function (e) { return e.obligatoire || !refusees[cle(e.id)]; })
      .map(function (e) { return Dozzz.espece(e.id); });
  };

  // ------------------------------------------------------- électroneutralité

  /** Charge d'une solution en mol/L et ions proposés pour la neutraliser (unit1.pas:6553-6643). */
  Dozzz.electroneutralite = function (especes) {
    var charge = 0, plusPetite = Infinity;
    (especes || []).forEach(function (r) {
      var c = Dozzz.lireNombre(r.concentration), e = Dozzz.espece(r.id);
      if (!(c > 0) || !e) return;
      plusPetite = Math.min(plusPetite, c);
      charge += c * e.charge;
    });
    var neutre = !(Math.abs(charge) > plusPetite * 1e-6);
    return { neutre: neutre, charge: neutre ? 0 : charge, propositions: neutre ? [] : (charge < 0 ? ['K[+]', 'Na[+]'] : ['Cl[-]']) };
  };

  /** Liste d'espèces neutralisée par l'ion choisi (nouvelle liste). */
  Dozzz.neutraliser = function (especes, ion) {
    var e = Dozzz.espece(ion), bilan = Dozzz.electroneutralite(especes);
    var copie = especes.map(function (r) { return { id: r.id, concentration: r.concentration }; });
    if (bilan.neutre || !e || e.charge * bilan.charge >= 0) return copie;
    var ajout = Math.abs(bilan.charge / e.charge);
    var deja = copie.filter(function (r) { return r.id === ion; })[0];
    if (deja) deja.concentration = Number(Dozzz.texteNombre(Dozzz.lireNombre(deja.concentration) + ajout));
    else copie.push({ id: ion, concentration: Number(Dozzz.texteNombre(ajout)) });
    return copie;
  };

  /** Dilution d'une solution { volume, especes } (unit_dilution.pas, unit1.pas:1801) ; action :
   *  'multiplier' (concentrations * valeur), 'ajouter' (valeur mL d'eau), 'porter' (volume total mL). */
  Dozzz.diluer = function (solution, action, valeur) {
    var v = Dozzz.lireNombre(valeur), volume = Dozzz.lireNombre(solution.volume);
    if (!(v > 0)) return null;
    var facteur = action === 'multiplier' ? v : volume / (action === 'ajouter' ? volume + v : v);
    return {
      volume: action === 'multiplier' ? volume : (action === 'ajouter' ? volume + v : v),
      especes: solution.especes.map(function (r) {
        return { id: r.id, concentration: Number(Dozzz.texteNombre(Dozzz.lireNombre(r.concentration) * facteur)) };
      })
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
