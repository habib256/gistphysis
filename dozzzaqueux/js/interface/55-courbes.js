/*
 * Dozzzaqueux web — 55-courbes.js (lot B)
 * Grandeurs à tracer : évaluation, étape « Courbes », fiche d'une courbe, éditeur d'expression, échelles,
 * présentation, conductivités manquantes.
 * D'après Dozzzaqueux 3.51 de Jean-Marie Biansan (GNU GPL v2 ou ultérieure) : unit6.pas, unit1.pas:9030-9900.
 */
(function (racine) {
  'use strict';
  const ui = racine.Dozzz.ui, el = ui.el;
  // Assez contrastées sur fond blanc (§ 12.1) ; les couleurs d'un fichier ne sont jamais modifiées.
  const COULEURS = [['#0000FF', 'bleu'], ['#C00000', 'rouge'], ['#007A00', 'vert'], ['#A04A00', 'brun'], ['#A000A0', 'violet'], ['#006D77', 'bleu canard'],
    ['#000080', 'bleu marine'], ['#5A5A5A', 'gris'], ['#000000', 'noir'], ['#D0006F', 'rose foncé'], ['#6B6B00', 'olive'], ['#5B2C83', 'prune']];
  const STYLES = [['disque', 'Disque'], ['croix', 'Croix ×'], ['cercle', 'Cercle'], ['plus', 'Croix +']];

  function serree(e) { return String(e || '').replace(/\s+/g, ''); }
  function memeUnite(u) { return !u || /^\(?\s*sans unité\s*\)?$/i.test(u) ? '' : u; }
  function legendeDe(o) { return o.legende || o.expression; }
  // ------------------------------------------------------------------ textes affichés ; l'expression enregistrée ne change pas
  const EXPOSANTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  /** « p[Ag[+]] » s'affiche « p[Ag⁺] », « SO4[2-] » s'affiche « SO4²⁻ ». */
  function lisible(t) {
    return String(t || '').replace(/\[(\d*)([+-])\]/g, function (tout, n, signe) { return n.split('').map(function (c) { return EXPOSANTS[c]; }).join('') + (signe === '+' ? '⁺' : '⁻'); });
  }
  /** Nom court d'une légende trop longue. Une expression se coupe entre deux termes, jamais dans le nom d'une espèce. */
  function nomCourt(legende, expression) {
    const t = String(legende || expression || '');
    if (t.length <= 40) return t;
    if (serree(t) !== serree(expression)) return t.slice(0, 38).replace(/\[\d*[+-]?$/, '').replace(/\s+$/, '') + '…';
    let crochets = 0, parentheses = 0, terme = 0, coupe = 0;
    for (let i = 0; i < 34; i++) {
      const c = t[i];
      if (c === '[') crochets++; else if (c === ']') crochets--;
      if (crochets) continue;
      if (c === '(') parentheses++; else if (c === ')') parentheses--;
      if (!parentheses && i > 8 && /[+*/-]/.test(c)) terme = i + 1;
      if (i < 22) coupe = i + 1;
    }
    return terme ? t.slice(0, terme) + '…' : 'expression ' + t.slice(0, coupe || 22) + '…';
  }
  // Indices et exposants se dessinent avec des caractères ordinaires, réduits et décalés : les petits caractères
  // Unicode (le « moins » surtout) sont illisibles à cette taille.
  const HAUTS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−' };
  const ELEMENTS = ' H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm En Ma EDTA ';
  /** Rangs des chiffres en indice : ceux d'une formule (H3PO4, Fe(OH)3, I3⁻), pas ceux de V0 ni de log10. */
  function rangsIndices(t) {
    const r = {}, formule = /(?:(?:EDTA|[A-Z][a-z]?)\d*|[()]\d*)+/g;
    let m;
    while ((m = formule.exec(t))) {
      const symboles = m[0].match(/EDTA|[A-Z][a-z]?/g) || [], avant = t[m.index - 1] || '';
      if (!symboles.length || symboles.some(function (s) { return ELEMENTS.indexOf(' ' + s + ' ') < 0; }) || (/[A-Za-z]/.test(m[0][0]) && /[A-Za-zÀ-ÿ_]/.test(avant))) continue;
      const nombres = /([A-Za-z)])(\d+)/g;
      let n;
      while ((n = nombres.exec(m[0]))) {
        const debut = m.index + n.index + 1, suite = t.slice(debut + n[2].length);
        if (n[2][0] === '0' || /^[.,]\d/.test(suite)) continue;
        // un seul symbole : corps simple courant, ou charge ou état écrits juste après
        if (symboles.length === 1 && !/^(H|N|O|F|Cl|Br|I)$/.test(symboles[0]) && !/^(\((aq|s|g|l|c)\)|\[[A-Z]|[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻])/.test(suite)) continue;
        for (let i = 0; i < n[2].length; i++) r[debut + i] = true;
      }
    }
    // complexe à ligand nommé, comme dans ui.formule : Fe(Acac)2, Be(H2Citrate), AgGly2, H2Citrate
    const complexe = /((?:[A-Z][a-z]?\d*)+)(?:\((?=[^()]*[a-zà-ÿ]{2})[A-Za-zÀ-ÿ\d-]+\)\d*|[A-Z][a-z]{2,}\d*)/g;
    while ((m = complexe.exec(t))) {
      if (/[A-Za-zÀ-ÿ_]/.test(t[m.index - 1] || '') || m[1].match(/[A-Z][a-z]?/g).some(function (s) { return ELEMENTS.indexOf(' ' + s + ' ') < 0; })) continue;
      const debut = m.index;
      m[0].replace(/([A-Za-zÀ-ÿ)])(\d+)/g, function (tout, a, n, i) { for (let k = 1; k <= n.length; k++) r[debut + i + k] = true; return tout; });
    }
    t.replace(/\](\d+)(?=\((?:aq|s)\))/g, function (tout, n, i) { for (let k = 1; k <= n.length; k++) r[i + k] = true; return tout; });   // Fe4[Fe(CN)6]3(s)
    return r;
  }
  const connus = Object.create(null);
  let nbConnus = 0;
  /** Texte affiché, découpé : [{ t, n }], n = -1 pour un indice, 1 pour un exposant, 0 sinon. */
  function niveaux(texte) {
    const t = String(texte);
    if (connus[t]) return connus[t];
    const bas = rangsIndices(t), l = [];
    for (let i = 0; i < t.length; i++) {
      const c = t[i], code = c.charCodeAt(0), indice = code >= 0x2080 && code <= 0x2089;
      const n = HAUTS[c] ? 1 : indice || bas[i] ? -1 : 0, x = HAUTS[c] || (indice ? String(code - 0x2080) : c), d = l[l.length - 1];
      if (d && d.n === n) d.t += x; else l.push({ t: x, n: n });
    }
    if (++nbConnus > 1000) { Object.keys(connus).forEach(function (k) { delete connus[k]; }); nbConnus = 1; }
    return (connus[t] = l);
  }
  /** Le même texte pour une page : <sub> et <sup>. */
  function riche(texte) { return el('span', { classe: 'g-riche' }, niveaux(texte).map(function (m) { return m.n ? el(m.n < 0 ? 'sub' : 'sup', { texte: m.t }) : m.t; })); }
  function plat(t) { return String(t).normalize('NFD').replace(/[\u{300}-\u{36F}]/gu, '').toLowerCase(); }
  function sansRang(t) { return String(t || '').replace(/ \(caractère \d+\)\.?$/, '').replace(/\.$/, ''); }

  // ================================================================== évaluation
  /** Unité d'une expression faite d'une seule grandeur ; '' sinon (on ne devine rien). */
  function uniteDe(expression) {
    const e = serree(expression);
    let a;
    try { a = ui.moteur.analyserExpression(e, null); } catch (x) { return ''; }
    if (/^E\(.*\)-(ECS|ESM)$/.test(e)) return a.ok && a.variables.length === 1 ? 'V' : '';
    if (!a.ok || a.variables.length !== 1 || serree(a.explicite) !== e || serree(a.variables[0].nom) !== e) return /^(ECS|ESM)$/.test(e) ? 'V' : '';
    const f = a.variables[0].famille;
    return { V: 'mL', V0: 'mL', Vtotal: 'mL', gamma: 'S/m', c: 'mol/L', n: 'mol', Po: 'V', dpH_dV: '1/L', dpOH_dV: '1/L', dc: 'mol/L²', dn: 'mol/L', dpc: '1/L', dpn: '1/L', da: '1/L', dpa: '1/L' }[f] || '';
  }

  /** Remplit etat.valeurs depuis etat.resultat ; une courbe fausse est gardée et marquée (corrige D5). */
  function evaluer() {
    const etat = ui.etat, s = etat.simulation, r = etat.resultat;
    if (!r) { etat.valeurs = null; return { ok: false, erreurs: ['Le dosage n’est pas encore calculé.'] }; }
    const c = ui.moteur.calculerCourbes(s, r), erreurs = [];
    const v = etat.valeurs = {
      x: c.abscisse.ok ? c.abscisse.valeurs : [], uniteX: uniteDe(s.trace.abscisse), erreurX: c.abscisse.ok ? '' : sansRang(c.abscisse.erreur),
      ordonnees: c.ordonnees.map(function (o) { return o.ok ? o.valeurs : null; }),
      erreursCourbes: c.ordonnees.map(function (o) { return o.ok ? (o.valeurs.some(function (y) { return y !== null; }) ? '' : 'aucune valeur définie') : sansRang(o.erreur); }),
      unites: s.trace.ordonnees.map(function (o) { return uniteDe(o.expression); }),
      avertissements: c.avertissements, echelles: c.echelles, pH: null
    };
    if (v.erreurX) erreurs.push('Abscisse : ' + v.erreurX);
    v.erreursCourbes.forEach(function (e, k) { if (e) erreurs.push('Courbe ' + (k + 1) + ' : ' + e); });
    return { ok: !v.erreurX && v.erreursCourbes.some(function (e) { return !e; }), erreurs: erreurs };
  }
  function valeurs() { if (!ui.etat.valeurs) evaluer(); return ui.etat.valeurs; }
  /** pH à chaque point du résultat, évalué une fois. */
  function pH() {
    const v = valeurs();
    if (!v) return [];
    if (!v.pH) v.pH = ui.moteur.evaluerCourbe(ui.etat.simulation, ui.etat.resultat, 'pH').valeurs;
    return v.pH;
  }

  // ================================================================== modifications
  function cote(s, nom) { return s.trace.ordonnees.filter(function (o) { return (o.echelle === 'droite') === (nom === 'droite'); }); }
  function titreAuto(l) { return l.length === 1 ? legendeDe(l[0]) : ''; }
  function uniteAuto(l) { const u = l.map(function (o) { return uniteDe(o.expression); }); return u.length && u.every(function (x) { return x === u[0]; }) ? u[0] : ''; }
  /** Change le tracé ; les titres d'axes écrits à la main restent, les titres automatiques suivent (corrige D9). */
  function changer(fn) {
    ui.modifier('trace', function (s, etat) {
      const p = s.presentation, axes = [['gauche', 'labelYGauche', 'uniteYGauche'], ['droite', 'labelYDroite', 'uniteYDroite']];
      const auto = axes.map(function (a) {
        const l = cote(s, a[0]), t = serree(p[a[1]]);
        return { titre: !t || l.some(function (o) { return serree(legendeDe(o)) === t || serree(o.expression) === t; }), unite: !memeUnite(p[a[2]]) || memeUnite(p[a[2]]) === uniteAuto(l) || !l.length };
      });
      const x = serree(p.labelX) === serree(s.trace.abscisse) || !p.labelX, ux = !memeUnite(p.uniteX) || p.uniteX === uniteDe(s.trace.abscisse);
      fn(s, etat);
      axes.forEach(function (a, k) {
        const l = cote(s, a[0]);
        if (auto[k].titre) p[a[1]] = titreAuto(l);
        if (auto[k].unite) p[a[2]] = uniteAuto(l);
      });
      if (x) p.labelX = s.trace.abscisse;
      if (ux) p.uniteX = uniteDe(s.trace.abscisse);
    });
  }
  function couleurSuivante(s) {
    const prises = s.trace.ordonnees.map(function (o) { return ui.couleurCss(o.couleur).toUpperCase(); });
    for (let k = 0; k < 9; k++) if (prises.indexOf(COULEURS[k][0]) < 0) return COULEURS[k][0];
    return COULEURS[s.trace.ordonnees.length % 9][0];
  }
  /** Nouvelle ordonnée. Une grandeur d'une autre unité va à droite quand la gauche est déjà prise. */
  function nouvelle(s, expression) {
    const g = cote(s, 'gauche'), d = cote(s, 'droite'), u = uniteDe(expression);
    const droite = g.length && uniteAuto(g) !== u && (!d.length || uniteAuto(d) === u);
    return { expression: expression, legende: expression, couleur: ui.couleurDoz(couleurSuivante(s)), taillePoint: 2, epaisseur: 1, style: 'disque', joindre: true, echelle: droite ? 'droite' : 'gauche' };
  }
  /** Sans aucune ordonnée : pH en fonction de V. Ne remplace rien. */
  function parDefaut(simulation) {
    const t = simulation.trace;
    if (!t.abscisse) t.abscisse = 'V';
    if (t.ordonnees.length) return;
    t.ordonnees.push(nouvelle(simulation, 'pH'));
    const p = simulation.presentation;
    if (!p.labelYGauche) p.labelYGauche = 'pH';
    if (!p.labelX) { p.labelX = t.abscisse; p.uniteX = uniteDe(t.abscisse); }
  }
  function ajouter(expression) {
    const suite = function () { changer(function (s) { s.trace.ordonnees.push(nouvelle(s, expression)); }); };
    suite();
    if (utiliseGamma(expression)) verifierConductivites(ui.etat.simulation.trace.ordonnees.length - 1);
  }
  function supprimer(k) {
    const sim = ui.etat.simulation, o = sim.trace.ordonnees[k];
    changer(function (s, etat) { s.trace.ordonnees.splice(k, 1); etat.vue.masquees = {}; });
    ui.message('Courbe « ' + lisible(nomCourt(legendeDe(o), o.expression)) + ' » supprimée.', { action: { texte: 'Annuler', fn: function () {
      if (ui.etat.simulation !== sim) return;                 // un autre dosage a été ouvert entre-temps
      changer(function (s) { s.trace.ordonnees.splice(Math.min(k, s.trace.ordonnees.length), 0, o); });
    } } });
  }
  function court(t, n) { t = String(t); return t.length > n ? t.slice(0, n - 1) + '…' : t; }

  // ================================================================== conductivités manquantes (§ 12.4)
  function utiliseGamma(e) { return /(^|[^A-Za-z0-9_])gamma($|[^A-Za-z0-9_])/.test(e); }
  function ionsSansConductivite() {
    const r = ui.etat.resultat, s = ui.etat.simulation;
    if (!r || !s.trace.ordonnees.concat([{ expression: s.trace.abscisse }]).some(function (o) { return utiliseGamma(o.expression); })) return [];
    const propres = s.conductivites || {};
    return r.solutes.filter(function (e) { return Number(e.charge) !== 0 && !(Number(e.conductivite) > 0) && !(Number(propres[e.id]) > 0); }).map(function (e) { return e.id; });
  }
  /** Demande les conductivités ; annuler rend false. Rien n'est prérempli : une valeur inventée serait une fausse donnée. */
  function demanderConductivites(ions) {
    const liste = ions || ionsSansConductivite();
    return new Promise(function (resolve) {
      if (!liste.length) { resolve(true); return; }
      let reponse = false;
      const champs = liste.map(function (id) { return ui.champNombre({ etiquette: ui.nomParle(id) === id ? id : id + ' (' + ui.nomParle(id) + ')', unite: '0,1 mS·m²·mol⁻¹', valeur: '' }); });
      champs.forEach(function (c, k) { const t = c.element.querySelector('label'), u = c.element.querySelector('.unite'); ui.ajouter(u, riche(ui.vider(u) && '0,1 mS·m²·mol⁻¹')); ui.ajouter(ui.vider(t), riche(lisible(liste[k]) + (ui.nomParle(liste[k]) === liste[k] ? '' : ' (' + ui.nomParle(liste[k]) + ')'))); });
      ui.dialogue({
        titre: 'Conductivités manquantes',
        corps: [el('p', { texte: 'La conductivité de ' + (liste.length === 1 ? 'cet ion n’est pas dans la base' : 'ces ions n’est pas dans la base') + '. Valeur à chercher dans une table : conductivité molaire ionique divisée par la charge (par exemple 80 pour ' }, [riche(lisible('SO4[2-]')), ').'])]
          .concat(champs.map(function (c) { return c.element; }), [el('p', { classe: 'g-aide', texte: 'Une case laissée vide compte pour zéro : la conductivité calculée est alors trop petite.' })]),
        surFermeture: function () { resolve(reponse); },
        boutons: [{ texte: 'Annuler', annuler: true }, { texte: 'Valider', principal: true, action: function () {
          const v = {};
          let faux = null;
          champs.forEach(function (c, k) {
            if (!c.champ.value.trim()) { c.erreur(''); return; }
            const x = c.lire();
            if (isNaN(x)) faux = faux || c; else v[liste[k]] = x;
          });
          if (faux) { faux.champ.focus(); return false; }
          reponse = true;
          if (Object.keys(v).length) ui.modifier('trace', function (s) { s.conductivites = Object.assign({}, s.conductivites, v); });
          return true;
        } }]
      });
    });
  }
  let retiree = null;
  // le message ne dit plus vrai dès que la courbe est remise
  ui.sur('change', function () {
    if (retiree === null || !ui.etat.simulation.trace.ordonnees.some(function (o) { return utiliseGamma(o.expression); })) return;
    ui.fermerMessage(retiree); retiree = null;
  });
  function verifierConductivites(rang) {
    const ions = ionsSansConductivite(), sim = ui.etat.simulation;
    if (!ions.length) return;
    demanderConductivites(ions).then(function (ok) {
      if (ok || ui.etat.simulation !== sim) return;
      changer(function (s) { s.trace.ordonnees.splice(rang, 1); });
      retiree = ui.message('Conductivité retirée : des valeurs manquent.');
    });
  }

  // ================================================================== éditeur d'expression
  /** Champ d'expression avec contrôle différé et listes à toucher : { element, champ, valeur(), ok(), surEtat }. */
  function editeur(depart, surEtat) {
    const id = ui.identifiant('expression'), sim = ui.etat.simulation, res = ui.etat.resultat;
    const champ = el('textarea', { id: id, rows: '2', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', 'aria-describedby': id + '-etat', 'data-focus': '', classe: 'g-expression' });
    champ.value = depart || '';
    const etat = el('p', { id: id + '-etat', classe: 'g-etat-expression', role: 'status' });
    let bon = false, attente = null, faute = null;
    function controler() {
      clearTimeout(attente); attente = null;
      const t = champ.value;
      let r;
      if (!t.trim()) r = { ok: false, erreur: 'Écrivez une expression, ou touchez une grandeur ci-dessous.', vide: true };
      else r = res ? ui.moteur.evaluerCourbe(sim, res, t) : ui.moteur.analyserExpression(t, ui.moteur.contexteExpressions(sim, null));
      bon = r.ok; faute = r.ok || r.vide ? null : r;
      if (r.ok) {
        const y = (r.valeurs || []).filter(function (v) { return v !== null; });
        let min = Infinity, max = -Infinity;
        y.forEach(function (v) { if (v < min) min = v; if (v > max) max = v; });
        etat.textContent = 'Expression correcte.' + (y.length ? ' De ' + ui.ecrireNombre(min, 3) + ' à ' + ui.ecrireNombre(max, 3) + '.' : res ? ' Mais elle n’a aucune valeur définie dans ce dosage.' : '');
      } else etat.textContent = ui.typo(r.vide ? r.erreur : 'Cette expression n’est pas correcte : ' + r.erreur);
      etat.className = 'g-etat-expression' + (r.ok ? ' juste' : r.vide ? '' : ' faux');
      if (faute) champ.setAttribute('aria-invalid', 'true'); else champ.removeAttribute('aria-invalid');
      montrer.hidden = !(faute && faute.position >= 0);
      surEtat(bon, t);
    }
    const montrer = ui.bouton('Montrer l’erreur', function () { champ.focus(); champ.setSelectionRange(faute.position, faute.position + faute.longueur); }, { hidden: true });
    champ.addEventListener('input', function () { clearTimeout(attente); surEtat(false, champ.value); attente = setTimeout(controler, 300); });
    champ.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); controler(); } });
    function inserer(texte, recul) {
      const a = champ.selectionStart, b = champ.selectionEnd, avant = champ.value.slice(0, a);
      champ.value = avant + texte + champ.value.slice(b);
      const p = a + texte.length - (recul || 0);
      champ.focus(); champ.setSelectionRange(p, p);
      controler();
    }
    const grandeurs = listeGrandeurs(function (v) { inserer(v.nom); });
    const f = ui.moteur.fonctionsDisponibles(), courantes = ['+', '-', '*', '/', '^', 'log10', 'ln', 'exp', 'sqrt', 'sqr', 'abs', 'power', 'min', 'max'];
    const touches = function (l) { return el('div', { classe: 'g-touches' }, l.map(function (x) { return el('button', { classe: 'bouton', title: x.description, 'aria-label': x.nom + ' : ' + x.description, on: { click: function () { inserer(x.insertion, x.recul); } } }, x.nom); })); };
    setTimeout(controler, 0);
    return {
      champ: champ, ok: function () { if (attente) controler(); return bon; }, valeur: function () { return serree(champ.value) === champ.value ? champ.value : champ.value.trim(); }, inserer: inserer,
      element: el('div', { classe: 'champ g-editeur' }, [el('label', { 'for': id, texte: 'Expression' }), champ, etat, montrer,
        el('details', { classe: 'g-replie' }, [el('summary', { texte: 'Grandeurs' }), grandeurs]),
        el('details', { classe: 'g-replie' }, [el('summary', { texte: 'Opérations et fonctions' }), touches(f.filter(function (x) { return courantes.indexOf(x.nom) >= 0; })),
          el('details', { classe: 'g-replie' }, [el('summary', { texte: 'Plus de fonctions' }), touches(f.filter(function (x) { return courantes.indexOf(x.nom) < 0; }))])]),
        el('p', { classe: 'g-aide', texte: 'Un nombre s’écrit avec un point : 0.05. La virgule sépare les arguments : min(pH,7).' })])
    };
  }
  /** Liste filtrable des grandeurs, groupées par famille. */
  function listeGrandeurs(surChoix, familles) {
    const toutes = ui.moteur.variablesDisponibles(ui.etat.simulation, ui.etat.resultat).filter(function (v) { return !familles || familles.indexOf(v.famille) >= 0; });
    const zone = el('div', { classe: 'g-grandeurs' }), filtre = el('input', { type: 'search', 'aria-label': 'Filtrer les grandeurs', placeholder: 'Filtrer', autocomplete: 'off', autocapitalize: 'none', 'data-entree': '' });
    function remplir() {
      const q = plat(filtre.value.trim());
      ui.vider(zone);
      let famille = '', n = 0;
      toutes.forEach(function (v) {
        if (q && plat(v.nom + ' ' + v.description + ' ' + lisible(v.nom)).indexOf(q) < 0) return;
        if (!familles && v.famille !== famille) { famille = v.famille; zone.appendChild(el('h4', { texte: famille })); }
        n++;
        zone.appendChild(el('button', { classe: 'g-grandeur', on: { click: function () { surChoix(v); } } }, [el('b', { texte: v.nom }), el('span', { texte: v.description + (v.unite ? ' (' + v.unite + ')' : '') })]));
      });
      if (!n) zone.appendChild(el('p', { classe: 'g-aide', texte: 'Aucune grandeur ne correspond.' }));
    }
    filtre.addEventListener('input', remplir);
    remplir();
    return el('div', null, [toutes.length > 8 ? filtre : null, zone]);
  }
  /** Boîte qui rend une grandeur touchée. */
  function choisirGrandeur(titre, familles, surChoix) {
    const b = ui.dialogue({ titre: titre, large: true, corps: listeGrandeurs(function (v) { b.fermer(); surChoix(v.nom); }, familles), boutons: [{ texte: 'Annuler', annuler: true }] });
  }

  function choixCouleur(couleur, surChange) {
    const nom = el('span', { classe: 'g-nom-couleur' }), libre = el('input', { type: 'color', value: couleur.toLowerCase(), 'aria-label': 'Autre couleur' });
    const pastilles = COULEURS.map(function (c) {
      return el('button', { classe: 'g-pastille', 'aria-label': c[1], title: c[1], style: 'background:' + c[0], 'aria-pressed': 'false', on: { click: function () { poser(c[0]); } } });
    });
    function poser(c) {
      couleur = c.toUpperCase();
      const k = COULEURS.map(function (x) { return x[0]; }).indexOf(couleur);
      pastilles.forEach(function (p, i) { p.setAttribute('aria-pressed', String(i === k)); });
      nom.textContent = k >= 0 ? COULEURS[k][1] : 'autre couleur';
      libre.value = couleur.toLowerCase();
      surChange(couleur);
    }
    libre.addEventListener('input', function () { poser(libre.value); });
    const e = el('div', { classe: 'champ' }, [el('span', { classe: 'g-etiquette' }, ['Couleur : ', nom]), el('div', { classe: 'g-pastilles', role: 'group', 'aria-label': 'Couleur' }, pastilles.concat([libre]))]);
    poser(couleur);
    return e;
  }

  /** Réglages d'aspect communs à une courbe et à une colonne de mesures ; o est modifié. */
  function aspect(o, surChange) {
    const curseur = function (texte, cle) {
      const id = ui.identifiant('curseur'), v = el('output', { texte: String(o[cle]) }), c = el('input', { id: id, type: 'range', min: '1', max: '20', step: '1', value: String(o[cle]) });
      c.addEventListener('input', function () { o[cle] = Number(c.value); v.textContent = c.value; surChange(); });
      return el('div', { classe: 'champ g-curseur' }, [el('label', { 'for': id }, [texte + ' : ', v]), c]);
    };
    return [
      ui.radios('Échelle', [{ valeur: 'gauche', texte: 'À gauche' }, { valeur: 'droite', texte: 'À droite' }], o.echelle === 'droite' ? 'droite' : 'gauche', function (x) { o.echelle = x; surChange(); }),
      choixCouleur(ui.couleurCss(o.couleur), function (c) { o.couleur = ui.couleurDoz(c); surChange(); }),
      ui.radios('Point', STYLES.map(function (s) { return { valeur: s[0], texte: s[1] }; }), String(o.style || 'disque').toLowerCase(), function (x) { o.style = x; surChange(); }),
      curseur('Taille du point', 'taillePoint'),
      ui.caseACocher('Joindre les points', o.joindre, function (x) { o.joindre = x; surChange(); }),
      curseur('Épaisseur du trait', 'epaisseur')
    ];
  }
  function apercu(o) {
    const c = el('canvas', { width: 320, height: 88, classe: 'g-apercu', 'aria-hidden': 'true' });
    c.maj = function () {
      const x = c.getContext('2d'), S = new ui.graphique.SurfaceCanvas(x);
      x.setTransform(2, 0, 0, 2, 0, 0); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 160, 44);
      const q = { couleur: ui.couleurCss(o.couleur), style: String(o.style).toLowerCase(), taille: o.taillePoint, epaisseur: o.epaisseur, joindre: o.joindre };
      ui.graphique.echantillonVrai(S, q, 160, 44);
    };
    c.maj();
    return c;
  }

  /** Fiche d'une courbe : rang existant, ou null pour une nouvelle expression. */
  function fiche(rang, expression) {
    const s = ui.etat.simulation, neuve = rang === null;
    const o = neuve ? nouvelle(s, expression || '') : Object.assign({}, s.trace.ordonnees[rang]);
    let suit = !o.legende || o.legende === o.expression, boite = null;
    const idL = ui.identifiant('legende'), legende = el('input', { id: idL, type: 'text', value: legendeDe(o), autocomplete: 'off', maxlength: '200' });
    legende.addEventListener('input', function () { suit = legende.value === '' || legende.value === ed.valeur(); });
    const vue = apercu(o);
    const boutons = [{ texte: 'Annuler', annuler: true }, { texte: 'Valider', principal: true, action: function () {
      if (!ed.ok()) return false;
      const e = ed.valeur(), change = e !== o.expression || neuve;
      o.expression = e; o.legende = legende.value.trim() || e;
      changer(function (x) { if (neuve) x.trace.ordonnees.push(o); else x.trace.ordonnees[rang] = o; });
      if (change && utiliseGamma(e)) verifierConductivites(neuve ? ui.etat.simulation.trace.ordonnees.length - 1 : rang);
      return true;
    } }];
    const ed = editeur(o.expression, function (bon, t) { if (boutons[1].element) boutons[1].element.disabled = !bon; if (suit) legende.value = t.trim(); });
    boite = ui.dialogue({ titre: neuve ? 'Nouvelle courbe' : 'Courbe ' + (rang + 1), large: true, boutons: boutons, classe: 'g-fiche',
      corps: [ed.element, el('div', { classe: 'champ' }, [el('label', { 'for': idL, texte: 'Légende' }), legende])].concat(aspect(o, function () { vue.maj(); }), [vue]) });
    return boite;
  }
  function ficheAbscisse() {
    const boutons = [{ texte: 'Annuler', annuler: true }, { texte: 'Valider', principal: true, action: function () {
      if (!ed.ok()) return false;
      const e = ed.valeur();
      if (serree(e) !== serree(ui.etat.simulation.trace.abscisse)) changer(function (s, etat) { s.trace.abscisse = e; s.trace.echelles.horizontaleAuto = true; etat.vue.zoom = null; etat.vue.reticule = null; });
      return true;
    } }];
    const raccourcis = el('div', { classe: 'g-touches' }, ['V', 'pH', 'pOH'].map(function (n) { return el('button', { classe: 'bouton', on: { click: function () { ed.champ.value = ''; ed.inserer(n); } } }, n); }));
    const ed = editeur(ui.etat.simulation.trace.abscisse, function (bon) { if (boutons[1].element) boutons[1].element.disabled = !bon; });
    ui.dialogue({ titre: 'Abscisse', large: true, boutons: boutons, corps: [raccourcis, ed.element] });
  }

  // ================================================================== échelles et présentation
  function dialogueEchelles() {
    const e = ui.etat.simulation.trace.echelles, m = ui.graphique.construireModele({}) || {};
    const axes = [['Axe horizontal', 'horizontaleAuto', 'xmin', 'xmax', m.x, true], ['Axe de gauche', 'gaucheAuto', 'yminGauche', 'ymaxGauche', m.g, m.g && m.g.visible], ['Axe de droite', 'droiteAuto', 'yminDroite', 'ymaxDroite', m.d, !!m.d]]
      .filter(function (a) { return a[5]; });
    const lignes = axes.map(function (a) {
      let auto = e[a[1]] !== false;
      const min = ui.champNombre({ etiquette: 'De', libre: true, valeur: a[4] ? a[4].min : e[a[2]] }), max = ui.champNombre({ etiquette: 'À', libre: true, valeur: a[4] ? a[4].max : e[a[3]] });
      const bornes = el('div', { classe: 'g-bornes', hidden: auto }, [min.element, max.element]);
      return { a: a, min: min, max: max, auto: function () { return auto; },
        element: el('div', { classe: 'g-axe' }, [ui.radios(a[0], [{ valeur: 'auto', texte: 'Automatique' }, { valeur: 'manuel', texte: 'Bornes choisies' }], auto ? 'auto' : 'manuel', function (v) { auto = v === 'auto'; bornes.hidden = auto; }), bornes]) };
    });
    ui.dialogue({ titre: 'Échelles', corps: lignes.map(function (l) { return l.element; }), boutons: [{ texte: 'Annuler', annuler: true }, { texte: 'Valider', principal: true, action: function () {
      let faux = null;
      const lues = lignes.map(function (l) {
        if (l.auto()) return null;
        const a = l.min.lire(), b = l.max.lire();
        if (isNaN(a)) faux = faux || l.min; else if (isNaN(b)) faux = faux || l.max;
        else if (a === b) { l.max.erreur('Les deux bornes doivent être différentes.'); faux = faux || l.max; }
        return [Math.min(a, b), Math.max(a, b)];
      });
      if (faux) { faux.champ.focus(); return false; }
      ui.modifier('trace', function (s, etat) {
        lignes.forEach(function (l, k) { const x = s.trace.echelles; x[l.a[1]] = !lues[k]; if (lues[k]) { x[l.a[2]] = lues[k][0]; x[l.a[3]] = lues[k][1]; } });
        etat.vue.zoom = null;
      });
      return true;
    } }] });
  }

  function dialoguePresentation() {
    const p = Object.assign({}, ui.etat.simulation.presentation);
    const texte = function (etiquette, cle) { const id = ui.identifiant('texte'); return el('div', { classe: 'champ' }, [el('label', { 'for': id, texte: etiquette }), el('input', { id: id, type: 'text', value: p[cle] || '', autocomplete: 'off', maxlength: '400', on: { input: function (ev) { p[cle] = ev.target.value; } } })]); };
    const caseP = function (t, cle) { return ui.caseACocher(t, p[cle], function (v) { p[cle] = v; }); };
    const couleur = function (t, cle) { const id = ui.identifiant('couleur'); return el('div', { classe: 'champ g-ligne-couleur' }, [el('label', { 'for': id, texte: t }), el('input', { id: id, type: 'color', value: Number(p[cle]) < 0 ? (cle === 'couleurFond' ? '#ffffff' : '#000000') : ui.couleurCss(p[cle]), on: { input: function (ev) { p[cle] = ui.couleurDoz(ev.target.value); } } })]); };
    ui.dialogue({ titre: 'Présentation', large: true, corps: [texte('Titre du graphique', 'titre'),
      el('div', { classe: 'g-deux' }, [texte('Nom de l’axe horizontal', 'labelX'), texte('Unité', 'uniteX'), texte('Nom de l’axe de gauche', 'labelYGauche'), texte('Unité', 'uniteYGauche'), texte('Nom de l’axe de droite', 'labelYDroite'), texte('Unité', 'uniteYDroite')]),
      caseP('Grille de l’axe de gauche', 'grilleGauche'), caseP('Grille de l’axe de droite', 'grilleDroite'), caseP('Graduations', 'graduations'), caseP('Cadre', 'cadre'),
      el('details', { classe: 'g-replie' }, [el('summary', { texte: 'Couleurs' }), couleur('Fond', 'couleurFond'), couleur('Axes', 'couleurAxes'), couleur('Graduations', 'couleurGraduations'), couleur('Grille de gauche', 'couleurGrilleGauche'), couleur('Grille de droite', 'couleurGrilleDroite')])
    ], boutons: [{ texte: 'Annuler', annuler: true }, { texte: 'Valider', principal: true, action: function () { ui.modifier('presentation', function (s) { Object.assign(s.presentation, p); }); } }] });
  }

  // ================================================================== étape « Courbes »
  let zone = null, visible = false;
  function carte(o, k, erreur) {
    const cv = el('canvas', { width: 104, height: 48, classe: 'g-echantillon', 'aria-hidden': 'true' }), x = cv.getContext('2d');
    x.scale(2, 2);
    ui.graphique.echantillon(new ui.graphique.SurfaceCanvas(x), { couleur: ui.couleurCss(o.couleur), style: String(o.style || 'disque').toLowerCase(), taille: o.taillePoint, epaisseur: o.epaisseur, joindre: o.joindre }, 3, 12, 46, 1);
    const l = lisible(nomCourt(legendeDe(o), o.expression));
    return el('li', { classe: 'g-carte' + (erreur ? ' inutilisable' : '') }, [cv, el('div', { classe: 'g-carte-texte' }, [
      el('p', { classe: 'g-carte-nom' }, [el('b', { texte: (k + 1) + '. ' }), riche(l)]), l !== o.expression ? el('p', { classe: 'g-aide', texte: 'Expression : ' + o.expression }) : null,
      el('p', { classe: 'g-aide', texte: 'Échelle de ' + (o.echelle === 'droite' ? 'droite' : 'gauche') }), erreur ? el('p', { classe: 'g-erreur', texte: 'Inutilisable : ' + erreur }) : null]),
      el('div', { classe: 'g-carte-boutons' }, [ui.bouton('Modifier', function () { fiche(k); }, { icone: 'modifier', 'aria-label': 'Modifier la courbe ' + (k + 1) }), ui.bouton('Supprimer', function () { supprimer(k); }, { icone: 'supprimer', 'aria-label': 'Supprimer la courbe ' + (k + 1) })])]);
  }
  function remplir() {
    if (!visible || !zone) return;
    const s = ui.etat.simulation, v = valeurs(), presentes = s.trace.ordonnees.map(function (o) { return serree(o.expression); });
    const familles = {};
    ui.moteur.variablesDisponibles(s, ui.etat.resultat).forEach(function (x) { familles[x.famille] = true; });
    const direct = function (texte, e) { return ui.bouton(texte, function () { ajouter(e); }, { icone: 'plus', disabled: presentes.indexOf(e) >= 0 }); };
    const choix = function (texte, titre, f) { return ui.bouton(texte, function () { choisirGrandeur(titre, f, ajouter); }, { icone: 'plus' }); };
    ui.ajouter(ui.vider(zone), [
      el('section', { classe: 'g-bloc' }, [el('h2', { texte: 'Abscisse' }), el('div', { classe: 'g-abscisse' }, [el('p', null, [el('b', { texte: s.trace.abscisse }), v && v.uniteX ? ' (' + v.uniteX + ')' : '', s.trace.abscisse === 'V' ? ' : volume versé' : '']), ui.bouton('Changer', ficheAbscisse, { icone: 'modifier', id: 'g-changer-abscisse' })]),
        v && v.erreurX ? el('p', { classe: 'g-erreur', texte: 'Inutilisable : ' + v.erreurX }) : null]),
      el('section', { classe: 'g-bloc' }, [el('h2', { texte: 'Courbes' }),
        s.trace.ordonnees.length ? el('ul', { classe: 'g-cartes' }, s.trace.ordonnees.map(function (o, k) { return carte(o, k, v ? v.erreursCourbes[k] : ''); })) : el('p', { classe: 'g-aide', texte: 'Aucune courbe pour l’instant.' }),
        el('h3', { texte: 'Ajouter une courbe' }),
        el('div', { classe: 'g-ajouts' }, [direct('pH', 'pH'), direct('Conductivité', 'gamma'), choix('Concentration…', 'Choisir une concentration', ['Concentrations']),
          familles['Quantités de solide'] ? choix('Quantité de solide…', 'Choisir un solide', ['Quantités de solide']) : null,
          familles.Potentiels ? choix('Potentiel…', 'Choisir un potentiel', ['Potentiels']) : null,
          familles['Dérivées'] ? choix('Dérivée…', 'Choisir une dérivée', ['Dérivées']) : null,
          ui.bouton('Autre expression…', function () { fiche(null, ''); }, { icone: 'plus', id: 'g-autre' })])])
    ]);
    ui.emettre('valide', { etape: 'courbes' });
  }
  function valider() {
    const s = ui.etat.simulation;
    if (!s.trace.ordonnees.length) { ui.message('Choisissez au moins une courbe à tracer.', { type: 'erreur' }); return false; }
    const r = evaluer();
    if (r.ok) return true;
    ui.message(r.erreurs[0] || 'Aucune courbe ne peut être tracée.', { type: 'erreur' });
    return false;
  }

  ui.courbes = {
    evaluer: evaluer, valeurs: valeurs, pH: pH, parDefaut: parDefaut, changer: changer, ajouter: ajouter, supprimer: supprimer, fiche: fiche, ficheAbscisse: ficheAbscisse,
    ionsSansConductivite: ionsSansConductivite, demanderConductivites: function () { return demanderConductivites(); }, dialogueEchelles: dialogueEchelles, dialoguePresentation: dialoguePresentation,
    aspect: aspect, apercu: apercu, uniteDe: uniteDe, court: court, lisible: lisible, niveaux: niveaux, riche: riche, nomCourt: nomCourt, COULEURS: COULEURS
  };
  if (ui.etapes) ui.etapes.enregistrer('courbes', {
    titre: 'Courbes',
    monter: function (c) {
      zone = el('div', { classe: 'g-courbes' });
      c.appendChild(zone);
      ui.sur('change', function (d) { if (d.portee !== 'vue' && d.portee !== 'presentation') remplir(); });
      ui.sur('resultat', remplir);
    },
    afficher: function () { visible = true; if (!ui.etat.simulation.trace.ordonnees.length && ui.etat.resultat) changer(parDefaut); remplir(); },
    masquer: function () { visible = false; }, valider: valider
  });
})(typeof globalThis !== 'undefined' ? globalThis : self);
