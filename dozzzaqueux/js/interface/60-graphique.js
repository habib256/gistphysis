/*
 * Dozzzaqueux web — 60-graphique.js (lot B)
 * Tracé du graphique : surfaces (canevas ou SVG), graduations, peinture, puis l'étape « Graphique » à l'écran.
 *
 * D'après Dozzzaqueux 3.51 de Jean-Marie Biansan (GNU GPL v2 ou ultérieure) : graduations de monbitmap.pas:179,
 * courbes de unit1.pas:12141-12304, indicateur coloré de unit1.pas:837.
 *
 * La même fonction « peindre » sert à l'écran, au PNG et au SVG. Rien n'est évalué pendant un geste : les valeurs
 * sont dans ui.etat.valeurs, et une image n'est redessinée qu'à la demande (requestAnimationFrame).
 */
(function (racine) {
  'use strict';
  const Dozzz = racine.Dozzz = racine.Dozzz || {};
  const ui = Dozzz.ui = Dozzz.ui || {};
  const POLICE = 'Arial, Helvetica, sans-serif';
  const ARGENT = [170, 170, 170];           // fin du dégradé d'un faisceau (gris assez foncé pour rester visible)

  // ================================================================== surfaces
  /** Dessin sur un canevas ; toutes les coordonnées sont en pixels CSS. */
  /** Place des morceaux d'un texte : [{ t, taille, x, y }] depuis x = 0, et largeur ; null s'il n'a ni indice ni exposant. */
  function disposer(s, taille, mesurer) {
    if (!/[A-Za-z)]\d|[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻₀₁₂₃₄₅₆₇₈₉]/.test(s)) return null;
    const l = ui.courbes.niveaux(s);
    if (l.length === 1 && !l[0].n) return null;
    let x = 0, avant = 0;
    const r = l.map(function (m, i) {
      const t = m.n ? 0.76 * taille : taille;
      if (i && avant !== m.n) x += (avant && m.n ? 0.1 : 0.05) * taille;       // avance entre indice et exposant
      const q = { t: m.t, taille: t, x: x, y: m.n < 0 ? 0.2 * taille : m.n > 0 ? -0.36 * taille : 0 };
      x += mesurer(m.t, t); avant = m.n;
      return q;
    });
    return { morceaux: r, largeur: x };
  }
  function debut(x, largeur, ancre) { return ancre === 'fin' ? x - largeur : ancre === 'milieu' ? x - largeur / 2 : x; }
  function SurfaceCanvas(ctx) { this.ctx = ctx; }
  SurfaceCanvas.prototype.forme = function (construire, style) {
    const c = this.ctx;
    c.beginPath();
    construire({
      M: function (x, y) { c.moveTo(x, y); }, L: function (x, y) { c.lineTo(x, y); },
      C: function (x, y, r) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 2 * Math.PI); },
      R: function (x, y, l, h) { c.rect(x, y, l, h); }, Z: function () { c.closePath(); }
    });
    c.globalAlpha = style.alpha === undefined ? 1 : style.alpha;
    if (style.fond) { c.fillStyle = style.fond; c.fill(); }
    if (style.trait) {
      c.strokeStyle = style.trait; c.lineWidth = style.epaisseur || 1;
      c.lineJoin = 'round'; c.lineCap = style.tirets && style.tirets.length ? 'butt' : 'round';
      c.setLineDash(style.tirets || []);
      c.stroke();
      c.setLineDash([]);
    }
    c.globalAlpha = 1;
  };
  SurfaceCanvas.prototype.texte = function (s, x, y, o) {
    const c = this.ctx, d = disposer(s, o.taille, this.simple(o.gras));
    if (d) {
      const x0 = debut(x, d.largeur, o.ancre);
      c.fillStyle = o.couleur || '#000000'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      d.morceaux.forEach(function (m) { c.font = (o.gras ? 'bold ' : '') + m.taille + 'px ' + POLICE; c.fillText(m.t, x0 + m.x, y + 0.35 * o.taille + m.y); });
      return;
    }
    c.font = (o.gras ? 'bold ' : '') + o.taille + 'px ' + POLICE;
    c.fillStyle = o.couleur || '#000000';
    c.textAlign = o.ancre === 'fin' ? 'right' : o.ancre === 'milieu' ? 'center' : 'left';
    c.textBaseline = 'alphabetic';
    c.fillText(s, x, y + 0.35 * o.taille);
  };
  /** Mesure d'un texte sans indice ni exposant. */
  SurfaceCanvas.prototype.simple = function (gras) {
    const c = this.ctx;
    return function (t, taille) { c.font = (gras ? 'bold ' : '') + taille + 'px ' + POLICE; return c.measureText(t).width; };
  };
  SurfaceCanvas.prototype.mesurer = function (s, taille, gras) {
    const f = this.simple(gras), d = disposer(s, taille, f);
    return d ? d.largeur : f(s, taille);
  };
  SurfaceCanvas.prototype.couper = function (x, y, l, h) { const c = this.ctx; c.save(); c.beginPath(); c.rect(x, y, l, h); c.clip(); };
  SurfaceCanvas.prototype.finCouper = function () { this.ctx.restore(); };

  /** Même dessin, en texte SVG. */
  function SurfaceSvg(largeur, hauteur) {
    this.largeur = largeur; this.hauteur = hauteur; this.morceaux = []; this.nbCoupes = 0;
    this.ctx = document.createElement('canvas').getContext('2d');       // pour mesurer seulement
  }
  function a2(x) { return String(Math.round(x * 100) / 100); }
  /** Texte admis dans un fichier XML 1.0 : ni caractère de contrôle, ni demi-caractère isolé. */
  function xml(s) {
    let r = '';
    Array.from(String(s)).forEach(function (c) {
      const n = c.codePointAt(0);
      if ((n < 32 && n !== 9 && n !== 10 && n !== 13) || (n >= 0xD800 && n <= 0xDFFF) || n === 0xFFFE || n === 0xFFFF) return;
      r += c;
    });
    return r.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  SurfaceSvg.prototype.forme = function (construire, style) {
    const d = [];
    construire({
      M: function (x, y) { d.push('M' + a2(x) + ' ' + a2(y)); }, L: function (x, y) { d.push('L' + a2(x) + ' ' + a2(y)); },
      C: function (x, y, r) { d.push('M' + a2(x + r) + ' ' + a2(y) + 'a' + a2(r) + ' ' + a2(r) + ' 0 1 1 ' + a2(-2 * r) + ' 0a' + a2(r) + ' ' + a2(r) + ' 0 1 1 ' + a2(2 * r) + ' 0'); },
      R: function (x, y, l, h) { d.push('M' + a2(x) + ' ' + a2(y) + 'h' + a2(l) + 'v' + a2(h) + 'h' + a2(-l) + 'Z'); }, Z: function () { d.push('Z'); }
    });
    if (!d.length) return;
    this.morceaux.push('<path d="' + d.join('') + '" fill="' + (style.fond ? xml(style.fond) : 'none') + '"' +
      (style.trait ? ' stroke="' + xml(style.trait) + '" stroke-width="' + a2(style.epaisseur || 1) + '" stroke-linejoin="round"' +
        (style.tirets && style.tirets.length ? ' stroke-dasharray="' + style.tirets.map(a2).join(' ') + '"' : ' stroke-linecap="round"') : '') +
      (style.alpha === undefined || style.alpha === 1 ? '' : ' opacity="' + style.alpha + '"') + '/>');
  };
  SurfaceSvg.prototype.texte = function (s, x, y, o) {
    const d = disposer(s, o.taille, this.simple(o.gras)), svg = this;
    if (d) {
      const x0 = debut(x, d.largeur, o.ancre);
      this.morceaux.push('<text font-family="' + POLICE + '"' + (o.gras ? ' font-weight="bold"' : '') + ' fill="' + xml(o.couleur || '#000000') + '" xml:space="preserve">' + d.morceaux.map(function (m) {
        return '<tspan x="' + a2(x0 + m.x) + '" y="' + a2(y + 0.35 * o.taille + m.y) + '" font-size="' + a2(m.taille) + '"' +
          (m.t.length > 30 ? ' textLength="' + a2(svg.simple(o.gras)(m.t, m.taille)) + '"' : '') + '>' + xml(m.t) + '</tspan>';
      }).join('') + '</text>');
      return;
    }
    this.morceaux.push('<text x="' + a2(x) + '" y="' + a2(y + 0.35 * o.taille) + '" font-family="' + POLICE + '" font-size="' + a2(o.taille) + '"' +
      (o.gras ? ' font-weight="bold"' : '') + (o.ancre === 'fin' ? ' text-anchor="end"' : o.ancre === 'milieu' ? ' text-anchor="middle"' : '') +
      // longueur imposée aux longs textes : même place qu'à l'écran, quelle que soit la police de l'appareil
      (s.length > 30 ? ' textLength="' + a2(this.mesurer(s, o.taille, o.gras)) + '"' : '') +
      ' fill="' + xml(o.couleur || '#000000') + '" xml:space="preserve">' + xml(s) + '</text>');
  };
  SurfaceSvg.prototype.simple = SurfaceCanvas.prototype.simple;
  SurfaceSvg.prototype.mesurer = SurfaceCanvas.prototype.mesurer;
  SurfaceSvg.prototype.couper = function (x, y, l, h) {
    const id = 'coupe' + (++this.nbCoupes);
    this.morceaux.push('<clipPath id="' + id + '"><rect x="' + a2(x) + '" y="' + a2(y) + '" width="' + a2(l) + '" height="' + a2(h) + '"/></clipPath><g clip-path="url(#' + id + ')">');
  };
  SurfaceSvg.prototype.finCouper = function () { this.morceaux.push('</g>'); };
  SurfaceSvg.prototype.resultat = function (titre, description) {
    return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="' + this.largeur + '" height="' + this.hauteur +
      '" viewBox="0 0 ' + this.largeur + ' ' + this.hauteur + '" role="img">\n<title>' + xml(titre) + '</title>\n<desc>' + xml(description) + '</desc>\n' +
      this.morceaux.join('\n') + '\n</svg>\n';
  };

  // ================================================================== graduations
  const EPS = 1e-6;
  /** Pas et sous-pas d'un axe (monbitmap.pas:179). */
  function graduer(min, max) {
    const d = max - min;
    if (!(d > 0) || !isFinite(d)) return { pas: 1, sous: 0.2, p: 0 };
    const p = Math.floor(Math.log10(d / 4) + 1e-12);
    const u = Math.pow(10, p);
    if (d <= 8 * u * (1 + 1e-12)) return { pas: u, sous: u / 5, p: p };
    if (d <= 20 * u * (1 + 1e-12)) return { pas: 2 * u, sous: u / 2, p: p };
    return { pas: 5 * u, sous: u, p: p };
  }
  /** Bornes étendues à la sous-graduation, avec une tolérance pour les arrondis (1,99999999996 donne 2). */
  function etendre(min, max) {
    const s = graduer(min, max).sous;
    return { min: propre(Math.floor(min / s + EPS) * s), max: propre(Math.ceil(max / s - EPS) * s) };
  }
  function propre(x) { return x === 0 ? 0 : Number(x.toPrecision(12)); }
  const EXPOSANTS = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  function puissanceDix(e) { return '10' + String(e).split('').map(function (c) { return EXPOSANTS[c]; }).join(''); }
  /** Facteur commun aux nombres d'un axe : 0, ou l'exposant à écrire dans le titre de l'axe. */
  function exposantAxe(min, max) {
    const m = Math.max(Math.abs(min), Math.abs(max));
    if (!(m > 0)) return 0;
    const e = Math.floor(Math.log10(m) + 1e-9);
    return e >= 5 || e <= -3 ? e : 0;
  }
  function texteGraduation(v, pas, e) {
    const k = Math.pow(10, e);
    const n = Math.min(12, Math.max(0, -Math.floor(Math.log10(pas / k) + 1e-9)));
    const t = (v / k).toFixed(n);
    return (Number(t) === 0 ? t.replace('-', '') : t.replace('-', '−')).replace('.', ',');
  }
  /** Graduations visibles entre a et b : [{ v, majeure, texte }]. */
  function graduations(a, b, e, longueur, largeurTexte) {
    const g = graduer(a, b);
    const liste = [];
    const par = longueur * g.pas / (b - a);
    const i0 = Math.ceil(a / g.pas - EPS), i1 = Math.floor(b / g.pas + EPS);
    // Moins de 40 px entre deux nombres (ou nombres trop larges) : un sur deux, sur cinq…
    const besoin = Math.max(40, largeurTexte ? largeurTexte(texteGraduation(i0 * g.pas, g.pas, e), texteGraduation(i1 * g.pas, g.pas, e)) : 0);
    let saut = 1;
    const sauts = [1, 2, 5, 10, 20, 50];
    for (let k = 0; k < sauts.length; k++) { saut = sauts[k]; if (par * saut >= besoin) break; }
    for (let i = i0; i <= i1; i++) {
      const v = propre(i * g.pas);
      liste.push({ v: v, majeure: true, texte: i % saut === 0 ? texteGraduation(v, g.pas, e) : '' });
    }
    if (liste.length > 1 && !liste.some(function (t) { return t.texte; })) liste[0].texte = texteGraduation(liste[0].v, g.pas, e);
    if (longueur * g.sous / (b - a) >= 5) {
      const parPas = Math.round(g.pas / g.sous);
      for (let i = Math.ceil(a / g.sous - EPS); i <= Math.floor(b / g.sous + EPS); i++) if (i % parPas !== 0) liste.push({ v: i * g.sous, majeure: false, texte: '' });
    }
    return liste;
  }

  // ================================================================== couleurs
  function composantes(css) {
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(css || '');
    return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [0, 0, 0];
  }
  function enCss(c) { return '#' + c.map(function (x) { return ('0' + Math.max(0, Math.min(255, Math.round(x))).toString(16)).slice(-2); }).join(''); }
  function luminance(css) {
    const c = composantes(css).map(function (v) { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contraste(a, b) { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function degrade(css, k, n) {
    const c = composantes(css), t = n > 1 ? 0.6 * k / (n - 1) : 0;
    return enCss(c.map(function (v, i) { return v + t * (ARGENT[i] - v); }));
  }

  // ================================================================== peinture
  function tronquer(s, texte, taille, largeur, gras) {
    if (s.mesurer(texte, taille, gras) <= largeur) return texte;
    let a = 0, b = texte.length;
    while (a < b) { const m = (a + b + 1) >> 1; if (s.mesurer(texte.slice(0, m) + '…', taille, gras) <= largeur) a = m; else b = m - 1; }
    // jamais une charge à moitié écrite
    const coupe = /[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]/.test(texte[a] || '') ? texte.slice(0, a).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+$/, '') : texte.slice(0, a);
    return a ? coupe.replace(/\s+$/, '') + '…' : '';
  }
  function enLignes(s, texte, taille, largeur, max, gras) {
    const mots = String(texte || '').trim().split(/[ \t\n]+/).filter(Boolean), lignes = [];
    let l = '';
    for (let i = 0; i < mots.length; i++) {
      const essai = l ? l + ' ' + mots[i] : mots[i];
      if (!l || s.mesurer(essai, taille, gras) <= largeur) { l = essai; continue; }
      if (lignes.length === max - 1) { l = l + ' ' + mots.slice(i).join(' '); break; }
      lignes.push(l); l = mots[i];
    }
    if (l) lignes.push(l);
    return lignes.map(function (x) { return tronquer(s, x, taille, largeur, gras); });
  }

  function nul(v) { return v === null || v === undefined || v !== v; }
  /**
   * Suites de points à l'écran d'une courbe, coupées aux trous. Au-delà de 2 000 points visibles, on ne garde par
   * colonne de pixels que le premier, le plus bas, le plus haut et le dernier point (l'ordre est conservé).
   */
  function suites(c, X, Y, cadre, fin) {
    const res = [], n = nul(fin) ? c.x.length : Math.min(c.x.length, fin + 1);
    const g = cadre.x - 40, d = cadre.x + cadre.l + 40;
    let s = null, avant = null, visibles = 0;
    for (let i = 0; i < n; i++) {
      if (nul(c.x[i]) || nul(c.y[i])) { s = null; avant = null; continue; }
      const px = X(c.x[i]), py = Y(c.y[i]), dehors = px < g ? -1 : px > d ? 1 : 0;
      if (dehors && (!avant || avant[2] === dehors)) s = null;      // hors champ du même côté : rien à tracer
      else {
        if (!s) { s = { p: avant ? [avant[0], avant[1]] : [] }; res.push(s); }
        s.p.push(px, py); visibles++;
        if (dehors) s = null;
      }
      avant = [px, py, dehors];
    }
    if (visibles > 2000) res.forEach(reduire);
    return res;
  }
  function reduire(s) {
    const p = s.p, r = [];
    let i = 0;
    while (i < p.length) {
      const col = Math.floor(p[i]);
      let j = i, bas = i, haut = i;
      while (j + 2 < p.length && Math.floor(p[j + 2]) === col) { j += 2; if (p[j + 1] > p[bas + 1]) bas = j; if (p[j + 1] < p[haut + 1]) haut = j; }
      [i, bas, haut, j].sort(function (a, b) { return a - b; }).forEach(function (k, m, t) { if (!m || t[m - 1] !== k) r.push(p[k], p[k + 1]); });
      i = j + 2;
    }
    s.p = r;
  }

  function marque(f, style, x, y, r) {
    if (style === 'croix') { f.M(x - r, y - r); f.L(x + r, y + r); f.M(x - r, y + r); f.L(x + r, y - r); }
    else if (style === 'plus') { f.M(x - r, y); f.L(x + r, y); f.M(x, y - r); f.L(x, y + r); }
    else f.C(x, y, r);
  }
  function peindreCourbe(s, c, X, Y, cadre, k, fond, fin) {
    const l = suites(c, X, Y, cadre, fin), lisere = contraste(c.couleur, fond) < 3;
    const e = Math.max(1, c.epaisseur) * k, r = Math.max(1, c.taille) * k, plein = c.style === 'disque';
    const tirets = c.tirets ? c.tirets.map(function (t) { return t * k; }) : null;
    if (c.joindre) {
      const ligne = function (f) { l.forEach(function (q) { for (let i = 0; i < q.p.length; i += 2) f[i ? 'L' : 'M'](q.p[i], q.p[i + 1]); }); };
      if (lisere) s.forme(ligne, { trait: '#333333', epaisseur: e + 2 * k, tirets: tirets });
      s.forme(ligne, { trait: c.couleur, epaisseur: e, tirets: tirets });
    }
    if (c.taille > 0 && !(c.sansPoints && c.joindre)) {
      const points = function (f) { l.forEach(function (q) { for (let i = 0; i < q.p.length; i += 2) if (q.p[i] >= cadre.x - r && q.p[i] <= cadre.x + cadre.l + r) marque(f, c.style, q.p[i], q.p[i + 1], r); }); };
      if (lisere) s.forme(points, { trait: '#333333', epaisseur: (plein ? 2 : 3) * k });
      s.forme(points, plein ? { fond: c.couleur } : { trait: c.couleur, epaisseur: Math.max(1, 1.2 * k) });
    }
    // extrémité droite visible : dernier point dans le cadre
    let bout = null;
    l.forEach(function (q) {
      for (let i = 0; i < q.p.length; i += 2) {
        const x = q.p[i], y = q.p[i + 1];
        if (x >= cadre.x - 1 && x <= cadre.x + cadre.l + 1 && y >= cadre.y - 1 && y <= cadre.y + cadre.h + 1 && (!bout || x >= bout[0])) bout = [x, y];
      }
    });
    return bout;
  }

  /** Rectangle aux bouts arrondis, en ligne brisée pour rester identique en SVG. */
  function pastille(s, x, y, l, h, style) {
    const r = h / 2, n = 10;
    s.forme(function (f) {
      for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + Math.PI * i / n; f[i ? 'L' : 'M'](x + r + r * Math.cos(a), y + r * Math.sin(a)); }
      for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * i / n; f.L(x + l - r + r * Math.cos(a), y + r * Math.sin(a)); }
      f.Z();
    }, style);
  }
  /** Pastilles des numéros (et des valeurs d'un faisceau), écartées pour ne pas se couvrir. */
  function peindreEtiquettes(s, liste, cadre, T, mesures) {
    const h = T * 1.45, pas = h + 2, haut = cadre.y + h / 2 + 1, bas = cadre.y + cadre.h - h / 2 - 1;
    liste.forEach(function (e) {
      e.l = Math.max(h, s.mesurer(e.texte, T * 0.9, true) + T * 0.8);
      e.x = Math.max(cadre.x + 2, Math.min(cadre.x + cadre.l - e.l - 2, e.bout[0] - e.l / 2));
      e.y = Math.max(haut, Math.min(bas, e.bout[1]));
    });
    liste.sort(function (a, b) { return a.bout[1] - b.bout[1] || a.rang - b.rang; });
    function touche(a, b) { return a.x < b.x + b.l + 2 && b.x < a.x + a.l + 2 && Math.abs(a.y - b.y) < pas - 0.01; }
    /** Une pastille ne cache jamais un point mesuré. */
    function cache(a) { return mesures.some(function (p) { return p[0] > a.x - p[2] && p[0] < a.x + a.l + p[2] && Math.abs(p[1] - a.y) < h / 2 + p[2]; }); }
    // chaque pastille prend la place libre la plus proche de sa courbe : même colonne, sinon colonne à gauche
    const posees = [];
    liste.forEach(function (e) {
      let mieux = null;
      for (let col = 0; col < 4 && !mieux; col++) {
        const x = e.x - col * (e.l + 4);
        if (x < cadre.x + 2) break;
        for (let d = 0; d * 2 < cadre.h && !mieux; d += 3) {
          [e.y + d, e.y - d].forEach(function (y) {
            if (mieux || y < haut || y > bas) return;
            const essai = { x: x, y: y, l: e.l };
            if (!posees.some(function (p) { return touche(p, essai); }) && !cache(essai)) mieux = essai;
          });
        }
      }
      if (mieux) { e.x = mieux.x; e.y = mieux.y; }
      posees.push(e);
    });
    liste.forEach(function (e) {
      if (!e.libre && (Math.abs(e.y - e.bout[1]) > h * 0.6 || e.bout[0] > e.x + e.l + 3)) s.forme(function (f) { f.M(e.bout[0], e.bout[1]); f.L(e.x + e.l / 2, e.y); }, { trait: e.couleur, epaisseur: 1, alpha: 0.7 });
    });
    liste.forEach(function (e) {
      pastille(s, e.x, e.y, e.l, h, { fond: '#ffffff', trait: contraste(e.couleur, '#ffffff') < 3 ? '#333333' : e.couleur, epaisseur: Math.max(1.2, T / 9) });
      s.texte(e.texte, e.x + e.l / 2, e.y, { taille: T * 0.9, gras: true, ancre: 'milieu', couleur: '#000000' });
    });
  }

  function boiteLegende(s, m, cadre, T) {
    const lignes = m.courbes.filter(function (c) { return c.visible; }), h = T * 1.5, trait = T * 2.2;
    const maxi = Math.max(1, Math.floor((cadre.h - T) / h));
    const vues = lignes.length > maxi ? lignes.slice(0, Math.max(1, maxi - 1)) : lignes.slice();
    const largeurTexte = Math.max(40, cadre.l * 0.6 - trait - T);
    const textes = vues.map(function (c) { return tronquer(s, c.nom + '. ' + c.texte, T * 0.95, largeurTexte); });
    if (vues.length < lignes.length) textes.push('… et ' + (lignes.length - vues.length) + ' de plus');
    if (!textes.length) return null;
    const l = Math.max.apply(null, textes.map(function (t) { return s.mesurer(t, T * 0.95); })) + trait + T, H = textes.length * h + T * 0.5;
    const borne = function (v) { return Math.max(0, Math.min(1, v)); };
    return {
      x: cadre.x + borne(m.legende.x) * Math.max(0, cadre.l - l), y: cadre.y + (1 - borne(m.legende.y)) * Math.max(0, cadre.h - H),
      l: l, h: H, textes: textes, vues: vues, trait: trait, ligne: h
    };
  }
  function echantillon(s, c, x, y, l, k) {
    const lis = contraste(c.couleur, '#ffffff') < 3, e = Math.min(6, Math.max(1, c.epaisseur)) * k;
    const tirets = c.tirets ? c.tirets.map(function (t) { return t * k; }) : null;
    if (c.joindre) {
      const f = function (p) { p.M(x, y); p.L(x + l, y); };
      if (lis) s.forme(f, { trait: '#333333', epaisseur: e + 2 * k, tirets: tirets });
      s.forme(f, { trait: c.couleur, epaisseur: e, tirets: tirets });
    }
    const r = Math.min(6, Math.max(2.5, c.taille)) * k, pt = function (p) { marque(p, c.style, x + l / 2, y, r); };
    if (lis) s.forme(pt, { trait: '#333333', epaisseur: 2.5 * k });
    s.forme(pt, c.style === 'disque' ? { fond: c.couleur } : { trait: c.couleur, epaisseur: 1.4 * k });
  }

  function titreAxe(a) {
    const u = a.exposant ? '×' + puissanceDix(a.exposant) + (a.unite ? ' ' + a.unite : '') : a.unite;
    return ui.courbes.lisible(a.titre) + (u ? (a.titre ? ' ' : '') + '(' + u + ')' : '') + (a.constante ? ' — valeur constante' : '');
  }

  /**
   * Dessine tout le graphique et rend la géométrie : { cadre, X, G, D, versX, legende, indicateur, T }.
   * options : { largeur, hauteur, echelleTexte, lignesTitre, sansTitre }
   */
  function peindre(s, m, options) {
    const L = options.largeur, H = options.hauteur, k = options.echelleTexte || 1, T = 13 * k, co = m.couleurs;
    s.forme(function (f) { f.R(0, 0, L, H); }, { fond: co.fond });
    const z = m.zoom || { x0: 0, x1: 1, y0: 0, y1: 1 };
    function fenetre(a, z0, z1) { return { min: a.min + z0 * (a.max - a.min), max: a.min + z1 * (a.max - a.min) }; }
    const fx = fenetre(m.x, z.x0, z.x1), fg = fenetre(m.g, z.y0, z.y1), fd = m.d ? fenetre(m.d, z.y0, z.y1) : null;
    const ax = Object.assign({}, m.x, { exposant: exposantAxe(fx.min, fx.max) }), ag = Object.assign({}, m.g, { exposant: exposantAxe(fg.min, fg.max) });
    const ad = m.d ? Object.assign({}, m.d, { exposant: exposantAxe(fd.min, fd.max) }) : null;

    // titre : place réservée en haut
    const Tt = Math.round(T * 1.08), maxLignes = options.lignesTitre || (H < 260 * k ? 1 : 2);
    const lt = m.titre && !options.sansTitre ? enLignes(s, m.titre, Tt, L - 2 * T, maxLignes, true) : [];
    let haut = T * 0.4 + lt.length * Tt * 1.3;
    lt.forEach(function (t, i) { s.texte(t, L / 2, T * 0.5 + (i + 0.5) * Tt * 1.3, { taille: Tt, gras: true, ancre: 'milieu', couleur: co.textes }); });
    const tg = m.g.visible ? titreAxe(ag) : '', td = ad ? titreAxe(ad) : '', tx = titreAxe(ax);
    const yTitres = haut + T * 0.8;
    haut += tg || td ? T * 1.95 : T * 0.7;
    const bas = (m.graduations ? T * 1.55 : T * 0.4) + (tx ? T * 1.45 : 0) + T * 0.2;
    const cadre = { x: 0, y: haut, l: 0, h: Math.max(20, H - haut - bas) };

    // marges selon la largeur réelle des nombres
    const petit = T * 0.95;
    const gG = m.graduations && m.g.visible ? graduations(fg.min, fg.max, ag.exposant, cadre.h) : [];
    const gD = m.graduations && ad ? graduations(fd.min, fd.max, ad.exposant, cadre.h) : [];
    function largeurMax(l) { return l.reduce(function (a, t) { return t.texte ? Math.max(a, s.mesurer(t.texte, petit)) : a; }, 0); }
    const gauche = gG.length ? largeurMax(gG) + T * 1.1 : T * 1.2, droite = gD.length ? largeurMax(gD) + T * 1.1 : T * 1.2;
    cadre.x = gauche; cadre.l = Math.max(20, L - gauche - droite);
    const gX = m.graduations ? graduations(fx.min, fx.max, ax.exposant, cadre.l, function (a, b) { return Math.max(s.mesurer(a, petit), s.mesurer(b, petit)) + T; }) : [];

    function X(v) { return cadre.x + (v - fx.min) / (fx.max - fx.min) * cadre.l; }
    function G(v) { return cadre.y + (fg.max - v) / (fg.max - fg.min) * cadre.h; }
    function Dr(v) { return cadre.y + (fd.max - v) / (fd.max - fd.min) * cadre.h; }
    const geo = { cadre: cadre, X: X, G: G, D: ad ? Dr : null, T: T, k: k, largeur: L, hauteur: H, fenetreX: fx, fenetreG: fg, fenetreD: fd };
    geo.versX = function (px) { return fx.min + (px - cadre.x) / cadre.l * (fx.max - fx.min); };

    // grilles
    s.couper(cadre.x, cadre.y, cadre.l, cadre.h);
    if (m.grilleG) {
      s.forme(function (f) {
        gX.forEach(function (t) { if (t.majeure) { f.M(X(t.v), cadre.y); f.L(X(t.v), cadre.y + cadre.h); } });
        gG.forEach(function (t) { if (t.majeure) { f.M(cadre.x, G(t.v)); f.L(cadre.x + cadre.l, G(t.v)); } });
      }, { trait: co.grilleG, epaisseur: k, alpha: 0.18 });
    }
    if (m.grilleD && ad) s.forme(function (f) { gD.forEach(function (t) { if (t.majeure) { f.M(cadre.x, Dr(t.v)); f.L(cadre.x + cadre.l, Dr(t.v)); } }); }, { trait: co.grilleD, epaisseur: k, alpha: 0.28, tirets: [5 * k, 4 * k] });
    if (m.indicateur) geo.indicateur = peindreIndicateur(s, m, geo);

    // courbes
    const bouts = [];
    m.courbes.forEach(function (c, i) {
      if (!c.visible || !c.x.length || (c.cote === 'd' && !ad)) return;
      const bout = peindreCourbe(s, c, X, c.cote === 'd' ? Dr : G, cadre, k, co.fond, c.genre === 'simulation' ? m.progres : null);
      if (bout) bouts.push({ bout: bout, texte: c.etiquette || c.nom, couleur: c.couleur, rang: i });
    });
    s.finCouper();

    // cadre et axes, par-dessus les courbes
    const yb = cadre.y + cadre.h, xd = cadre.x + cadre.l;
    s.forme(function (f) {
      if (m.cadre) { f.R(cadre.x, cadre.y, cadre.l, cadre.h); return; }
      f.M(cadre.x, cadre.y); f.L(cadre.x, yb); f.L(xd, yb); if (ad) f.L(xd, cadre.y);
    }, { trait: co.axes, epaisseur: k });
    s.forme(function (f) {
      gX.forEach(function (t) { f.M(X(t.v), yb); f.L(X(t.v), yb - (t.majeure ? 7 : 4) * k); });
      gG.forEach(function (t) { f.M(cadre.x, G(t.v)); f.L(cadre.x + (t.majeure ? 7 : 4) * k, G(t.v)); });
      gD.forEach(function (t) { f.M(xd, Dr(t.v)); f.L(xd - (t.majeure ? 7 : 4) * k, Dr(t.v)); });
    }, { trait: co.axes, epaisseur: k });
    // un nombre qui en couvrirait un autre n'est pas écrit
    let finX = -1e9;
    gX.forEach(function (t) {
      if (!t.texte) return;
      const l = s.mesurer(t.texte, petit), x = Math.max(l / 2 + 1, Math.min(L - l / 2 - 1, X(t.v)));
      if (x - l / 2 < finX + 4) return;
      finX = x + l / 2;
      s.texte(t.texte, x, yb + T * 0.95, { taille: petit, ancre: 'milieu', couleur: co.graduations });
    });
    gG.forEach(function (t) { if (t.texte) s.texte(t.texte, cadre.x - T * 0.45, G(t.v), { taille: petit, ancre: 'fin', couleur: co.graduations }); });
    gD.forEach(function (t) { if (t.texte) s.texte(t.texte, xd + T * 0.45, Dr(t.v), { taille: petit, couleur: co.graduations }); });
    const place = L - T;
    let lg = s.mesurer(tg, T), ld = s.mesurer(td, T);
    if (lg + ld + T > place) { const moitie = (place - T) / 2; if (lg < moitie) ld = place - T - lg; else if (ld < moitie) lg = place - T - ld; else lg = ld = moitie; }
    if (tg) s.texte(tronquer(s, tg, T, lg + 1), T * 0.5, yTitres, { taille: T, couleur: co.textes });
    if (td) s.texte(tronquer(s, td, T, ld + 1), L - T * 0.5, yTitres, { taille: T, ancre: 'fin', couleur: co.textes });
    if (tx) s.texte(tronquer(s, tx, T, L - T), cadre.x + cadre.l / 2, H - T * 0.9, { taille: T, ancre: 'milieu', couleur: co.textes });

    if (geo.indicateur) geo.indicateur.mots.forEach(function (q) {
      s.forme(function (f) { f.R(q.x, q.y, q.l, q.h); }, { fond: '#ffffff', alpha: 0.88 });
      s.texte(q.texte, q.x + q.l / 2, q.y + q.h / 2, { taille: q.t, ancre: 'milieu', couleur: '#1b1f24' });
    });
    if (!nul(m.progres)) bouts.forEach(function (b) { b.bout = [b.bout[0] + (b.bout[0] + 3 * T > cadre.x + cadre.l ? -2 : 2) * T, b.bout[1]]; b.libre = true; });   // film : à côté du réticule
    const mesures = [];
    m.courbes.forEach(function (c) {
      if (c.genre !== 'mesures' || !c.visible || (c.cote === 'd' && !ad) || c.x.length > 500) return;
      c.x.forEach(function (v, i) { if (!nul(v) && !nul(c.y[i])) mesures.push([X(v), (c.cote === 'd' ? Dr : G)(c.y[i]), (Math.min(8, c.taille) + 2) * k]); });
    });
    peindreEtiquettes(s, bouts, cadre, T, mesures);
    geo.etiquettes = bouts; geo.mesures = mesures;
    if (m.legende.mode === 'graphique') {
      const b = boiteLegende(s, m, cadre, T);
      if (b) {
        s.forme(function (f) { f.R(b.x, b.y, b.l, b.h); }, { fond: '#ffffff', trait: '#555555', epaisseur: k });
        b.textes.forEach(function (t, i) {
          const y = b.y + T * 0.25 + (i + 0.5) * b.ligne;
          if (b.vues[i]) echantillon(s, b.vues[i], b.x + T * 0.4, y, b.trait - T * 0.6, k);
          s.texte(t, b.x + b.trait + T * 0.3, y, { taille: T * 0.95, couleur: '#000000' });
        });
        geo.legende = { x: b.x, y: b.y, l: b.l, h: b.h };
      }
    }
    if (m.point) peindrePoint(s, m, geo);
    if (m.avecReticule) peindreReticule(s, m, geo);
    return geo;
  }

  function dansCadre(a, x, y) { return x >= a.x - 1 && x <= a.x + a.l + 1 && y >= a.y - 1 && y <= a.y + a.h + 1; }
  /** Point particulier : losange blanc cerné de noir sur chaque courbe de la simulation. */
  function peindrePoint(s, m, geo) {
    m.point.y.forEach(function (y, i) {
      const d = m.point.cotes[i] === 'd';
      if (nul(y) || nul(m.point.x) || (d && !geo.D)) return;
      const px = geo.X(m.point.x), py = (d ? geo.D : geo.G)(y), r = 6 * geo.k;
      if (!dansCadre(geo.cadre, px, py)) return;
      s.forme(function (f) { f.M(px, py - r); f.L(px + r, py); f.L(px, py + r); f.L(px - r, py); f.Z(); }, { fond: '#ffffff', trait: '#000000', epaisseur: 2 * geo.k });
    });
  }
  /** Réticule : trait vertical et un cercle par courbe, sur des points calculés seulement. */
  function peindreReticule(s, m, geo) {
    if (nul(m.reticule)) return;
    const a = geo.cadre, lect = m.lire(m.reticule);
    if (!lect || nul(lect.x)) return;
    const px = geo.X(lect.x);
    if (px >= a.x - 1 && px <= a.x + a.l + 1) {
      const trait = function (f) { f.M(px, a.y); f.L(px, a.y + a.h); };
      s.forme(trait, { trait: '#ffffff', epaisseur: 3 * geo.k, alpha: 0.7 });
      s.forme(trait, { trait: '#1b1f24', epaisseur: 1.3 * geo.k });
    }
    lect.courbes.forEach(function (l) {
      if (nul(l.y) || nul(l.x) || (l.courbe.cote === 'd' && !geo.D)) return;
      const x = geo.X(l.x), y = (l.courbe.cote === 'd' ? geo.D : geo.G)(l.y);
      if (!dansCadre(a, x, y)) return;
      const rond = function (r) { return function (f) { f.C(x, y, r * geo.k); }; };
      s.forme(rond(6.5), { trait: '#ffffff', epaisseur: 4.5 * geo.k });
      s.forme(rond(6), { trait: l.courbe.couleur, epaisseur: 2.4 * geo.k });
      s.forme(rond(8), { trait: '#1b1f24', epaisseur: geo.k });
    });
  }

  // ================================================================== indicateur coloré
  /** Où le pH se lit : 'g', 'd' (axe vertical) ou null. */
  function axeDuPH(m) {
    const c = m.courbes.filter(function (x) { return x.estPH && x.visible; })[0];
    return c ? c.cote : null;
  }
  /**
   * Bande de couleur, large de 5 % de l'axe. Selon le pH si le pH est sur un axe vertical, selon le volume si
   * l'abscisse est V. La couleur vient toujours d'un pH lu sur l'axe ou d'un point calculé, jamais interpolé.
   */
  function peindreIndicateur(s, m, geo) {
    const ind = m.indicateur, a = geo.cadre, k = geo.k, T = geo.T, parPH = ind.mode === 'pH';
    const cote = axeDuPH(m), axe = cote === 'd' ? geo.fenetreD : geo.fenetreG;
    if (parPH && (!cote || !axe)) return null;
    const large = Math.max(14 * k, 0.05 * (parPH ? a.l : a.h)), libre = (parPH ? a.l : a.h) - large;
    const p = (parPH ? a.x : a.y) + Math.max(0, Math.min(1, ind.position)) * libre;
    const b = parPH ? { x: p, y: a.y, l: large, h: a.h, mode: 'pH' } : { x: a.x, y: p, l: a.l, h: large, mode: 'volume' };
    b.mots = [];                       // écrits après les courbes, pour rester lisibles
    const pas = 2 * k, n = Math.ceil((parPH ? a.h : a.l) / pas);
    // tranches de même état, pour les mots écrits à côté et les limites de la zone de virage
    const etats = [];
    let i0 = 0;
    for (let i = 0; i < n; i++) {
      const q = (i + 0.5) * pas;
      const pH = parPH ? axe.max - q / a.h * (axe.max - axe.min) : m.pHAuVolume(geo.versX(a.x + q), i0);
      const couleur = ui.moteur.couleurIndicateur(ind.nom, pH), mot = ui.moteur.etatIndicateur(ind.nom, pH);
      const long = Math.min(pas + 0.6 * k, (parPH ? a.h : a.l) - i * pas);
      if (couleur) {
        s.forme(function (f) { if (parPH) f.R(b.x, a.y + i * pas, b.l, long); else f.R(a.x + i * pas, b.y, long, b.h); }, { fond: couleur });
      }
      const d = etats[etats.length - 1];
      if (d && d.mot === mot) d.fin = (i + 1) * pas; else etats.push({ mot: mot, debut: i * pas, fin: (i + 1) * pas, pH: pH });
    }
    s.forme(function (f) { f.R(b.x, b.y, b.l, b.h); }, { trait: '#333333', epaisseur: k });
    const zones = ind.zones;
    etats.forEach(function (e, i) {
      if (i) s.forme(function (f) {
        if (parPH) { f.M(b.x - 6 * k, a.y + e.debut); f.L(b.x + b.l + 6 * k, a.y + e.debut); } else { f.M(a.x + e.debut, b.y - 6 * k); f.L(a.x + e.debut, b.y + b.h + 6 * k); }
      }, { trait: '#1b1f24', epaisseur: 1.5 * k });
      if (!e.mot) return;
      const incolore = (e.mot === 'teinte acide' && zones[0].acideIncolore) || (e.mot === 'teinte basique' && zones[zones.length - 1].baseIncolore);
      if (incolore) {
        const r = parPH ? { x: b.x, y: a.y + e.debut, l: b.l, h: e.fin - e.debut } : { x: a.x + e.debut, y: b.y, l: e.fin - e.debut, h: b.h };
        s.couper(r.x, r.y, r.l, r.h);
        s.forme(function (f) { for (let t = -r.h; t < r.l; t += 8 * k) { f.M(r.x + t, r.y + r.h); f.L(r.x + t + r.h, r.y); } }, { trait: '#8a8a8a', epaisseur: k });
        s.finCouper();
      }
      const texte = e.mot + (incolore ? ' (incolore)' : ''), t = T * 0.9, l = s.mesurer(texte, t) + 8 * k, h = t * 1.35, milieu = (e.debut + e.fin) / 2;
      let x, y;
      if (parPH) {
        if (e.fin - e.debut < h) return;
        x = b.x + b.l + 8 * k + l > a.x + a.l ? b.x - 8 * k - l : b.x + b.l + 8 * k; y = a.y + milieu - h / 2;
      } else {
        if (e.fin - e.debut < l) return;
        x = a.x + milieu - l / 2; y = b.y - h - 7 * k < a.y ? b.y + b.h + 7 * k : b.y - h - 7 * k;
      }
      b.mots.push({ x: x, y: y, l: l, h: h, t: t, texte: texte });
    });
    if (m.poignees) {
      const cx = parPH ? b.x + b.l / 2 : a.x + a.l - 26 * k, cy = parPH ? a.y + a.h - 26 * k : b.y + b.h / 2;
      s.forme(function (f) { f.C(cx, cy, 13 * k); }, { fond: '#ffffff', trait: '#1b1f24', epaisseur: 1.5 * k });
      s.forme(function (f) {
        [-1, 1].forEach(function (g) {
          if (parPH) { f.M(cx + g * 3 * k, cy - 4 * k); f.L(cx + g * 8 * k, cy); f.L(cx + g * 3 * k, cy + 4 * k); }
          else { f.M(cx - 4 * k, cy + g * 3 * k); f.L(cx, cy + g * 8 * k); f.L(cx + 4 * k, cy + g * 3 * k); }
        });
      }, { trait: '#1b1f24', epaisseur: 1.8 * k });
      b.poignee = { x: cx, y: cy };
    }
    return b;
  }

  Object.assign(ui.graphique = ui.graphique || {}, {
    peindre: peindre, tronquer: tronquer, peindreReticule: peindreReticule, echantillon: echantillon,
    SurfaceCanvas: SurfaceCanvas, SurfaceSvg: SurfaceSvg,
    graduer: graduer, etendre: etendre, puissanceDix: puissanceDix, contraste: contraste, degrade: degrade, enCss: enCss
  });

  // ================================================================== modèle : de l'état au dessin
  /** Ce que montre l'écran : la vue du film pendant un film (jamais sauvegardée), sinon celle de l'état. */
  function laVue() { return vueE.vueFilm || ui.etat.vue; }
  const etendues = typeof WeakMap === 'function' ? new WeakMap() : null;
  function etendue(t) {
    let e = etendues && etendues.get(t);
    if (e) return e;
    e = { min: Infinity, max: -Infinity };
    for (let i = 0; i < t.length; i++) { const v = t[i]; if (nul(v)) continue; if (v < e.min) e.min = v; if (v > e.max) e.max = v; }
    if (etendues) etendues.set(t, e);
    return e;
  }
  function reunir(listes) {
    const r = { min: Infinity, max: -Infinity };
    listes.forEach(function (t) { const e = etendue(t); if (e.min < r.min) r.min = e.min; if (e.max > r.max) r.max = e.max; });
    return r.min <= r.max ? r : null;
  }
  /** Axe : bornes manuelles telles quelles ; bornes automatiques étendues ; grandeur constante élargie. */
  function axe(auto, a, b, listes) {
    if (!auto && isFinite(a) && isFinite(b) && a !== b) return { min: Math.min(a, b), max: Math.max(a, b), brut: { min: a, max: b } };
    const e = reunir(listes);
    if (!e) return null;
    if (Math.abs(e.max - e.min) <= Math.max(Math.abs(e.min), Math.abs(e.max)) * 1e-10) {
      const d = e.min === 0 ? 1 : Math.abs(e.min) * 0.05;
      return Object.assign(etendre(e.min - d, e.min + d), { constante: true, brut: e });
    }
    return Object.assign(etendre(e.min, e.max), { brut: e });
  }
  function sansUnite(u) { return !u || /^\(?\s*sans unité\s*\)?$/i.test(u) ? '' : u; }
  function serree(e) { return String(e || '').replace(/\s+/g, ''); }
  function legendeDe(o) { return o.legende ? o.legende : o.expression; }

  /** Titre et unité d'un axe vertical (§ 13.1, D9) : le titre automatique disparaît avec une deuxième courbe. */
  function titrer(ax, label, unite, courbes) {
    const u = courbes.map(function (c) { return c.unite; });
    const propres = courbes.map(function (c) { return serree(c.legende); }).concat(courbes.map(function (c) { return serree(c.expression); }));
    const main = label && propres.indexOf(serree(label)) < 0;
    ax.titre = main ? label : courbes.length === 1 ? ui.courbes.nomCourt(label || courbes[0].legende, courbes[0].expression) : '';
    const connues = u.filter(function (x) { return x; });
    if (connues.some(function (x) { return x !== connues[0]; })) { ax.unite = ''; ax.melange = true; return ax; }
    ax.unite = sansUnite(unite) || (u.length && u.every(function (x) { return x === u[0]; }) ? u[0] : '') || '';
    return ax;
  }

  function construireCourbe(o, plus) {
    return Object.assign({
      expression: o.expression, legende: legendeDe(o), couleur: ui.couleurCss(o.couleur), style: String(o.style || 'disque').toLowerCase(),
      taille: Number(o.taillePoint) || 1, epaisseur: Number(o.epaisseur) || 1, joindre: o.joindre !== false && !!o.joindre,
      cote: o.echelle === 'droite' ? 'd' : 'g', estPH: serree(o.expression) === 'pH' || serree(o.expression) === 'pOH', visible: true, genre: 'simulation', unite: ''
    }, plus);
  }

  /** Point calculé le plus proche d'une abscisse. */
  function plusProche(t, x) {
    let mieux = -1, d = Infinity;
    for (let i = 0; i < t.length; i++) { if (nul(t[i])) continue; const e = Math.abs(t[i] - x); if (e < d) { d = e; mieux = i; } }
    return mieux;
  }

  /** Tout ce que « peindre » doit savoir ; null si le résultat manque. options : { reticule, poignees, zoom } */
  function construireModele(options) {
    const o = options || {}, etat = ui.etat, sim = etat.simulation, t = sim.trace, p = sim.presentation, e = t.echelles, vue = laVue();
    if (!etat.resultat) return null;
    if (!etat.valeurs) ui.courbes.evaluer();
    const val = etat.valeurs, masquees = vue.masquees || {}, comp = etat.comparaisons;
    if (!val) return null;
    let courbes = t.ordonnees.map(function (c, k) {
      const y = val.ordonnees[k];
      return construireCourbe(c, { nom: String(k + 1), rang: k, x: y ? val.x : [], y: y || [], unite: val.unites[k] || '', erreur: val.erreursCourbes[k] || '', serie: val.x });
    });
    let base = val.x;
    if (ui.comparaisons && ui.comparaisons.courbes) {
      const c = ui.comparaisons.courbes(courbes, construireCourbe);
      courbes = c.courbes; if (c.base) base = c.base;
    }
    courbes.forEach(function (c) { c.visible = !masquees[c.nom] && !c.erreur; });
    const du = function (cote) { return courbes.filter(function (c) { return c.cote === cote && !c.erreur && c.x.length && !c.horsEchelle; }); };
    const g = du('g'), d = du('d');
    const x = axe(e.horizontaleAuto !== false, e.xmin, e.xmax, courbes.filter(function (c) { return !c.erreur && !c.horsEchelle; }).map(function (c) { return c.x; })) || { min: 0, max: 1, vide: true };
    const abV = serree(t.abscisse) === 'V';
    x.titre = ui.courbes.nomCourt(p.labelX, t.abscisse); x.unite = sansUnite(p.uniteX) || val.uniteX || '';
    const ag = g.length ? axe(e.gaucheAuto !== false, e.yminGauche, e.ymaxGauche, g.map(function (c) { return c.y; })) : null;
    const ad = d.length ? axe(e.droiteAuto !== false, e.yminDroite, e.ymaxDroite, d.map(function (c) { return c.y; })) : null;
    const m = {
      titre: ui.typo(ui.courbes.lisible(p.titre)), cadre: p.cadre !== false, graduations: p.graduations !== false, grilleG: !!p.grilleGauche, grilleD: !!p.grilleDroite,
      couleurs: couleursDe(p), x: x, abscisseV: abV,
      g: ag ? titrer(Object.assign(ag, { visible: true }), p.labelYGauche, p.uniteYGauche, uniques(g)) : { min: 0, max: 10, visible: false, titre: '', unite: '' },
      d: ad ? titrer(ad, p.labelYDroite, p.uniteYDroite, uniques(d)) : null,
      courbes: courbes, base: base, zoom: o.zoom === undefined ? vue.zoom : o.zoom, progres: vueE.progres,
      legende: { mode: modeLegende(p), x: vue.legende ? vue.legende.x : 1, y: vue.legende ? vue.legende.y : 1 },
      reticule: vue.reticule, avecReticule: !!o.reticule, poignees: !!o.poignees,
      point: vue.point && vue.point.y && vue.point.cotes ? vue.point : null, indicateur: null
    };
    // textes affichés ; si un axe porte plusieurs unités, chacune est écrite avec sa courbe
    courbes.forEach(function (c) {
      const nom = (c.prefixe || '') + ui.courbes.nomCourt(c.legende0 || c.legende, c.expression), ax = c.cote === 'd' ? m.d : m.g;
      c.court = ui.courbes.lisible(nom + (c.suffixe || ''));
      c.texte = ui.courbes.lisible(nom + (ax && ax.melange && c.unite ? ' (' + c.unite + ')' : '') + (c.suffixe || ''));
    });
    m.lire = function (i) {
      const vx = base[i];
      if (nul(vx)) return { x: null, courbes: [] };
      return { x: vx, courbes: courbes.filter(function (c) { return c.visible; }).map(function (c) {
        const j = c.x === base ? i : plusProche(c.x, vx);
        return { courbe: c, x: j < 0 ? null : c.x[j], y: j < 0 ? null : c.y[j] };
      }) };
    };
    if (vue.indicateur && vue.indicateur.nom) {
      const def = ui.moteur.indicateurs().filter(function (q) { return q.nom === vue.indicateur.nom; })[0], modes = modesIndicateur(m);
      if (def && modes.length) {
        m.indicateur = { nom: def.nom, zones: def.zones, position: nul(vue.indicateur.position) ? 0.5 : vue.indicateur.position, mode: modes.indexOf(vue.indicateur.mode) >= 0 ? vue.indicateur.mode : modes[0] };
        if (m.indicateur.mode === 'volume') { const pH = ui.courbes.pH(); m.pHAuVolume = function (v) { const j = plusProche(val.x, v); return j < 0 ? null : pH[j]; }; }
      }
    }
    return m;
  }
  /** Une courbe d'un faisceau ou d'une superposition ne compte qu'une fois pour le titre de l'axe. */
  function uniques(l) {
    const vus = {};
    return l.filter(function (c) { const k = serree(c.expression) + '|' + c.legende0; if (c.genre === 'mesures' || vus[k]) return false; vus[k] = true; return true; })
      .map(function (c) { return { legende: c.legende0 || c.legende, expression: c.expression, unite: c.unite }; });
  }
  function modesIndicateur(m) { return (axeDuPH(m) ? ['pH'] : []).concat(m.abscisseV ? ['volume'] : []); }
  function modeLegende(p) { return p.legende === false ? 'masquee' : p.legendeAPart === false ? 'graphique' : 'part'; }
  function couleursDe(p) {
    const fond = Number(p.couleurFond) < 0 ? '#ffffff' : ui.couleurCss(p.couleurFond), clair = contraste('#000000', fond) >= 4.5;
    // un texte illisible sur le fond choisi repasse en noir ou en blanc
    const lisible = function (c) { return contraste(c, fond) >= 3 ? c : clair ? '#000000' : '#ffffff'; };
    return { fond: fond, grilleG: lisible(ui.couleurCss(p.couleurGrilleGauche)), grilleD: lisible(ui.couleurCss(p.couleurGrilleDroite)),
      axes: lisible(ui.couleurCss(p.couleurAxes)), graduations: lisible(ui.couleurCss(p.couleurGraduations)), textes: clair ? '#1b1f24' : '#ffffff' };
  }

  // ================================================================== écran
  const vueE = { monte: false, visible: false, demande: false, progres: null, vueFilm: null, geo: null, modele: null, w: 0, h: 0, dpr: 1, nbDessins: 0, duree: 0, outils: [] };
  const el = ui.el;

  function mesurerZone() {
    const r = vueE.zone.getBoundingClientRect(), w = Math.floor(r.width), h = Math.floor(r.height), dpr = Math.min(racine.devicePixelRatio || 1, 2);
    if (w < 2 || h < 2) return false;
    if (w === vueE.w && h === vueE.h && dpr === vueE.dpr) return true;
    vueE.w = w; vueE.h = h; vueE.dpr = dpr;
    [vueE.canvas, vueE.dessus].forEach(function (c) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px'; });
    return true;
  }
  /** Redessine à la prochaine image. seulementReticule : la couche du dessus suffit. */
  function demander(seulementReticule) {
    if (!vueE.monte || !vueE.visible) return;
    if (seulementReticule !== true) vueE.complet = true;
    if (vueE.demande) return;
    vueE.demande = true;
    racine.requestAnimationFrame(function () { vueE.demande = false; if (vueE.visible) dessiner(); });
  }
  function dessiner() {
    const t0 = racine.performance.now(), prete = mesurerZone();
    if (!prete) return;
    if (vueE.complet || !vueE.geo) {
      vueE.complet = false;
      const m = vueE.modele = construireModele({ poignees: true });
      vueE.zone.classList.toggle('g-vide', !m);
      vueE.perime.hidden = !!m;
      if (!m) { vueE.geo = null; rafraichirCote(); return; }
      const c = vueE.canvas.getContext('2d');
      c.setTransform(vueE.dpr, 0, 0, vueE.dpr, 0, 0);
      vueE.geo = peindre(new SurfaceCanvas(c), m, { largeur: vueE.w, hauteur: vueE.h, echelleTexte: 1 });
      vueE.nbDessins++;
      nommerCanvas(m);
    }
    const d = vueE.dessus.getContext('2d');
    d.setTransform(vueE.dpr, 0, 0, vueE.dpr, 0, 0);
    d.clearRect(0, 0, vueE.w, vueE.h);
    if (vueE.modele) { vueE.modele.reticule = laVue().reticule; peindreReticule(new SurfaceCanvas(d), vueE.modele, vueE.geo); }
    ecrireLecture();
    vueE.duree = racine.performance.now() - t0;
  }
  function nommerCanvas(m) {
    const nom = (m.titre || 'Graphique') + '. Courbes : ' + (m.courbes.filter(function (c) { return c.visible; }).map(function (c) { return c.nom + ', ' + c.texte; }).join(' ; ') || 'aucune') + '.';
    if (vueE.canvas.getAttribute('aria-label') !== nom) vueE.canvas.setAttribute('aria-label', nom);
  }

  // ------------------------------------------------------------------ lecture du réticule
  function chiffres() { return Math.max(3, ui.reglages && ui.reglages.chiffresResultats || 3); }
  function ecrireValeur(c, y) {
    if (nul(y)) return 'NC';
    return c.estPH ? y.toFixed(2).replace('-', '−').replace('.', ',') : ui.ecrireNombre(y, chiffres());
  }
  function ecrireAbscisse(m, x) {
    return !m.abscisseV && /^pO?H$/.test(serree(ui.etat.simulation.trace.abscisse)) ? x.toFixed(2).replace('-', '−').replace('.', ',') : ui.ecrireNombre(x, Math.max(4, chiffres()));
  }
  function nomAbscisse() { return ui.etat.simulation.trace.abscisse; }
  function lecture() {
    const m = vueE.modele, i = laVue().reticule;
    if (!m || nul(i)) return null;
    const l = m.lire(i);
    if (nul(l.x)) return null;
    return { modele: m, x: l.x, courbes: l.courbes };
  }
  let annonce = null;
  function ecrireLecture() {
    const z = vueE.lecture, l = lecture(), m = vueE.modele;
    ui.vider(z);
    [vueE.avant, vueE.apres].forEach(function (b) { b.disabled = !m; });
    vueE.calculer.hidden = !(l && m.abscisseV && ui.moteur.peut('calculerPoint') && ui.graphique.ouvrirPoint);
    if (!l) { z.appendChild(el('p', { classe: 'g-aide', texte: m ? 'Touchez le graphique pour lire les valeurs.' : '' })); return; }
    const riche = ui.courbes.riche, morceaux = [ui.courbes.lisible(ui.courbes.nomCourt('', nomAbscisse())) + ' = ' + ecrireAbscisse(m, l.x) + (m.x.unite ? ' ' + m.x.unite : '')];
    z.appendChild(el('p', { classe: 'g-lecture-x' }, riche(morceaux[0])));
    const ul = el('ul', { classe: 'g-lecture-y' });
    const etendueX = vueE.geo ? vueE.geo.fenetreX.max - vueE.geo.fenetreX.min : 1;
    l.courbes.forEach(function (c) {
      const u = c.courbe.unite && !nul(c.y) ? ' ' + c.courbe.unite : '', v = ecrireValeur(c.courbe, c.y) + u;
      const decale = !nul(c.x) && Math.abs(c.x - l.x) > 0.002 * etendueX ? ' (à ' + ecrireAbscisse(m, c.x) + ')' : '';
      ul.appendChild(el('li', null, [el('b', { texte: c.courbe.nom + '. ' }), riche(c.courbe.court), ' = ', el('span', { classe: 'g-valeur', texte: v }), decale]));
      morceaux.push(c.courbe.nom + '. ' + c.courbe.court + ' = ' + v + decale);
    });
    z.appendChild(ul);
    if (m.indicateur) {
      const pH = ui.courbes.pH()[laVue().reticule], mot = m.base === ui.etat.valeurs.x ? ui.moteur.etatIndicateur(m.indicateur.nom, pH) : '';
      if (mot) { z.appendChild(el('p', { texte: 'Indicateur : ' + mot })); morceaux.push('Indicateur : ' + mot); }
    }
    if (m.abscisseV) {
      const i = laVue().reticule, b = m.base;
      const e = Math.max(i > 0 && !nul(b[i - 1]) ? b[i] - b[i - 1] : 0, i + 1 < b.length && !nul(b[i + 1]) ? b[i + 1] - b[i] : 0);
      if (e > 0.02 * etendueX) z.appendChild(el('p', { classe: 'g-aide', texte: 'Points espacés de ' + ui.ecrireNombre(e, 2) + ' mL ici.' }));
    }
    const texte = morceaux.join(' ; ');
    if (texte !== vueE.dernierTexte) {
      vueE.dernierTexte = texte;
      clearTimeout(annonce);
      annonce = setTimeout(function () { ui.annoncer(texte); }, 400);
    }
  }
  function placerReticule(i) {
    const m = vueE.modele;
    if (!m) return;
    if (i !== null) i = Math.max(0, Math.min(m.base.length - 1, i));
    if (laVue().reticule === i) return;
    laVue().reticule = i;
    demander(true);
    ui.emettre('reticule', { rang: i });
  }
  function pasReticule(d) {
    const m = vueE.modele;
    if (!m) return;
    let i = nul(laVue().reticule) ? (d > 0 ? -1 : m.base.length) : laVue().reticule;
    do { i += d; } while (i > 0 && i < m.base.length - 1 && nul(m.base[i]));
    placerReticule(i);
  }

  // ------------------------------------------------------------------ zoom
  const ZOOM_MAX = 200;
  /** Fixe la fenêtre visible, en fractions des axes complets, bornée à l'étendue de départ. */
  function fixerZoom(z) {
    if (z) {
      const borner = function (a, b) {
        const l = Math.max(1 / ZOOM_MAX, Math.min(1, b - a));
        const milieu = (a + b) / 2, d = Math.max(0, Math.min(1 - l, milieu - l / 2));
        return [d, d + l];
      };
      const x = borner(z.x0, z.x1), y = borner(z.y0, z.y1);
      z = x[1] - x[0] > 0.9999 && y[1] - y[0] > 0.9999 ? null : { x0: x[0], x1: x[1], y0: y[0], y1: y[1] };
    }
    laVue().zoom = z;
    demander();
    rafraichirBoutons();
  }
  /** Zoom d'un facteur autour d'un point de l'écran (centre du cadre par défaut) ; axes : 'xy', 'x' ou 'y'. */
  function zoomer(facteur, px, py, axes) {
    const g = vueE.geo, z = laVue().zoom || { x0: 0, x1: 1, y0: 0, y1: 1 };
    if (!g) return;
    const u = nul(px) ? 0.5 : (px - g.cadre.x) / g.cadre.l, v = nul(py) ? 0.5 : 1 - (py - g.cadre.y) / g.cadre.h;
    const fx = axes === 'y' ? 1 : 1 / facteur, fy = axes === 'x' ? 1 : 1 / facteur;
    const cx = z.x0 + u * (z.x1 - z.x0), cy = z.y0 + v * (z.y1 - z.y0);
    const lx = Math.max(1 / ZOOM_MAX, (z.x1 - z.x0) * fx), ly = Math.max(1 / ZOOM_MAX, (z.y1 - z.y0) * fy);
    fixerZoom({ x0: cx - u * lx, x1: cx + (1 - u) * lx, y0: cy - v * ly, y1: cy + (1 - v) * ly });
  }
  function garderVue() {
    const g = vueE.geo;
    if (!g) return;
    const n = function (x) { return Number(x.toPrecision(6)); };
    ui.modifier('trace', function (s, etat) {
      const e = s.trace.echelles;
      e.horizontaleAuto = false; e.xmin = n(g.fenetreX.min); e.xmax = n(g.fenetreX.max);
      if (vueE.modele.g.visible) { e.gaucheAuto = false; e.yminGauche = n(g.fenetreG.min); e.ymaxGauche = n(g.fenetreG.max); }
      if (g.fenetreD) { e.droiteAuto = false; e.yminDroite = n(g.fenetreD.min); e.ymaxDroite = n(g.fenetreD.max); }
      laVue().zoom = null;
    });
    ui.message('Échelles fixées. Pour revenir aux échelles automatiques : outil « Échelles ».');
  }

  // ------------------------------------------------------------------ colonne : légende, outils, panneau
  function rafraichirBoutons() {
    if (!vueE.monte) return;
    const z = !!laVue().zoom;
    vueE.garder.hidden = !z || !vueE.modele;
    vueE.toutVoir.disabled = !z; vueE.moins.disabled = !z;
  }
  function rafraichirCote() {
    rafraichirBoutons();
    const m = vueE.modele, zone = vueE.legende;
    ui.vider(zone); ui.vider(vueE.notes);
    ecrireLecture();
    if (!m) return;
    // toujours là, même si la légende du dessin est masquée : sans elle, les numéros ne disent rien
    m.courbes.forEach(function (c) {
      const cv = el('canvas', { width: 68, height: 40, 'aria-hidden': 'true', classe: 'g-echantillon' }), x = cv.getContext('2d');
      x.scale(2, 2);
      echantillon(new SurfaceCanvas(x), c, 2, 10, 30, 1);
      const texte = el('span', { classe: 'g-legende-texte', title: c.legende }, [el('b', { texte: c.nom + '. ' }), ui.courbes.riche(c.texte), c.erreur ? el('em', { texte: ' — inutilisable : ' + c.erreur }) : null]);
      const caseA = ui.caseACocher(el('span', { classe: 'g-legende-ligne' }, [cv, texte]), !(laVue().masquees || {})[c.nom] && !c.erreur, function (oui) {
        const k = Object.assign({}, laVue().masquees);
        if (oui) delete k[c.nom]; else k[c.nom] = true;
        laVue().masquees = k;
        demander();
      }, c.erreur ? { disabled: true } : null);
      zone.appendChild(caseA);
    });
    (ui.etat.valeurs && ui.etat.valeurs.avertissements || []).forEach(function (a) { vueE.notes.appendChild(el('p', { classe: 'g-note' }, ui.courbes.riche(ui.courbes.lisible(a)))); });
    if (ui.courbes.ionsSansConductivite && ui.courbes.ionsSansConductivite().length) {
      vueE.notes.appendChild(ui.bouton('Donner ces conductivités', function () { ui.courbes.demanderConductivites(); }));
    }
    if (m.indicateur) vueE.notes.appendChild(el('p', { classe: 'g-aide', texte: 'Indicateur : ' + m.indicateur.nom + '. Couleurs approchées.' }));
    vueE.outils.forEach(function (o) { if (o.bouton) o.bouton.hidden = o.visible ? !o.visible() : false; });
  }
  /** Outil de la colonne « Outils » : { id, texte, icone, visible(), ouvrir() }. */
  function ajouterOutil(o) { vueE.outils.push(o); }
  function remplirOutils() {
    ui.vider(vueE.zoneOutils);
    vueE.outils.forEach(function (o) {
      o.bouton = ui.bouton(o.texte, function () { o.ouvrir(); }, { icone: o.icone, classe: 'g-outil', 'data-outil': o.id });
      vueE.zoneOutils.appendChild(o.bouton);
    });
  }
  function menuOutils() {
    let boite = null;
    const liste = el('div', { classe: 'g-menu' }, vueE.outils.filter(function (o) { return !o.visible || o.visible(); }).map(function (o) {
      return ui.bouton(o.texte, function () { boite.fermer(); o.ouvrir(); }, { icone: o.icone, classe: 'g-outil', 'data-outil': o.id });
    }));
    boite = ui.dialogue({ titre: 'Outils', corps: liste, boutons: [{ texte: 'Fermer', annuler: true }] });
  }
  /** Panneau d'un outil, à côté du graphique (un seul à la fois) : { titre, corps, surFermeture }. */
  function ouvrirPanneau(o) {
    fermerPanneau();
    vueE.panneau = o;
    const titre = el('h3', { texte: o.titre, tabindex: '-1' });
    ui.ajouter(ui.vider(vueE.zonePanneau), [el('div', { classe: 'g-panneau-tete' }, [titre,
      el('button', { classe: 'bouton g-fermer', 'aria-label': 'Fermer : ' + o.titre, on: { click: fermerPanneau } }, ui.icone('fermer'))]), o.corps]);
    vueE.zonePanneau.hidden = false;
    titre.focus({ preventScroll: true });
    if (vueE.zonePanneau.scrollIntoView) vueE.zonePanneau.scrollIntoView({ block: 'nearest' });
  }
  function fermerPanneau() {
    const p = vueE.panneau;
    if (!p) return;
    vueE.panneau = null;
    vueE.zonePanneau.hidden = true;
    ui.vider(vueE.zonePanneau);
    if (p.surFermeture) p.surFermeture();
    demander();
  }

  // ------------------------------------------------------------------ outils propres au graphique
  function panneauLegende() {
    const p = ui.etat.simulation.presentation;
    const bouger = ui.bouton('Déplacer avec les flèches', function () {}, { on: { keydown: function (ev) {
      const d = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.02], ArrowDown: [0, -0.02] }[ev.key];
      if (!d) return;
      ev.preventDefault();
      const l = laVue().legende;
      laVue().legende = { x: Math.max(0, Math.min(1, l.x + d[0])), y: Math.max(0, Math.min(1, l.y + d[1])) };
      demander();
    } } });
    const aide = el('div', { hidden: modeLegende(p) !== 'graphique' }, [el('p', { classe: 'g-aide', texte: 'Glissez la légende sur le graphique pour la déplacer.' }), bouger]);
    ouvrirPanneau({ titre: 'Légende', corps: el('div', null, [ui.radios('Place de la légende', [
      { valeur: 'part', texte: 'À part, à côté du graphique' }, { valeur: 'graphique', texte: 'Sur le graphique' }, { valeur: 'masquee', texte: 'Pas de légende sur les images' }
    ], modeLegende(p), function (v) {
      ui.modifier('presentation', function (s) { s.presentation.legende = v !== 'masquee'; s.presentation.legendeAPart = v !== 'graphique'; });
      aide.hidden = v !== 'graphique';
    }), aide]) });
  }
  function panneauIndicateur() {
    const m = vueE.modele, modes = m ? modesIndicateur(m) : [], v = laVue();
    if (!modes.length) { ui.message('L’indicateur demande le pH sur un axe, ou V en abscisse.'); return; }
    const change = function (d) { v.indicateur = Object.assign({ position: 0.5, mode: modes[0] }, v.indicateur, d); if (!v.indicateur.nom) v.indicateur = null; ui.emettre('change', { portee: 'vue' }); };
    const id = ui.identifiant('indicateur');
    const liste = el('select', { id: id, on: { change: function () { change({ nom: liste.value }); } } }, [el('option', { value: '', texte: 'Aucun' })].concat(
      ui.moteur.indicateurs().slice().sort(function (a, b) { return a.zones[0].de - b.zones[0].de; }).map(function (i) { return el('option', { value: i.nom, texte: i.libelle }); })));
    liste.value = v.indicateur ? v.indicateur.nom : '';
    ouvrirPanneau({ titre: 'Indicateur coloré', corps: el('div', null, [
      el('div', { classe: 'champ' }, [el('label', { 'for': id, texte: 'Indicateur' }), liste]),
      modes.length > 1 ? ui.radios('Bande de couleur', [{ valeur: 'pH', texte: 'Selon le pH (verticale)' }, { valeur: 'volume', texte: 'Selon le volume (horizontale)' }],
        v.indicateur && v.indicateur.mode || modes[0], function (x) { change({ mode: x }); }) : null,
      el('p', { classe: 'g-aide', texte: 'Glissez la bande pour la déplacer. Couleurs approchées.' })]) });
  }

  /** Aperçu d'une courbe à ses vraies tailles, dans une boîte L × H. */
  function echantillonVrai(s, c, L, H) {
    const x = [], y = [];
    for (let i = 0; i <= 8; i++) { x.push(i); y.push(1 / (1 + Math.exp(4 - i))); }
    s.couper(0, 0, L, H);
    peindreCourbe(s, Object.assign({}, c, { x: x, y: y }), function (v) { return 14 + v * (L - 28) / 8; }, function (v) { return H - 10 - v * (H - 20); }, { x: 0, y: 0, l: L, h: H }, 1, '#ffffff', null);
    s.finCouper();
  }

  // ------------------------------------------------------------------ étape
  function monter(conteneur) {
    const petitBouton = function (icone, nom, f, id) { return el('button', { classe: 'bouton g-carre', 'aria-label': nom, title: nom, id: id, on: { click: f } }, ui.icone(icone)); };
    vueE.canvas = el('canvas', { id: 'graphe', role: 'img', tabindex: '0', 'aria-label': 'Graphique' });
    vueE.dessus = el('canvas', { id: 'graphe-dessus', 'aria-hidden': 'true' });
    vueE.perime = el('div', { classe: 'g-perime', hidden: true }, [el('p', { texte: 'Le dosage a changé. Recalculez pour mettre la courbe à jour.' }),
      ui.bouton('Recalculer', function () { ui.calcul.lancer().then(function () { demander(); }); }, { classe: 'principal' })]);
    vueE.zone = el('div', { classe: 'g-zone' }, [vueE.canvas, vueE.dessus, vueE.perime]);
    vueE.lecture = el('div', { classe: 'g-lecture', id: 'g-lecture' });
    vueE.avant = petitBouton('gauche', 'Point précédent', function () { pasReticule(-1); }, 'g-avant');
    vueE.apres = petitBouton('droite', 'Point suivant', function () { pasReticule(1); }, 'g-apres');
    vueE.moins = petitBouton('moins', 'Zoom arrière', function () { zoomer(1 / 1.5); }, 'g-moins');
    vueE.plus = petitBouton('plus', 'Zoom avant', function () { zoomer(1.5); }, 'g-plus');
    vueE.toutVoir = petitBouton('toutvoir', 'Tout voir', function () { fixerZoom(null); }, 'g-tout');
    vueE.calculer = ui.bouton('Calculer à ce volume', function () { ui.graphique.ouvrirPoint(); }, { hidden: true });
    vueE.garder = ui.bouton('Garder cette vue', garderVue, { hidden: true });
    vueE.legende = el('div', { classe: 'g-legende', role: 'group', 'aria-label': 'Légende : courbes montrées' });
    vueE.notes = el('div', { classe: 'g-notes' });
    vueE.zonePanneau = el('section', { classe: 'g-panneau', hidden: true });
    vueE.zoneOutils = el('div', { classe: 'g-outils' });
    vueE.menu = petitBouton('outils', 'Outils', menuOutils, 'g-menu-outils');
    vueE.cote = el('div', { classe: 'g-cote' }, [
      el('div', { classe: 'g-barre' }, [vueE.avant, vueE.apres, vueE.moins, vueE.plus, vueE.toutVoir, vueE.menu]),
      vueE.lecture, el('div', { classe: 'g-actions' }, [vueE.calculer, vueE.garder]), vueE.zonePanneau, vueE.legende, vueE.notes, vueE.zoneOutils]);
    vueE.racine = el('div', { classe: 'g-etape' }, [vueE.zone, vueE.cote]);
    conteneur.appendChild(vueE.racine);
    vueE.monte = true;
    remplirOutils();
    if (ui.gestes) ui.gestes.brancher(vueE.canvas);
    const taille = function () { demander(); };
    if (typeof racine.ResizeObserver === 'function') new racine.ResizeObserver(taille).observe(vueE.zone);
    racine.addEventListener('resize', taille);
    ui.sur('taille', taille);
    ui.sur('change', function (d) {
      if (d.portee !== 'vue' && d.portee !== 'presentation') laVue().point = null;
      if (['becher', 'burette', 'chimie', 'validation', 'constantes', 'calcul'].indexOf(d.portee) >= 0) laVue().reticule = null;
      if (vueE.visible) toutRafraichir();
    });
    ui.sur('resultat', function () { if (vueE.visible) toutRafraichir(); });
    ui.sur('simulation', function () { fermerPanneau(); });
  }
  function toutRafraichir() {
    vueE.complet = true;
    vueE.modele = construireModele({ poignees: true });
    vueE.perime.hidden = !!vueE.modele;
    if (vueE.modele && !nul(laVue().reticule) && laVue().reticule >= vueE.modele.base.length) laVue().reticule = null;
    rafraichirCote();
    demander();
  }
  function afficher() { vueE.visible = true; vueE.w = 0; toutRafraichir(); if (ui.comparaisons && ui.comparaisons.memoriser) ui.comparaisons.memoriser(); }
  function masquer() { vueE.visible = false; fermerPanneau(); }

  Object.assign(ui.graphique, {
    construireModele: construireModele, demander: demander, ecran: vueE, lecture: lecture, ecrireValeur: ecrireValeur, ecrireAbscisse: ecrireAbscisse,
    placerReticule: placerReticule, pasReticule: pasReticule, plusProche: plusProche, zoomer: zoomer, fixerZoom: fixerZoom,
    ajouterOutil: ajouterOutil, ouvrirPanneau: ouvrirPanneau, fermerPanneau: fermerPanneau, rafraichir: function () { if (vueE.visible) toutRafraichir(); },
    outils: { legende: panneauLegende, indicateur: panneauIndicateur }, echantillonVrai: echantillonVrai, serree: serree, legendeDe: legendeDe, nul: nul
  });
  ajouterOutil({ id: 'echelles', texte: 'Échelles', icone: 'reglages', ouvrir: function () { ui.courbes.dialogueEchelles(); } });
  ajouterOutil({ id: 'presentation', texte: 'Présentation', icone: 'modifier', ouvrir: function () { ui.courbes.dialoguePresentation(); } });
  ajouterOutil({ id: 'legende', texte: 'Légende', icone: 'menu', ouvrir: panneauLegende });
  ajouterOutil({ id: 'indicateur', texte: 'Indicateur coloré', icone: 'burette', visible: function () { return ui.moteur.peut('indicateurs'); }, ouvrir: panneauIndicateur });
  ajouterOutil({ id: 'point', texte: 'Point particulier', icone: 'chercher', visible: function () { return ui.moteur.peut('calculerPoint'); }, ouvrir: function () { ui.graphique.ouvrirPoint(); } });
  ajouterOutil({ id: 'valeurs', texte: 'Tableau de valeurs', icone: 'tableau', ouvrir: function () { ui.graphique.ouvrirValeurs(); } });

  if (ui.etapes) ui.etapes.enregistrer('graphique', { titre: 'Graphique', monter: monter, afficher: afficher, masquer: masquer, valider: function () { return true; } });
  else ui.etapeGraphique = { monter: monter, afficher: afficher, masquer: masquer };
})(typeof globalThis !== 'undefined' ? globalThis : self);
