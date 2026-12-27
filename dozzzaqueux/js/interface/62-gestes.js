/*
 * Dozzzaqueux web — 62-gestes.js (lot B)
 * Doigts, souris et clavier sur le graphique : réticule, zoom à deux doigts, déplacement de la légende et de la
 * bande de l'indicateur. Aucune expression n'est évaluée ici : on ne lit que des points déjà calculés.
 */
(function (racine) {
  'use strict';
  const ui = racine.Dozzz.ui, G = ui.graphique;
  const POIGNEE = 22;                       // demi-largeur d'une cible de 44 px

  let canvas = null, doigts = {}, mode = '', depart = null, avant = null, dernierToucher = null;
  function nombre() { return Object.keys(doigts).length; }
  function position(ev) { const r = canvas.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; }
  function dans(b, p, marge) { return b && p.x >= b.x - marge && p.x <= b.x + b.l + marge && p.y >= b.y - marge && p.y <= b.y + b.h + marge; }

  /** Rang du point calculé le plus proche du doigt : en x si l'abscisse est V, sinon à l'écran (x et y). */
  function rangSous(p) {
    const m = G.ecran.modele, g = G.ecran.geo;
    if (!m || !g) return null;
    if (m.abscisseV) { const i = G.plusProche(m.base, g.versX(p.x)); return i < 0 ? null : i; }
    let mieux = null, d = Infinity;
    m.courbes.forEach(function (c) {
      if (!c.visible || c.x !== m.base || (c.cote === 'd' && !g.D)) return;
      const Y = c.cote === 'd' ? g.D : g.G;
      for (let i = 0; i < c.x.length; i++) {
        if (G.nul(c.x[i]) || G.nul(c.y[i])) continue;
        const dx = g.X(c.x[i]) - p.x, dy = Y(c.y[i]) - p.y, e = dx * dx + dy * dy;
        if (e < d) { d = e; mieux = i; }
      }
    });
    return mieux;
  }
  function poserReticule(p) { const i = rangSous(p); if (i !== null) G.placerReticule(i); }

  function commencer(p, ev) {
    const g = G.ecran.geo, v = ui.etat.vue, m = G.ecran.modele;
    depart = { p: p, zoom: v.zoom || { x0: 0, x1: 1, y0: 0, y1: 1 }, bouge: false, t: Date.now() };
    if (ev.pointerType === 'mouse' && ev.shiftKey) { mode = 'deplacer'; return; }
    if (dans(g.legende, p, 4)) { mode = 'legende'; depart.x = p.x - g.legende.x; depart.y = p.y - g.legende.y; return; }
    const b = g.indicateur;
    if (b && dans(b, p, Math.max(4, POIGNEE - (b.mode === 'pH' ? b.l : b.h) / 2))) {
      mode = 'indicateur'; depart.ecart = b.mode === 'pH' ? p.x - b.x : p.y - b.y; depart.vue = Object.assign({}, m.indicateur); return;
    }
    mode = 'reticule'; avant = v.reticule;
    poserReticule(p);
  }
  function commencerPince() {
    if (mode === 'reticule') G.placerReticule(avant === undefined ? null : avant);      // le premier doigt n'était pas une lecture
    const l = Object.keys(doigts).map(function (k) { return doigts[k]; }), dx = Math.abs(l[0].x - l[1].x), dy = Math.abs(l[0].y - l[1].y);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    mode = 'pince';
    depart = { zoom: ui.etat.vue.zoom || { x0: 0, x1: 1, y0: 0, y1: 1 }, dx: dx, dy: dy, d: Math.max(10, Math.sqrt(dx * dx + dy * dy)), cx: (l[0].x + l[1].x) / 2, cy: (l[0].y + l[1].y) / 2,
      axes: angle < 25 ? 'x' : angle > 65 ? 'y' : 'xy', cadre: Object.assign({}, G.ecran.geo.cadre) };
  }
  function pincer() {
    const l = Object.keys(doigts).map(function (k) { return doigts[k]; }), s = depart, c = s.cadre, z = s.zoom;
    const dx = Math.abs(l[0].x - l[1].x), dy = Math.abs(l[0].y - l[1].y), f = Math.max(10, Math.sqrt(dx * dx + dy * dy)) / s.d;
    const lx0 = z.x1 - z.x0, ly0 = z.y1 - z.y0, borner = function (x) { return Math.max(1 / 200, Math.min(1, x)); };
    const lx = borner(s.axes === 'y' ? lx0 : lx0 / f), ly = borner(s.axes === 'x' ? ly0 : ly0 / f);
    const u0 = (s.cx - c.x) / c.l, v0 = 1 - (s.cy - c.y) / c.h, cx = (l[0].x + l[1].x) / 2, cy = (l[0].y + l[1].y) / 2;
    const u = (cx - c.x) / c.l, v = 1 - (cy - c.y) / c.h;
    G.fixerZoom({ x0: z.x0 + u0 * lx0 - u * lx, x1: z.x0 + u0 * lx0 + (1 - u) * lx, y0: z.y0 + v0 * ly0 - v * ly, y1: z.y0 + v0 * ly0 + (1 - v) * ly });
  }
  function bouger(p) {
    const g = G.ecran.geo, a = g.cadre, v = ui.etat.vue;
    if (Math.abs(p.x - depart.p.x) + Math.abs(p.y - depart.p.y) > 10) depart.bouge = true;
    if (mode === 'reticule') { if (depart.bouge) poserReticule(p); }
    else if (mode === 'legende' && g.legende) {
      const libreX = a.l - g.legende.l, libreY = a.h - g.legende.h, borner = function (x) { return Math.max(0, Math.min(1, x)); };
      v.legende = { x: libreX > 0 ? borner((p.x - depart.x - a.x) / libreX) : 1, y: libreY > 0 ? 1 - borner((p.y - depart.y - a.y) / libreY) : 1 };
      G.demander();
    } else if (mode === 'indicateur' && g.indicateur) {
      const b = g.indicateur, pH = b.mode === 'pH', libre = pH ? a.l - b.l : a.h - b.h;
      v.indicateur = Object.assign({}, v.indicateur, { mode: b.mode, position: Math.max(0, Math.min(1, ((pH ? p.x - a.x : p.y - a.y) - depart.ecart) / libre)) });
      G.demander();
    } else if (mode === 'deplacer') {
      const z = depart.zoom, dx = (p.x - depart.p.x) / a.l * (z.x1 - z.x0), dy = (p.y - depart.p.y) / a.h * (z.y1 - z.y0);
      G.fixerZoom({ x0: z.x0 - dx, x1: z.x1 - dx, y0: z.y0 + dy, y1: z.y1 + dy });
    }
  }
  function finir(p) {
    if (mode === 'reticule' && depart && !depart.bouge && Date.now() - depart.t < 350) {
      const t = Date.now(), d = dernierToucher;
      if (d && t - d.t < 350 && Math.abs(d.x - p.x) < 30 && Math.abs(d.y - p.y) < 30) { dernierToucher = null; G.fixerZoom(null); } else dernierToucher = { t: t, x: p.x, y: p.y };
    }
  }
  function lever(ev, annule) {
    const id = ev.pointerId;
    if (!doigts[id]) return;
    const p = doigts[id];
    delete doigts[id];
    if (!annule && nombre() === 0) finir(p);
    // après une pince, il faut lever tous les doigts avant une nouvelle lecture
    mode = nombre() ? 'attente' : '';
  }

  function brancher(c) {
    canvas = c;
    c.addEventListener('pointerdown', function (ev) {
      if ((ev.pointerType === 'mouse' && ev.button !== 0) || !G.ecran.geo || nombre() >= 2) return;
      if (ev.pointerType !== 'mouse') ev.preventDefault();
      if (c.focus) c.focus({ preventScroll: true });
      try { c.setPointerCapture(ev.pointerId); } catch (e) { /* pointeur déjà levé */ }
      doigts[ev.pointerId] = position(ev);
      if (nombre() === 2) commencerPince(); else commencer(doigts[ev.pointerId], ev);
    });
    c.addEventListener('pointermove', function (ev) {
      if (!doigts[ev.pointerId]) return;
      doigts[ev.pointerId] = position(ev);
      if (!G.ecran.geo) return;
      if (mode === 'pince') pincer(); else if (mode && mode !== 'attente') bouger(doigts[ev.pointerId]);
    });
    c.addEventListener('pointerup', function (ev) { lever(ev, false); });
    c.addEventListener('pointercancel', function (ev) { lever(ev, true); });
    c.addEventListener('lostpointercapture', function (ev) { lever(ev, true); });
    c.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    c.addEventListener('wheel', function (ev) {
      if (!G.ecran.geo) return;
      ev.preventDefault();
      const p = position(ev), d = ev.deltaMode === 1 ? ev.deltaY * 30 : ev.deltaY;
      G.zoomer(Math.exp(-Math.max(-300, Math.min(300, d)) * 0.002), p.x, p.y);
    }, { passive: false });
    c.addEventListener('keydown', function (ev) {
      const m = G.ecran.modele;
      if (!m || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const n = ev.shiftKey ? 10 : 1;
      if (ev.key === 'ArrowRight') G.pasReticule(n);
      else if (ev.key === 'ArrowLeft') G.pasReticule(-n);
      else if (ev.key === 'Home') G.placerReticule(0);
      else if (ev.key === 'End') G.placerReticule(m.base.length - 1);
      else if (ev.key === '+' || ev.key === '=') G.zoomer(1.5);
      else if (ev.key === '-') G.zoomer(1 / 1.5);
      else if (ev.key === '0') G.fixerZoom(null);
      else return;
      ev.preventDefault();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !ev.defaultPrevented && G.ecran.visible && !ui.boiteOuverte() && ui.etat.vue.reticule !== null) G.placerReticule(null);
    });
  }
  ui.gestes = { brancher: brancher, mode: function () { return mode; } };
})(typeof globalThis !== 'undefined' ? globalThis : self);
