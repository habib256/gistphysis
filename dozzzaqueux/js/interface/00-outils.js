/*
 * Dozzzaqueux web — interface, partie 0 : outils communs.
 * D'après Dozzzaqueux 3.51 de Jean-Marie Biansan (GNU GPL v2 ou ultérieure). Même licence.
 *
 * Tout est rangé dans globalThis.Dozzz.ui (noté « ui » dans la documentation) : éléments DOM,
 * nombres à la française, formules, couleurs, boîtes, messages, stockage local, icônes.
 */
(function (racine) {
  'use strict';
  var Dozzz = racine.Dozzz = racine.Dozzz || {};
  var ui = Dozzz.ui = Dozzz.ui || {};

  /* ---------------------------------------------------------------- DOM */

  /** Espaces insécables de la typographie française, pour qu'un guillemet, un « : » ou une unité ne passe pas seul à
   *  la ligne : « 50 mL », « 16 h 45 », « 10 000 », « 3 × 10⁻⁴ ». À appeler pour tout texte écrit sans ui.el ni ui.ajouter. */
  function typo(t) {
    return String(t).replace(/« /g, '«\xa0').replace(/ ([»:;?!])(?=\s|$|[.,)])/g, '\xa0$1')
      .replace(/(\d) h (?=\d)/g, '$1\xa0h\xa0').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\xa0').replace(/(\d) × (?=\d)/g, '$1\xa0×\xa0')
      .replace(/(\d) (mL|mol|mV|mS|ms|nm|°C|[gLVSsh%])(?![A-Za-zÀ-ÿ’])/g, '$1\xa0$2');
  }
  ui.typo = typo;

  function ajouter(parent, enfants) {
    if (enfants === null || enfants === undefined || enfants === false) return parent;
    if (Array.isArray(enfants)) { enfants.forEach(function (e) { ajouter(parent, e); }); return parent; }
    parent.appendChild(typeof enfants === 'object' ? enfants : document.createTextNode(typo(enfants)));
    return parent;
  }
  ui.ajouter = ajouter;

  /** ui.el('button', { classe, texte, on: { click: f }, type: 'button' }, enfants).
   *  Un attribut false, null ou undefined est ignoré ; true donne un attribut sans valeur.
   *  Le texte passe toujours par des nœuds de texte : jamais de HTML reçu en chaîne. */
  ui.el = function (balise, attributs, enfants) {
    var e = document.createElement(balise), a = attributs || {};
    Object.keys(a).forEach(function (k) {
      var v = a[k];
      if (v === undefined || v === null || v === false) return;
      if (k === 'classe') e.className = v;
      else if (k === 'texte') e.textContent = typo(v);
      else if (k === 'on') Object.keys(v).forEach(function (t) { e.addEventListener(t, v[t]); });
      else if (k === 'value') e.value = v;
      else e.setAttribute(k, v === true ? '' : v);
    });
    if (balise === 'button' && !a.type) e.type = 'button';
    return ajouter(e, enfants);
  };
  ui.vider = function (e) { while (e.firstChild) e.removeChild(e.firstChild); return e; };
  var compteur = 0;
  /** Identifiant unique, pour relier une étiquette à son champ. */
  ui.identifiant = function (prefixe) { compteur += 1; return (prefixe || 'dz') + '-' + compteur; };

  /* ------------------------------------------------------------ Nombres */

  var EXPOSANTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function exposant(n) {
    return (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map(function (c) { return EXPOSANTS.charAt(Number(c)); }).join('');
  }
  /** Lit « 0,01 », « 0.01 », « 1e-3 », « 1,5×10^-3 », « 1,5×10⁻³ » ; NaN si illisible. */
  ui.lireNombre = function (texte) {
    if (typeof texte === 'number') return texte;
    var t = String(texte === null || texte === undefined ? '' : texte).replace(/\s/g, '').replace(/[−–]/g, '-');
    t = t.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/, function (m) {
      return '^' + m.split('').map(function (c) { return c === '⁻' ? '-' : EXPOSANTS.indexOf(c); }).join('');
    });
    t = t.replace(/^([+-]?)10\^\(?([+-]?\d+)\)?$/, function (m, s, n) { return s + '1e' + n; })
      .replace(/[×x*·]10\^\(?([+-]?\d+)\)?$/i, 'e$1').replace(',', '.');
    var x = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t) ? Number(t) : NaN;
    return isFinite(x) ? x : NaN;                          // « 1e999 » dépasse ce qu'un ordinateur sait compter
  };
  /** Nombre affiché, 3 chiffres significatifs par défaut, virgule ; « NC » si non calculé. */
  ui.ecrireNombre = function (x, chiffres) {
    if (x === null || x === undefined || typeof x !== 'number' || !isFinite(x)) return 'NC';
    var n = Math.max(1, Math.min(15, Math.round(chiffres || 3)));
    if (x === 0) return '0';
    var a = Math.abs(x);
    if (a < 1e-3 || a >= 1e5) {
      var p = x.toExponential(n - 1).split('e');
      return p[0].replace('.', ',').replace('-', '−') + '×10' + exposant(Number(p[1]));
    }
    var s = x.toPrecision(n);
    if (s.indexOf('e') >= 0) s = String(Number(s));
    return s.replace('.', ',').replace('-', '−');
  };
  /** Nombre court à mettre dans un champ : « 0,01 », « 20 », « 1e-7 ». */
  ui.nombreSaisie = function (x) {
    if (typeof x !== 'number' || !isFinite(x)) return '';
    return String(Number(x.toPrecision(12))).replace('.', ',');
  };

  /* ----------------------------------------------------------- Formules */

  /** « SO4[2-] » -> { corps: 'SO4', charge: '2-', etat: '' }. */
  function decouper(id) {
    var m = /^(.*?)(?:\[(\d*[+-])\])?(\((?:aq|s|g|l|c)\))?$/.exec(String(id));
    return { corps: m[1], charge: m[2] || '', etat: m[3] || '' };
  }
  /** Le texte est-il une suite de symboles d'éléments (et non un nom comme « Ethanoate ») ? */
  function estFormule(corps) { return /^(?:[A-Z][a-z]?|\d+(?:[.,]\d+)?|[()\[\]{}.*:,+\-])+$/.test(corps); }
  /** Faut-il des indices ? Oui aussi pour un complexe au ligand nommé, « UO2(Acac) », « Fe(oxinate)2 », « AgGly2 », ou une
   *  variété, « UO3(alpha) » ; jamais pour un nom qui porte un numéro, « 1-Butanol », « Amesite-14A ». */
  function avecIndices(corps) {
    return estFormule(corps) || (!/\d\.\d+\.\d/.test(corps) && /^(?:[A-Z][a-z]?|[\d.,:])+\([^()]*\)/.test(corps)) ||
      /^(?:[A-Z][a-z]?\d*)+[A-Z][a-z]{2,}\d*$/.test(corps) && !/^[A-Z][a-z]{2}/.test(corps);
  }

  /** Formule ou nom à écrire dans un texte simple (titre, bouton, message) : « SO₄²⁻ », « acide éthanoïque ». */
  ui.formuleTexte = function (id) {
    var p = decouper(id), corps = p.corps;
    if (avecIndices(corps)) {
      corps = corps.replace(/([A-Za-z)\]])(\d+)(?![.,\d])/g, function (m, avant, n) {
        return avant + n.split('').map(function (c) { return String.fromCharCode(0x2080 + Number(c)); }).join('');
      });
    } else if (/^[A-ZÀ-Ý][a-zà-ÿ]/.test(corps)) corps = (corps.charAt(0).toLowerCase() + corps.slice(1)).replace(/^eth(?=an|yl)/, 'éth');
    var charge = p.charge.replace(/\d/g, function (c) { return EXPOSANTS.charAt(Number(c)); }).replace('+', '⁺').replace('-', '⁻');
    return corps + charge + (p.etat === '(aq)' ? '' : p.etat);
  };
  /** « de Na⁺ », « d’acide éthanoïque » : élision devant un nom, jamais devant une formule. */
  ui.avecDe = function (id) {
    var t = ui.formuleTexte(id);
    return (/^[aeiouyhàâéèêîôû]/.test(t) ? 'd’' : 'de ') + t;
  };

  /** L'identifiant est-il une formule (« SO4[2-] ») plutôt qu'un nom (« Halite(s) ») ? */
  ui.estFormule = function (id) { return estFormule(decouper(id).corps); };

  ui.texteLu = function (id) {
    var p = decouper(id), e = ui.moteur && ui.moteur.espece(id), morceaux = [];
    var nom = ui.especes && e ? ui.especes.nom(id) : '';
    if (nom) morceaux.push(nom);
    morceaux.push(p.corps);
    if (p.charge) {
      var n = p.charge.slice(0, -1) || '1';
      morceaux.push('charge ' + n + (p.charge.slice(-1) === '+' ? ' plus' : ' moins'));
    }
    if (p.etat === '(s)') morceaux.push('solide');
    return morceaux.join(', ');
  };
  /** Nom à lire ou à écrire en toutes lettres : synonyme de la base, sinon identifiant. */
  ui.nomParle = function (id) {
    var e = ui.moteur && ui.moteur.espece(id);
    return e && e.synonyme ? e.synonyme : String(id);
  };
  /** Formule avec indices et exposants ; un lecteur d'écran lit ui.texteLu(id). */
  ui.formule = function (id) {
    var f = document.createDocumentFragment(), p = decouper(id);
    var vue = ui.el('span', { classe: 'formule', 'aria-hidden': 'true' });
    if (avecIndices(p.corps)) {
      // Un nombre placé après un symbole ou une parenthèse fermante est un indice ; ailleurs, un coefficient.
      p.corps.split(/(\d+(?:[.,]\d+)?)/).forEach(function (m, i, tous) {
        if (m === '') return;
        var indice = i % 2 === 1 && /[A-Za-z)\]]$/.test(tous[i - 1]);
        ajouter(vue, indice ? ui.el('sub', { texte: m }) : m);
      });
    } else ajouter(vue, p.corps);
    if (p.charge) ajouter(vue, ui.el('sup', { texte: p.charge.replace('-', '−') }));
    if (p.etat) ajouter(vue, p.etat);
    f.appendChild(vue);
    f.appendChild(ui.el('span', { classe: 'lu', texte: ui.texteLu(id) }));
    return f;
  };

  /* ----------------------------------------------------------- Couleurs */

  ui.couleurCss = function (c) {
    c = Number(c);
    if (!isFinite(c) || c < 0) return '#000000';
    var h = function (v) { return ('0' + (v & 255).toString(16)).slice(-2); };
    return '#' + h(c) + h(c >> 8) + h(c >> 16);
  };
  ui.couleurDoz = function (css) {
    var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(css));
    return m ? parseInt(m[1], 16) + 256 * parseInt(m[2], 16) + 65536 * parseInt(m[3], 16) : 0;
  };

  /* ------------------------------------------------------------- Icônes */

  var ICONES = {
    menu: 'M3 6h18M3 12h18M3 18h18',
    reglages: 'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h9M17 18h3M13 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M13 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    pleinecran: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
    plus: 'M12 5v14M5 12h14', moins: 'M5 12h14', fermer: 'M6 6l12 12M18 6L6 18',
    supprimer: 'M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
    modifier: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
    valider: 'M4 12l5 5L20 6', bas: 'M6 9l6 6 6-6', haut: 'M6 15l6-6 6 6', gauche: 'M15 5l-7 7 7 7', droite: 'M9 5l7 7-7 7',
    ouvrir: 'M3 7h6l2 2h10v10H3z', enregistrer: 'M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7',
    chercher: 'M4 10.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M15.5 15.5L21 21',
    aide: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7v1M12 17.4v.4',
    toutvoir: 'M4 6h16v12H4zM2 3h4M2 3v4M22 3h-4M22 3v4M2 21h4M2 21v-4M22 21h-4M22 21v-4',
    lecture: 'M7 4l13 8-13 8z', pause: 'M7 4v16M17 4v16', recommencer: 'M4 4v6h6M4.5 10a8 8 0 1 1-.5 4',
    outils: 'M4 21l9-9M13 12a5 5 0 0 1 6-7l-3 3 1 2 2 1 3-3a5 5 0 0 1-7 6',
    image: 'M3 4h18v16H3zM7 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0M3 18l6-5 4 3 3-2 5 4',
    tableau: 'M3 4h18v16H3zM3 9h18M3 14h18M10 4v16', courbe: 'M3 3v18h18M6 17c6 0 5-11 13-11',
    alerte: 'M12 3L22 20H2zM12 9v5M12 17v.4', becher: 'M5 3h14M7 3v15a3 3 0 0 0 3 3h4a3 3 0 0 0 3-3V3M7 11h10',
    burette: 'M9 2v14l3 3 3-3V2M9 6h3M9 10h3M12 19v3M7 16h10'
  };
  ui.icone = function (nom) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
    var a = { 'class': 'icone', viewBox: '0 0 24 24', width: '24', height: '24', fill: 'none', stroke: 'currentColor',
      'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false' };
    Object.keys(a).forEach(function (k) { s.setAttribute(k, a[k]); });
    p.setAttribute('d', ICONES[nom] || '');
    s.appendChild(p);
    return s;
  };
  /** Bouton courant : ui.bouton('Ajouter', f, { icone, classe, ...attributs }). */
  ui.bouton = function (texte, action, options) {
    var o = Object.assign({}, options), icone = o.icone;
    delete o.icone;
    o.classe = 'bouton' + (o.classe ? ' ' + o.classe : '');
    o.on = Object.assign({ click: action }, o.on);
    return ui.el('button', o, [icone && ui.icone(icone), ui.el('span', { texte: texte })]);
  };

  /* ------------------------------------------------------------- Boîtes */

  var pile = [];
  function atteignables(boite) {
    return Array.prototype.filter.call(
      boite.querySelectorAll('button, input, select, textarea, a[href], summary, [tabindex="0"]'),
      function (e) { return !e.disabled && e.getClientRects().length > 0; });
  }
  function garderFocus(ev, boite) {
    var l = atteignables(boite), actif = document.activeElement;
    if (!l.length) { ev.preventDefault(); return; }
    var bout = ev.shiftKey ? l[0] : l[l.length - 1];
    if (actif === bout || !boite.contains(actif) || actif === boite) {
      ev.preventDefault(); (ev.shiftKey ? l[l.length - 1] : l[0]).focus();
    }
  }
  function principal(boutons) { return boutons.filter(function (b) { return b.principal; })[0]; }
  /** Boîte modale. boutons : [{ texte, principal, danger, annuler, action }] ; une action qui
   *  renvoie false laisse la boîte ouverte. Échap et le voile valent « annuler ».
   *  Aussi : large, classe, surFermeture. Un champ portant data-entree traite lui-même Entrée. */
  ui.dialogue = function (o) {
    var origine = document.activeElement, idTitre = ui.identifiant('titre'), ferme = false;
    var boutons = o.boutons && o.boutons.length ? o.boutons : [{ texte: 'Fermer', annuler: true, principal: true }];
    var corps = ui.el('div', { classe: 'corps' }, typeof o.corps === 'string' ? ui.el('p', { texte: o.corps }) : o.corps);
    var pied = ui.el('div', { classe: 'pied-boite' });
    var boite = ui.el('div', { classe: 'dialogue' + (o.large ? ' large' : '') + (o.classe ? ' ' + o.classe : ''), role: 'dialog',
      'aria-modal': 'true', 'aria-labelledby': idTitre, tabindex: '-1' }, [ui.el('h2', { id: idTitre, texte: o.titre }), corps, pied]);
    var voile = ui.el('div', { classe: 'voile' }, boite), api = { fermer: fermer, element: boite, corps: corps, pied: pied };
    function fermer() {
      if (ferme) return;
      ferme = true;
      document.removeEventListener('keydown', clavier, true);
      pile.splice(pile.indexOf(api), 1);
      if (voile.parentNode) voile.parentNode.removeChild(voile);
      if (origine && origine.focus && document.contains(origine)) origine.focus();
      if (o.surFermeture) o.surFermeture();
    }
    function agir(b) { if (!b.action || b.action() !== false) fermer(); }
    function annuler() { agir(boutons.filter(function (b) { return b.annuler; })[0] || {}); }
    function entree(ev) {
      var p = principal(boutons), t = ev.target;
      if (!p || p.element.disabled || ev.defaultPrevented || t.hasAttribute('data-entree')) return;
      if (!/^(text|number|search|checkbox|radio)$/.test(t.type || '')) return;
      ev.preventDefault(); agir(p);
    }
    function clavier(ev) {
      if (pile[pile.length - 1] !== api) return;
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); annuler(); }
      else if (ev.key === 'Tab') garderFocus(ev, boite);
      else if (ev.key === 'Enter') entree(ev);
    }
    boutons.forEach(function (b) {
      b.element = ui.bouton(b.texte, function () { agir(b); }, { classe: (b.principal ? 'principal' : '') + (b.danger ? ' danger' : '') });
      pied.appendChild(b.element);
    });
    voile.addEventListener('mousedown', function (ev) { if (ev.target === voile) { ev.preventDefault(); annuler(); } });
    pile.push(api);
    document.addEventListener('keydown', clavier, true);
    document.body.appendChild(voile);
    var p = principal(boutons);
    (corps.querySelector('[data-focus]') || corps.querySelector('input:not([type=file]):not(:disabled), select, textarea') || (p && p.element) || boite).focus();
    return api;
  };
  ui.boiteOuverte = function () { return pile.length > 0; };

  ui.confirmer = function (o) {
    return new Promise(function (resolve) {
      var reponse = false;
      ui.dialogue({
        titre: o.titre, corps: o.texte, surFermeture: function () { resolve(reponse); },
        boutons: [{ texte: o.non || 'Annuler', annuler: true },
          { texte: o.oui || 'Continuer', principal: true, danger: o.danger, action: function () { reponse = true; } }]
      });
    });
  };

  /* ----------------------------------------------------------- Messages */

  var minuterie = null, jeton = 0;
  /** Ferme le message affiché ; avec le numéro rendu par ui.message, seulement si c'est encore celui-là. */
  ui.fermerMessage = function (numero) {
    var m = document.getElementById('message');
    if (typeof numero === 'number' && numero !== jeton) return;
    if (m) { clearTimeout(minuterie); m.hidden = true; ui.vider(m); }
  };
  /** Bandeau bref ; un seul à la fois. options : { type: 'info'|'erreur', action: { texte, fn }, duree }.
   *  L'action (« Annuler »…) vaut pour la simulation présente à l'affichage : ui.remplacer ferme le message,
   *  et une action arrivée trop tard est refusée. Rend le numéro du message. */
  ui.message = function (texte, options) {
    var o = options || {}, m = document.getElementById('message');
    if (!m) return;
    ui.fermerMessage();
    var simulation = ui.etat && ui.etat.simulation;
    function agir() {
      ui.fermerMessage();
      if (ui.etat && ui.etat.simulation !== simulation) { ui.message('Le dosage a été remplacé : cette action n’est plus possible.', { type: 'erreur' }); return; }
      o.action.fn();
    }
    m.className = 'message' + (o.type === 'erreur' ? ' erreur' : '');
    m.setAttribute('role', o.type === 'erreur' ? 'alert' : 'status');
    m.hidden = false;
    ajouter(m, [ui.el('span', { texte: texte }),
      o.action && ui.bouton(o.action.texte, agir),
      ui.el('button', { classe: 'fermer-message', 'aria-label': 'Fermer le message', on: { click: function () { ui.fermerMessage(); } } }, ui.icone('fermer'))]);
    jeton += 1;
    minuterie = setTimeout(function () { ui.fermerMessage(); }, o.duree || (o.action || o.type === 'erreur' ? 8000 : 5000));
    return jeton;
  };
  ui.annoncer = function (texte) {
    var r = document.getElementById('annonces');
    if (!r) return;
    r.textContent = '';
    setTimeout(function () { r.textContent = texte; }, 50);
  };

  /* --------------------------------------------- Fichiers et stockage */

  /** Enregistre un fichier sur l'appareil ; rien n'est envoyé. */
  ui.telecharger = function (nom, contenu, typeMime) {
    var blob = contenu instanceof Blob ? contenu : new Blob([contenu], { type: typeMime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob), a = ui.el('a', { href: url, download: nom, hidden: true });
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); document.body.removeChild(a); }, 2000);
  };

  var PREFIXE = 'dozzzaqueux:';
  ui.stockage = {
    lire: function (cle) {
      try { var s = racine.localStorage.getItem(PREFIXE + cle); return s === null ? null : JSON.parse(s); } catch (e) { return null; }
    },
    ecrire: function (cle, valeur) {
      try { racine.localStorage.setItem(PREFIXE + cle, JSON.stringify(valeur)); return true; } catch (e) { return false; }
    },
    effacer: function (cle) { try { racine.localStorage.removeItem(PREFIXE + cle); } catch (e) { /* stockage interdit */ } }
  };

  /* ------------------------------------------------------------- Champs */

  function jugerNombre(texte, o) {
    var x = ui.lireNombre(texte), t = '';
    if (!String(texte).trim()) t = 'Écrivez une valeur.';
    else if (isNaN(x) && /\d/.test(texte) && /^[\d\s.,+−-]*(?:e|[×x*·]10\^?)[+−-]?\d+$/i.test(texte)) t = 'Ce nombre est trop grand.';
    else if (isNaN(x)) t = '« ' + texte + ' » n’est pas un nombre. Exemple : 0,01 ou 1e-3.';
    else if (o.min === undefined && !o.libre && x <= 0) t = 'La valeur doit être plus grande que 0.';
    else if (o.min !== undefined && x < o.min) t = 'La valeur doit être au moins ' + ui.nombreSaisie(o.min) + '.';
    else if (o.max !== undefined && x > o.max) t = 'La valeur doit être au plus ' + ui.nombreSaisie(o.max) + '.';
    else if (o.entier && x !== Math.round(x)) t = 'Entrez un nombre entier.';
    return { x: t ? NaN : x, texte: t };
  }
  /** Champ numérique avec étiquette, unité et message d'erreur.
   *  o : { etiquette, valeur, unite, min, max, entier, libre, aide, surSaisie(x|NaN), surChange(x) }.
   *  alerte(x) rend un texte affiché sous le champ sans rien bloquer, ou ''.
   *  Sans min ni libre, la valeur doit être strictement positive.
   *  Rend { element, champ, valeur(), lire() (affiche l'erreur), ecrire(x), erreur(texte) }. */
  ui.champNombre = function (o) {
    var id = ui.identifiant('champ'), idErreur = id + '-erreur';
    var champ = ui.el('input', { id: id, type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-describedby': idErreur,
      value: typeof o.valeur === 'number' ? ui.nombreSaisie(o.valeur) : (o.valeur || '') });
    var message = ui.el('p', { classe: 'erreur-champ', id: idErreur, hidden: true });
    var alerte = ui.el('p', { classe: 'alerte-champ', role: 'status', hidden: true });
    function avertir() {
      var x = o.alerte ? jugerNombre(champ.value, o).x : NaN, t = isNaN(x) ? '' : o.alerte(x);
      alerte.textContent = typo(t); alerte.hidden = !t;
    }
    function erreur(texte) {
      message.textContent = typo(texte || ''); message.hidden = !texte;
      if (texte) champ.setAttribute('aria-invalid', 'true'); else champ.removeAttribute('aria-invalid');
    }
    function lire() { var j = jugerNombre(champ.value, o); erreur(j.texte); return j.x; }
    champ.addEventListener('input', function () {
      var j = jugerNombre(champ.value, o);
      if (!j.texte) erreur('');
      avertir();
      if (o.surSaisie) o.surSaisie(j.x);
    });
    champ.addEventListener('change', function () { var x = lire(); if (!isNaN(x) && o.surChange) o.surChange(x); });
    avertir();
    return {
      champ: champ, erreur: erreur, lire: lire, avertir: avertir,
      valeur: function () { return jugerNombre(champ.value, o).x; },
      ecrire: function (x) { champ.value = ui.nombreSaisie(x); erreur(''); avertir(); },
      element: ui.el('div', { classe: 'champ' }, [ui.el('label', { 'for': id, texte: o.etiquette }),
        ui.el('div', { classe: 'saisie' }, [champ, o.unite && ui.el('span', { classe: 'unite', texte: o.unite })]), message, alerte,
        o.aide && ui.el('p', { classe: 'note', texte: o.aide })])
    };
  };
  /** Case à cocher dans une cible de 44 px. */
  ui.caseACocher = function (contenu, cochee, surChange, attributs) {
    var c = ui.el('input', Object.assign({ type: 'checkbox', on: { change: function () { surChange(c.checked, c); } } }, attributs));
    c.checked = !!cochee;
    return ui.el('label', { classe: 'case' }, [c, typeof contenu === 'string' ? ui.el('span', { texte: contenu }) : contenu]);
  };
  /** Groupe de boutons radio : choix [{ valeur, texte, desactive }]. */
  ui.radios = function (legende, choix, valeur, surChange) {
    var nom = ui.identifiant('radio');
    return ui.el('fieldset', { classe: 'radios' }, [ui.el('legend', { texte: legende })].concat(choix.map(function (c) {
      var r = ui.el('input', { type: 'radio', name: nom, value: c.valeur, disabled: c.desactive, on: { change: function () { surChange(c.valeur); } } });
      r.checked = c.valeur === valeur;
      return ui.el('label', { classe: 'case' + (c.desactive ? ' inactive' : '') }, [r, ui.el('span', { texte: c.texte })]);
    })));
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
