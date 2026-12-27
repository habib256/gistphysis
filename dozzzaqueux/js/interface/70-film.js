/*
 * Dozzzaqueux web — 70-film.js (lot B)
 * Film de la simulation : les étapes l'une après l'autre (comme l'original), puis la courbe qui avance avec le
 * volume versé. Le calcul est fait avant le départ ; pendant le film, les écrans ne réagissent pas.
 * D'après Dozzzaqueux 3.51 de Jean-Marie Biansan (GNU GPL v2 ou ultérieure).
 */
(function (racine) {
  'use strict';
  const ui = racine.Dozzz.ui, el = ui.el, G = ui.graphique;
  const PHRASES = [['becher', 'Choix des réactifs du bécher'], ['burette', 'Choix des réactifs de la burette'], ['especes', 'Espèces présentes à l’équilibre'],
    ['reactions', 'Constantes de réaction'], ['resultats', 'Résultats bruts'], ['courbes', 'Grandeurs à tracer']];
  const DUREE = 10000;
  let film = null;

  function calme() { return !!(racine.matchMedia && racine.matchMedia('(prefers-reduced-motion: reduce)').matches); }

  function creerBarre(f) {
    const b = function (texte, icone, fn, id) { return el('button', { classe: 'bouton', id: id, on: { click: fn } }, [ui.icone(icone), el('span', { texte: texte })]); };
    f.phrase = el('p', { classe: 'g-film-phrase', role: 'status' });
    f.boutonPause = b('Pause', 'pause', function () { basculer(f); }, 'film-pause');
    f.suivante = ui.bouton('Étape suivante', function () { avancerEtape(f); }, { id: 'film-suivante' });
    f.passer = ui.bouton('Passer à la courbe', function () { versCourbe(f); }, { id: 'film-courbe' });
    f.vitesse = el('select', { 'aria-label': 'Vitesse' }, [['0.5', 'Vitesse × 0,5'], ['1', 'Vitesse × 1'], ['2', 'Vitesse × 2']].map(function (v) { return el('option', { value: v[0], texte: v[1] }); }));
    f.vitesse.value = '1';
    f.glissiere = el('input', { type: 'range', min: '0', max: '1000', step: '1', value: '0', 'aria-label': 'Volume versé', on: { input: function () { f.t = Number(f.glissiere.value) / 1000; pause(f, true); montrer(f); } } });
    f.reglage = el('div', { classe: 'g-film-volume', hidden: true }, [f.glissiere, f.vitesse]);
    return el('div', { classe: 'g-film', role: 'region', 'aria-label': 'Film de la simulation' }, [f.phrase, f.reglage,
      el('div', { classe: 'g-film-boutons' }, [f.boutonPause, f.suivante, b('Recommencer', 'recommencer', function () { recommencer(f); }, 'film-debut'), f.passer, ui.bouton('Quitter', function () { quitter(f); }, { id: 'film-quitter' })])]);
  }
  function ecrireBoutons(f) {
    const p = f.enPause;
    ui.ajouter(ui.vider(f.boutonPause), [ui.icone(p ? 'lecture' : 'pause'), el('span', { texte: p ? 'Lecture' : 'Pause' })]);
    f.boutonPause.hidden = f.calme;
    f.suivante.hidden = !f.calme || f.temps === 2;
    f.passer.hidden = f.temps === 2;
    f.reglage.hidden = f.temps !== 2;
    f.vitesse.hidden = f.calme;
    placer(f);
  }
  /** L'application se resserre au-dessus de la barre du film : rien n'est caché dessous. */
  function placer(f) {
    const app = document.getElementById('app'), h = f.barre.offsetHeight;
    if (app && f.hauteur !== h) { f.hauteur = h; app.style.bottom = h + 'px'; }
  }
  function programmer(f, fn, ms) { clearTimeout(f.attente); f.attente = setTimeout(fn, ms); }

  // ------------------------------------------------------------------ premier temps : les étapes
  function montrerEtape(f) {
    const p = PHRASES[f.rang];
    f.phrase.textContent = ui.typo((f.rang + 1) + '/6. ' + p[1]);
    return ui.etapes.aller(p[0], { silencieux: true }).then(function () {
      if (f !== film || f.temps !== 1) return;
      proteger(f);
      if (!f.enPause && !f.calme) programmer(f, function () { avancerEtape(f); }, Math.max(200, ui.reglages.pauseFilm || 1000));
    });
  }
  function avancerEtape(f) {
    if (f !== film || f.temps !== 1 || f.occupe) return;
    if (f.rang >= PHRASES.length - 1) { versCourbe(f); return; }
    f.rang++;
    f.occupe = true;
    montrerEtape(f).then(function () { f.occupe = false; });
  }

  // ------------------------------------------------------------------ second temps : la courbe
  function versCourbe(f) {
    if (f !== film || f.temps === 2) return;
    clearTimeout(f.attente);
    f.temps = 2; f.t = f.calme ? 1 : 0;
    ui.etapes.aller('graphique', { silencieux: true }).then(function (ok) {
      if (f !== film) return;
      if (!ok) { f.temps = 1; if (f.essais++ < 20) { programmer(f, function () { versCourbe(f); }, 100); return; } quitter(f); return; }
      proteger(f);
      ecrireBoutons(f); montrer(f);
      f.avant = null;
      if (!f.enPause && !f.calme) racine.requestAnimationFrame(function (t) { image(f, t); });
    });
  }
  function image(f, t) {
    if (f !== film || f.temps !== 2 || f.enPause) return;
    if (f.avant !== null) f.t = Math.min(1, f.t + (t - f.avant) / DUREE * Number(f.vitesse.value));
    f.avant = t;
    montrer(f);
    if (f.t >= 1) { f.fini = true; pause(f, true); return; }
    racine.requestAnimationFrame(function (x) { image(f, x); });
  }
  /** Trace les points jusqu'au volume atteint ; le dernier point tracé est celui de la lecture. */
  function montrer(f) {
    const r = ui.etat.resultat, v = G.ecran.vueFilm;       // etat.vue, qui est sauvegardée, ne bouge pas pendant le film
    if (!r || !r.points.length) return;
    const n = r.points.length, V = f.t * r.points[n - 1].V * (1 + 1e-12);
    let a = 0, b = n - 1;
    while (a < b) { const m = (a + b + 1) >> 1; if (r.points[m].V <= V) a = m; else b = m - 1; }
    if (f.t >= 1) f.fini = true;
    if (G.ecran.progres === a && f.dernier === a) return;
    f.dernier = a;
    G.ecran.progres = a; v.reticule = a;
    f.glissiere.value = String(Math.round(1000 * f.t));
    const pH = ui.courbes.pH()[a];
    const volume = ui.ecrireNombre(r.points[a].V * 1000, 4) + ' mL';
    f.phrase.textContent = ui.typo('Volume versé : ' + volume + (pH === null || pH === undefined ? '' : ' ; pH = ' + pH.toFixed(2).replace('.', ',').replace('-', '−')));
    f.glissiere.setAttribute('aria-valuetext', volume);
    G.demander();
  }

  // ------------------------------------------------------------------ commandes
  function pause(f, oui) {
    f.enPause = oui;
    clearTimeout(f.attente);
    ecrireBoutons(f);
  }
  function basculer(f) {
    if (!f.enPause) { pause(f, true); return; }
    pause(f, false);
    if (f.temps === 1) { programmer(f, function () { avancerEtape(f); }, 200); return; }
    if (f.t >= 1) f.t = 0;
    f.avant = null;
    racine.requestAnimationFrame(function (t) { image(f, t); });
  }
  function recommencer(f) {
    clearTimeout(f.attente);
    G.ecran.progres = null; G.ecran.vueFilm.reticule = null;
    f.temps = 1; f.rang = 0; f.t = 0; f.enPause = false; f.dernier = null;
    ecrireBoutons(f);
    montrerEtape(f);
  }
  /** Les écrans ne réagissent pas pendant le film ; le clavier reste dans la barre. */
  function proteger(f) {
    ['barre', 'etapes', 'panneau', 'pied'].forEach(function (id) { const e = document.getElementById(id); if (e) { if (f) e.setAttribute('inert', ''); else e.removeAttribute('inert'); } });
    if (f && !f.barre.contains(document.activeElement)) (f.calme ? f.suivante.hidden ? f.glissiere : f.suivante : f.boutonPause).focus({ preventScroll: true });
  }
  function garderFocus(ev) { if (film && !ui.boiteOuverte() && !ui.calcul.enCours() && !film.barre.contains(ev.target)) film.boutonPause.hidden ? film.glissiere.focus() : film.boutonPause.focus({ preventScroll: true }); }
  function clavier(ev) { if (film && ev.key === 'Escape' && !ui.boiteOuverte()) { ev.preventDefault(); ev.stopPropagation(); quitter(film); } }

  /** Quitte à tout moment : la simulation reste complète, au graphique. */
  function quitter(f, remplacee) {
    if (f !== film) return;
    film = null;
    clearTimeout(f.attente);
    G.ecran.progres = null; G.ecran.vueFilm = null;
    if (!remplacee) ui.etat.comparaisons = f.comparaisons;
    document.removeEventListener('focusin', garderFocus);
    document.removeEventListener('keydown', clavier, true);
    const app = document.getElementById('app');
    if (app) { app.style.bottom = ''; app.classList.remove('g-en-film'); }
    if (f.barre.parentNode) f.barre.parentNode.removeChild(f.barre);
    proteger(null);
    if (remplacee) { f.resoudre({ interrompu: true }); return; }
    const finir = function (essais) {
      ui.etapes.aller('graphique', { silencieux: true }).then(function (ok) {
        if (!ok && essais > 0 && !film) { setTimeout(function () { finir(essais - 1); }, 100); return; }
        G.rafraichir();
        ui.emettre('film', { etat: 'fini' });
        f.resoudre(f.fini ? { termine: true } : { interrompu: true });
      });
    };
    finir(20);
  }

  /** Joue le film d'une simulation. Rend une promesse : { termine: true } ou { interrompu: true }. */
  function jouer(simulation, o) {
    if (film || ui.calcul.enCours()) return Promise.resolve({ interrompu: true });
    if (simulation && simulation !== ui.etat.simulation) ui.remplacer(simulation, { nom: o && o.nom });
    // tout est calculé et validé avant le départ
    return ui.etapes.aller('graphique', { silencieux: true }).then(function (ok) {
      if (!ok) return { interrompu: true };
      return new Promise(function (resolve) {
        if (ui.fermerMessage) ui.fermerMessage();
        G.fermerPanneau();
        const f = film = { rang: 0, temps: 1, t: 0, enPause: false, calme: calme(), attente: null, occupe: false, essais: 0, fini: false, comparaisons: ui.etat.comparaisons, resoudre: resolve };
        ui.etat.comparaisons = { faisceau: null, superposees: [], experience: null };   // remises à la fin
        G.ecran.vueFilm = Object.assign({}, ui.etat.vue, { zoom: null, reticule: null, point: null });
        f.barre = creerBarre(f);
        document.body.appendChild(f.barre);
        document.getElementById('app').classList.add('g-en-film');
        document.addEventListener('focusin', garderFocus);
        document.addEventListener('keydown', clavier, true);
        ecrireBoutons(f);
        montrerEtape(f);
      });
    });
  }
  ui.sur('simulation', function () { if (film) quitter(film, true); });      // autre dosage ouvert : film abandonné
  racine.addEventListener('resize', function () { if (film) { film.hauteur = null; placer(film); } });

  ui.film = { jouer: jouer, enCours: function () { return !!film; }, quitter: function () { if (film) quitter(film); }, etat: function () { return film; } };
  G.ajouterOutil({ id: 'film', texte: 'Film', icone: 'lecture', ouvrir: function () { jouer(ui.etat.simulation, { nom: ui.etat.fichier.nom }); } });
})(typeof globalThis !== 'undefined' ? globalThis : self);
