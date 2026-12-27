/*
 * Dozzzaqueux web — interface, partie 20 : espèces chimiques.
 * Recherche dans la base, quantités, solutions du bécher et de la burette, dilution,
 * électroneutralité, solutions courantes, formulaire « Composer un dosage ».
 */
(function (racine) {
  'use strict';
  var ui = racine.Dozzz.ui, el = ui.el;
  var especes = ui.especes = {};

  /* ------------------------------------------------------------ Tables */

  especes.COURANTES = ['H[+]', 'OH[-]', 'Na[+]', 'K[+]', 'Cl[-]', 'NO3[-]', 'SO4[2-]', 'Ag[+]', 'Ca[2+]', 'Mg[2+]', 'Ba[2+]', 'Cu[2+]',
    'Zn[2+]', 'Al[3+]', 'Fe[2+]', 'Fe[3+]', 'Pb[2+]', 'Mn[2+]', 'NH4[+]', 'NH3(aq)', 'HCO3[-]', 'CO3[2-]', 'CO2(aq)', 'H3PO4(aq)',
    'H2PO4[-]', 'HPO4[2-]', 'PO4[3-]', 'Br[-]', 'I[-]', 'MnO4[-]', 'Cr2O7[2-]', 'S2O3[2-]', 'Acide éthanoïque(aq)', 'Ethanoate(aq)',
    'Acide méthanoïque(aq)', 'Acide benzoïque(aq)'];

  /** Autres noms, pour la recherche [ajout web] ; le premier sert de nom affiché si la base n'en a pas. */
  var ALIAS = {
    'H[+]': ['ion hydrogène', 'ion oxonium', 'ion hydronium'], 'OH[-]': ['ion hydroxyde', 'hydroxyde', 'soude', 'potasse'],
    'Na[+]': ['ion sodium'], 'K[+]': ['ion potassium'], 'Cl[-]': ['ion chlorure'], 'Br[-]': ['ion bromure'], 'I[-]': ['ion iodure'],
    'Ag[+]': ['ion argent'], 'Ca[2+]': ['ion calcium'], 'Mg[2+]': ['ion magnésium'], 'Ba[2+]': ['ion baryum'], 'Cu[2+]': ['ion cuivre(II)'],
    'Zn[2+]': ['ion zinc'], 'Al[3+]': ['ion aluminium'], 'Fe[2+]': ['ion fer(II)', 'ion ferreux'], 'Fe[3+]': ['ion fer(III)', 'ion ferrique'],
    'Pb[2+]': ['ion plomb(II)'], 'Mn[2+]': ['ion manganèse(II)'], 'HCO3[-]': ['ion hydrogénocarbonate', 'bicarbonate'],
    'CO3[2-]': ['ion carbonate'], 'CO2(aq)': ['dioxyde de carbone dissous'], 'H3PO4(aq)': ['acide phosphorique'],
    'H2PO4[-]': ['ion dihydrogénophosphate'], 'HPO4[2-]': ['ion hydrogénophosphate'], 'PO4[3-]': ['ion phosphate'],
    'MnO4[-]': ['ion permanganate'], 'Cr2O7[2-]': ['ion dichromate'], 'S2O3[2-]': ['ion thiosulfate'],
    'Acide éthanoïque(aq)': ['acide acétique', 'vinaigre'], 'Ethanoate(aq)': ['ion éthanoate', 'ion acétate']
  };

  /** Solutions courantes [ajout web] : le nombre est le coefficient appliqué à la concentration apportée. */
  especes.SOLUTIONS = [
    ['Acide chlorhydrique', { 'H[+]': 1, 'Cl[-]': 1 }], ['Acide nitrique', { 'H[+]': 1, 'NO3[-]': 1 }],
    ['Acide sulfurique', { 'H[+]': 2, 'SO4[2-]': 1 }], ['Acide éthanoïque (acétique)', { 'Acide éthanoïque(aq)': 1 }],
    ['Acide méthanoïque', { 'Acide méthanoïque(aq)': 1 }], ['Acide benzoïque', { 'Acide benzoïque(aq)': 1 }],
    ['Acide phosphorique', { 'H3PO4(aq)': 1 }], ['Hydroxyde de sodium (soude)', { 'Na[+]': 1, 'OH[-]': 1 }],
    ['Hydroxyde de potassium (potasse)', { 'K[+]': 1, 'OH[-]': 1 }], ['Ammoniac', { 'NH3(aq)': 1 }],
    ['Hydrogénocarbonate de sodium', { 'Na[+]': 1, 'HCO3[-]': 1 }], ['Carbonate de sodium', { 'Na[+]': 2, 'CO3[2-]': 1 }],
    ['Chlorure de sodium', { 'Na[+]': 1, 'Cl[-]': 1 }], ['Chlorure de baryum', { 'Ba[2+]': 1, 'Cl[-]': 2 }],
    ['Nitrate d’argent', { 'Ag[+]': 1, 'NO3[-]': 1 }], ['Sulfate de sodium', { 'Na[+]': 2, 'SO4[2-]': 1 }],
    ['Sulfate de cuivre(II)', { 'Cu[2+]': 1, 'SO4[2-]': 1 }], ['Sulfate de fer(II)', { 'Fe[2+]': 1, 'SO4[2-]': 1 }],
    ['Permanganate de potassium', { 'K[+]': 1, 'MnO4[-]': 1 }]
  ].map(function (s) { return { nom: s[0], especes: s[1] }; });

  var FAMILLES = [
    ['courantes', 'Courantes', function (e) { return especes.COURANTES.indexOf(e.id) >= 0; }],
    ['simples', 'Ions simples', function (e) { return /^(cation_simple|anion_simple|ion)$/.test(e.sousType); }],
    ['acides', 'Acides et bases', function (e) { return e.sousType === 'acide'; }],
    ['complexes', 'Complexes', function (e) { return e.sousType === 'complexe'; }],
    ['solides', 'Solides', function (e) { return e.famille === 'mineral'; }],
    ['organiques', 'Organiques', function (e) { return e.famille === 'organique'; }],
    ['toutes', 'Toutes', function () { return true; }]
  ];
  var GENRES = [['', 'Tous les genres'], ['acide', 'Acides et bases'], ['alcool', 'Alcools et phénols'], ['aldehyd_cetone', 'Aldéhydes et cétones'],
    ['benzene', 'Benzène et dérivés'], ['amid_amin', 'Amides et amines'], ['alc', 'Alcanes, alcènes, alcynes'], ['aminoacide', 'Aminoacides'],
    ['complexe', 'Complexes']];
  var TRIS = [['pertinence', 'Pertinence'], ['nom', 'Nom'], ['masse', 'Masse molaire'], ['conductivite', 'Conductivité']];

  /** Nom usuel : synonyme de la base, sinon premier alias, sinon rien. */
  especes.nom = function (id) {
    var e = ui.moteur.espece(id);
    return (e && e.synonyme) || (ALIAS[id] && ALIAS[id][0]) || '';
  };
  // La base range ces ions parmi les acides et bases ; dans un dosage courant, ils ne réagissent pas.
  var SPECTATEURS = ['NO3[-]', 'SO4[2-]'];
  function nomFamille(e) {
    if (SPECTATEURS.indexOf(e.id) >= 0) return 'ion';
    if (e.famille === 'mineral') return 'solide';
    if (e.sousType === 'complexe') return e.famille === 'organique' ? 'complexe organique' : 'complexe';
    if (e.famille === 'organique') return 'organique';
    if (e.sousType === 'acide') return 'acide ou base';
    return e.charge ? 'ion' : 'espèce dissoute';
  }

  /* --------------------------------------------------------- Recherche */

  var ACCENTS = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36F) + ']', 'g');
  function mots(texte) {
    return String(texte).toLowerCase().normalize('NFD').replace(ACCENTS, '').replace(/[\[\]()\s',’.:]+/g, ' ').trim();
  }
  function serrer(texte) { return mots(texte).replace(/ /g, ''); }
  /** Texte sans accents, majuscules ni ponctuation, pour comparer. */
  especes.serrer = serrer;

  var index = null;
  /** Une ligne par espèce, construite au premier affichage de la recherche. */
  function construire() {
    if (index) return index;
    var vus = Object.create(null);
    index = [];
    ui.moteur.toutes().forEach(function (e) {
      if (vus[e.id]) return;                               // As2O3(s) figure deux fois dans la base
      vus[e.id] = true;
      var champs = [e.id, e.synonyme, e.formule].concat(ALIAS[e.id] || []).filter(Boolean);
      var courante = especes.COURANTES.indexOf(e.id);
      index.push({ e: e, champs: champs, serre: '|' + champs.map(serrer).join('|') + '|', mots: ' ' + champs.map(mots).join(' ') + ' ',
        courante: courante < 0 ? 999 : courante });
    });
    return index;
  }
  /** Rang de pertinence (§ 7.2) : 1 exact avec la casse, 2 exact, 3 début d'un mot, 4 ailleurs, 9 absent. */
  function rang(l, brut, serre, enMots) {
    if (l.champs.indexOf(brut) >= 0) return 1;
    if (l.serre.indexOf('|' + serre + '|') >= 0) return 2;
    if (l.serre.indexOf('|' + serre) >= 0 || l.mots.indexOf(' ' + enMots) >= 0) return 3;
    return l.serre.indexOf(serre) >= 0 ? 4 : 9;
  }
  function comparer(tri) {
    function pertinence(a, b) {
      return a.r - b.r || a.l.courante - b.l.courante || b.casse - a.casse || a.l.e.id.length - b.l.e.id.length || (a.l.e.id < b.l.e.id ? -1 : 1);
    }
    if (tri === 'nom') return function (a, b) { return a.l.e.id.localeCompare(b.l.e.id, 'fr'); };
    if (tri === 'masse') return function (a, b) { return a.l.e.masseMolaire - b.l.e.masseMolaire || pertinence(a, b); };
    if (tri === 'conductivite') return function (a, b) { return conductiviteMolaire(b.l.e) - conductiviteMolaire(a.l.e) || pertinence(a, b); };
    return pertinence;
  }
  /** Espèces répondant à un texte. o : { famille, genre, tri, formule, mode }. null : formule mal écrite. */
  especes.chercher = function (texte, o) {
    o = o || {};
    var brut = String(texte || '').trim(), serre = serrer(brut), enMots = mots(brut), famille = o.famille || 'courantes', permises = null;
    if (o.formule) {
      if (!brut) return [];
      var trouvees = ui.moteur.chercherParFormuleBrute(brut, o.mode || 'egal');
      if (!trouvees) return null;
      permises = trouvees.map(function (e) { return e.id; });
    }
    // Un texte tapé cherche dans toute la base, même si le filtre est resté sur « Courantes ».
    if (famille === 'courantes' && (serre || permises)) famille = 'toutes';
    var filtre = FAMILLES.filter(function (f) { return f[0] === famille; })[0][2], retenues = [];
    construire().forEach(function (l) {
      if (!filtre(l.e) || (famille === 'organiques' && o.genre && (l.e.genre || l.e.sousType) !== o.genre)) return;
      if (permises && permises.indexOf(l.e.id) < 0) return;
      var r = permises || !serre ? 3 : rang(l, brut, serre, enMots);
      if (r < 9) retenues.push({ l: l, r: r, casse: l.e.id.indexOf(brut) >= 0 ? 1 : 0 });
    });
    return retenues.sort(comparer(o.tri)).map(function (x) { return x.l.e; });
  };

  /* --------------------------------------------- Écran de recherche */

  function selecteur(etiquette, choix, valeur, surChange) {
    var id = ui.identifiant('choix');
    var s = el('select', { id: id, on: { change: function () { surChange(s.value); } } }, choix.map(function (c) { return el('option', { value: c[0], texte: c[1] }); }));
    s.value = valeur;
    return el('div', { classe: 'champ' }, [el('label', { 'for': id, texte: etiquette }), s]);
  }
  var TOUCHES = ['H', 'C', 'N', 'O', 'Na', 'Mg', 'Al', 'S', 'Cl', 'K', 'Ca', 'Cr', 'Mn', 'Fe', 'Cu', 'Zn', 'Br', 'Ag', 'I', 'Ba', 'Pb',
    '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '[+]', '[2+]', '[3+]', '[-]', '[2-]', '[3-]'];
  var MODES = [['egal', 'Exactement cette formule'], ['inf', 'Ces atomes, en nombre inférieur ou égal'],
    ['sup', 'Ces atomes, en nombre supérieur ou égal'], ['parmi', 'Ces atomes, en nombre quelconque']];

  /** Recherche réutilisable. o : { surChoix(id), dejaLa() -> [id] }. Rend { element, champ, rafraichir }. */
  especes.recherche = function (o) {
    var reglage = { famille: 'courantes', genre: '', tri: 'pertinence', formule: false, mode: 'egal' };
    var limite = 40, attente = null, idChamp = ui.identifiant('recherche');
    var champ = el('input', { type: 'search', id: idChamp, autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', 'data-focus': true,
      on: { input: function () { clearTimeout(attente); attente = setTimeout(neuve, 150); } } });
    var etiquette = el('label', { 'for': idChamp }), compte = el('p', { classe: 'note', role: 'status' });
    var liste = el('ul', { classe: 'liste-especes' }), genre = el('div'), clavier = el('div', { classe: 'clavier-formule', hidden: true });
    var mode = selecteur('Chercher', MODES, 'egal', function (v) { reglage.mode = v; neuve(); });
    var parNom = ui.bouton('Par nom', function () { choisirMode(false); }), parFormule = ui.bouton('Par formule', function () { choisirMode(true); });

    TOUCHES.forEach(function (t) {
      clavier.appendChild(el('button', { texte: t, 'aria-label': 'Ajouter ' + t, on: { click: function () { champ.value += t; neuve(); } } }));
    });
    clavier.appendChild(el('button', { classe: 'large', texte: 'Effacer', on: { click: function () { champ.value = ''; neuve(); } } }));

    function choisirMode(formule) {
      reglage.formule = formule;
      parNom.setAttribute('aria-pressed', String(!formule)); parFormule.setAttribute('aria-pressed', String(formule));
      clavier.hidden = mode.hidden = !formule;
      filtres.hidden = formule;                            // les réponses restent près du clavier de formules
      etiquette.textContent = formule ? 'Formule brute, par exemple BaSO4, Ag[+] ou CrO4[2-]' : 'Nom ou formule';
      neuve();
    }
    function neuve() { clearTimeout(attente); limite = 40; dessiner(); }
    function ligne(e, deja) {
      var nom = especes.nom(e.id);
      return el('li', null, el('button', { classe: 'ligne-espece', 'data-id': e.id, on: { click: function () { o.surChoix(e.id); } } }, [
        el('span', { classe: 'principal-ligne' }, ui.formule(e.id)),
        el('span', { classe: 'detail-ligne', texte: (nom && nom !== e.id ? nom + ' — ' : '') + nomFamille(e) }),
        deja && el('span', { classe: 'marque', texte: 'déjà ajoutée' })
      ]));
    }
    function dessiner() {
      var texte = champ.value.trim(), trouvees = especes.chercher(texte, reglage.formule ? { formule: true, mode: reglage.mode } : reglage), deja = o.dejaLa ? o.dejaLa() : [];
      ui.vider(liste);
      genre.hidden = reglage.famille !== 'organiques';
      if (trouvees === null) {
        compte.textContent = ui.typo('La formule « ' + texte + ' » n’est pas reconnue. Les majuscules comptent (BaSO4 et non baso4) et les parenthèses ne sont pas acceptées.');
        return;
      }
      if (!trouvees.length) {
        compte.textContent = ui.typo(!texte ? 'Composez une formule.' : 'Aucune espèce ne correspond à « ' + texte + ' ». Essayez la formule (par exemple SO4) ou un autre nom.');
        return;
      }
      compte.textContent = trouvees.length === 1 ? '1 espèce trouvée' : trouvees.length + ' espèces trouvées';
      trouvees.slice(0, limite).forEach(function (e) { liste.appendChild(ligne(e, deja.indexOf(e.id) >= 0)); });
      if (trouvees.length > limite) {
        liste.appendChild(el('li', null, ui.bouton('Afficher la suite (' + (trouvees.length - limite) + ')', function () {
          var debut = limite;
          limite += 200; dessiner();
          var b = liste.children[debut] && liste.children[debut].querySelector('button');
          if (b) b.focus();
        })));
      }
    }
    genre.appendChild(selecteur('Genre', GENRES, '', function (v) { reglage.genre = v; neuve(); }));
    var filtres = el('div', { classe: 'filtres' }, [
      selecteur('Famille', FAMILLES, 'courantes', function (v) { reglage.famille = v; neuve(); }), genre,
      selecteur('Tri', TRIS, 'pertinence', function (v) { reglage.tri = v; neuve(); })]);
    var element = el('div', { classe: 'recherche' }, [
      el('div', { classe: 'bascule', role: 'group', 'aria-label': 'Façon de chercher' }, [parNom, parFormule]),
      el('div', { classe: 'champ' }, [etiquette, champ]), clavier, mode,
      filtres, compte, liste]);
    choisirMode(false);
    return { element: element, champ: champ, rafraichir: dessiner };
  };

  /** Recherche dans une boîte. Rend l'identifiant choisi, ou null. */
  especes.choisir = function (o) {
    return new Promise(function (resolve) {
      var choix = null, boite;
      var r = especes.recherche({ dejaLa: o && o.dejaLa, surChoix: function (id) { choix = id; boite.fermer(); } });
      boite = ui.dialogue({ titre: (o && o.titre) || 'Choisir une espèce', corps: r.element, large: true, classe: 'pleine',
        boutons: [{ texte: 'Annuler', annuler: true }], surFermeture: function () { resolve(choix); } });
    });
  };

  /* ---------------------------------------------------- Fiche « Quantité » */

  var UNITES = [['molL', 'Concentration molaire (mol/L)', 'mol/L'], ['mol', 'Quantité de matière (mol)', 'mol'],
    ['g', 'Masse (g)', 'g'], ['gL', 'Concentration massique (g/L)', 'g/L']];
  /** Concentration molaire (mol/L) ; volume en mL, masse molaire en g/mol. */
  especes.convertir = function (x, unite, volume, masseMolaire) {
    var litres = volume / 1000;
    if (unite === 'mol') return x / litres;
    if (unite === 'g') return x / masseMolaire / litres;
    if (unite === 'gL') return x / masseMolaire;
    return x;
  };
  /** Alerte, sans blocage, sur une concentration improbable. */
  function alerteForte(c) { return c > 20 ? 'Plus de 20 mol/L : valeur très élevée. Vérifiez le nombre et l’unité.' : ''; }
  /** Conductivité molaire ionique vraie, en 10⁻⁴ S·m²/mol : la base la donne divisée par la charge. */
  function conductiviteMolaire(e) { return (Number(e.conductivite) || 0) * Math.abs(e.charge); }
  especes.conductiviteMolaire = conductiviteMolaire;
  /** Demande une quantité. o : { concentration, volume, lieu: 'becher'|'burette' }. Rend mol/L ou null. */
  especes.demanderQuantite = function (id, o) {
    return new Promise(function (resolve) {
      var e = ui.moteur.espece(id), unite = 'molL', reponse = null, M = e.masseMolaire;
      var conversion = el('p', { classe: 'conversion', role: 'status' }), unitesVues = {};
      var champ = ui.champNombre({ etiquette: 'Valeur', valeur: o.concentration, unite: 'mol/L', surSaisie: convertir,
        alerte: function (x) { return alerteForte(especes.convertir(x, unite, o.volume, M)); } });
      var note = el('p', { classe: 'note', texte: (o.lieu === 'burette' ? 'Quantité contenue dans la burette entière (' : 'Quantité contenue dans tout le bécher (') + ui.nombreSaisie(o.volume) + ' mL).' });
      function convertir() {
        var x = champ.valeur();
        note.hidden = !/^(mol|g)$/.test(unite);            // une concentration ne dépend pas du volume
        conversion.textContent = isNaN(x) ? '' : ui.typo('soit ' + ui.ecrireNombre(especes.convertir(x, unite, o.volume, M), 3) + ' mol/L dans ' + ui.nombreSaisie(o.volume) + ' mL');
      }
      var radios = ui.radios('Donner la quantité par', UNITES.map(function (u) {
        unitesVues[u[0]] = u[2];
        return { valeur: u[0], texte: u[1], desactive: !(M > 0) && /^g/.test(u[0]) };
      }), 'molL', function (v) { unite = v; champ.element.querySelector('.unite').textContent = unitesVues[v]; champ.erreur(''); champ.avertir(); convertir(); });
      champ.champ.setAttribute('data-focus', '');
      convertir();
      ui.dialogue({
        titre: 'Quantité ' + ui.avecDe(id), surFermeture: function () { resolve(reponse); },
        corps: [champ.element, conversion, radios,
          !(M > 0) && el('p', { classe: 'note', texte: 'Masse molaire inconnue : les grammes ne peuvent pas être convertis.' }),
          note, ficheEspece(e)],
        boutons: [{ texte: 'Annuler', annuler: true }, { texte: 'Valider', principal: true, action: function () {
          var x = champ.lire();
          if (isNaN(x)) { champ.champ.focus(); return false; }
          var c = Number(especes.convertir(x, unite, o.volume, M).toPrecision(12));
          if (!isFinite(c) || !(c > 0)) { champ.erreur(c > 0 ? 'Ce nombre est trop grand.' : 'Ce nombre est trop petit.'); champ.champ.focus(); return false; }
          reponse = c;
        } }]
      });
    });
  };
  /** Formule d'une espèce, sous la forme « corps[charge] » que ui.formule sait mettre en indices et exposants.
   *  Certaines formules de la base sont semi-développées (« CH3COO- »). */
  especes.formuleDe = function (e) {
    var f = (e.formule || '').trim(), n = Math.abs(e.charge);
    if (!f) return ui.estFormule(e.id) ? e.id.replace(/\(aq\)$/, '') : ui.moteur.formuleDeComposition(e.atomes);
    if (!n) return f;
    var corps = f.replace(/\s*\[\d*[+-]\]$|\s+\d[+-]$|[+-]+$/, '');
    return corps === f ? f : corps + '[' + (n > 1 ? n : '') + (e.charge > 0 ? '+' : '-') + ']';
  };
  function ficheEspece(e) {
    var charge = e.charge;
    // Le titre de la boîte porte déjà un nom (« acide éthanoïque ») : le synonyme de la base en est un autre.
    var autre = !ui.estFormule(e.id) && e.synonyme && serrer(e.synonyme) !== serrer(ui.formuleTexte(e.id));
    var lignes = [[autre ? 'Autre nom' : 'Nom', especes.nom(e.id) || e.id], ['Formule', ui.formule(especes.formuleDe(e))],
      ['Charge', charge === 0 ? '0' : (charge > 0 ? '+' : '−') + Math.abs(charge)],
      ['Masse molaire', e.masseMolaire > 0 ? ui.ecrireNombre(e.masseMolaire, 5) + ' g/mol' : 'non renseignée']];
    if (charge) lignes.push(['Conductivité molaire', e.conductivite > 0 ? ui.nombreSaisie(conductiviteMolaire(e)) + ' × 10⁻⁴ S·m²/mol' : 'non renseignée']);
    return el('dl', { classe: 'fiche' }, lignes.map(function (l) { return el('div', null, [el('dt', { texte: l[0] }), el('dd', null, l[1])]); }));
  }

  /* ----------------------------------------- Modifier une solution */

  var LIEUX = { becher: 'le bécher', burette: 'la burette' };
  function solution(lieu) { return ui.etat.simulation[lieu]; }
  function ids(lieu) { return solution(lieu).especes.map(function (r) { return r.id; }); }

  especes.ajouter = async function (lieu, id) {
    var s = solution(lieu), deja = s.especes.filter(function (r) { return r.id === id; })[0];
    var c = await especes.demanderQuantite(id, { concentration: deja ? deja.concentration : undefined, volume: s.volume, lieu: lieu });
    if (c === null) return;
    ui.modifier(lieu, function (sim) {
      var r = sim[lieu].especes.filter(function (x) { return x.id === id; })[0];
      if (r) r.concentration = c; else sim[lieu].especes.push({ id: id, concentration: c });
    });
    ui.annoncer(ui.texteLu(id) + (deja ? ' : quantité modifiée' : ' ajoutée dans ' + LIEUX[lieu]));
  };
  /** Change la solution et propose d'annuler pendant 8 s. */
  function changerAvecRetour(lieu, texte, fn) {
    var avant = ui.copier(solution(lieu));
    ui.modifier(lieu, function (sim) { fn(sim[lieu]); });
    if (solution(lieu).especes.some(function (r) { return alerteForte(r.concentration); })) texte += '. Attention : plus de 20 mol/L';
    var numero = ui.message(texte, { action: { texte: 'Annuler', fn: function () { ui.modifier(lieu, function (sim) { sim[lieu] = avant; }); } } });
    // Toute autre modification de cette solution périme l'annulation : elle effacerait la suite du travail.
    var cesser = ui.sur('change', function (d) { if (d.portee === lieu) { cesser(); ui.fermerMessage(numero); } });
  }
  /** Des concentrations trop grandes pour être calculées ne sont jamais posées. */
  function calculables(s) {
    var ok = isFinite(s.volume) && s.especes.every(function (r) { return isFinite(r.concentration); });
    if (!ok) ui.message('Ce nombre est trop grand : la solution n’a pas été modifiée.', { type: 'erreur' });
    return ok;
  }
  function ajouterMelange(lieu, melange, c) {
    ui.modifier(lieu, function (sim) { verser(sim[lieu], melange, c); });
  }
  /** Ajoute une solution courante ; une espèce déjà présente est additionnée. */
  function verser(s, melange, c) {
    Object.keys(melange.especes).forEach(function (id) {
      var x = Number((melange.especes[id] * c).toPrecision(12)), r = s.especes.filter(function (y) { return y.id === id; })[0];
      if (r) r.concentration = Number((r.concentration + x).toPrecision(12)); else s.especes.push({ id: id, concentration: x });
    });
  }
  function choixSolution(etiquette, valeur, surChange) {
    return selecteur(etiquette, especes.SOLUTIONS.map(function (s, i) { return [String(i), s.nom]; }), String(valeur), function (v) { surChange(Number(v)); });
  }
  function boiteSolutions(lieu) {
    var i = 0, champ = ui.champNombre({ etiquette: 'Concentration', valeur: 0.01, unite: 'mol/L', alerte: alerteForte }), apercu = el('p', { classe: 'note' });
    function montrer() {
      var e = especes.SOLUTIONS[i].especes;
      ui.ajouter(ui.vider(apercu), 'Contient : ');
      Object.keys(e).forEach(function (id, k) { ui.ajouter(apercu, [k ? ', ' : '', e[id] > 1 ? e[id] + ' ' : '', ui.formule(id)]); });
    }
    montrer();
    ui.dialogue({ titre: 'Solutions courantes', corps: [choixSolution('Solution', 0, function (v) { i = v; montrer(); }), apercu, champ.element,
      el('p', { classe: 'note', texte: 'Les espèces s’ajoutent à celles déjà présentes, sans changer le volume.' })],
    boutons: [{ texte: 'Annuler', annuler: true }, { texte: 'Ajouter', principal: true, action: function () {
      var c = champ.lire();
      if (isNaN(c)) return false;
      ajouterMelange(lieu, especes.SOLUTIONS[i], c);
    } }] });
  }

  var DILUTIONS = {
    ajouter: { texte: 'Ajouter un volume d’eau', etiquette: 'Volume d’eau ajouté', unite: 'mL' },
    porter: { texte: 'Porter le volume total à', etiquette: 'Volume total', unite: 'mL' },
    multiplier: { texte: 'Multiplier toutes les concentrations par un facteur', etiquette: 'Facteur', unite: '' }
  };
  function boiteDilution(lieu) {
    var action = 'ajouter', s = solution(lieu), zone = el('div'), champ, resume = el('p', { classe: 'conversion', role: 'status' });
    function calculer() { var x = champ.valeur(); return isNaN(x) ? null : ui.moteur.diluer(s, action, x); }
    function montrer() {
      var n = calculer();
      resume.textContent = !n ? '' : ui.typo('Volume : ' + ui.nombreSaisie(n.volume) + ' mL. Concentrations multipliées par ' + ui.ecrireNombre(action === 'multiplier' ? champ.valeur() : s.volume / n.volume, 3) + '.');
    }
    function preparer() {
      var d = DILUTIONS[action];
      champ = ui.champNombre({ etiquette: d.etiquette, unite: d.unite, surSaisie: montrer });
      ui.vider(zone).appendChild(champ.element);
      montrer();
    }
    preparer();
    function appliquer(n) { if (calculables(n)) changerAvecRetour(lieu, 'Solution diluée : ' + ui.nombreSaisie(n.volume) + ' mL', function (c) { c.volume = n.volume; c.especes = n.especes; }); }
    ui.dialogue({ titre: 'Diluer', corps: [ui.radios('Façon de diluer', Object.keys(DILUTIONS).map(function (k) { return { valeur: k, texte: DILUTIONS[k].texte }; }), action,
      function (v) { action = v; preparer(); }), zone, resume],
    boutons: [{ texte: 'Annuler', annuler: true }, { texte: 'Diluer', principal: true, action: function () {
      if (isNaN(champ.lire())) return false;
      var n = calculer();
      if (action !== 'porter' || n.volume >= s.volume) { appliquer(n); return; }
      ui.confirmer({ titre: 'Volume plus petit', texte: 'Ce volume est plus petit que le volume actuel : les concentrations vont augmenter. Continuer ?' })
        .then(function (oui) { if (oui) appliquer(n); });
    } }] });
  }
  function multiplier(lieu, facteur, texte) {
    var n = ui.moteur.diluer(solution(lieu), 'multiplier', facteur);
    if (calculables(Object.assign({ volume: 1 }, n))) changerAvecRetour(lieu, texte, function (s) { s.especes = n.especes; });
  }
  function boiteModifier(lieu) {
    var boite;
    function item(texte, fn) { return ui.bouton(texte, function () { boite.fermer(); fn(); }); }
    boite = ui.dialogue({ titre: 'Modifier la solution', corps: el('div', { classe: 'liste-choix' }, [
      item('Diluer…', function () { boiteDilution(lieu); }),
      item('Concentrations × 10', function () { multiplier(lieu, 10, 'Concentrations multipliées par 10'); }),
      item('Concentrations ÷ 10', function () { multiplier(lieu, 0.1, 'Concentrations divisées par 10'); }),
      item('Vider', function () { changerAvecRetour(lieu, 'Solution vidée', function (s) { s.especes = []; }); })
    ]), boutons: [{ texte: 'Annuler', annuler: true }] });
  }

  /* -------------------------------------------------- Électroneutralité */

  /** Boîte § 7.5. Rend true si l'on peut continuer. */
  especes.verifierNeutralite = function (lieu) {
    var bilan = ui.moteur.electroneutralite(solution(lieu).especes);
    if (bilan.neutre) return Promise.resolve(true);
    return new Promise(function (resolve) {
      var suite = false, boite;
      function choisir(texte, fn) { return ui.bouton(texte, function () { suite = true; if (fn) fn(); boite.fermer(); }); }
      var manque = bilan.charge > 0 ? 'négatives' : 'positives';
      boite = ui.dialogue({
        titre: 'La solution n’est pas électriquement neutre', surFermeture: function () { resolve(suite); },
        corps: [el('p', { texte: 'Une solution contient toujours autant de charges positives que de charges négatives. Dans ' + LIEUX[lieu] + ', il manque des charges ' + manque + '.' }),
          el('div', { classe: 'liste-choix' }, bilan.propositions.map(function (ion) {
            var c = Math.abs(bilan.charge / ui.moteur.espece(ion).charge);
            return choisir('Ajouter ' + ui.formuleTexte(ion) + ' (' + ui.ecrireNombre(c, 3) + ' mol/L)', function () {
              ui.modifier(lieu, function (sim) { sim[lieu].especes = ui.moteur.neutraliser(sim[lieu].especes, ion); });
            });
          }).concat([choisir('Continuer quand même'), el('p', { classe: 'note', texte: 'Si vous continuez sans corriger, les résultats ne sont pas garantis.' })]))],
        boutons: [{ texte: 'Corriger les espèces', principal: true, annuler: true }]
      });
    });
  };

  /* --------------------------------------------- Étapes bécher et burette */

  /** Écran d'une solution, à enregistrer comme étape. */
  especes.ecran = function (lieu) {
    var volume, liste, neutralite, laterale, recherche = null, boutonAjouter;
    function choisi(id) { especes.ajouter(lieu, id); }
    function ajouterEspece() {
      if (recherche && laterale.offsetParent) { recherche.champ.focus(); return; }
      especes.choisir({ titre: 'Ajouter une espèce', dejaLa: function () { return ids(lieu); } }).then(function (id) { if (id) choisi(id); });
    }
    function ligne(r) {
      var nom = especes.nom(r.id);
      return el('li', { classe: 'espece-solution' }, [
        el('button', { classe: 'ligne-espece', 'aria-label': ui.texteLu(r.id) + ' : ' + ui.ecrireNombre(r.concentration, 3) + ' mol/L. Modifier la quantité', on: { click: function () { choisi(r.id); } } }, [
          el('span', { classe: 'principal-ligne' }, ui.formule(r.id)), nom && el('span', { classe: 'detail-ligne', texte: nom }),
          el('span', { classe: 'valeur-ligne', texte: ui.nombreSaisie(r.concentration) + ' mol/L' })]),
        el('button', { classe: 'bouton-icone', 'aria-label': 'Supprimer ' + ui.texteLu(r.id), title: 'Supprimer', on: { click: function () {
          var i = ids(lieu).indexOf(r.id);
          changerAvecRetour(lieu, 'Suppression ' + ui.avecDe(r.id), function (s) { s.especes = s.especes.filter(function (x) { return x.id !== r.id; }); });
          var corbeilles = liste.querySelectorAll('.bouton-icone');
          (corbeilles[Math.min(i, corbeilles.length - 1)] || boutonAjouter).focus();
        } } }, ui.icone('supprimer'))]);
    }
    function dessiner() {
      if (!liste) return;
      var s = solution(lieu), bilan = ui.moteur.electroneutralite(s.especes);
      if (document.activeElement !== volume.champ) volume.ecrire(s.volume);
      ui.vider(liste);
      s.especes.forEach(function (r) { liste.appendChild(ligne(r)); });
      if (!s.especes.length) liste.appendChild(el('li', { classe: 'vide', texte: 'Eau pure : aucune espèce ajoutée.' }));
      neutralite.className = 'etat-solution' + (bilan.neutre ? '' : ' attention');
      ui.vider(neutralite);
      ui.ajouter(neutralite, [ui.icone(bilan.neutre ? 'valider' : 'alerte'), el('span', { texte: bilan.neutre ? 'Solution électriquement neutre'
        : 'Charge non équilibrée : il manque des charges ' + (bilan.charge > 0 ? 'négatives' : 'positives') })]);
      if (recherche) recherche.rafraichir();
    }
    function preparerRecherche() {
      if (!laterale || recherche || !racine.matchMedia('(min-width: 56.25em)').matches) return;
      recherche = especes.recherche({ surChoix: choisi, dejaLa: function () { return ids(lieu); } });
      laterale.appendChild(recherche.element);
    }
    ui.sur('change', function (d) { if (d.portee === lieu) dessiner(); });
    ui.sur('simulation', dessiner);
    ui.sur('taille', preparerRecherche);
    return {
      titre: lieu === 'becher' ? 'Bécher' : 'Burette',
      monter: function (conteneur) {
        volume = ui.champNombre({ etiquette: lieu === 'becher' ? 'Volume de la solution dosée' : 'Volume maximal versé', valeur: solution(lieu).volume, unite: 'mL',
          surSaisie: function (x) {
            if (isNaN(x) || x === solution(lieu).volume) return;
            ui.modifier(lieu, function (sim) { sim[lieu].volume = x; });
          } });
        liste = el('ul', { classe: 'liste-solution' });
        neutralite = el('p', { classe: 'etat-solution', role: 'status' });
        laterale = el('section', { classe: 'colonne laterale', 'aria-label': 'Ajouter une espèce' }, el('h3', { texte: 'Ajouter une espèce' }));
        conteneur.appendChild(el('div', { classe: 'deux-colonnes' }, [
          el('section', { classe: 'colonne' }, [
            el('h2', { texte: lieu === 'becher' ? 'Dans le bécher : solution dosée' : 'Dans la burette : solution titrante' }),
            volume.element,
            el('p', { classe: 'note', texte: 'Changer le volume ne change pas les concentrations. Pour ajouter de l’eau, utilisez « Diluer ». Température : 25 °C.' }),
            el('h3', { texte: 'Espèces introduites' }), liste, neutralite,
            el('div', { classe: 'boutons' }, [
              boutonAjouter = ui.bouton('Ajouter une espèce', ajouterEspece, { icone: 'plus' }),
              ui.bouton('Solutions courantes', function () { boiteSolutions(lieu); }, { icone: 'becher' }),
              ui.bouton('Modifier la solution', function () { boiteModifier(lieu); }, { icone: 'modifier' })])]),
          laterale]));
        preparerRecherche();
      },
      afficher: function () { preparerRecherche(); dessiner(); },
      masquer: function () { if (!isNaN(volume.valeur())) volume.erreur(''); else volume.ecrire(solution(lieu).volume); },
      verifier: function () {
        if (!volume || ui.etat.etape !== lieu || !isNaN(volume.lire())) return true;
        volume.champ.focus();
        return false;
      },
      valider: async function (o) {
        if (!this.verifier()) return false;
        var zeros = solution(lieu).especes.some(function (r) { return !(r.concentration > 0); });
        if (zeros) ui.modifier(lieu, function (sim) { sim[lieu].especes = sim[lieu].especes.filter(function (r) { return r.concentration > 0; }); });
        if (!(o && o.silencieux) && !(await especes.verifierNeutralite(lieu))) return false;
        return lieu === 'becher' || especes.preparerEquilibre(o);
      },
      secondaire: lieu === 'burette' ? { texte: 'Tracer le pH', fn: function () { especes.tracer('pH'); } } : null
    };
  };

  /** Fin de l'étape « Burette » : titre automatique et espèces possibles. */
  especes.preparerEquilibre = function (o) {
    var sim = ui.etat.simulation;
    if (!sim.becher.especes.length && !sim.burette.especes.length) {
      ui.message('Ajoutez au moins une espèce dans le bécher ou dans la burette.', { type: 'erreur' });
      return false;
    }
    var titre = especes.titre(sim);
    if (!(o && o.silencieux) && sim.presentation.titre === ui.etat.titreAuto && ui.etat.titreAuto !== titre) {
      ui.etat.titreAuto = titre;
      ui.modifier('presentation', function (s) { s.presentation.titre = titre; });
    }
    ui.etat.especes = ui.moteur.especesPossibles(sim);
    return true;
  };
  especes.titre = function (sim) {
    function contenu(s) {
      var l = s.especes.filter(function (r) { return r.concentration > 0; });
      if (!l.length) return 'd’eau pure';
      return ui.avecDe(l[0].id) + quantite(l[0]) + l.slice(1).map(function (r) { return ', ' + ui.formuleTexte(r.id) + quantite(r); }).join('');
    }
    function quantite(r) { return ' (' + ui.nombreSaisie(r.concentration) + ' mol/L)'; }
    return 'Dosage de ' + ui.nombreSaisie(sim.becher.volume) + ' mL ' + contenu(sim.becher) + ' par ' + ui.nombreSaisie(sim.burette.volume) + ' mL ' + contenu(sim.burette);
  };

  /** Le titre a-t-il été écrit par l'application, ou par Dozzzaqueux 3.51 ? Celui de 3.51 se reconnaît à sa
   *  forme, « Dosage de 50mL de H[+] (0.01 mol/L),  par 20mL  de … » : dans certains exemples, il date
   *  d'avant la dernière modification des solutions. Tout autre titre appartient à l'utilisateur. */
  var TITRE_351 = /^Dosage de [\d.E+-]+mL (?:de .+ \([\d.E+-]+ mol\/L\)|d.eau pure),  par [\d.E+-]+mL  (?:de .+ \([\d.E+-]+ mol\/L\)|d.eau pure)$/;
  especes.estTitreAuto = function (titre, sim) {
    function simple(t) { return String(t).replace(/[\s.,]/g, ''); }
    if (!titre) return false;
    return TITRE_351.test(titre) || [especes.titre(sim), ui.moteur.titreParDefaut(sim)].some(function (t) { return simple(t) === simple(titre); });
  };
  ui.sur('change', function (d) {
    var e = ui.etat, p = e.simulation.presentation;
    if ((d.portee === 'becher' || d.portee === 'burette') && e.titreAuto && p.titre === e.titreAuto) p.titre = e.titreAuto = especes.titre(e.simulation);
  });

  /* ------------------------------------------------- Composer un dosage */

  /** Va droit au graphique avec, au moins, la courbe demandée. */
  especes.tracer = function (expression) {
    var o = ui.etat.simulation.trace.ordonnees;
    if (!o.some(function (c) { return c.expression === expression; })) {
      ui.modifier('trace', function (sim) {
        sim.trace.ordonnees.push({ expression: expression, legende: expression, couleur: o.length ? ui.couleurDoz('#C00000') : ui.couleurDoz('#0000FF'), taillePoint: 2, epaisseur: 1,
          style: 'disque', joindre: true, echelle: o.length && expression === 'gamma' ? 'droite' : 'gauche' });
      });
    }
    return ui.etapes.aller('graphique');
  };

  function blocComposer(titre, valeurs, choix, etiquetteVolume) {
    var c = ui.champNombre({ etiquette: 'Concentration', valeur: valeurs.concentration, unite: 'mol/L', alerte: alerteForte });
    var v = ui.champNombre({ etiquette: etiquetteVolume, valeur: valeurs.volume, unite: 'mL' });
    return { concentration: c, volume: v, element: el('fieldset', { classe: 'bloc' }, [el('legend', { texte: titre }), choix, el('div', { classe: 'filtres' }, [c.element, v.element])]) };
  }
  /** Un sel de fer(II) et un permanganate face à face : dosage d'oxydoréduction. */
  function estRedox(a, b) {
    function contient(s, id) { return s.especes[id] !== undefined; }
    return (contient(a, 'Fe[2+]') && contient(b, 'MnO4[-]')) || (contient(b, 'Fe[2+]') && contient(a, 'MnO4[-]'));
  }
  /** Formulaire § 5.2, sur un seul écran. */
  especes.composer = function () {
    var S = especes.SOLUTIONS, choix = { becher: 0, burette: 7 }, grandeur = 'pH', zone = el('div'), boutons, boite;
    function precipitation() { var e = S[choix.burette].especes; return !!(e['Ag[+]'] || e['Ba[2+]']); }
    function adapter() {
      var p = precipitation();
      ui.vider(zone);
      grandeur = 'pH';
      if (p) zone.appendChild(ui.radios('Grandeur à tracer', [{ valeur: 'pH', texte: 'pH' }, { valeur: 'gamma', texte: 'Conductivité (gamma)' }], 'pH', function (v) { grandeur = v; }));
      if (boutons) boutons[2].element.lastChild.textContent = p ? 'Tracer' : 'Tracer le pH';
    }
    var b = blocComposer('Dans le bécher (solution dosée)', { concentration: 0.01, volume: 20 }, choixSolution('Solution', 0, function (i) { choix.becher = i; adapter(); }), 'Volume');
    var u = blocComposer('Dans la burette (solution titrante)', { concentration: 0.01, volume: 40 }, choixSolution('Solution', 7, function (i) { choix.burette = i; adapter(); }), 'Volume maximal versé');
    adapter();
    async function remplir(suite) {
      var redox = estRedox(S[choix.becher], S[choix.burette]) && await ui.confirmer({ titre: 'Dosage d’oxydoréduction',
        texte: 'Ce dosage est une oxydoréduction. Autoriser les réactions rédox ? L’exemple « Ions fer(II) par le permanganate » contient aussi des ions H⁺ dans la burette : pensez à en ajouter.',
        oui: 'Autoriser', non: 'Ne pas autoriser' });
      var sim = ui.simulationNeuve();
      sim.becher.volume = b.volume.valeur(); sim.burette.volume = u.volume.valeur();
      verser(sim.becher, S[choix.becher], b.concentration.valeur());
      verser(sim.burette, S[choix.burette], u.concentration.valeur());
      if (redox) sim.options.empecherRedox = false;
      ui.remplacer(sim);
      ui.etat.modifie = true;
      await suite();
    }
    function action(suite) {
      return function () {
        var faux = [b.concentration, b.volume, u.concentration, u.volume].filter(function (c) { return isNaN(c.lire()); });
        if (faux.length) { faux[0].champ.focus(); return false; }
        ui.fichiers.avantRemplacer().then(function (oui) { if (oui) { boite.fermer(); remplir(suite); } });
        return false;                                      // la boîte reste ouverte si l'on renonce
      };
    }
    boutons = [{ texte: 'Annuler', annuler: true },
      { texte: 'Voir les étapes', action: action(function () { return ui.etapes.aller('becher'); }) },
      { texte: 'Tracer le pH', principal: true, action: action(function () { return especes.tracer(grandeur); }) }];
    boite = ui.dialogue({ titre: 'Composer un dosage', large: true, corps: [el('div', { classe: 'blocs' }, [b.element, u.element]), zone], boutons: boutons });
    boutons[2].element.focus();
    adapter();
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
