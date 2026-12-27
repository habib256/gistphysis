/*
 * Dozzzaqueux web — 60-doz.js
 * Fichiers : lecture et écriture des .doz, exports tableur (CSV) et Regressi (.rw3), import d'une expérience,
 * séries de valeurs d'un faisceau de courbes.
 *
 * Portage de unit1.pas (Dozzzaqueux 3.51, Jean-Marie Biansan, GPL v2 ou ultérieure) :
 *   écriture .doz 10076-10337, lecture .doz 11027-11583, exports 918-1064 et 13571-13925,
 *   import 10355-10608, faisceau 15135-15215 et unit19.pas.
 */
(function (racine) {
  'use strict';
  const D = racine.Dozzz = racine.Dozzz || {};

  const POINTS_PAR_DEFAUT = 100;          // unit1.pas:20180
  const BALISE_WEB = 'Complément Dozzzaqueux web';
  const STYLES = { disque: 'Disque', cercle: 'Cercle', croix: 'Croix', plus: 'Plus' };
  const LISTE_MAX = 2000;
  const MARQUE_UTF8 = 0xFEFF;

  // ------------------------------------------------------------------ nombres
  // Nombre écrit par writeln(f, x) : espace ou signe, une décimale avant le point, exposant à 4 chiffres.
  function flottant(x, chiffres) {
    const t = Math.abs(x).toExponential(chiffres === undefined ? 14 : chiffres).split('e');
    const e = parseInt(t[1], 10);
    return (x < 0 ? '-' : ' ') + t[0] + 'E' + (e < 0 ? '-' : '+') + ('0000' + Math.abs(e)).slice(-4);
  }

  // Nombre écrit par floattostr : 15 chiffres significatifs, exposant (1E-5) au-delà.
  function nombrePascal(x) {
    if (x === 0) return '0';
    const t = Math.abs(x).toExponential(14).split('e');
    const e = parseInt(t[1], 10);
    const chiffres = t[0].replace('.', '').replace(/0+$/, '');
    let s;
    if (e < -4 || e >= 15) s = chiffres[0] + (chiffres.length > 1 ? '.' + chiffres.slice(1) : '') + 'E' + e;
    else if (e < 0) s = '0.' + '0'.repeat(-e - 1) + chiffres;
    else if (chiffres.length <= e + 1) s = chiffres + '0'.repeat(e + 1 - chiffres.length);
    else s = chiffres.slice(0, e + 1) + '.' + chiffres.slice(e + 1);
    return (x < 0 ? '-' : '') + s;
  }
  D.nombrePascal = nombrePascal;

  function lireNombre(texte) {
    const t = String(texte).trim().replace(',', '.');
    return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t) ? Number(t) : NaN;
  }

  function uneLigne(t) { return String(t === null || t === undefined ? '' : t).replace(/[\r\n]+/g, ' '); }
  function sansMarque(t) { return t.charCodeAt(0) === MARQUE_UTF8 ? t.slice(1) : t; }
  function enLignes(t) { return t.split(/\r\n|\n|\r/); }

  // ------------------------------------------------------------------ couleurs TColor (0xBBGGRR)
  D.couleurVersCss = function (tcolor) {
    // Les couleurs « système » de Lazarus (négatives) n'ont pas de sens ici : noir.
    const n = tcolor >= 0 && tcolor <= 0xFFFFFF ? tcolor : 0;
    const h = function (v) { return ('0' + v.toString(16)).slice(-2); };
    return '#' + h(n & 255) + h((n >> 8) & 255) + h((n >> 16) & 255);
  };
  D.cssVersCouleur = function (css) {
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(css).trim());
    return m ? parseInt(m[3] + m[2] + m[1], 16) : 0;
  };
  // Couleurs données tour à tour aux nouvelles courbes (unit1.pas:9819-9834).
  D.COULEURS_COURBES = [0xFF0000, 0x0000FF, 0x008000, 0x00FFFF, 0xFF00FF, 0x000080, 0x008080, 0xFFFF00, 0x808080, 0x000000, 0x800080, 0x800000];

  // ------------------------------------------------------------------ simulation vide
  D.simulationVide = function () {
    return {
      options: {
        calculDerivees: false, diviseurDerivee: 1000000, debyeHuckel: false, empecherRedox: true, avertirRedox: true,
        pointDecimalExport: false, nombrePoints: POINTS_PAR_DEFAUT, pasAdaptatif: true, variationLogMax: 0.5, limiteInferieurePas: 0.01
      },
      becher: { volume: 10, especes: [] },
      burette: { volume: 20, especes: [] },
      validation: {},
      reactions: [],
      trace: {
        abscisse: 'V', ordonnees: [],
        echelles: { gaucheAuto: true, droiteAuto: true, horizontaleAuto: true, xmin: 0, xmax: 0, yminGauche: 0, ymaxGauche: 0, yminDroite: 0, ymaxDroite: 0 }
      },
      presentation: {
        legende: false, legendeAPart: true, titre: '', labelX: '', labelYGauche: '', labelYDroite: '', uniteX: '', uniteYGauche: '', uniteYDroite: '',
        grilleGauche: true, grilleDroite: true, cadre: true, graduations: true,
        couleurFond: 16777215, couleurGrilleGauche: 0, couleurGrilleDroite: 0, couleurAxes: 0, couleurGraduations: 0
      },
      conductivites: {},
      doz: { nombrePointsCalcules: null, textes: {}, absentes: [], finDeLigne: '\r\n', chiffres: 14 }
    };
  };

  // ------------------------------------------------------------------ table des lignes simples
  // [balise, genre, objet, champ] ; genres : b (TRUE/FALSE), i (entier), f (writeln d'un réel), t (texte)
  const TETE = [
    ['Debye Huckel', 'b', 'options', 'debyeHuckel'],
    ['Empecher redox', 'b', 'options', 'empecherRedox'],
    ['Afficher avertissement redox', 'b', 'options', 'avertirRedox'],
    ['Point décimal export', 'b', 'options', 'pointDecimalExport'],
    ['Nombre points calcul', 'i', 'options', 'nombrePoints'],
    ['Pas adaptatif', 'b', 'options', 'pasAdaptatif'],
    ['Variation log max', 'f', 'options', 'variationLogMax'],
    ['Limite inférieure pas', 'f', 'options', 'limiteInferieurePas']
  ];
  const ECHELLES = [
    ['Echelle gauche automatique', 'b', 'echelles', 'gaucheAuto'],
    ['Echelle droite automatique', 'b', 'echelles', 'droiteAuto'],
    ['Echelle horizontale automatique', 'b', 'echelles', 'horizontaleAuto'],
    ['Abscisse minimale', 'f', 'echelles', 'xmin'],
    ['Abscisse maximale', 'f', 'echelles', 'xmax'],
    ['Ordonnée minimale gauche', 'f', 'echelles', 'yminGauche'],
    ['Ordonnée maximale gauche', 'f', 'echelles', 'ymaxGauche'],
    ['Ordonnée minimale droite', 'f', 'echelles', 'yminDroite'],
    ['Ordonnée maximale droite', 'f', 'echelles', 'ymaxDroite']
  ];
  const PRESENTATION = [
    ['Légende présente', 'b', 'presentation', 'legende'],
    ['Legende a part presente', 'b', 'presentation', 'legendeAPart'],
    ['Titre', 't', 'presentation', 'titre'],
    ['Label x', 't', 'presentation', 'labelX'],
    ['Label y gauche', 't', 'presentation', 'labelYGauche'],
    ['Label y droit', 't', 'presentation', 'labelYDroite'],
    ['Unité x', 't', 'presentation', 'uniteX'],
    ['Unité y gauche', 't', 'presentation', 'uniteYGauche'],
    ['Unité y droit', 't', 'presentation', 'uniteYDroite'],
    ['Grille droite', 'b', 'presentation', 'grilleDroite'],
    ['Grille gauche', 'b', 'presentation', 'grilleGauche'],
    ['Cadre présent', 'b', 'presentation', 'cadre'],
    ['Graduations', 'b', 'presentation', 'graduations'],
    ['Couleur fond', 'i', 'presentation', 'couleurFond'],
    ['Couleur grille gauche', 'i', 'presentation', 'couleurGrilleGauche'],
    ['Couleur grille droite', 'i', 'presentation', 'couleurGrilleDroite'],
    ['Couleur axes', 'i', 'presentation', 'couleurAxes'],
    ['Couleur graduations', 'i', 'presentation', 'couleurGraduations']
  ];
  const SIMPLES = {};
  TETE.concat(ECHELLES, PRESENTATION).forEach(function (l) { SIMPLES[l[0]] = l; });
  const JALONS = ['Fin espéces bécher', 'Fin espéces burette', 'Fin validation des espéces', 'Fin réactions et constantes',
    'Grandeurs à tracer', 'Fin grandeurs à tracer', 'Début embellissement graphique'];

  // ------------------------------------------------------------------ octets -> texte
  /** Décode un fichier (ArrayBuffer ou Uint8Array) : UTF-8, UTF-16 avec marque, sinon Windows-1252. */
  D.decoderTexte = function (octets) {
    const o = octets instanceof Uint8Array ? octets : new Uint8Array(octets);
    if (o[0] === 0xFF && o[1] === 0xFE) return new TextDecoder('utf-16le').decode(o);
    if (o[0] === 0xFE && o[1] === 0xFF) return new TextDecoder('utf-16be').decode(o);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(o); } catch (e) { return new TextDecoder('windows-1252').decode(o); }
  };

  // Caractères de Windows-1252 au-delà de Latin-1 que l'interface peut produire.
  const CP1252 = { '€': 0x80, '…': 0x85, 'Œ': 0x8C, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '–': 0x96, '—': 0x97, 'œ': 0x9C };
  /** Encode en Windows-1252 (fichiers .rw3 de Regressi) ; un caractère sans équivalent devient « ? ». */
  D.encoderWindows1252 = function (texte) {
    const r = new Uint8Array(texte.length);
    for (let i = 0; i < texte.length; i++) {
      const n = texte.charCodeAt(i);
      r[i] = n < 0x80 || (n >= 0xA0 && n <= 0xFF) ? n : (CP1252[texte[i]] || 63);
    }
    return r;
  };

  // ------------------------------------------------------------------ lecture .doz
  function refus(message, ligne) {
    const e = new Error(message + (ligne ? ' (ligne ' + ligne + ')' : '') + '.');
    e.estDoz = true;
    return e;
  }

  /**
   * Lit le texte d'un .doz. Un fichier refusé ne lève pas d'exception.
   * Rend { ok, erreur, simulation, avertissements } ; simulation vaut null si le fichier est refusé.
   */
  D.lireDoz = function (texte) {
    const avertissements = [];
    try {
      return { ok: true, erreur: '', simulation: lire(String(texte === null || texte === undefined ? '' : texte), avertissements), avertissements: avertissements };
    } catch (e) {
      if (!e.estDoz) throw e;
      return { ok: false, erreur: e.message, simulation: null, avertissements: avertissements };
    }
  };

  // Une espèce que la base ne connaît pas, cochée ou non, est ignorée : le dire. Les espaces ne
  // comptent pas, d'anciens fichiers écrivent « MnCl2 (aq) » pour « MnCl2(aq) ».
  function especesInconnues(validation, avertissements) {
    if (typeof D.catalogue !== 'function' || !D.donnees) return;
    const connues = {};
    D.catalogue().toutes.forEach(function (e) { connues[e.id.replace(/\s/g, '')] = true; });
    const absentes = Object.keys(validation).filter(function (id) { return !connues[id.replace(/\s/g, '')] && !D.espece(id); });
    if (!absentes.length) return;
    avertissements.push('Espèce(s) du fichier inconnue(s) de la base, ignorée(s) : ' + absentes.slice(0, 5).join(', ') +
      (absentes.length > 5 ? ' et ' + (absentes.length - 5) + ' autre(s)' : '') + '.');
  }

  function lire(brut, avertissements) {
    const texte = sansMarque(brut);
    if (!texte.trim()) throw refus('Le fichier est vide');
    if (texte.indexOf(String.fromCharCode(0)) >= 0) throw refus('Ce fichier n’est pas un fichier texte de Dozzzaqueux');
    const lignes = enLignes(texte);
    const finale = lignes[lignes.length - 1] === '';
    if (finale) lignes.pop();
    if (!lignes.some(function (l) { return /^(Debye Huckel|Calcul derivees|Volume bécher|Nombre points calcul)\s*$/.test(l); })) {
      throw refus('Ce fichier n’est pas une simulation de Dozzzaqueux (.doz)');
    }

    const s = D.simulationVide();
    const textes = s.doz.textes;
    s.doz.finDeLigne = /\r\n/.test(texte) ? '\r\n' : '\n';
    s.doz.finFinale = finale;
    const objets = { options: s.options, echelles: s.trace.echelles, presentation: s.presentation };
    const vues = {};
    let web = null;
    let i = -1;

    function suivante(quoi) {
      if (++i >= lignes.length) throw refus('Le fichier est tronqué : il manque ' + quoi);
      return lignes[i];
    }
    function booleen(balise) {
      const v = suivante('la valeur de « ' + balise + ' »').trim();
      if (v !== 'TRUE' && v !== 'FALSE') throw refus('TRUE ou FALSE attendu pour « ' + balise + ' », lu : « ' + v.slice(0, 40) + ' »', i + 1);
      return v === 'TRUE';
    }
    function entier(balise) {
      const v = suivante('la valeur de « ' + balise + ' »').trim();
      if (!/^[+-]?\d{1,15}$/.test(v)) throw refus('Nombre entier attendu pour « ' + balise + ' », lu : « ' + v.slice(0, 40) + ' »', i + 1);
      return parseInt(v, 10);
    }
    function reel(balise, cle) {
      const v = suivante('la valeur de « ' + balise + ' »');
      const x = lireNombre(v);
      if (!isFinite(x)) throw refus('Nombre attendu pour « ' + balise + ' », lu : « ' + v.trim().slice(0, 40) + ' »', i + 1);
      if (cle) textes[cle] = v;
      return x;
    }
    function compte(balise) {
      const n = entier(balise);
      if (n < 0 || n > LISTE_MAX) throw refus('Nombre d’éléments impossible pour « ' + balise + ' » : ' + n, i + 1);
      return n;
    }
    function attendre(balise) {
      const v = suivante('« ' + balise + ' »').trim();
      if (v !== balise) throw refus('« ' + balise + ' » attendu, lu : « ' + v.slice(0, 40) + ' »', i + 1);
    }

    function especes(balise, solution, cle) {
      const n = compte(balise);
      for (let k = 0; k < n; k++) {
        attendre('Début espéce');
        const e = { id: '', concentration: NaN };
        const debut = i + 1;
        for (;;) {
          const l = suivante('« Fin espéce »').trim();
          if (l === 'Fin espéce') break;
          if (l === 'Identifiant') e.id = suivante('un identifiant d’espèce').trim();
          else if (l === 'Concentration') {
            e.concentration = reel('Concentration', cle + k);
            if (e.concentration < 0) throw refus('Concentration négative', i + 1);
          } else throw refus('Ligne inattendue dans une espèce : « ' + l.slice(0, 40) + ' »', i + 1);
        }
        if (!e.id || !isFinite(e.concentration)) throw refus('Espèce incomplète', debut);
        solution.especes.push(e);
      }
    }

    function reactions() {
      const n = compte('Réactions et constantes');
      for (let k = 0; k < n; k++) {
        attendre('Début réaction');
        const r = { equation: '', logK: NaN };
        const debut = i + 1;
        for (;;) {
          const l = suivante('« Fin réaction »').trim();
          if (l === 'Fin réaction') break;
          if (l === 'Réaction') r.equation = suivante('une équation de réaction').trim();
          else if (l === 'logk') r.logK = reel('logk', 'logK' + k);
          else throw refus('Ligne inattendue dans une réaction : « ' + l.slice(0, 40) + ' »', i + 1);
        }
        if (!r.equation || !isFinite(r.logK)) throw refus('Réaction incomplète', debut);
        s.reactions.push(r);
      }
    }

    function ordonnees() {
      const n = compte('Ordonnées');
      let sansLegende = 0;
      for (let k = 0; k < n; k++) {
        attendre('Début ordonnée');
        const o = { expression: '', couleur: D.COULEURS_COURBES[k % 12], taillePoint: 2, epaisseur: 1, style: 'disque', joindre: false, echelle: 'gauche' };
        const debut = i + 1;
        for (;;) {
          const l = suivante('« Fin ordonnée »').trim();
          if (l === 'Fin ordonnée') break;
          if (l === 'Expression') o.expression = suivante('une expression').trim();
          else if (l === 'Couleur') o.couleur = entier(l);
          else if (l === 'Taille point') o.taillePoint = entier(l);
          else if (l === 'Epaisseur trait') o.epaisseur = entier(l);
          else if (l === 'Joindre') o.joindre = booleen(l);
          else if (l === 'Legende') o.legende = suivante('une légende');
          else if (l === 'Style') {
            const v = suivante('un style de point').trim();
            const c = Object.keys(STYLES).filter(function (x) { return STYLES[x] === v; })[0];
            if (!c) throw refus('Style de point inconnu : « ' + v.slice(0, 40) + ' »', i + 1);
            o.style = c;
          } else if (l === 'Echelle') {
            const v = suivante('le côté de l’échelle').trim();
            if (v !== 'Gauche' && v !== 'Droite') throw refus('Gauche ou Droite attendu pour « Echelle », lu : « ' + v.slice(0, 40) + ' »', i + 1);
            o.echelle = v === 'Gauche' ? 'gauche' : 'droite';
          } else throw refus('Ligne inattendue dans une ordonnée : « ' + l.slice(0, 40) + ' »', i + 1);
        }
        if (!o.expression) throw refus('Ordonnée sans expression', debut);
        if (o.legende === undefined) { o.legende = o.expression; sansLegende++; }
        verifierSyntaxe(o.expression, 'ordonnée ' + (k + 1));
        s.trace.ordonnees.push(o);
      }
      if (sansLegende) s.doz.absentes.push('Legende');
    }

    function verifierSyntaxe(expression, quoi) {
      if (typeof D.analyserExpression !== 'function') return;
      const a = D.analyserExpression(expression);
      if (!a.ok) avertissements.push('L’expression de l’' + quoi + ' ne peut pas être évaluée. ' + a.erreur);
    }

    let inconnues = 0;
    while (i < lignes.length - 1) {
      const balise = lignes[++i].trim();
      const connue = SIMPLES[balise];
      if (connue) {
        vues[balise] = true;
        const o = objets[connue[2]];
        if (connue[1] === 'b') o[connue[3]] = booleen(balise);
        else if (connue[1] === 'i') o[connue[3]] = entier(balise);
        else if (connue[1] === 'f') o[connue[3]] = reel(balise, connue[3]);
        else o[connue[3]] = suivante('le texte de « ' + balise + ' »');
      } else if (balise === 'Calcul derivees') {
        vues[balise] = true;
        s.options.calculDerivees = booleen(balise);
        if (s.options.calculDerivees) {
          s.options.diviseurDerivee = entier('diviseur du pas des dérivées');
          if (s.options.diviseurDerivee < 1) throw refus('Le diviseur du pas des dérivées doit être positif', i + 1);
        }
      } else if (balise === 'Volume bécher' || balise === 'Volume burette') {
        const solution = balise === 'Volume bécher' ? s.becher : s.burette;
        solution.volume = reel(balise, balise);
        if (!(solution.volume > 0)) throw refus('Le volume doit être positif pour « ' + balise + ' »', i + 1);
        vues[balise] = true;
      } else if (balise === 'Espéces bécher') { especes(balise, s.becher, 'becher'); vues[balise] = true;
      } else if (balise === 'Espéces burette') { especes(balise, s.burette, 'burette'); vues[balise] = true;
      } else if (balise === 'Validation des espéces') {
        const n = compte(balise);
        for (let k = 0; k < n; k++) {
          const id = suivante('une espèce à valider').trim();
          if (!id) throw refus('Nom d’espèce vide dans la validation', i + 1);
          s.validation[id] = booleen(id);
        }
        especesInconnues(s.validation, avertissements);
        vues[balise] = true;
      } else if (balise === 'Réactions et constantes') { reactions(); vues[balise] = true;
      } else if (balise === 'Abscisse') {
        s.trace.abscisse = suivante('l’expression de l’abscisse').trim();
        if (!s.trace.abscisse) throw refus('Abscisse vide', i + 1);
        verifierSyntaxe(s.trace.abscisse, 'abscisse');
        vues[balise] = true;
      } else if (balise === 'Ordonnées') { ordonnees(); vues[balise] = true;
      } else if (balise === BALISE_WEB) {
        const ligneWeb = suivante('le complément web');
        try { web = JSON.parse(ligneWeb); } catch (e) { avertissements.push('Le complément de la version web est illisible (ligne ' + (i + 1) + ') : ignoré.'); }
      } else if (JALONS.indexOf(balise) >= 0) { vues[balise] = true;
      } else if (balise === 'Fin embellissement graphique') { vues[balise] = true; break;
      } else if (balise !== '') {
        if (++inconnues <= 5) avertissements.push('Ligne ' + (i + 1) + ' inconnue, ignorée : « ' + balise.slice(0, 60) + ' ».');
        if (inconnues > 50) throw refus('Le fichier est corrompu : trop de lignes inconnues', i + 1);
      }
    }

    // Un fichier complet contient toujours ces parties, quelle que soit la version (les 15 exemples le montrent).
    ['Volume bécher', 'Espéces bécher', 'Volume burette', 'Espéces burette', 'Validation des espéces', 'Réactions et constantes', 'Abscisse', 'Ordonnées', 'Fin embellissement graphique'].forEach(function (b) {
      if (!vues[b]) throw refus('Le fichier est tronqué ou corrompu : la partie « ' + b + ' » manque');
    });
    ['Calcul derivees'].concat(TETE.concat(ECHELLES, PRESENTATION).map(function (l) { return l[0]; })).forEach(function (b) {
      if (vues[b]) return;
      s.doz.absentes.push(b);
      // Ces trois balises n'existaient pas dans les anciennes versions : leur absence est normale.
      if (['Calcul derivees', 'Debye Huckel', 'Legende a part presente'].indexOf(b) < 0) avertissements.push('« ' + b + ' » est absent du fichier : valeur habituelle utilisée.');
    });
    if (s.options.nombrePoints < 1) throw refus('Le nombre de points doit être positif');
    if (!(s.options.variationLogMax > 0) || !(s.options.limiteInferieurePas > 0)) throw refus('Les réglages du pas adaptatif doivent être positifs');

    const m = /^[ -]?\d\.(\d+)E/.exec(textes.variationLogMax || '');
    s.doz.chiffres = m ? m[1].length : 14;
    // Avec le pas adaptatif, le fichier contient le nombre de points obtenu et non celui demandé
    // (unit1.pas:8974 puis 10134) ; l'original le relit sans s'en servir (7483) et repart de 100.
    s.doz.nombrePointsCalcules = s.options.nombrePoints;
    if (s.options.pasAdaptatif) s.options.nombrePoints = POINTS_PAR_DEFAUT;
    if (web && typeof web === 'object') {
      if (web.nombrePoints >= 1 && web.nombrePoints <= 100000) s.options.nombrePoints = Math.round(web.nombrePoints);
      if (web.conductivites && typeof web.conductivites === 'object') {
        for (const id in web.conductivites) if (isFinite(web.conductivites[id])) s.conductivites[id] = Number(web.conductivites[id]);
      }
      if (web.indicateur && typeof web.indicateur === 'object') s.indicateur = web.indicateur;
    }
    return s;
  }

  // ------------------------------------------------------------------ écriture .doz
  /**
   * Écrit une simulation, dans le format de Dozzzaqueux 3.51.
   * options.fidele : n'écrit pas les balises que le fichier d'origine n'avait pas (anciennes versions),
   * sauf si leur valeur a changé. options.nombrePointsCalcules : nombre de points du dernier calcul.
   */
  D.ecrireDoz = function (simulation, options) {
    const o = options || {};
    const modele = D.simulationVide();
    const doz = simulation.doz || modele.doz;
    const textes = doz.textes || {};
    const absentes = o.fidele ? (doz.absentes || []) : [];
    const l = [];
    const objets = { options: simulation.options, echelles: simulation.trace.echelles, presentation: simulation.presentation };
    const normaux = { options: modele.options, echelles: modele.trace.echelles, presentation: modele.presentation };
    // Le texte lu est gardé tant que sa valeur n'a pas changé : aucun chiffre n'est perdu ni inventé.
    function garde(cle, x, ecrit) { return textes[cle] !== undefined && lireNombre(textes[cle]) === Number(x) ? textes[cle] : ecrit(Number(x)); }
    function reel(x) { return flottant(x, doz.chiffres); }
    function vrai(b) { return b ? 'TRUE' : 'FALSE'; }
    function simple(d) {
      let v = objets[d[2]][d[3]];
      if (v === undefined || v === null) v = normaux[d[2]][d[3]];
      if (absentes.indexOf(d[0]) >= 0 && v === normaux[d[2]][d[3]]) return;
      l.push(d[0]);
      if (d[1] === 'b') l.push(vrai(v));
      else if (d[1] === 'i') l.push(String(Math.round(v)));
      else if (d[1] === 'f') l.push(garde(d[3], v, reel));
      else l.push(uneLigne(v));
    }

    if (simulation.options.calculDerivees || absentes.indexOf('Calcul derivees') < 0) {
      l.push('Calcul derivees', vrai(simulation.options.calculDerivees));
      if (simulation.options.calculDerivees) l.push(String(simulation.options.diviseurDerivee || modele.options.diviseurDerivee));
    }
    const demandes = simulation.options.nombrePoints || POINTS_PAR_DEFAUT;
    const calcules = !simulation.options.pasAdaptatif ? demandes : (o.nombrePointsCalcules || doz.nombrePointsCalcules || demandes);
    TETE.forEach(function (d) {
      if (d[3] === 'nombrePoints') l.push(d[0], String(calcules)); else simple(d);
    });

    [['bécher', simulation.becher, 'becher'], ['burette', simulation.burette, 'burette']].forEach(function (x) {
      l.push('Volume ' + x[0], garde('Volume ' + x[0], x[1].volume, nombrePascal));
      l.push('Espéces ' + x[0], String(x[1].especes.length));
      x[1].especes.forEach(function (e, k) {
        l.push('Début espéce', 'Identifiant', uneLigne(e.id), 'Concentration', garde(x[2] + k, e.concentration, nombrePascal), 'Fin espéce');
      });
      l.push('Fin espéces ' + x[0]);
    });

    const ids = Object.keys(simulation.validation);
    l.push('Validation des espéces', String(ids.length));
    ids.forEach(function (id) { l.push(id, vrai(simulation.validation[id])); });
    l.push('Fin validation des espéces');

    l.push('Réactions et constantes', String(simulation.reactions.length));
    simulation.reactions.forEach(function (r, k) {
      l.push('Début réaction', 'Réaction', uneLigne(r.equation), 'logk', garde('logK' + k, r.logK, nombrePascal), 'Fin réaction');
    });
    l.push('Fin réactions et constantes');

    l.push('Grandeurs à tracer', 'Abscisse', uneLigne(simulation.trace.abscisse));
    l.push('Ordonnées', String(simulation.trace.ordonnees.length));
    simulation.trace.ordonnees.forEach(function (c) {
      l.push('Début ordonnée', 'Expression', uneLigne(c.expression), 'Couleur', String(c.couleur), 'Taille point', String(c.taillePoint),
        'Epaisseur trait', String(c.epaisseur), 'Style', STYLES[c.style] || 'Disque', 'Joindre', vrai(c.joindre), 'Echelle', c.echelle === 'droite' ? 'Droite' : 'Gauche');
      const legende = c.legende === undefined || c.legende === null ? c.expression : c.legende;
      if (absentes.indexOf('Legende') < 0 || legende !== c.expression) l.push('Legende', uneLigne(legende));
      l.push('Fin ordonnée');
    });
    ECHELLES.forEach(simple);
    l.push('Fin grandeurs à tracer', 'Début embellissement graphique');
    PRESENTATION.forEach(simple);

    // Ce que la 3.51 ne sait pas garder tient sur deux lignes, qu'elle ignore à la lecture.
    const web = {};
    if (simulation.options.pasAdaptatif && demandes !== POINTS_PAR_DEFAUT) web.nombrePoints = demandes;
    if (simulation.conductivites && Object.keys(simulation.conductivites).length) web.conductivites = simulation.conductivites;
    if (simulation.indicateur) web.indicateur = simulation.indicateur;
    if (Object.keys(web).length) l.push(BALISE_WEB, JSON.stringify(web));
    l.push('Fin embellissement graphique');
    const nl = doz.finDeLigne || '\r\n';
    return l.join(nl) + (doz.finFinale === false && o.fidele ? '' : nl);
  };

  // ------------------------------------------------------------------ exports
  function reglages(simulation, options) {
    const o = options || {};
    const point = o.pointDecimal !== undefined ? o.pointDecimal : !!simulation.options.pointDecimalExport;
    return {
      sep: o.separateur || ';',
      nombre: function (x) {
        if (x === null || x === undefined || !isFinite(x)) return 'NAN';
        const t = nombrePascal(x);
        return point ? t : t.replace('.', ',');
      }
    };
  }

  // Colonnes des résultats bruts : volume, concentrations, solides, activités (Debye-Hückel), dérivées.
  function colonnesBrutes(simulation, resultat) {
    const debye = !!simulation.options.debyeHuckel;
    const derivees = !!simulation.options.calculDerivees;
    const col = [{ titre: 'Volume', unite: 'mL', court: 'V', uniteRw3: 'mL', memo: '', expression: 'V' }];
    function serie(liste, court, unite, uniteRw3, memo, interne) {
      liste.forEach(function (e, k) {
        const n = k + 1;
        col.push({ titre: e.id, unite: unite, court: court.replace('%', n), uniteRw3: uniteRw3, memo: memo.replace('%', e.id), expression: interne.replace('%', n) });
      });
    }
    const S = resultat.solutes;
    const P = resultat.precipites;
    serie(S, 'conc%', 'Conc.(mol/L)', 'mol/L', 'concentration en %', 'c%');
    serie(P, 'nmoles%', 'Quantité (mol)', 'mol', 'nombre de moles de %', 'n%');
    if (debye) serie(S, 'activ%', 'Activité', '', 'activité de %', 'a%');
    if (derivees) {
      serie(S, 'dc%dV', 'dC_dV(mol/L²)', 'mol/L²', 'dérivée de la concentration en % par rapport à V', 'dc%_dV');
      serie(P, 'dn%dV', 'dN_dV (mol/L)', 'mol/L', 'dérivée du nombre de moles de % par rapport à V', 'dn%_dV');
      if (debye) serie(S, 'da%dV', 'da_dV (1/L)', '1/L', 'dérivée de l’activité de % par rapport à V', 'da%_dV');
    }
    return col;
  }

  function evaluerColonnes(simulation, resultat, col) {
    const erreurs = [];
    col.forEach(function (c) {
      const r = D.evaluerCourbe(simulation, resultat, c.expression);
      if (!r.ok) erreurs.push(c.titre + ' : ' + r.erreur);
      c.valeurs = r.valeurs;
    });
    return erreurs;
  }
  function colonnesTracees(simulation) {
    return [{ titre: simulation.trace.abscisse, court: 'abscisse', uniteRw3: '', memo: simulation.trace.abscisse, expression: simulation.trace.abscisse }]
      .concat(simulation.trace.ordonnees.map(function (o, k) {
        return { titre: o.expression, court: 'ord' + (k + 1), uniteRw3: '', memo: o.expression, expression: o.expression };
      }));
  }
  function sansResultat(resultat) { return !resultat || !resultat.points || !resultat.points.length; }

  function csv(simulation, resultat, options, colonnes, avecUnites) {
    if (sansResultat(resultat)) return { ok: false, erreur: 'Aucun résultat à exporter.', texte: '' };
    const col = colonnes(simulation, resultat);
    const erreurs = evaluerColonnes(simulation, resultat, col);
    if (erreurs.length) return { ok: false, erreur: erreurs.join(' '), texte: '' };
    const r = reglages(simulation, options);
    const l = [col.map(function (c) { return c.titre; }).join(r.sep)];
    if (avecUnites) l.push(col.map(function (c) { return c.unite; }).join(r.sep));
    resultat.points.forEach(function (p, i) { l.push(col.map(function (c) { return r.nombre(c.valeurs[i]); }).join(r.sep)); });
    return { ok: true, erreur: '', texte: l.join('\r\n') + '\r\n' };
  }
  /** Grandeurs tracées (unit1.pas:918) ; options : { separateur: ';' ou ' ', pointDecimal }. */
  D.exporterCsvCourbes = function (simulation, resultat, options) { return csv(simulation, resultat, options, colonnesTracees, false); };
  /** Tous les résultats bruts, avec une ligne d'unités (unit1.pas:13571). */
  D.exporterCsvResultats = function (simulation, resultat, options) { return csv(simulation, resultat, options, colonnesBrutes, true); };

  function rw3(simulation, resultat, colonnes, memoAbscisse) {
    if (sansResultat(resultat)) return { ok: false, erreur: 'Aucun résultat à exporter.', texte: '', avertissements: [] };
    const col = colonnes(simulation, resultat);
    const erreurs = evaluerColonnes(simulation, resultat, col);
    if (erreurs.length) return { ok: false, erreur: erreurs.join(' '), texte: '', avertissements: [] };
    const n = col.length;
    const memos = col.slice(memoAbscisse ? 0 : 1).map(function (c) { return "'" + c.court + ': ' + c.memo; });
    let remplaces = 0;
    const l = ['EVARISTE REGRESSI WINDOWS 1.0', '£' + n + ' NOM VAR'];
    col.forEach(function (c) { l.push(c.court); });
    l.push('£' + n + ' GENRE VAR');
    col.forEach(function () { l.push('0'); });
    l.push('£' + n + ' UNITE VAR');
    col.forEach(function (c) { l.push(c.uniteRw3); });
    l.push('£' + n + ' INCERTITUDE');
    col.forEach(function () { l.push(''); });
    l.push('£1 TRIGO', '0', '£1 LOG', '0', '£' + memos.length + ' MEMO GRANDEURS');
    memos.forEach(function (m) { l.push(m); });
    l.push('£2 ACQUISITION', 'CLAVIER', '', '£0 GRAPHE VAR', '&5 X', col[0].court, '', '', '', '', '&5 Y', col[1] ? col[1].court : col[0].court, '', '', '', '',
      '&5 MONDE', '1', '1', '1', '1', '1', '&2 GRADUATION', '0', '0', '&2 ZERO', '0', '0', '&5 OPTIONS', '8', '0', '1', '3', '4', '£1 PAGE COMMENT', '',
      '&' + resultat.points.length + ' VALEUR VAR');
    resultat.points.forEach(function (p, i) {
      l.push(col.map(function (c) {
        const x = c.valeurs[i];
        if (x === null) { remplaces++; return '0'; }
        return nombrePascal(x);
      }).join(' ') + ' ');
    });
    return {
      ok: true, erreur: '', texte: l.join('\r\n') + '\r\n',
      avertissements: remplaces ? [remplaces + ' valeur(s) non définie(s) écrite(s) 0 dans le fichier Regressi, comme le fait Dozzzaqueux 3.51.'] : []
    };
  }
  /** Regressi, grandeurs tracées (unit1.pas:968). Le texte est à encoder par Dozzz.encoderWindows1252. */
  D.exporterRw3Courbes = function (simulation, resultat) { return rw3(simulation, resultat, colonnesTracees, true); };
  /** Regressi, résultats bruts (unit1.pas:13676). */
  D.exporterRw3Resultats = function (simulation, resultat) { return rw3(simulation, resultat, colonnesBrutes, false); };

  // ------------------------------------------------------------------ import d'une expérience
  const ERREURS_MAX = 10;
  /**
   * Lit un tableau de mesures (.txt, .csv) ou un fichier Regressi (.rw3).
   * reglages (tous facultatifs) : { nomFichier, premiereLigne (à partir de 1), separateur (';', ' ', tabulation, ','),
   *   colonneAbscisse (à partir de 1) }. Ce qui n'est pas donné est deviné ; virgule et point décimaux sont acceptés.
   * Rend { ok, erreurs, erreur, noms, points: [[x, y1, y2…]], premiereLigne, separateur, colonneAbscisse, nombreColonnes, apercu, avertissements }.
   * Une case vide ou NAN vaut null. Les dix premières erreurs sont données, avec la ligne et la colonne.
   */
  D.lireExperience = function (texte, reglages) {
    const o = reglages || {};
    const avertissements = [];
    const erreurs = [];
    const lignes = enLignes(sansMarque(String(texte || '')));
    function rendre(noms, points, r, colonne) {
      return {
        ok: erreurs.length === 0, erreurs: erreurs, erreur: erreurs.join(' '), noms: noms, points: points,
        premiereLigne: r ? r.premiere : 0, separateur: r ? r.separateur : '', colonneAbscisse: colonne, nombreColonnes: noms.length,
        apercu: lignes.slice(0, 4), avertissements: avertissements
      };
    }
    try {
      if (!lignes.some(function (l) { return l.trim(); })) throw refus('Le fichier est vide');
      const r = /\.rw3$/i.test(o.nomFichier || '') || /^EVARISTE REGRESSI/.test(lignes[0]) ? lireRw3(lignes) : lireTableau(lignes, o, erreurs);
      if (erreurs.length) return rendre([], [], r, 0);
      const colonne = o.colonneAbscisse || 1;
      if (colonne < 1 || colonne > r.noms.length || Math.floor(colonne) !== colonne) throw refus('La colonne d’abscisse ' + colonne + ' n’existe pas : le fichier a ' + r.noms.length + ' colonne(s)');
      const enTete = function (l) { return [l[colonne - 1]].concat(l.slice(0, colonne - 1), l.slice(colonne)); };
      return rendre(enTete(r.noms), r.lignes.map(enTete), r, colonne);
    } catch (e) {
      if (!e.estDoz) throw e;
      erreurs.push(e.message);
      return rendre([], [], null, 0);
    }
  };
  D.importerExperience = D.lireExperience;

  function couper(ligne, sep) {
    const t = sep === '\t' ? ligne.replace(/^ +| +$/g, '') : ligne.trim();
    return (sep === ' ' ? t.split(/\s+/) : t.split(sep)).map(function (x) { return x.trim(); });
  }
  function mesure(t) {
    if (t === '' || /^[+-]?NAN$/i.test(t)) return null;
    const x = lireNombre(t);
    return isFinite(x) ? x : undefined;
  }
  function numerique(cases) {
    const m = cases.map(mesure);
    return cases.length > 1 && m.indexOf(undefined) < 0 && m.some(function (x) { return x !== null; });
  }

  function lireTableau(lignes, o, erreurs) {
    let sep = o.separateur;
    let premiere = o.premiereLigne;
    if (!sep) {
      const debut = premiere ? premiere - 1 : 0;
      sep = ['\t', ';', ' ', ','].filter(function (s) {
        return lignes.slice(debut, debut + 50).some(function (l) { return numerique(couper(l, s)); });
      })[0];
      if (!sep) throw refus('Aucune ligne de mesures reconnue : il faut au moins deux nombres par ligne, séparés par un point-virgule, une tabulation ou une espace');
    }
    if (!premiere) {
      premiere = 1;
      while (premiere <= lignes.length && !numerique(couper(lignes[premiere - 1], sep))) premiere++;
    }
    const brutes = [];
    for (let i = premiere - 1; i < lignes.length; i++) if (lignes[i].trim()) brutes.push({ numero: i + 1, cases: couper(lignes[i], sep) });
    if (!brutes.length) throw refus('Pas de mesures à partir de la ligne ' + premiere);
    // Largeur : celle de la première ligne, sans les colonnes vides partout à droite.
    let largeur = brutes[0].cases.length;
    const vide = function (b) { return !b.cases[largeur - 1]; };
    while (largeur > 1 && brutes.every(vide)) largeur--;
    if (largeur < 2) throw refus('Une seule colonne trouvée : vérifier le séparateur', premiere);
    let total = 0;
    function noter(m) { if (++total <= ERREURS_MAX) erreurs.push(m); }
    const l = brutes.map(function (b) {
      const trop = b.cases.slice(largeur).some(function (c) { return c !== ''; });
      if (b.cases.length < largeur || trop) {
        noter('Ligne ' + b.numero + ' : ' + b.cases.length + ' valeur(s) au lieu de ' + largeur + '.');
        return [];
      }
      return b.cases.slice(0, largeur).map(function (c, k) {
        const x = mesure(c);
        if (x === undefined) noter('Ligne ' + b.numero + ', colonne ' + (k + 1) + ' : « ' + c.slice(0, 30) + ' » n’est pas un nombre.');
        return x;
      });
    });
    if (total > ERREURS_MAX) erreurs.push('En tout, ' + total + ' erreurs.');
    let noms = null;
    for (let i = premiere - 2; i >= 0 && !noms; i--) {
      const c = couper(lignes[i], sep);
      if (c.length >= largeur && c.slice(0, largeur).every(function (x) { return x !== ''; })) noms = c.slice(0, largeur);
    }
    if (!noms) noms = l[0].map(function (x, k) { return 'Colonne ' + (k + 1); });
    return { noms: noms, lignes: l, premiere: premiere, separateur: sep };
  }

  function lireRw3(lignes) {
    const corrompu = 'Le fichier Regressi est corrompu ou incomplet';
    function chercher(mot, depuis) {
      for (let i = depuis; i < lignes.length; i++) if (lignes[i].indexOf(mot) >= 0) return i;
      throw refus(corrompu + ' : « ' + mot + ' » est introuvable');
    }
    function nombreDe(i) {
      const m = /(\d+)\s/.exec(lignes[i]);
      const n = m ? parseInt(m[1], 10) : 0;
      if (n < 1 || i + n >= lignes.length) throw refus(corrompu, i + 1);
      return n;
    }
    const iNoms = chercher('NOM VAR', 0);
    const n = nombreDe(iNoms);
    const iGenres = chercher('GENRE VAR', iNoms);
    nombreDe(iGenres);
    const noms = [];
    // Seules les grandeurs de genre 0 (variables mesurées) ont des valeurs dans le fichier.
    for (let k = 1; k <= n; k++) if ((lignes[iGenres + k] || '').trim() === '0') noms.push(lignes[iNoms + k].trim());
    if (noms.length < 2) throw refus('Le fichier Regressi contient moins de deux grandeurs mesurées');
    const iValeurs = chercher('VALEUR VAR', iGenres);
    const np = nombreDe(iValeurs);
    const l = [];
    for (let k = 1; k <= np; k++) {
      const cases = lignes[iValeurs + k].trim().split(/\s+/);
      if (cases.length < noms.length) throw refus(corrompu, iValeurs + k + 1);
      l.push(cases.slice(0, noms.length).map(function (c) {
        const x = mesure(c);
        if (x === undefined) throw refus('Valeur numérique incorrecte : « ' + c.slice(0, 30) + ' »', iValeurs + k + 1);
        return x;
      }));
    }
    return { noms: noms, lignes: l, premiere: iValeurs + 2, separateur: ' ' };
  }

  // ------------------------------------------------------------------ faisceau de courbes
  /** Grandeurs que l'on peut faire varier (unit1.pas:15137-15154) : [{ cle, rang, libelle, unite, valeur }]. */
  D.parametresFaisceau = function (simulation) {
    const l = [
      { cle: 'volumeBecher', rang: 0, libelle: 'Volume du bécher', unite: 'mL', valeur: simulation.becher.volume },
      { cle: 'volumeBurette', rang: 0, libelle: 'Volume maximal versé par la burette', unite: 'mL', valeur: simulation.burette.volume }
    ];
    simulation.becher.especes.forEach(function (e, k) { l.push({ cle: 'becher', rang: k, libelle: 'Bécher : concentration en ' + e.id, unite: 'mol/L', valeur: e.concentration }); });
    simulation.burette.especes.forEach(function (e, k) { l.push({ cle: 'burette', rang: k, libelle: 'Burette : concentration en ' + e.id, unite: 'mol/L', valeur: e.concentration }); });
    simulation.reactions.forEach(function (r, k) { l.push({ cle: 'logK', rang: k, libelle: 'log K de ' + r.equation, unite: '', valeur: r.logK }); });
    return l;
  };

  /** Suite arithmétique ou géométrique (unit19.pas:60-160) : { ok, erreur, valeurs }. */
  D.valeursFaisceau = function (parametre, suite) {
    const premiere = Number(suite.premiere);
    const pas = Number(suite.pas);
    const nombre = Number(suite.nombre);
    const geometrique = suite.type === 'geometrique';
    function non(m) { return { ok: false, erreur: m, valeurs: [] }; }
    if (!isFinite(premiere) || !isFinite(pas) || suite.premiere === '' || suite.pas === '') return non('La première valeur et le pas doivent être des nombres.');
    if (!(nombre >= 1 && nombre <= 100) || Math.floor(nombre) !== nombre) return non('Le nombre de courbes doit être un entier entre 1 et 100.');
    if (geometrique ? (pas <= 0 || pas === 1) : pas === 0) return non(geometrique ? 'Le facteur doit être positif et différent de 1.' : 'L’incrément ne doit pas être nul.');
    const valeurs = [];
    for (let k = 0; k < nombre; k++) valeurs.push(Number((geometrique ? premiere * Math.pow(pas, k) : premiere + k * pas).toPrecision(14)));
    const volume = parametre.cle === 'volumeBecher' || parametre.cle === 'volumeBurette';
    if (volume && valeurs.some(function (v) { return v <= 0; })) return non('Un volume doit rester strictement positif.');
    if (parametre.cle !== 'logK' && valeurs.some(function (v) { return v < 0; })) return non('Une concentration ne peut pas être négative.');
    return { ok: true, erreur: '', valeurs: valeurs };
  };

  /** Copie de la simulation où le paramètre choisi prend la valeur donnée. */
  D.varianteFaisceau = function (simulation, parametre, valeur) {
    const s = JSON.parse(JSON.stringify(simulation));
    if (parametre.cle === 'volumeBecher') s.becher.volume = valeur;
    else if (parametre.cle === 'volumeBurette') s.burette.volume = valeur;
    else if (parametre.cle === 'becher') s.becher.especes[parametre.rang].concentration = valeur;
    else if (parametre.cle === 'burette') s.burette.especes[parametre.rang].concentration = valeur;
    else if (parametre.cle === 'logK') s.reactions[parametre.rang].logK = valeur;
    return s;
  };
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
