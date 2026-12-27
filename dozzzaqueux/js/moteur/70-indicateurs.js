/*
 * Dozzzaqueux web — 70-indicateurs.js
 * Indicateurs colorés de pH : liste, couleur selon le pH, bandes de couleur du graphique.
 *
 * Portage de unit1.pas (Dozzzaqueux 3.51, Jean-Marie Biansan, GPL v2 ou ultérieure) : HSV_RGB 767-798,
 * donne_couleur 837-892, lecture de indic_ph.xml 6211-6272, bandes 18161-18261.
 * Couleurs approchées : ce sont celles que l'auteur de Dozzzaqueux a choisies pour l'écran.
 */
(function (racine) {
  'use strict';
  const D = racine.Dozzz = racine.Dozzz || {};

  // [nom, nom dans indic_ph.xml, [pH début, fin, (début 2, fin 2)], [teinte acide, teinte basique, (teinte basique 2)]]
  // Teinte : H en degrés, S et V de 0 à 255.
  // <donnees> générées par outils/embarquer-indicateurs.js : ne pas modifier à la main
  const DONNEES = [
    ["Cristal violet","Cristal violet",[0,1.8],[[60,254,255],[242,255,255]]],
    ["Vert de malachite","Vert de malachite",[0.2,1.8],[[62,246,250],[160,193,204]]],
    ["Bleu de bromothymol","Bleu de bromothymol",[6,7.6],[[60,252,253],[238,255,255]]],
    ["Rouge de crésol (1-crésolsulfonephtaléine)","Rouge de cresol (1-crésolsulfonephtaléine)",[0,1,7,8.8],[[0,255,255],[60,252,253],[0,255,255]]],
    ["Bleu de thymol","Bleu de thymol",[1.2,2.8,8,9.6],[[0,255,255],[60,252,253],[241,255,255]]],
    ["Érythrosine, sel de disodium","Erythrosine, sel de disodium",[2.2,3.6],[[31,207,255],[0,255,255]]],
    ["Jaune de méthyle (p-diméthylaminoazobenzène)","p-Dimethylaminobenzene (jaune de methyle)",[2.8,4.4],[[0,255,255],[60,252,253]]],
    ["Méthylorange ou hélianthine","Methylorange ou helianthine",[3.1,4.4],[[0,255,255],[48,255,255]]],
    ["Bleu de bromophénol","Bleu de bromophenol",[3,4.6],[[60,254,255],[242,255,250]]],
    ["Rouge Congo","Rouge congo",[3,5],[[240,255,255],[360,255,255]]],
    ["Vert de bromocrésol","Vert de bromocresol",[3.8,5.4],[[60,254,255],[242,255,250]]],
    ["Rouge de méthyle","Rouge de methyle",[4.2,6.2],[[0,255,255],[48,255,255]]],
    ["Pourpre de bromocrésol","Pourpre de bromocresol",[5.2,6.8],[[60,255,255],[331,255,192]]],
    ["Rouge de chlorophénol","Rouge de chlorophenol",[4.8,6.4],[[60,252,253],[0,255,255]]],
    ["Rouge de bromophénol","Rouge de bromophenol",[5.2,6.8],[[60,252,253],[0,255,255]]],
    ["Rouge de phénol","Rouge de phenol",[6.4,8],[[60,252,253],[0,255,255]]],
    ["Rouge neutre","Rouge neutre",[6.8,8],[[331,255,192],[48,255,255]]],
    ["Phénolphtaléine","Phenolphtaleine",[8,9.8],[[335,0,255],[336,181,255]]],
    ["Thymolphtaléine","Thymolphtaleine",[9.3,10.5],[[219,0,255],[219,255,255]]],
    ["Bleu de Nil","Bleu de nil",[10.1,11.1],[[240,255,255],[360,255,255]]],
    ["Jaune d'alizarine G","Jaune d'alizarine G",[10,12],[[60,255,255],[320,153,255]]],
    ["Jaune d'alizarine R (acide p-nitrobenzèneazosalicylique)","Jaune d'alizarine R (acide p-nitrobenzèneazosalicylique)",[10.1,12],[[60,252,253],[0,255,255]]],
    ["2,4,6-Trinitrotoluène","2,4,6-Trinitrotoluène",[11.5,13],[[36,0,255],[35,255,255]]],
    ["Alizarine","Alizarine",[11,12.4],[[0,255,255],[330,255,192]]],
    ["Carmin d'indigo","Carmin d'indigo",[11.4,13],[[240,255,255],[60,255,255]]],
    ["1,3,5-Trinitrobenzène","1,3,5-Trinitrobenzène",[12,14],[[36,0,255],[35,255,255]]],
    ["Jaune Clayton (jaune titan)","Jaune Clayton (jaune titan)",[12.2,13.2],[[60,255,255],[35,255,255]]]
  ];
  // </donnees>

  // HSV_RGB : troncature à l'entier, comme l'original.
  function versRgb(h, s, v) {
    if (s === 0) { const g = Math.trunc(v * 255); return [g, g, g]; }
    let x = h / 60;
    if (x === 6) x = 0;
    const i = Math.floor(x);
    const a = v * (1 - s);
    const b = v * (1 - s * (x - i));
    const c = v * (1 - s * (1 - (x - i)));
    const t = [[v, c, a], [b, v, a], [a, v, c], [a, b, v], [c, a, v]][i] || [v, a, b];
    return t.map(function (y) { return Math.trunc(y * 255); });
  }
  function css(rgb) { return '#' + rgb.map(function (n) { return ('0' + n.toString(16)).slice(-2); }).join(''); }
  function couleurTeinte(t) { return css(versRgb(t[0], t[1] / 255, t[2] / 255)); }

  function melanger(t1, t2, debut, fin, pH) {
    const alpha = 1 / (1 + Math.pow(10, -(pH - (debut + fin) / 2) / ((fin - debut) / 2)));
    const ecart = t2[0] - t1[0];
    let h;
    if (Math.abs(ecart) <= 220) h = t1[0] + alpha * ecart;
    else if (ecart > 220) h = t1[0] - alpha * (360 - ecart);
    else h = t1[0] + alpha * (360 + ecart);
    if (h > 360) h -= 360;
    if (h < 0) h += 360;
    return versRgb(h, (t1[1] + alpha * (t2[1] - t1[1])) / 255, (t1[2] + alpha * (t2[2] - t1[2])) / 255);
  }

  function virgule(x) { return String(x).replace('.', ','); }
  // Incolore : saturation nulle et pleine valeur dans les données (blanc à l'écran).
  function incolore(t) { return t[1] === 0 && t[2] === 255; }

  const LISTE = DONNEES.map(function (d) {
    const zones = [];
    for (let k = 0; k < d[2].length; k += 2) {
      const a = d[3][k / 2];
      const b = d[3][k / 2 + 1];
      zones.push({ de: d[2][k], a: d[2][k + 1], couleurAcide: couleurTeinte(a), couleurBase: couleurTeinte(b), acideIncolore: incolore(a), baseIncolore: incolore(b) });
    }
    return {
      nom: d[0], nomOrigine: d[1], zones: zones,
      libelle: d[0] + ', zone de virage ' + zones.map(function (z) { return virgule(z.de) + ' à ' + virgule(z.a); }).join(' et ')
    };
  });

  /**
   * Les 27 indicateurs : [{ nom, zones: [{ de, a, couleurAcide, couleurBase, acideIncolore, baseIncolore }], libelle, nomOrigine }].
   * Couleurs en CSS (« #rrggbb »). Deux zones pour un indicateur à deux virages, la moins basique d'abord.
   */
  D.indicateurs = function () { return JSON.parse(JSON.stringify(LISTE)); };

  function donnees(indicateur) {
    const nom = typeof indicateur === 'string' ? indicateur : (indicateur && indicateur.nom);
    for (let k = 0; k < DONNEES.length; k++) if (DONNEES[k][0] === nom || DONNEES[k][1] === nom) return DONNEES[k];
    return null;
  }

  /** Couleur (« #rrggbb ») d'un indicateur (objet ou nom) à ce pH ; null si l'indicateur ou le pH manque. */
  D.couleurIndicateur = function (indicateur, pH) {
    const d = donnees(indicateur);
    if (!d || pH === null || pH === undefined || !isFinite(pH)) return null;
    const p = d[2];
    // Deux virages : le second prend le relais une unité de pH avant son début (unit1.pas:856).
    const k = p.length === 4 && !(pH < p[2] - 1) ? 1 : 0;
    return css(melanger(d[3][k], d[3][k + 1], p[2 * k], p[2 * k + 1], pH));
  };

  /** « teinte acide », « zone de virage », « teinte basique » ou « teinte intermédiaire » ; '' si inconnu. */
  D.etatIndicateur = function (indicateur, pH) {
    const d = donnees(indicateur);
    if (!d || pH === null || pH === undefined || !isFinite(pH)) return '';
    const p = d[2];
    if (pH < p[0]) return 'teinte acide';
    if (pH <= p[1]) return 'zone de virage';
    if (p.length === 4 && pH < p[2]) return 'teinte intermédiaire';
    if (p.length === 4 && pH <= p[3]) return 'zone de virage';
    return 'teinte basique';
  };

  /** Bande selon le pH : [{ pH, couleur }] du bas vers le haut (480 nuances dans l'original). */
  D.bandeIndicateurPH = function (indicateur, pHmin, pHmax, nombre) {
    const n = nombre || 480;
    const r = [];
    for (let k = 0; k < n; k++) {
      const pH = pHmin + (pHmax - pHmin) * (k + 0.5) / n;
      r.push({ pH: pH, couleur: D.couleurIndicateur(indicateur, pH) });
    }
    return r;
  };

  /** Bande selon le volume : [{ de, a, couleur }], couleur du point i entre les points i et i+1 (unit1.pas:18220). */
  D.bandeIndicateurVolume = function (indicateur, volumes, pH) {
    const r = [];
    for (let i = 0; i + 1 < volumes.length; i++) {
      if (volumes[i] === null || volumes[i + 1] === null) continue;
      r.push({ de: volumes[i], a: volumes[i + 1], couleur: D.couleurIndicateur(indicateur, pH[i]) });
    }
    return r;
  };
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
