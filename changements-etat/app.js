// Les changements d'état de l'eau — interface, affichage, saisie au doigt et à la souris
// Version 1.2 — 27/12/2026
// M. VERHILLE Arnaud
// Licence GNU GPL v3 (voir README.md)
//
// Trois parties, ouvrables par l'adresse : #bac-a-sable (par défaut), #cycle, #fusion.
// Rien n'est envoyé, aucune ressource n'est chargée depuis Internet.
// La vapeur d'eau n'est jamais dessinée (sauf l'option « Montrer la vapeur », signalée) : une
// case d'air a la même couleur qu'elle contienne beaucoup ou peu de vapeur. Ce qui se voit dans
// l'air, ce sont les gouttelettes (nuage, brume, buée), le givre et la pluie.

'use strict';

(function () {
  const CE = window.ChangementsEtat, SC = window.ScenesEau;
  const {AIR, EAU, GLACE, VERRE, SOL, ROCHE, CHAUD, FROID, GRAIN, L_F} = CE;
  const $ = id => document.getElementById(id);

  const PARTIES = ['bac-a-sable', 'cycle', 'fusion'];
  const CASES_BAC = 15000;                       // taille de la grille du bac à sable
  const PAS_PAR_IMAGE = {'bac-a-sable': 1, cycle: 2, fusion: 4};
  const VITESSES = [0.25, 0.5, 1, 2, 4];
  const BUDGET_MS = 14;                          // au-delà, la simulation ralentit au lieu de figer l'écran
  const SOLEIL = 3;                              // énergie du Soleil par pas et par colonne d'océan
  const RAYONS_PINCEAU = [1, 2.5, 4.5], NOMS_PINCEAU = ['petit', 'moyen', 'grand'];
  const MAX_THERMOS = {'bac-a-sable': 4, cycle: 3, fusion: 1};
  const AIDE_OUTILS = {
    glace: 'Dessine un bloc de glace à −10 °C.',
    neige: 'Fais tomber de la neige : des grains de glace à −5 °C.',
    eau: 'Verse de l’eau liquide à 20 °C.',
    verre: 'Construis une paroi ou un récipient en verre.',
    chaud: 'Pose une plaque chauffante (170 °C).',
    froid: 'Pose une plaque froide (−25 °C).',
    thermometre: 'Touche la scène pour poser un thermomètre (4 au plus). Un thermomètre se déplace en le faisant glisser, quel que soit l’outil (sauf la gomme, qui l’efface).',
    gomme: 'Efface ce que tu touches : eau, glace, parois, plaques, brume, thermomètres.',
  };

  const etat = {
    partie: null, mondes: {}, monde: null, thermometres: [], infos: null,
    enMarche: true, vitesse: 1, outil: 'eau', pinceau: 1,
    vapeur: false, repartition: true, noms: false, soleil: true, vent: true, thermoCycle: false,
    tAir: 20, tMer: 20,
    fusion: {masse: 150, niveau: 3, agitation: true, statut: 'pret', mesures: [], prochaine: 0, t0: 0},
    dansLEcran: true, image: 0, reste: 0,
  };

  // Animations de pur affichage (reflets, éclaboussures) coupées si l'appareil demande moins de mouvement
  const reglageMouvement = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const mouvementReduit = () => !!(reglageMouvement && reglageMouvement.matches);

  // ---- Nombres à la française ----------------------------------------------
  function nombre(x, dec = 1) {
    let r = (Math.round(x * Math.pow(10, dec)) / Math.pow(10, dec));
    if (Object.is(r, -0) || Math.abs(r) < Math.pow(10, -dec) / 2) r = 0;
    let s = Math.abs(r).toFixed(dec);
    const [ent, frac] = s.split('.');
    const groupe = ent.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    s = frac ? groupe + ',' + frac : groupe;
    return (r < 0 ? '−' : '') + s;
  }
  const nombreCsv = (x, dec) => (Math.abs(x) < Math.pow(10, -dec) / 2 ? 0 : x).toFixed(dec).replace('.', ',');

  // ---- Création des scènes ---------------------------------------------------
  function dimensionsBac() {
    const z = $('zone-scene');
    const w = Math.max(200, z.clientWidth), h = Math.max(150, z.clientHeight);
    const rapport = Math.min(2.4, Math.max(0.6, w / h));
    const nx = Math.round(Math.sqrt(CASES_BAC * rapport));
    return [nx, Math.round(CASES_BAC / nx)];
  }

  function creerScene(partie, {vide = false, vases = false} = {}) {
    let res;
    if (partie === 'bac-a-sable') {
      const [nx, ny] = dimensionsBac();
      res = SC.bacASable(nx, ny, etat.tAir, {vide, vases});
    } else if (partie === 'cycle') {
      res = SC.cycle(etat.tMer);
      res.infos.vent = res.monde.r.vent;
      res.monde.r.soleil = etat.soleil ? SOLEIL : 0;
      if (!etat.vent) res.monde.r.vent = null;
    } else {
      const f = etat.fusion;
      res = SC.fusion(f.masse, f.niveau, f.agitation);
      f.statut = 'pret'; f.mesures = []; f.prochaine = 0; f.t0 = 0;
      viderTableau();
      courbeARefaire = true;
    }
    const scene = {monde: res.monde, thermometres: res.thermometres, infos: res.infos || {}};
    etat.mondes[partie] = scene;
    return scene;
  }

  function activer(scene) {
    etat.monde = scene.monde;
    etat.thermometres = scene.thermometres;
    etat.infos = scene.infos;
    preparerAffichage();
  }

  // ---- Changer de partie -------------------------------------------------------
  function partieDuHash() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    return PARTIES.includes(h) ? h : 'bac-a-sable';
  }

  function choisirPartie(partie, majHash = true) {
    if (!PARTIES.includes(partie)) partie = 'bac-a-sable';
    if (majHash && location.hash !== '#' + partie) {
      try { history.replaceState(null, '', '#' + partie); } catch (e) { /* adresse inchangée */ }
    }
    if (etat.partie === partie && etat.monde) return;
    etat.partie = partie;
    $('app').dataset.partie = partie;
    document.querySelectorAll('#parties button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.partie === partie)));
    construireRepartition();
    ajusterToile();   // la zone de la scène change de taille selon la partie
    activer(etat.mondes[partie] || creerScene(partie));
    const libelles = {
      'bac-a-sable': 'Bac à sable : une pièce vue en coupe, avec de l’eau sous ses différents états, que l’on peut modifier au doigt.',
      cycle: 'Le cycle de l’eau à La Réunion, en coupe : l’océan Indien, le Soleil, l’île jusqu’au Piton des Neiges.',
      fusion: 'Expérience : un bécher de glace pilée sur une plaque chauffante, avec un thermomètre.',
    };
    toile.setAttribute('aria-label', libelles[partie]);
    majBoutons();
    majPanneau();
    dessiner();
  }

  // ---- Affichage ----------------------------------------------------------------
  const toile = $('scene'), ctx = toile.getContext('2d');
  const hors = document.createElement('canvas'), ctxHors = hors.getContext('2d');
  // Image intermédiaire agrandie 2 fois sans lissage, puis lissée à l'écran : l'eau paraît continue,
  // les parois restent nettes.
  const double = document.createElement('canvas'), ctxDouble = double.getContext('2d');
  let plaques = [], plaquesPas = -1;
  let courbeARefaire = true;   // la courbe n'est redessinée qu'après une nouvelle mesure ou un changement de taille
  let image = null, pixels = null, dpr = 1;
  let vue = {s: 1, x: 0, y: 0};
  let fond = null, bruit = null, souterrain = null;
  let placees = [];   // étiquettes déjà placées dans l'image en cours (pour éviter les chevauchements)

  // Le sol perméable change franchement de couleur avec l'eau qu'il contient : sec (clair), humide,
  // saturé (nappe phréatique : foncé, teinté de bleu). L'eau libre (rivière, cavité) est bleu vif.
  const COUL = {
    eau: [44, 122, 212], glace: [196, 230, 252], grain: [230, 243, 255], verre: [150, 190, 210],
    solSec: [226, 196, 140], solHumide: [118, 70, 34], solSature: [56, 46, 82], roche: [92, 78, 66],
    rocheVolcanique: [132, 128, 124], grotte: [26, 22, 20], paillasse: [118, 104, 90],
    froid: [104, 132, 158], gouttelettes: [242, 246, 250], givre: [250, 253, 255], pluie: [12, 46, 128],
    vapeur: [196, 124, 255], ombreGrain: [146, 178, 208], glaceTerre: [206, 222, 236],
  };

  function preparerAffichage() {
    const {nx, ny, n} = etat.monde;
    hors.width = nx; hors.height = ny;
    double.width = 2 * nx; double.height = 2 * ny;
    plaquesPas = -1;
    surface.masque = new Uint8Array(n); surface.vu = new Uint8Array(n); surface.zones = [];
    surface.cases = new Int32Array(n); surface.hauts = new Int32Array(n); surface.nb = 0;
    impacts.liste = []; impacts.dernier = new Map();
    nuages.compte = 0;
    image = ctxHors.createImageData(nx, ny);
    pixels = new Uint32Array(image.data.buffer);
    fond = new Float32Array(ny * 3);
    for (let y = 0; y < ny; y++) {
      let c;
      if (etat.partie === 'cycle') {
        const u = Math.min(1, y / etat.infos.ySea);
        c = [72 + 100 * u, 130 + 82 * u, 192 + 48 * u];
      } else if (etat.partie === 'fusion') c = [40, 50, 62];
      else c = [30, 42, 54];
      fond[3 * y] = c[0]; fond[3 * y + 1] = c[1]; fond[3 * y + 2] = c[2];
    }
    // dans la coupe du cycle : l'air sous la surface (cavité, galerie) est dans le noir
    souterrain = new Uint8Array(n);
    if (etat.partie === 'cycle') for (let i = 0; i < n; i++) if (((i / nx) | 0) > etat.infos.haut[i % nx]) souterrain[i] = 1;
    bruit = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let a = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b);
      a = Math.imul(a ^ (a >>> 13), 0xc2b2ae35);
      bruit[i] = ((a ^ (a >>> 16)) >>> 0) / 4294967296 * 2 - 1;
    }
    preparerCouleurs();
    calculerVue();
  }

  // Couleurs qui ne dépendent que de la case (air, eau liquide, roche, plaque froide) : calculées une fois
  const fixes = {air: null, eau: null, roche: null, froid: null, sol: null, solMasse: null, mer: null, merImage: 0};
  const pixel = (r, g, b) => ((255 << 24) | ((b > 255 ? 255 : b) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r)) >>> 0;
  function preparerCouleurs() {
    const {nx, n} = etat.monde, cycle = etat.partie === 'cycle', gr = COUL.grotte, e = COUL.eau, f = COUL.froid;
    const base = etat.partie === 'fusion' ? COUL.paillasse : cycle ? COUL.rocheVolcanique : COUL.roche;
    for (const nom of ['air', 'eau', 'roche', 'froid', 'sol']) fixes[nom] = new Uint32Array(n);
    fixes.solMasse = new Float32Array(n).fill(-1);
    fixes.mer = null;
    for (let i = 0; i < n; i++) {
      const x = i % nx, y = (i / nx) | 0;
      fixes.air[i] = souterrain[i] ? pixel(gr[0], gr[1], gr[2]) : pixel(fond[3 * y], fond[3 * y + 1], fond[3 * y + 2]);
      let k = 1 + (cycle ? 0.035 : 0.012) * bruit[i];
      fixes.eau[i] = pixel(e[0] * k, e[1] * k, e[2] * k);
      k = 1 + 0.05 * bruit[i];
      fixes.roche[i] = pixel(base[0] * k, base[1] * k, base[2] * k);
      k = (x + y) % 4 === 0 ? 0.62 : 1;   // rayures : un appareil, pas de la matière
      fixes.froid[i] = pixel(f[0] * k, f[1] * k, f[2] * k);
    }
  }

  function ajusterToile() {
    const z = $('zone-scene');
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(z.clientWidth * dpr)), h = Math.max(1, Math.round(z.clientHeight * dpr));
    if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h; }
    const courbe = $('courbe');
    const cw = Math.max(1, Math.round(courbe.clientWidth * dpr)), ch = Math.max(1, Math.round(courbe.clientHeight * dpr));
    if (courbe.width !== cw || courbe.height !== ch) { courbe.width = cw; courbe.height = ch; }
    courbeARefaire = true;
    if (etat.monde) calculerVue();
  }

  function calculerVue() {
    const {nx, ny} = etat.monde;
    const w = toile.width / dpr, h = toile.height / dpr;
    const mur = etat.partie === 'bac-a-sable' ? 3 : 0;   // place pour les murs de la pièce
    const s = Math.min((w - 2 * mur) / nx, (h - 2 * mur) / ny);
    // la scène est posée en bas : la place libre, au-dessus, reçoit l'encadré des masses
    vue = {s, x: (w - nx * s) / 2, y: h - mur - ny * s};
    if (etat.partie === 'fusion') vue.y -= Math.min(34, vue.y);   // sous la paillasse : la place de « En pause »
  }

  // Niveau de chaque bassin de l'océan (ligne médiane du haut de l'eau), pour chaque colonne de mer
  function niveauxMer(monde) {
    const {nx, ny, typ} = monde, oc = monde.r.ocean, niv = new Int16Array(nx).fill(-1);
    for (const b of monde.r.mers || []) {
      const ys = [];
      for (let x = b.x0; x <= b.x1; x++) { let y = 0; while (y < ny && !(oc[y * nx + x] && typ[y * nx + x] === EAU)) y++; ys.push(y); }
      ys.sort((a, c) => a - c);
      const med = ys[ys.length >> 1];
      for (let x = b.x0; x <= b.x1; x++) niv[x] = med;
    }
    return niv;
  }

  // Couleur de chaque case dans l'image (une case = un pixel, agrandi ensuite avec lissage)
  function rendreGrille() {
    const monde = etat.monde, {nx, ny, typ, drap, m, h, T, v, d, c, p} = monde;
    const montrerVapeur = etat.vapeur, cycle = etat.partie === 'cycle', fusion = etat.partie === 'fusion';
    const capSol = monde.r.capaciteSol, plein = 0.95 * capSol, ySea = cycle ? etat.infos.ySea : 0;
    if (cycle && (!fixes.mer || fixes.merImage++ % 8 === 0)) fixes.mer = niveauxMer(monde);
    const niveauMer = cycle ? fixes.mer : null;
    const pxAir = fixes.air, pxEau = fixes.eau, pxRoche = fixes.roche, pxFroid = fixes.froid, pxSol = fixes.sol, solMasse = fixes.solMasse;
    const pxVerre = pixel(COUL.verre[0], COUL.verre[1], COUL.verre[2]), ocean = monde.r.ocean;
    const E = COUL.eau, G = COUL.glace, GO = COUL.ombreGrain;
    const masque = surface.masque, vapeurFranche = 0.05 * (monde.r.echelleVapeur || 1);
    for (let y = 0; y < ny; y++) {
      const fr = fond[3 * y], fg = fond[3 * y + 1], fb = fond[3 * y + 2];
      for (let x = 0; x < nx; x++) {
        const i = y * nx + x, t = typ[i];
        // les cas les plus fréquents : une couleur déjà calculée
        if (t === AIR) { if (c[i] === 0 && !montrerVapeur && !(cycle && p[i] > 0.00015)) { pixels[i] = pxAir[i]; continue; } }
        else if (t === EAU) {
          if (masque[i] === RETIREE) { pixels[i] = pxAir[i]; continue; }   // haut de l'eau, goutte : dessinés par-dessus, d'un trait net
          if (h[i] >= L_F && !(cycle && ((y > ySea && m[i] < 0.98) || (ocean[i] && niveauMer[x] >= 0 && y < niveauMer[x])))) { pixels[i] = pxEau[i]; continue; }
        } else if (t === ROCHE) { pixels[i] = pxRoche[i]; continue; }
        else if (t === VERRE) { pixels[i] = pxVerre; continue; }
        else if (t === FROID) { pixels[i] = pxFroid[i]; continue; }
        else if (t === SOL && solMasse[i] === m[i]) { pixels[i] = pxSol[i]; continue; }
        let r, g, b, a;
        if (t === AIR) {
          if (souterrain[i]) { r = COUL.grotte[0]; g = COUL.grotte[1]; b = COUL.grotte[2]; }
          else { r = fr; g = fg; b = fb; }
          if (montrerVapeur && v[i] > 0) {
            a = 0.6 * Math.sqrt(Math.min(1, v[i] / vapeurFranche));
            r += (COUL.vapeur[0] - r) * a; g += (COUL.vapeur[1] - g) * a; b += (COUL.vapeur[2] - b) * a;
          }
          // (les gouttelettes, nuage ou brume, sont dessinées par-dessus : voir dessinerNuages)
          if (c[i] > 0) {
            a = Math.min(1, c[i] / 0.12);
            r += (COUL.givre[0] - r) * a; g += (COUL.givre[1] - g) * a; b += (COUL.givre[2] - b) * a;
          }
          if (cycle && p[i] > (souterrain[i] ? 0.004 : 0.00015)) {   // la pluie, par-dessus le nuage, d'un bleu foncé bien visible ;
            // dans la cavité, seulement de grosses gouttes, discrètes
            // (dans le cycle, la pluie qui tombe est surtout dessinée en traits, par-dessus : voir dessinerPluie)
            a = souterrain[i] ? Math.min(0.5, p[i] / 0.02) : Math.min(0.35, p[i] / 0.006);
            r += (COUL.pluie[0] - r) * a; g += (COUL.pluie[1] - g) * a; b += (COUL.pluie[2] - b) * a;
          }
        } else if (t === EAU) {
          const k = 1 + (cycle ? 0.035 : 0.012) * bruit[i];
          r = E[0] * k; g = E[1] * k; b = E[2] * k;
          if (h[i] < L_F) {   // en train de geler
            a = 0.6 * (1 - Math.max(0, h[i]) / L_F);
            r += (G[0] - r) * a; g += (G[1] - g) * a; b += (G[2] - b) * a;
          }
          if (cycle && niveauMer && niveauMer[x] >= 0 && y < niveauMer[x] && monde.r.ocean[i]) {   // bosse sur la mer : discrète
            r = fr + (r - fr) * 0.35; g = fg + (g - fg) * 0.35; b = fb + (b - fb) * 0.35;
          } else if (cycle && m[i] < 0.98 && y > ySea) {  // petite quantité d'eau : plus transparente (pas un filet de rivière)
            a = 0.45 + 0.55 * Math.max(0, m[i]);
            r = fr + (r - fr) * a; g = fg + (g - fg) * a; b = fb + (b - fb) * a;
          }
        } else if (t === GLACE) {
          const grain = !cycle && (fusion || (drap[i] & GRAIN)) && !(drap[i] & CE.GIVRE);   // un grain clair est dessiné par-dessus
          const base = (drap[i] & CE.GIVRE) ? COUL.givre : cycle ? COUL.glaceTerre : grain ? GO : G;
          // bloc de glace : de fines veines obliques, que l'eau liquide n'a jamais
          const veine = !grain && !(drap[i] & CE.GIVRE) && ((x + 2 * y) % 11 === 0 || (3 * x - y + 3 * ny) % 17 === 0);
          const k = (veine ? 0.86 : 1) * (1 + 0.02 * bruit[i]);
          r = base[0] * k; g = base[1] * k; b = Math.min(255, base[2] * k);
          if (h[i] > 0) {     // en train de fondre
            a = (grain ? 1 : 0.55) * Math.min(1, h[i] / L_F);
            r += (E[0] - r) * a; g += (E[1] - g) * a; b += (E[2] - b) * a;
          }
          if (m[i] < 0.98) {
            a = 0.45 + 0.55 * Math.max(0, m[i]);
            r = fr + (r - fr) * a; g = fg + (g - fg) * a; b = fb + (b - fb) * a;
          }
        } else if (t === SOL && (drap[i] & CE.FISSURE)) {   // roche fissurée : de la roche, avec des fissures sombres
          const fissure = ((x * 5 + y * 3) % 7 === 0) || ((x + 2 * y) % 11 === 0);
          const k = (fissure ? 0.45 : 1) * (1 - 0.25 * Math.min(1, m[i] / capSol)) * (1 + 0.05 * bruit[i]);
          r = COUL.rocheVolcanique[0] * k; g = COUL.rocheVolcanique[1] * k; b = COUL.rocheVolcanique[2] * k;
        } else if (t === SOL) {
          if (m[i] > plein) {   // sol gorgé d'eau : le sol mouillé, foncé et bleuté, avec ses grains
            r = COUL.solSature[0]; g = COUL.solSature[1]; b = COUL.solSature[2];
            if (((x * 7 + y * 13) % 5) === 0) { r += 20; g += 16; b += 10; }   // grains plus clairs
          }
          else {
            a = Math.min(1, m[i] / plein);
            r = COUL.solSec[0] + (COUL.solHumide[0] - COUL.solSec[0]) * a;
            g = COUL.solSec[1] + (COUL.solHumide[1] - COUL.solSec[1]) * a;
            b = COUL.solSec[2] + (COUL.solHumide[2] - COUL.solSec[2]) * a;
          }
          const k = 1 + (m[i] > plein ? 0.16 : 0.08) * bruit[i]; r *= k; g *= k; b *= k;   // grain du sol, mouillé ou non
        } else {   // plaque chaude : sa couleur suit sa température
          a = Math.min(1, Math.max(0, (T[i] - 20) / 180));
          const k = ((x + y) % 4 === 0) ? 0.72 : 1;   // rayures : un appareil, pas de la matière
          r = (92 + 163 * a) * k; g = (58 + 52 * a) * k; b = (48 - 8 * a) * k;
        }
        if (t === SOL) { solMasse[i] = m[i]; pxSol[i] = pixel(r, g, b); }
        pixels[i] = (255 << 24) | ((b > 255 ? 255 : b) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r);
      }
    }
    ctxHors.putImageData(image, 0, 0);
  }

  // rapide : dessin de la boucle (le flou des nuages n'est refait que toutes les 3 images)
  function dessiner(rapide = false) {
    if (!etat.monde) return;
    if (etat.partie !== 'cycle') preparerSurfaces();
    rendreGrille();
    placees = [];
    const W = toile.width / dpr, H = toile.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0b0f14';
    ctx.fillRect(0, 0, W, H);
    const {nx, ny} = etat.monde;
    ctxDouble.imageSmoothingEnabled = false;
    ctxDouble.drawImage(hors, 0, 0, nx, ny, 0, 0, 2 * nx, 2 * ny);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(double, 0, 0, 2 * nx, 2 * ny, vue.x, vue.y, nx * vue.s, ny * vue.s);
    if (etat.partie !== 'cycle') { dessinerMatiere(); dessinerNuages(rapide); dessinerGouttes(); }
    if (etat.partie === 'bac-a-sable') dessinerMurs();
    dessinerThermometres();
    if (etat.partie === 'bac-a-sable') dessinerPlaques();
    if (etat.partie === 'cycle') dessinerCycle(rapide);
    if (etat.partie === 'fusion') dessinerFusion();
    if (etat.partie === 'fusion' && courbeARefaire) { courbeARefaire = false; dessinerCourbe(); }
  }

  const versEcran = (gx, gy) => [vue.x + gx * vue.s, vue.y + gy * vue.s];

  // Chaque étiquette est dessinée une fois sur une petite toile, puis copiée tant que son texte ne change pas
  const cacheEtiquettes = new Map();
  function toileEtiquette(texte, taille, fond, couleur) {
    const cle = texte + '|' + taille + '|' + fond + '|' + couleur + '|' + dpr;
    let e = cacheEtiquettes.get(cle);
    if (e) return e;
    if (cacheEtiquettes.size > 60) cacheEtiquettes.clear();
    const police = `600 ${taille}px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`;
    ctx.font = police;
    const w = ctx.measureText(texte).width + 10, hh = taille + 7;
    const t = document.createElement('canvas'); t.width = Math.ceil(w * dpr); t.height = Math.ceil(hh * dpr);
    const c = t.getContext('2d');
    c.scale(dpr, dpr);
    c.fillStyle = fond;
    c.beginPath();
    if (c.roundRect) c.roundRect(0, 0, w, hh, 6); else c.rect(0, 0, w, hh);
    c.fill();
    c.font = police; c.fillStyle = couleur; c.textBaseline = 'middle'; c.textAlign = 'left';
    c.fillText(texte, 5, hh / 2 + 0.5);
    e = {t, w, hh};
    cacheEtiquettes.set(cle, e);
    return e;
  }

  function etiquette(texte, x, y, {fond = 'rgba(10,14,20,.82)', couleur = '#fff', taille = 13, centre = true, facultative = false, decalageMax = 3} = {}) {
    const {t, w, hh} = toileEtiquette(texte, taille, fond, couleur);
    const W = toile.width / dpr, H = toile.height / dpr;
    let x0 = centre ? x - w / 2 : x;
    x0 = Math.max(2, Math.min(W - w - 2, x0));
    // pas de chevauchement : on décale l'étiquette vers le bas puis vers le haut si la place est prise
    const yVoulu = y - hh / 2;
    let y0 = Math.max(2, Math.min(H - hh - 2, yVoulu)), trouve = false;
    const libre = yy => placees.every(r => x0 + w <= r.x || x0 >= r.x + r.w || yy + hh <= r.y || yy >= r.y + r.h);
    for (const k of [0, 1, -1, 2, -2, 3, -3]) {
      if (Math.abs(k) > decalageMax) continue;
      const yy = Math.max(2, Math.min(H - hh - 2, yVoulu + k * (hh + 2)));
      if (libre(yy)) { y0 = yy; trouve = true; break; }
    }
    if (!trouve && facultative) return null;   // pas de place : l'étiquette n'est pas affichée
    placees.push({x: x0 - 1, y: y0 - 1, w: w + 2, h: hh + 2});
    // calée sur les pixels de l'écran : le texte copié reste net
    ctx.drawImage(t, Math.round(x0 * dpr) / dpr, Math.round(y0 * dpr) / dpr, t.width / dpr, t.height / dpr);
    return {x: x0, y: y0, w, h: hh};
  }

  // Lecture des thermomètres, quelques fois par seconde (et tout de suite après un geste). Un thermomètre qui
  // était dans l'eau et n'y est plus (l'eau a bouilli, a coulé) est signalé « hors de l'eau » : sa lecture n'est
  // plus la température de l'eau. Une bulle qui passe ne compte pas (il faut 10 pas de suite sans eau).
  const HORS_EAU_PAS = 10;
  function lireThermos() {
    const monde = etat.monde;
    for (const th of etat.thermometres) {
      th.T = monde.lireTemperature(th.x, th.y);
      if (monde.thermometreDansLEau(th)) {
        // (une goutte qui passe sur un thermomètre posé dans l'air n'en fait pas un thermomètre plongé dans l'eau)
        if (th.milieu === undefined || th.milieu === 'hors') th.pasEau = monde.pas;
        else if (th.pasEau === undefined) { if (th.arrivee === undefined) th.arrivee = monde.pas; if (monde.pas - th.arrivee >= HORS_EAU_PAS) th.pasEau = monde.pas; }
        else th.pasEau = monde.pas;
        th.milieu = 'eau';
      } else {
        delete th.arrivee;
        const i = Math.min(monde.ny - 1, Math.floor(th.y)) * monde.nx + Math.min(monde.nx - 1, Math.floor(th.x));
        if (th.pasEau === undefined) th.milieu = monde.typ[i] === AIR ? 'air' : 'solide';
        else if (monde.pas - th.pasEau >= HORS_EAU_PAS) th.milieu = 'hors';
      }
    }
  }
  const oublierEau = th => { delete th.pasEau; delete th.arrivee; delete th.milieu; };   // thermomètre déplacé : nouveau départ

  const HAUT_THERMO = 38;
  let toileThermo = null;
  function preparerThermo() {   // le thermomètre, dessiné une fois (réservoir en (8, 46))
    const t = document.createElement('canvas'), haut = HAUT_THERMO;
    t.width = Math.ceil(16 * dpr); t.height = Math.ceil(53 * dpr);
    const c = t.getContext('2d');
    c.scale(dpr, dpr); c.translate(8, 46);
    c.lineCap = 'round';
    for (const [style, large, h] of [['#0b0f14', 9, haut], ['#f4f7fa', 6, haut], ['#d6332e', 2.5, haut * 0.6]]) {
      c.strokeStyle = style; c.lineWidth = large;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h); c.stroke();
    }
    c.fillStyle = '#d6332e'; c.strokeStyle = '#0b0f14'; c.lineWidth = 1.5;
    c.beginPath(); c.arc(0, 0, 5, 0, 2 * Math.PI); c.fill(); c.stroke();
    toileThermo = {t, dpr};
  }

  function dessinerThermometres() {
    const haut = HAUT_THERMO;
    if (!toileThermo || toileThermo.dpr !== dpr) preparerThermo();
    if (etat.thermometres.some(th => th.milieu === undefined)) lireThermos();
    for (const th of etat.thermometres) {   // d'abord toutes les tiges : aucune ne passe devant une lecture
      const [sx, sy] = versEcran(th.x, th.y);
      ctx.drawImage(toileThermo.t, sx - 8, sy - 46, toileThermo.t.width / dpr, toileThermo.t.height / dpr);
      placees.push({x: sx - 7, y: sy - haut - 2, w: 14, h: haut + 9});   // la tige : les noms l'évitent
    }
    etat.thermometres.forEach((th, k) => {
      const [sx, sy] = versEcran(th.x, th.y);
      const hors = th.milieu === 'hors';
      const texte = (etat.thermometres.length > 1 ? (k + 1) + ' : ' : '') + nombre(th.T, 1) + ' °C' + (hors ? ' (hors de l’eau)' : '');
      const style = hors ? {fond: '#ffd166', couleur: '#111'} : {};
      // petite scène : la lecture à côté de la tige, pour ne pas cacher le haut du récipient
      if (vue.s < 3.5) etiquette(texte, sx + 8, sy - haut * 0.55, {taille: 12, centre: false, ...style});
      else etiquette(texte, sx, sy - haut - 12, {taille: 13, ...style});
    });
  }

  // Nom des plaques chaudes et froides (groupes de cases voisines), recalculé de temps en temps
  function dessinerPlaques() {
    const monde = etat.monde;
    if (plaquesPas < 0 || monde.pas - plaquesPas > 30 || geste) {
      plaquesPas = monde.pas;
      plaques = [];
      const {nx, ny, typ} = monde, vu = new Uint8Array(nx * ny), pile = [];
      for (let i0 = 0; i0 < nx * ny; i0++) {
        const t = typ[i0];
        if ((t !== CHAUD && t !== FROID) || vu[i0]) continue;
        let n = 0, sx = 0, ymin = Infinity, ymax = -Infinity, xmin = Infinity, xmax = -Infinity;
        pile.push(i0); vu[i0] = 1;
        while (pile.length) {
          const i = pile.pop(), x = i % nx, y = (i / nx) | 0;
          n++; sx += x; ymin = Math.min(ymin, y); ymax = Math.max(ymax, y); xmin = Math.min(xmin, x); xmax = Math.max(xmax, x);
          for (const j of [x > 0 ? i - 1 : -1, x < nx - 1 ? i + 1 : -1, i - nx, i + nx]) {
            if (j >= 0 && j < nx * ny && !vu[j] && typ[j] === t) { vu[j] = 1; pile.push(j); }
          }
        }
        if (n >= 6) plaques.push({t, x: sx / n, ymin, ymax, xmin, xmax});
      }
    }
    for (const pl of plaques) {
      // à côté de la plaque (à droite, ou à gauche si elle touche le bord droit)
      const texte = pl.t === CHAUD ? 'Plaque chaude' : 'Plaque froide';
      const larg = toileEtiquette(texte, 12, 'rgba(10,14,20,.7)', '#fff').w;
      const [xd, sy] = versEcran(pl.xmax + 1, (pl.ymin + pl.ymax + 1) / 2);
      const [xg] = versEcran(pl.xmin, 0);
      const aDroite = xd + 4 + larg < toile.width / dpr;
      etiquette(texte, aDroite ? xd + 4 : xg - 4 - larg, sy, {taille: 12, fond: 'rgba(10,14,20,.7)', centre: false, facultative: true, decalageMax: 2});
    }
  }

  // La plus grande zone d'un seul tenant (nuage, averse) : pour placer son nom au bon endroit
  // (masque calculé une fois, tableaux réutilisés : peu de calcul à chaque image)
  const groupes = {vu: null, pile: null, masque: null};
  function plusGrandGroupe(monde, dedans) {
    const {nx, ny} = monde, n = nx * ny;
    if (!groupes.vu || groupes.vu.length !== n) { groupes.vu = new Uint8Array(n); groupes.pile = new Int32Array(n); groupes.masque = new Uint8Array(n); }
    const vu = groupes.vu, pile = groupes.pile, M = groupes.masque;
    let nb = 0;
    for (let i = 0; i < n; i++) { M[i] = dedans(i) ? 1 : 0; vu[i] = 0; nb += M[i]; }
    let best = {n: 0, x: 0, y: 0};
    if (nb === 0) return best;
    for (let i0 = 0; i0 < n; i0++) {
      if (vu[i0] || !M[i0]) continue;
      let gn = 0, gx = 0, gy = 0, sp = 0;
      pile[sp++] = i0; vu[i0] = 1;
      while (sp > 0) {
        const i = pile[--sp], x = i % nx;
        gn++; gx += x; gy += (i - x) / nx;
        if (x > 0 && !vu[i - 1] && M[i - 1]) { vu[i - 1] = 1; pile[sp++] = i - 1; }
        if (x < nx - 1 && !vu[i + 1] && M[i + 1]) { vu[i + 1] = 1; pile[sp++] = i + 1; }
        if (i >= nx && !vu[i - nx] && M[i - nx]) { vu[i - nx] = 1; pile[sp++] = i - nx; }
        if (i + nx < n && !vu[i + nx] && M[i + nx]) { vu[i + nx] = 1; pile[sp++] = i + nx; }
      }
      if (gn > best.n) best = {n: gn, x: gx, y: gy};
    }
    return best;
  }

  // Les gouttelettes (nuage, brume) : une image floue de la taille de la grille (une case = un pixel),
  // agrandie avec lissage par-dessus la scène. L'opacité suit la masse de gouttelettes de la case :
  // rien n'est dessiné là où il n'y en a pas, à une ou deux cases près (le flou et le lissage). Pendant la marche, l'image
  // n'est refaite que toutes les 3 images affichées.
  const MASSE_OPAQUE = {'bac-a-sable': 0.002, cycle: 0.0016, fusion: 0.0025};   // masse (case) qui donne 63 % d'opacité
  const OPACITE = Uint8Array.from({length: 256}, (_, q) => 235 * (1 - Math.exp(-q / 32)));
  const nuages = {toile: null, ctx: null, image: null, px: null, a: null, b: null, compte: 0, vide: true, y0: 0, y1: 0};
  function dessinerNuages(rapide) {
    const monde = etat.monde, {nx, ny, typ, d} = monde, n = nx * ny;
    if (!nuages.toile || nuages.toile.width !== nx || nuages.toile.height !== ny) {
      nuages.toile = document.createElement('canvas'); nuages.toile.width = nx; nuages.toile.height = ny;
      nuages.ctx = nuages.toile.getContext('2d');
      nuages.image = nuages.ctx.createImageData(nx, ny);
      nuages.px = new Uint32Array(nuages.image.data.buffer);
      nuages.a = new Float32Array(n); nuages.b = new Float32Array(n);
      nuages.compte = 0;
    }
    if (!rapide || nuages.compte % 3 === 0) {
      const A = nuages.a, B = nuages.b, px = nuages.px, k = 1 / MASSE_OPAQUE[etat.partie];
      const cycle = etat.partie === 'cycle';
      let dMax = 0, yA = ny, yB = -1;
      for (let y = 0, i = 0; y < ny; y++) {
        let ligne = 0;
        for (const fin = i + nx; i < fin; i++) {
          const dd = d[i];
          if (dd !== 0 && typ[i] === AIR && !souterrain[i]) { A[i] = dd; if (dd > ligne) ligne = dd; } else A[i] = 0;
        }
        if (ligne * k > 0.004) { if (y < yA) yA = y; yB = y; }   // lignes où il y a quelque chose à voir
        if (ligne > dMax) dMax = ligne;
      }
      nuages.vide = dMax * k < 0.01;   // moins de 1 % d'opacité partout : invisible
      if (!nuages.vide) {
        // Flou en deux temps (lignes puis colonnes, poids 1-2-1) : la masse totale dessinée ne change pas.
        // Seulement les lignes utiles et leurs voisines.
        const y0 = Math.max(0, yA - 1), y1 = Math.min(ny - 1, yB + 1), z0 = Math.max(0, y0 - 1), z1 = Math.min(ny - 1, y1 + 1);
        for (let y = z0; y <= z1; y++) {
          const l = y * nx, f = l + nx - 1;
          let avant = 0, ici = A[l];
          for (let i = l; i < f; i++) { const apres = A[i + 1]; B[i] = avant + 2 * ici + apres; avant = ici; ici = apres; }
          B[f] = avant + 2 * ici;
        }
        const kt = 32 * k / 16, gris = cycle ? 70 : 45;   // (table : 32 valeurs par unité d'épaisseur)
        for (let y = y0; y <= y1; y++) for (let x = 0, i = y * nx; x < nx; x++, i++) {
          const q = kt * (2 * B[i] + (y > 0 ? B[i - nx] : 0) + (y < ny - 1 ? B[i + nx] : 0));
          // jamais par-dessus l'eau, la glace ou une paroi (dans la coupe du cycle, le nuage touche la pente)
          if (q < 0.128 || (!cycle && typ[i] !== AIR)) { px[i] = 0; continue; }
          const g = q > 112 ? 250 - gris : 250 - gris * q / 112;   // un nuage épais est plus gris
          px[i] = (OPACITE[q > 255 ? 255 : (q + 0.5) | 0] << 24) | ((g + 5) << 16) | ((g + 2) << 8) | g;
        }
        nuages.y0 = y0; nuages.y1 = y1;
        nuages.ctx.putImageData(nuages.image, 0, 0, 0, y0, nx, y1 - y0 + 1);
      }
    }
    nuages.compte++;
    if (nuages.vide) return;
    ctx.imageSmoothingEnabled = true;
    const hh = nuages.y1 - nuages.y0 + 1;
    ctx.drawImage(nuages.toile, 0, nuages.y0, nx, hh, vue.x, vue.y + nuages.y0 * vue.s, nx * vue.s, hh * vue.s);
  }

  // ---- L'eau de près : surface, bulles, grains, givre, gouttes (bac à sable et fusion) ------------
  // Tout est tracé d'après les cases du modèle : pas d'eau dans le modèle, pas de trait à l'écran.
  const RETIREE = 1, BULLE = 2, ACCROCHEE = 3;
  const surface = {masque: null, vu: null, zones: [], gouttes: [], cases: null, hauts: null, nb: 0};

  // Le modèle nivelle l'eau à une case près. Pour une surface nette, chaque suite de colonnes voisines dont
  // la surface est à la même hauteur (à une case près) est dessinée plane, à la hauteur moyenne : la
  // quantité d'eau dessinée reste celle du modèle.
  // Un seul parcours de la grille : il range aussi dans surface.cases les cases à dessiner de près (glace, givre,
  // gouttes, bulles), pour que les dessins suivants ne parcourent qu'elles.
  function preparerSurfaces() {
    const {nx, ny, n, typ, m, p, c} = etat.monde, M = surface.masque, vu = surface.vu, cases = surface.cases, hauts = surface.hauts;
    M.fill(0); vu.fill(0);
    surface.zones.length = 0; surface.gouttes.length = 0;
    let nc = 0, nh = 0;
    for (let i = 0, x = 0; i < n; i++, x++) {
      if (x === nx) x = 0;
      const t = typ[i];
      if (t === AIR) {
        // bulle : du gaz sous de l'eau, bordé d'eau
        if (i >= nx && (typ[i - nx] === EAU || M[i - nx] === BULLE) && ((x > 0 && typ[i - 1] === EAU) || (x < nx - 1 && typ[i + 1] === EAU))) M[i] = BULLE;
        if (M[i] === BULLE || p[i] > 0.0005 || c[i] > 0.02) cases[nc++] = i;
      } else if (t === EAU) { if (i >= nx && typ[i - nx] === AIR && M[i - nx] !== BULLE) hauts[nh++] = i; }
      else if (t === GLACE) cases[nc++] = i;
    }
    surface.nb = nc;
    const haut = (x, y) => {   // une case de surface : de l'eau sous l'air
      if (x < 0 || x >= nx || y < 1 || y >= ny) return false;
      const i = y * nx + x;
      return typ[i] === EAU && !vu[i] && typ[i - nx] === AIR && M[i - nx] !== BULLE;
    };
    const fondDe = (x, y) => { let k = y; while (k < ny && k < y + 4 && typ[k * nx + x] === EAU) k++; return k; };
    for (let q = 0; q < nh; q++) {
      const i0 = hauts[q];
      if (vu[i0]) continue;
      const xi = i0 % nx, yi = (i0 - xi) / nx;
      if (yi < ny - 1 && typ[i0 + nx] === AIR && !(xi > 0 && typ[i0 - 1] === EAU) && !(xi < nx - 1 && typ[i0 + 1] === EAU)) {
        vu[i0] = 1; M[i0] = RETIREE; surface.gouttes.push(xi + 0.5, yi + 0.5, m[i0]);   // eau isolée qui tombe : une goutte
        continue;
      }
      let yMin = yi, yMax = yi, somme = 0, x0 = xi;
      const ys = [], fonds = [], ysG = [], fondsG = [];
      for (const sens of [1, -1]) {
        let x = xi, y = yi;
        for (;;) {
          const f = fondDe(x, y);
          if (!(sens < 0 && x === xi)) {
            vu[y * nx + x] = 1; somme += y + 1 - Math.min(1, m[y * nx + x]);
            if (sens > 0) { ys.push(y); fonds.push(f); } else { ysG.push(y); fondsG.push(f); x0 = x; }
          }
          x += sens;
          let trouve = -1;
          for (let k = 0; k < 3 && trouve < 0; k++) {
            const yy = k === 0 ? y : k === 1 ? y - 1 : y + 1;
            if (!haut(x, yy) || Math.max(yMax, yy) - Math.min(yMin, yy) > 1) continue;
            const f2 = fondDe(x, yy);
            if ((f - y > 2 && f2 - yy > 2) || f2 === f) trouve = yy;
          }
          if (trouve < 0) break;
          y = trouve; yMin = Math.min(yMin, y); yMax = Math.max(yMax, y);
        }
      }
      if (ysG.length) { ys.unshift(...ysG.reverse()); fonds.unshift(...fondsG.reverse()); }
      const H = somme / ys.length, bas = Math.floor(H) + 1;
      for (let k = 0; k < ys.length; k++) for (let yy = ys[k]; yy < bas && yy < fonds[k]; yy++) M[yy * nx + x0 + k] = RETIREE;
      surface.zones.push({x0, x1: x0 + ys.length, H, ys, fonds, bas});
    }
  }

  const teinte = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  // Petits dessins (goutte, buée, grain, bulle, givre) préparés une fois à la taille de l'écran, puis copiés :
  // des centaines de copies coûtent beaucoup moins qu'un grand tracé, surtout sur une tablette modeste.
  const timbres = {taille: 0, goutte: null, bulle: null, givre: null};
  const DESSINS = {   // dans un carré de côté 1 (unité : le côté du timbre)
    goutte(c) {
      c.beginPath(); c.moveTo(0.5, 0.04); c.lineTo(0.76, 0.58); c.arc(0.5, 0.68, 0.27, -0.35, Math.PI + 0.35); c.closePath();
      c.fillStyle = '#6db8ff'; c.fill(); c.strokeStyle = '#e3f3ff'; c.lineWidth = 0.07; c.stroke();
    },
    bulle(c) {
      c.beginPath(); c.arc(0.5, 0.5, 0.4, 0, 7); c.fillStyle = 'rgba(30, 42, 54, .35)'; c.fill();
      c.strokeStyle = '#d6edff'; c.lineWidth = 0.16; c.stroke();
    },
    givre(c) {   // une petite étoile à six branches
      c.beginPath();
      for (const a of [Math.PI / 2, Math.PI / 6, -Math.PI / 6]) { const dx = 0.46 * Math.cos(a), dy = 0.46 * Math.sin(a); c.moveTo(0.5 - dx, 0.5 - dy); c.lineTo(0.5 + dx, 0.5 + dy); }
      c.strokeStyle = '#7fa9cc'; c.lineWidth = 0.14; c.stroke();
    },
  };
  function preparerTimbres() {
    const taille = Math.max(8, Math.ceil(1.6 * vue.s * dpr));
    if (timbres.taille === taille) return;
    timbres.taille = taille;
    for (const nom of Object.keys(DESSINS)) {
      const t = document.createElement('canvas'); t.width = t.height = taille;
      const c = t.getContext('2d'); c.scale(taille, taille);
      DESSINS[nom](c);
      timbres[nom] = t;
    }
  }

  // Les grains (neige, glace pilée) se comptent par centaines : ils sont composés dans une seule image, 4 × 4 points par
  // case, agrandie avec lissage. TACHES : un disque pour chacune des 16 tailles.
  const TACHES = Array.from({length: 17}, (_, q) => {
    const r = 2.4 * q / 16;
    return Uint32Array.from({length: 16}, (_, k) => {
      const e = Math.hypot(k % 4 - 1.5, (k >> 2) - 1.5);
      return ((Math.round(255 * Math.max(0, Math.min(1, r - e + 0.5))) << 24) | 0xfffaf4) >>> 0;
    });
  });
  const grains = {toile: null, ctx: null, image: null, px: null};
  function dessinerGrains(liste, nb) {
    const {nx, ny, m, h} = etat.monde, L = 4 * nx;
    if (!grains.toile || grains.toile.width !== L || grains.toile.height !== 4 * ny) {
      grains.toile = document.createElement('canvas'); grains.toile.width = L; grains.toile.height = 4 * ny;
      grains.ctx = grains.toile.getContext('2d');
      grains.image = grains.ctx.createImageData(L, 4 * ny);
      grains.px = new Uint32Array(grains.image.data.buffer);
    }
    const px = grains.px;
    let xa = nx, xb = 0, ya = ny, yb = 0;
    for (let q = 0; q < nb; q++) {
      const i = liste[q], x = i % nx, y = (i - x) / nx;
      if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y;
      // plus petit à mesure qu'il fond
      const fondu = h[i] <= 0 ? 0 : h[i] >= L_F ? 1 : h[i] / L_F, mi = m[i] > 1 ? 1 : m[i];
      const tache = TACHES[(16 * Math.sqrt(mi * (1 - 0.85 * fondu)) + 0.5) | 0], j = 4 * y * L + 4 * x;
      for (let k = 0; k < 4; k++) { const l = j + k * L; px[l] = tache[4 * k]; px[l + 1] = tache[4 * k + 1]; px[l + 2] = tache[4 * k + 2]; px[l + 3] = tache[4 * k + 3]; }
    }
    // une case de marge vide autour : pas de reste de l'image précédente sur le bord
    const x0 = Math.max(0, xa - 1), y0 = Math.max(0, ya - 1), l = Math.min(nx, xb + 2) - x0, ht = Math.min(ny, yb + 2) - y0;
    grains.ctx.putImageData(grains.image, 0, 0, 4 * x0, 4 * y0, 4 * l, 4 * ht);
    for (let y = 4 * ya; y < 4 * (yb + 1); y++) px.fill(0, y * L + 4 * xa, y * L + 4 * (xb + 1));
    const s = vue.s;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(grains.toile, 4 * x0, 4 * y0, 4 * l, 4 * ht, vue.x + x0 * s, vue.y + y0 * s, l * s, ht * s);
  }

  function dessinerMatiere() {
    const monde = etat.monde, {nx, ny, typ, drap, c, p} = monde, s = vue.s, X = vue.x, Y = vue.y, M = surface.masque, adherence = monde.r.adherence || 0;
    preparerTimbres();
    // le haut de l'eau : rempli jusqu'à la hauteur exacte ; une flaque très mince garde 2 pixels d'épaisseur
    ctx.fillStyle = teinte(COUL.eau);
    for (const z of surface.zones) {
      for (let k = 0; k < z.ys.length;) {
        const yb = Math.min(z.fonds[k], Math.max(z.bas, z.ys[k] + 1));
        let k2 = k + 1;
        while (k2 < z.ys.length && Math.min(z.fonds[k2], Math.max(z.bas, z.ys[k2] + 1)) === yb) k2++;
        const surEau = yb < z.fonds[k] ? 0.5 : 0, haut = Math.max(2, (yb - z.H) * s);
        ctx.fillRect(X + (z.x0 + k) * s, Y + yb * s - haut, (k2 - k) * s, haut + surEau * s);
        k = k2;
      }
    }
    const trait = Math.max(1.2, s * 0.28);
    ctx.fillStyle = '#bfe3ff';
    for (const z of surface.zones) ctx.fillRect(X + z.x0 * s, Y + Math.min(z.H * s, z.fonds[0] * s - 2), (z.x1 - z.x0) * s, trait);
    ctx.fillStyle = teinte(COUL.eau);   // de l'eau autour des bulles
    for (let q = 0; q < surface.nb; q++) {
      const i = surface.cases[q];
      if (M[i] === BULLE) ctx.fillRect(X + (i % nx - 0.25) * s, Y + (((i / nx) | 0) - 0.25) * s, s * 1.5, s * 1.5);
    }
    const arete = Math.max(1.4, s * 0.32), e2 = arete / 2;
    ctx.fillStyle = '#ffffff';
    const listeGrains = surface.hauts;   // (déjà utilisée par preparerSurfaces : libre ici)
    let nbGrains = 0;
    for (let q = 0; q < surface.nb; q++) {
      const i = surface.cases[q], t = typ[i], x = i % nx, y = (i - x) / nx, sx = X + x * s, sy = Y + y * s;
      if (t === AIR) {
        if (M[i] === BULLE) { ctx.drawImage(timbres.bulle, sx - 0.27 * s, sy - 0.27 * s, 1.54 * s, 1.54 * s); continue; }
        if (c[i] > 0.02) { const k = s * Math.min(1, 0.5 + c[i]); ctx.drawImage(timbres.givre, sx + (s - k) / 2, sy + (s - k) / 2, k, k); }
        if (p[i] > 0.0005 && p[i] < adherence) {   // buée : de petites gouttes accrochées à une paroi
          const g = x === 0 || typ[i - 1] >= VERRE, dr = x === nx - 1 || typ[i + 1] >= VERRE, ht = y === 0 || typ[i - nx] >= VERRE;
          if (g || dr || ht) {
            M[i] = ACCROCHEE;
            const r = Math.max(1, s * 1.1 * Math.cbrt(p[i])), k = 1.8 * r;
            const px = g ? sx + r : dr ? sx + s - r : sx + s * (0.5 + 0.3 * bruit[i]), py = ht && !g && !dr ? sy + r : sy + s * (0.5 + 0.3 * bruit[i]);
            ctx.fillStyle = '#8cc8ff'; ctx.fillRect(px - k / 2, py - k / 2, k, k); ctx.fillStyle = '#ffffff';
          }
        }
      } else if (drap[i] & CE.GIVRE) ctx.drawImage(timbres.givre, sx, sy, s, s);
      else if ((drap[i] & GRAIN) || etat.partie === 'fusion') listeGrains[nbGrains++] = i;   // neige, glace pilée
      else {   // bloc : une arête nette autour
        if (y === 0 || typ[i - nx] !== GLACE) ctx.fillRect(sx - e2, sy - e2, s + arete, arete);
        if (y === ny - 1 || typ[i + nx] !== GLACE) ctx.fillRect(sx - e2, sy + s - e2, s + arete, arete);
        if (x === 0 || typ[i - 1] !== GLACE) ctx.fillRect(sx - e2, sy - e2, arete, s + arete);
        if (x === nx - 1 || typ[i + 1] !== GLACE) ctx.fillRect(sx + s - e2, sy - e2, arete, s + arete);
      }
    }
    if (nbGrains) dessinerGrains(listeGrains, nbGrains);
  }

  // Les gouttes qui tombent (bac à sable, fusion) : plus grosses quand elles contiennent plus d'eau
  const GOUTTE_VISIBLE = 0.002;   // en dessous (case), la goutte est trop petite pour être vue
  function dessinerGouttes() {
    const {nx, ny, typ, p} = etat.monde, s = vue.s, X = vue.x, Y = vue.y;
    const goutte = (x, y, q) => {
      const r = Math.max(1.6, Math.min(0.62, 1.1 * Math.cbrt(q)) * s), k = r / 0.27;
      if (r < 3.2) {   // quelques pixels : une queue et une tête suffisent, et des centaines de gouttes restent peu coûteuses
        ctx.fillRect(x - 0.4 * r, y - 2 * r, 0.8 * r, 1.4 * r); ctx.fillRect(x - 0.9 * r, y - 0.8 * r, 1.8 * r, 1.7 * r);
      } else ctx.drawImage(timbres.goutte, x - k / 2, y - 0.68 * k, k, k);
    };
    ctx.fillStyle = '#7cc4ff';
    for (let q = 0; q < surface.nb; q++) {
      const i = surface.cases[q];
      if (p[i] < GOUTTE_VISIBLE || typ[i] !== AIR || surface.masque[i] === ACCROCHEE) continue;
      const x = i % nx, y = (i / nx) | 0;
      goutte(X + (x + 0.5 + 0.3 * bruit[i]) * s, Y + (y + 0.6) * s, p[i]);
      if (y === ny - 1 || typ[i + nx] !== AIR) noterImpact(i, x, y);
    }
    for (let k = 0; k < surface.gouttes.length; k += 3) goutte(X + surface.gouttes[k] * s, Y + surface.gouttes[k + 1] * s, surface.gouttes[k + 2]);
    dessinerImpacts('#d6edff');
  }

  // Impact d'une goutte arrivée sur une surface : deux gouttelettes qui rebondissent, datées en temps de la
  // simulation (elles se figent avec la pause). Avec « moins de mouvement », elles restent fixes.
  const impacts = {liste: [], dernier: new Map()}, MAX_IMPACTS = 60;
  const dureeImpact = () => 14 * PAS_PAR_IMAGE[etat.partie];
  function noterImpact(i, x, y) {
    const pas = etat.monde.pas, avant = impacts.dernier.get(i);
    if (avant !== undefined && pas - avant < 2 * dureeImpact()) return;
    if (impacts.liste.length >= MAX_IMPACTS) return;
    impacts.dernier.set(i, pas);
    impacts.liste.push({x: x + 0.5, y: y + 1, pas});
  }
  function dessinerImpacts(couleur) {
    const pas = etat.monde.pas, duree = dureeImpact(), s = Math.max(2.4, vue.s), fixe = mouvementReduit();
    impacts.liste = impacts.liste.filter(im => pas - im.pas <= duree);
    if (impacts.dernier.size > 2000) impacts.dernier.clear();
    if (!impacts.liste.length) return;
    ctx.fillStyle = couleur;
    const g = Math.max(1.6, s * 0.38);
    for (const im of impacts.liste) {
      const u = fixe ? 0.4 : (pas - im.pas) / duree, [x, y] = versEcran(im.x, im.y), r = s * (0.6 + 1.1 * u), haut = g + s * 3.2 * u * (1 - u);
      ctx.globalAlpha = fixe ? 0.8 : 1 - 0.8 * u;
      ctx.fillRect(x - r - g / 2, y - haut, g, g); ctx.fillRect(x + r - g / 2, y - haut, g, g);
    }
    ctx.globalAlpha = 1;
  }

  // Les murs de la pièce fermée : un cadre
  function dessinerMurs() {
    const {nx, ny} = etat.monde;
    ctx.strokeStyle = '#7f8d9b'; ctx.lineWidth = 3;
    ctx.strokeRect(vue.x - 1.5, vue.y - 1.5, nx * vue.s + 3, ny * vue.s + 3);
  }

  // La pluie qui tombe sur l'île : des traits bleu foncé, par-dessus les nuages, plus longs et plus épais
  // quand la case contient plus d'eau
  function dessinerPluie() {
    const monde = etat.monde, {nx, ny, typ, p} = monde, s = vue.s;
    const fin = Math.max(1.5, s * 0.3), gros = Math.max(2.2, s * 0.5);
    ctx.fillStyle = 'rgb(10, 38, 115)';
    for (let i = 0; i < nx * ny; i++) {
      if (p[i] < 0.0004 || typ[i] !== AIR || souterrain[i]) continue;
      const x = i % nx, y = (i / nx) | 0, large = p[i] > 0.003 ? gros : fin;
      const [sx, sy] = versEcran(x + 0.5, y + 0.5), lg = Math.max(5, s * 2.2) * Math.min(1, 0.5 + p[i] / 0.004);
      ctx.fillRect(sx - large / 2, sy - lg, large, lg);
      if (y === ny - 1 || typ[i + nx] !== AIR) noterImpact(i, x, y);
    }
  }

  let soleil = null, reperes = null;
  // Où est chaque chose à nommer : cherché toutes les 10 images
  function chercherReperes() {
    const inf = etat.infos, monde = etat.monde, {nx, ny, typ, d, p, m, drap} = monde;
    const plein = 0.95 * monde.r.capaciteSol, rec = monde.infiltrationRecente, cav = inf.cavite;
    const groupe = () => ({n: 0, x: 0, y: 0, ajouter(xx, yy, w = 1) { this.n += w; this.x += xx * w; this.y += yy * w; }});
    const N = plusGrandGroupe(monde, i => typ[i] === AIR && d[i] > 0.0015 && !souterrain[i]);
    const P = plusGrandGroupe(monde, i => typ[i] === AIR && p[i] > 0.0005 && !souterrain[i]), RV = groupe(), RA = groupe(), NA = groupe(), CV = groupe(), GV = groupe(), GL = groupe(), IN = groupe(), FI = groupe();
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const i = y * nx + x, t = typ[i];
      if (t === AIR) {
      } else if (t === EAU) {
        if (x >= cav.x0 && x <= cav.x1 && y >= cav.y0 && y <= cav.y1) CV.ajouter(x, y);
        else if (y <= inf.ySea && x > inf.xCote + 1 && x <= inf.xSourceVent) RV.ajouter(x, y);
        else if (y <= inf.ySea && x >= inf.xResurgence && x < inf.xCoteSousLeVent - 1) RA.ajouter(x, y);
      } else if (t === GLACE) { if (drap[i] & CE.GIVRE) GV.ajouter(x, y); else GL.ajouter(x, y); }
      else if (t === SOL) {
        if (drap[i] & CE.FISSURE) FI.ajouter(x, y);
        else if (m[i] > plein) NA.ajouter(x, y);
        if (rec[i] > 0.0004) IN.ajouter(x, y, rec[i]);
      }
    }
    return {N, P, RV, RA, NA, CV, GV, GL, IN, FI};
  }

  function dessinerCycle(rapide) {
    const inf = etat.infos, monde = etat.monde, s = vue.s;
    // Soleil
    if (etat.soleil) {
      const [cx, cy] = versEcran(monde.nx * 0.42, monde.ny * 0.12);
      const R = Math.max(10, s * 5);
      const cote = 4 * R;
      if (!soleil || soleil.R !== R || soleil.dpr !== dpr) {   // dessiné une fois, puis copié
        const t = document.createElement('canvas'); t.width = t.height = Math.ceil(cote * dpr);
        const c = t.getContext('2d');
        c.scale(dpr, dpr); c.translate(cote / 2, cote / 2);
        c.strokeStyle = '#e0a000'; c.lineWidth = Math.max(2, R * 0.12); c.lineCap = 'round';
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4;
          c.beginPath(); c.moveTo(Math.cos(a) * R * 1.35, Math.sin(a) * R * 1.35); c.lineTo(Math.cos(a) * R * 1.75, Math.sin(a) * R * 1.75); c.stroke();
        }
        c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, 0, R, 0, 2 * Math.PI); c.fill();
        soleil = {t, R, dpr};
      }
      ctx.drawImage(soleil.t, cx - cote / 2, cy - cote / 2, soleil.t.width / dpr, soleil.t.height / dpr);
      if (etat.noms) etiquette('Soleil', cx, cy + R * 2.2);
    }
    // Altitudes, sur le bord gauche
    for (const alt of [0, 1000, 2000, 3000]) {
      const gy = inf.ySea + 1 - alt * (inf.ySea - inf.ySommet) / inf.altSommet;
      const [sx, sy] = versEcran(0, gy);
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 8, sy); ctx.stroke();
      if (alt > 0) etiquette(nombre(alt, 0) + ' m', sx + 10, sy, {centre: false, taille: 11, fond: 'rgba(10,14,20,.55)'});
    }
    dessinerRivieres();
    dessinerNuages(rapide);
    dessinerPluie();
    dessinerImpacts('#0a2673');
    // Haut de la nappe phréatique : un trait pointillé clair sur le sol saturé
    ctx.save();
    ctx.strokeStyle = 'rgba(170, 225, 255, .95)'; ctx.lineWidth = Math.max(1.5, s * 0.35); ctx.setLineDash([5, 4]);
    ctx.beginPath();
    let trace = false;
    for (let x = inf.xSourceVent + 1; x <= inf.xFinSol; x++) {
      const y = monde.niveauNappe(x);
      if (y < 0) { trace = false; continue; }
      const [sx0, sy] = versEcran(x, y), [sx1] = versEcran(x + 1, y);
      if (!trace) ctx.moveTo(sx0, sy); else ctx.lineTo(sx0, sy);
      ctx.lineTo(sx1, sy);
      trace = true;
    }
    ctx.stroke();
    ctx.restore();
    if (!etat.noms) return;
    // Ce qui se voit : nuage, pluie, rivières, sources, nappe, cavité, sol, roche, givre, glace
    if (!reperes || reperes.monde !== monde || !rapide || ++reperes.age >= 10) reperes = {...chercherReperes(), monde, age: 0};
    const {N, P, RV, RA, NA, CV, GV, GL, IN, FI} = reperes;
    // les noms sont placés par ordre d'importance ; s'il n'y a pas la place, un nom est omis
    const taille = toile.width / dpr < 600 ? 11 : 13;
    const placer = (texte, gx, gy, dec = 1) => { const [sx, sy] = versEcran(gx, gy); return etiquette(texte, sx, sy, {taille, facultative: true, decalageMax: dec}); };
    const centre = (G, texte, dy = 0, min = 1, dec = 1) => { if (G.n >= min) placer(texte, G.x / G.n, G.y / G.n + dy, dec); };
    placer('Océan Indien', inf.xCote * 0.45, inf.ySea + 10);
    centre(RV, 'Rivière', -3, 2);
    centre(RA, 'Rivière', -3, 2);
    placer('Source', inf.xSourceVent - 3, inf.haut[inf.xSourceVent + 1] + 3);
    const petit = s < 3.2;   // scène petite (téléphone) : noms plus courts, hors de ce qu'ils nomment
    centre(CV, petit ? 'Cavité' : 'Poche d’eau souterraine (cavité)', petit ? 7 : 4, 1);
    placer('Source (résurgence)', inf.xResurgence + 7, inf.sortieCavite + 2);
    centre(NA, 'Nappe phréatique', petit ? -1 : 1, 5, petit ? 1 : 3);   // près de la nappe, pas sur la roche
    const xs = Math.round((inf.xSourceVent + inf.xSommet) / 2);
    placer('Sol perméable', xs - 4, inf.haut[xs - 4] + 1);
    if (!petit) centre(FI, 'Roche fissurée', 0, 1);
    placer('Roche (peu perméable)', xs + 2, inf.haut[xs + 2] + 24);
    placer('Piton des Neiges', inf.xSommet, inf.ySommet - 6);
    // nuage : au-dessus de son centre ; pluie : un peu en dessous et du côté de la mer (pas en pile
    // avec « Infiltration », placé plus bas sur la pente)
    centre(N, 'Nuage', -3, 40);
    if (P.n >= 6) placer('Pluie', P.x / P.n - 6, P.y / P.n + 2);
    centre(GV, 'Givre', -3, 1);
    centre(GL, 'Glace', 3, 1);
    // Infiltration : là où l'eau entre dans le sol en ce moment, avec une flèche vers le bas
    if (IN.n > 0.004) {
      const gx = IN.x / IN.n, gy = IN.y / IN.n;
      const r = placer('Infiltration', gx, gy - 9);
      if (!r) return;
      const [ax] = versEcran(gx, gy);
      const xf = Math.max(r.x + 6, Math.min(r.x + r.w - 6, ax)), y0 = r.y + r.h + 2, y1 = y0 + Math.max(14, s * 5);
      ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(xf, y0); ctx.lineTo(xf, y1 - 5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(xf - 5, y1 - 6); ctx.lineTo(xf + 5, y1 - 6); ctx.lineTo(xf, y1); ctx.closePath(); ctx.fill();
    }
  }

  // Les rivières, dessinées par-dessus la grille : un ruban d'eau lissé qui suit le lit, de la source
  // à l'océan, entre deux berges. Sa largeur grandit vers l'aval et dépend de l'eau réellement
  // présente dans le lit à cet endroit (la masse simulée reste la vérité : lit à sec, pas de ruban).
  // Des reflets clairs descendent la pente (pointillés qui avancent).
  function dessinerRivieres() {
    const inf = etat.infos, monde = etat.monde, {nx, typ, m} = monde, s = vue.s;
    const eauColonne = x => {
      let q = 0;
      if (x < 0 || x >= nx) return 0;
      for (let y = inf.haut[x] - 4; y < inf.haut[x]; y++) { const i = y * nx + x; if (y >= 0 && typ[i] === EAU) q += m[i]; }
      return q;
    };
    const trajets = [
      {de: inf.xSourceVent, a: inf.xCote - 4, pas: -1},
      {de: inf.xResurgence, a: inf.xCoteSousLeVent + 4, pas: 1},
    ];
    const t = mouvementReduit() ? 0 : performance.now();
    for (const tr of trajets) {
      const pts = [];
      for (let x = tr.de; tr.pas < 0 ? x >= tr.a : x <= tr.a; x += tr.pas) {
        const fin = inf.haut[x] > inf.ySea + 1;                         // embouchure : la surface de l'océan
        let debit = 0;
        for (let k = -3; k <= 3; k++) { const xx = x + k; if (xx >= 0 && xx < nx) debit += monde.debitColonne[xx]; }
        // le ruban suit l'eau réellement présente dans la colonne (et sa voisine) : un lit à sec n'est pas dessiné
        const local = eauColonne(x) + 0.5 * Math.max(eauColonne(x - 1), eauColonne(x + 1));
        pts.push({x: x + 0.5, y: fin ? inf.ySea + 0.6 : inf.haut[x] - 0.45, eau: fin ? 1 : Math.min(1, local / 0.5), debit: Math.min(1, debit / 2)});
        if (fin) break;
      }
      if (pts.length < 3) continue;
      // lissage du tracé (pas d'escalier de pixels)
      const lisse = pts.map((pt, k) => {
        let sy = 0, n = 0;
        for (let j = Math.max(0, k - 2); j <= Math.min(pts.length - 1, k + 2); j++) { sy += pts[j].y; n++; }
        return {x: pt.x, y: k === pts.length - 1 ? pt.y : sy / n, eau: pt.eau, debit: pt.debit};
      });
      const largeur = k => (0.9 + 1.3 * k / (lisse.length - 1)) * s;
      const segments = (style, facteur, extra = 0) => {   // les tronçons voisins de même largeur (à 0,5 px près) d'un seul trait
        let large = 0;
        ctx.strokeStyle = style;
        for (let k = 0; k < lisse.length - 1; k++) {
          const a = lisse[k], b = lisse[k + 1], e = Math.min(a.eau, b.eau);
          if (e < 0.15) { if (large) { ctx.stroke(); large = 0; } continue; }
          const [x0, y0] = versEcran(a.x, a.y), [x1, y1] = versEcran(b.x, b.y);
          // largeur : un filet quand il ne coule presque rien, plus large quand le débit augmente
          const dq = Math.min(a.debit, b.debit);
          const l = Math.max(2, Math.round(2 * (largeur(k) * (0.35 + 0.9 * dq) * facteur + extra)) / 2);
          if (l !== large) {
            if (large) ctx.stroke();
            large = l; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(x0, y0);
          }
          ctx.lineTo(x1, y1);
        }
        if (large) ctx.stroke();
      };
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      segments('#3b2f25', 1, Math.max(2, s * 0.5));     // berges
      segments('#2f86d6', 1);                            // eau douce
      // reflets qui descendent la pente
      ctx.setLineDash([Math.max(3, s * 1.2), Math.max(8, s * 3)]);
      ctx.lineDashOffset = -(t / 60) % 1000;
      ctx.beginPath();
      let ouvert = false;
      for (let k = 0; k < lisse.length; k++) {
        const pt = lisse[k];
        if (pt.eau < 0.15) { ouvert = false; continue; }
        const [sx, sy] = versEcran(pt.x, pt.y);
        if (!ouvert) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        ouvert = true;
      }
      ctx.strokeStyle = 'rgba(214, 238, 255, .7)'; ctx.lineWidth = Math.max(1, s * 0.3);
      ctx.stroke();
      ctx.restore();
    }
  }

  function dessinerFusion() {
    const inf = etat.infos;
    const [sx, sy] = versEcran((inf.x0 + inf.x1 + 1) / 2, inf.yFond + 7);
    etiquette('Plaque chauffante : ' + etat.fusion.niveau, sx, sy, {taille: 12, fond: 'rgba(10,14,20,.7)'});
  }

  // ---- Courbe de fusion ------------------------------------------------------------
  function dessinerCourbe() {
    const toileC = $('courbe'), c2 = toileC.getContext('2d');
    const W = toileC.width / dpr, H = toileC.height / dpr;
    if (W < 20 || H < 20) return;
    c2.setTransform(dpr, 0, 0, dpr, 0, 0);
    c2.fillStyle = '#0e1319'; c2.fillRect(0, 0, W, H);
    const mesures = etat.fusion.mesures;
    const g = 46, dr = 12, ht = 12, bas = 36;
    const tMax = mesures.length ? mesures[mesures.length - 1].t / 60 : 0;
    const xMax = Math.max(10, Math.ceil(tMax / 2) * 2);
    let yMin = -15, yMax = 30;
    for (const m of mesures) { yMin = Math.min(yMin, Math.floor(m.T / 10) * 10); yMax = Math.max(yMax, Math.ceil(m.T / 10) * 10); }
    if (yMax >= 100) yMax = 110;
    const X = t => g + (W - g - dr) * t / xMax, Y = T => ht + (H - ht - bas) * (yMax - T) / (yMax - yMin);
    c2.font = '12px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    c2.textBaseline = 'middle';
    // Quadrillage et graduations
    // graduations assez espacées pour rester lisibles, même sur un petit écran
    const largeurX = Math.max(26, c2.measureText(nombre(xMax, 0)).width + 8);
    const pasX = [1, 2, 5, 10, 20, 50, 100, 200].find(p => (W - g - dr) * p / xMax >= largeurX) || 500;
    const pasY = [10, 20, 50].find(p => (H - ht - bas) * p / (yMax - yMin) >= 18) || 50;
    c2.strokeStyle = 'rgba(255,255,255,.14)'; c2.lineWidth = 1; c2.fillStyle = '#c9d3dd';
    c2.textAlign = 'center';
    for (let t = 0; t <= xMax + 1e-9; t += pasX) {
      c2.beginPath(); c2.moveTo(X(t), Y(yMax)); c2.lineTo(X(t), Y(yMin)); c2.stroke();
      c2.fillText(nombre(t, 0), X(t), H - bas + 11);
    }
    c2.textAlign = 'right';
    for (let T = Math.ceil(yMin / pasY) * pasY; T <= yMax + 1e-9; T += pasY) {
      c2.beginPath(); c2.moveTo(X(0), Y(T)); c2.lineTo(X(xMax), Y(T)); c2.stroke();
      c2.fillText(nombre(T, 0), g - 5, Y(T));
    }
    c2.strokeStyle = '#c9d3dd'; c2.lineWidth = 1.5;
    c2.beginPath(); c2.moveTo(X(0), Y(yMax)); c2.lineTo(X(0), Y(yMin)); c2.lineTo(X(xMax), Y(yMin)); c2.stroke();
    c2.fillStyle = '#f2f5f8'; c2.textAlign = 'center'; c2.font = '600 12px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    c2.fillText('Temps (min)', (X(0) + X(xMax)) / 2, H - 9);
    c2.textAlign = 'left';
    c2.fillText('Température (°C)', g + 4, ht - 2 < 6 ? 7 : ht - 2);
    if (!mesures.length) {
      c2.fillStyle = '#c9d3dd'; c2.textAlign = 'center';
      const lignes = [''];   // autant de lignes qu'il en faut pour la largeur
      for (const mot of ['Appuie', 'sur', '« Démarrer » :', 'les', 'mesures', 's’ajoutent', 'ici.']) {
        const suite = (lignes[lignes.length - 1] + ' ' + mot).trim();
        if (c2.measureText(suite).width <= W - g - dr - 8 || !lignes[lignes.length - 1]) lignes[lignes.length - 1] = suite; else lignes.push(mot);
      }
      lignes.forEach((l, k) => c2.fillText(l, (X(0) + X(xMax)) / 2, (Y(yMax) + Y(yMin)) / 2 + 16 * (k - (lignes.length - 1) / 2)));
      return;
    }
    c2.strokeStyle = '#ffd166'; c2.lineWidth = 2;
    c2.beginPath();
    mesures.forEach((m, k) => { const x = X(m.t / 60), y = Y(m.T); if (k) c2.lineTo(x, y); else c2.moveTo(x, y); });
    c2.stroke();
    c2.fillStyle = '#ffd166';
    for (const m of mesures) { c2.beginPath(); c2.arc(X(m.t / 60), Y(m.T), 3, 0, 2 * Math.PI); c2.fill(); }
  }

  function viderTableau() {
    const corps = document.querySelector('#tableau tbody');
    if (corps) corps.textContent = '';
  }
  function ajouterLigne(mes) {
    const corps = document.querySelector('#tableau tbody');
    const tr = document.createElement('tr');
    for (const texte of [nombre(mes.t / 60, 2), nombre(mes.T, 1)]) { const td = document.createElement('td'); td.textContent = texte; tr.appendChild(td); }
    corps.appendChild(tr);
    const zone = $('tableau-zone');
    zone.scrollTop = zone.scrollHeight;
  }

  function lireThermoFusion() {
    const th = etat.thermometres[0];
    return etat.monde.lireTemperature(th.x, th.y);
  }

  function enregistrerSiBesoin() {
    const f = etat.fusion;
    if (f.statut !== 'en-cours' || etat.partie !== 'fusion') return;
    // l'eau qui bout s'en va : quand le réservoir du thermomètre n'est plus dans l'eau, les relevés
    // s'arrêtent (une lecture dans l'air ne ferait pas partie de la courbe)
    if (!etat.monde.thermometreDansLEau(etat.thermometres[0])) { f.statut = 'hors'; courbeARefaire = true; majBoutons(); return; }
    const t = etat.monde.temps - f.t0;
    while (t + 1e-6 >= f.prochaine) {
      const mes = {t: f.prochaine, T: lireThermoFusion()};
      f.mesures.push(mes);
      ajouterLigne(mes);
      courbeARefaire = true;
      f.prochaine += SC.FUSION.releve;
    }
  }

  function texteCsv() {
    const lignes = ['Temps (min);Température (°C)'];
    for (const m of etat.fusion.mesures) lignes.push(nombreCsv(m.t / 60, 2) + ';' + nombreCsv(m.T, 1));
    return lignes.join('\r\n') + '\r\n';
  }

  function telechargerCsv() {
    if (!etat.fusion.mesures.length) { demander('Le tableau est vide : appuie d’abord sur « Démarrer ».', null); return; }
    const blob = new Blob(['﻿' + texteCsv()], {type: 'text/csv;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'courbe-de-fusion.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  // ---- Répartition de l'eau entre ses états ------------------------------------------------
  // Une barre de longueur constante (toute l'eau de la scène), partagée entre les états, et la masse de
  // chaque état en grammes. Les mêmes couleurs que dans la scène, avec un motif et un nom pour chacune.
  const ETATS_EAU = {
    glace: {nom: 'Glace', masse: ms => ms.glace},
    liquide: {nom: 'Eau liquide', masse: ms => ms.liquide},
    gouttelettes: {nom: 'Gouttelettes', masse: ms => ms.gouttelettes},
    vapeur: {nom: 'Vapeur', masse: ms => ms.vapeur},
    sol: {nom: 'Eau du sol', masse: ms => ms.sol + ms.nappe + ms.fissure, partie: 'cycle'},
    dehors: {nom: 'Reste de la pièce', masse: ms => ms.dehors || 0, facultatif: true},
  };
  let cellules = {};
  function construireRepartition() {
    $('barre').textContent = ''; $('legende').textContent = '';
    cellules = {};
    for (const cle of Object.keys(ETATS_EAU)) {
      const e = ETATS_EAU[cle];
      if (e.partie && e.partie !== etat.partie) continue;
      const seg = document.createElement('span'), li = document.createElement('li'), puce = document.createElement('i'), nom = document.createElement('span'), val = document.createElement('b');
      seg.dataset.etat = puce.dataset.etat = cle;
      nom.textContent = e.nom; val.textContent = '0,0 g';
      li.append(puce, nom, val);
      seg.hidden = true; li.hidden = !!e.facultatif;
      $('barre').append(seg); $('legende').append(li);
      cellules[cle] = {seg, li, val};
    }
    $('repartition-matiere').hidden = !etat.repartition;
  }

  function majRepartition(ms) {
    const total = ms.total > 0 ? ms.total : 0, dits = [];
    for (const cle of Object.keys(cellules)) {
      const q = ETATS_EAU[cle].masse(ms), {seg, li, val} = cellules[cle], texte = nombre(q, 1) + ' g';
      if (ETATS_EAU[cle].facultatif) li.hidden = !(q >= 0.05);
      seg.hidden = !(total > 0 && q > 0) || li.hidden;
      seg.style.flexGrow = total > 0 ? (q / total).toFixed(5) : '0';
      if (val.textContent !== texte) val.textContent = texte;
      if (!li.hidden) dits.push(ETATS_EAU[cle].nom + ' ' + texte);
    }
    $('barre').setAttribute('aria-label', 'Répartition de l’eau : ' + dits.join(', '));
    // cycle : où est l'eau du sol et l'eau souterraine, en détail
    let detail = '';
    if (etat.partie === 'cycle') {
      const monde = etat.monde, c = etat.infos.cavite, {nx, typ, m} = monde;
      let cavite = 0;
      for (let y = c.y0; y <= c.y1; y++) for (let x = c.x0; x <= c.x1; x++) if (typ[y * nx + x] === EAU) cavite += m[y * nx + x];
      const ligne = (nom, q) => `<span class="ligne-rep">${nom} : ${nombre(q, 1)} g</span>`;
      detail = '<h2>Sous la surface</h2>' + ligne('Eau dans le sol, au-dessus de la nappe', ms.sol) + ligne('Nappe phréatique', ms.nappe)
        + ligne('Eau dans la roche fissurée', ms.fissure) + ligne('Poche d’eau de la cavité (comptée dans l’eau liquide)', cavite * monde.r.gParCase);
    }
    ecrire('repartition', detail);
  }

  // ---- Bilan d'énergie (panneau repliable) ----------------------------------------------------
  // Le moteur tient le registre des échanges (monde.bilanEnergie, en joules) ; ici, seulement l'affichage.
  function majEnergie() {
    const monde = etat.monde, boite = $('energie');
    const disponible = typeof monde.bilanEnergie === 'function';
    boite.hidden = !disponible;
    if (!disponible || !boite.open) return;
    const b = monde.bilanEnergie(), lignes = [], p = etat.partie;
    const kJ = j => nombre(Math.abs(j) / 1000, 1) + ' kJ';
    // deux textes selon le sens de l'échange
    const echange = (j, recue, cedee, toujours) => { if (toujours || Math.abs(j) >= 50) lignes.push([j >= 0 ? recue : cedee, (j < 0 && Math.abs(j) >= 50 ? '−' : Math.abs(j) >= 50 ? '+' : '') + kJ(j)]); };
    if (p === 'cycle') echange(b.soleil, 'Reçue du Soleil', 'Cédée au Soleil', true);
    else echange(b.plaquesChaudes, 'Reçue de la plaque chauffante', 'Cédée à la plaque chauffante', true);
    if (p === 'bac-a-sable') echange(b.plaquesFroides, 'Reçue de la plaque froide', 'Cédée à la plaque froide', true);
    const dehors = p === 'cycle' ? ['de l’atmosphère et du sous-sol', 'à l’atmosphère et au sous-sol'] : p === 'fusion' ? ['de la salle', 'à la salle'] : ['de l’extérieur de la pièce (murs et air)', 'à l’extérieur de la pièce (murs et air)'];
    echange(b.exterieur, 'Reçue ' + dehors[0], 'Cédée ' + dehors[1], true);
    echange(b.outils, 'Apportée avec les outils', 'Retirée avec les outils');
    const total = b.plaquesChaudes + b.plaquesFroides + b.soleil + b.exterieur + b.outils, varie = b.scene - b.depart;
    const signe = j => (j >= 50 ? '+' : j <= -50 ? '−' : '') + kJ(j);
    ecrire('energie-lignes', lignes.map(l => `<tr><th scope="row">${l[0]}</th><td>${l[1]}</td></tr>`).join('')
      + `<tr class="somme"><th scope="row">Total des échanges</th><td>${signe(total)}</td></tr>`
      + `<tr class="somme"><th scope="row">Changement de l’énergie de la scène depuis le départ</th><td>${signe(varie)}</td></tr>`);
  }

  // ---- Panneau --------------------------------------------------------------------------
  // N'écrit dans la page que ce qui a changé
  const ecrits = new Map();
  function ecrire(id, html) {
    if (ecrits.get(id) === html) return;
    ecrits.set(id, html);
    $(id).innerHTML = html;
  }

  function majPanneau() {
    const monde = etat.monde;
    if (!monde) return;
    const ms = monde.masses(), dec = monde.r.gParCase < 1 ? 1 : 0;
    const g = x => nombre(x, dec) + ' g';
    const lignes = [];
    if (etat.partie === 'fusion') {
      const inf = etat.infos, {nx, typ, m} = monde;
      let becher = 0;
      for (let y = inf.yHaut; y < inf.yFond; y++) for (let x = inf.x0; x <= inf.x1; x++) {
        const i = y * nx + x;
        if (typ[i] === EAU || typ[i] === GLACE) becher += m[i];
      }
      lignes.push(`<span class="total">Eau dans le bécher (glace et liquide) : ${g(becher * monde.r.gParCase)}</span>`);
      lignes.push(`<span class="ligne">Masse totale d’eau, vapeur de l’air comprise : ${g(ms.total)}</span>`);
    } else {
      lignes.push(`<span class="total">Masse totale d’eau : ${g(ms.total)}</span>`);
      const t = monde.temps, min = Math.floor(t / 60 + 1e-9), sec = Math.floor(t - 60 * min + 1e-9);
      lignes.push(`<span class="ligne">Temps : ${min} min ${String(sec).padStart(2, '0')} s</span>`);
      if (etat.partie === 'cycle') {
        const f = monde.forceVent();
        lignes.push(`<span class="ligne">Alizés : ${!etat.vent ? 'arrêtés' : f > 0.6 ? 'soutenus' : f > 0.05 ? 'faibles' : 'presque nuls (accalmie)'}</span>`);
      }
    }
    lignes.push(`<span class="ligne petit">${etat.partie === 'fusion' ? 'Pas à l’échelle' : 'Pas à l’échelle · durées accélérées'}</span>`);
    ecrire('masses', lignes.join(''));
    if (etat.repartition) majRepartition(ms);
    majEnergie();
    lireThermos();
    ecrire('lectures', etat.thermometres.map((th, k) => `<p>Thermomètre${etat.thermometres.length > 1 ? ' ' + (k + 1) : ''}${th.milieu === 'air' ? ' (dans l’air)' : ''} : <strong>${nombre(th.T, 1)} °C</strong>`
      + (th.milieu === 'hors' ? ' <span class="hors-eau">hors de l’eau : ce n’est plus la température de l’eau</span>' : '') + '</p>').join(''));
    if (etat.partie === 'fusion') {
      const f = etat.fusion, t = Math.max(0, monde.temps - f.t0);
      const min = Math.floor(t / 60 + 1e-9), sec = Math.floor(t - 60 * min + 1e-9);
      $('chrono').textContent = `Temps : ${min} min ${sec} s`;
    }
  }

  function majBoutons() {
    const p = etat.partie, f = etat.fusion;
    document.querySelectorAll('[data-outil]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.outil === etat.outil)));
    $('aide-outil').textContent = AIDE_OUTILS[etat.outil];
    $('b-pinceau').textContent = 'Pinceau : ' + NOMS_PINCEAU[etat.pinceau];
    $('b-soleil').setAttribute('aria-pressed', String(etat.soleil));
    $('b-soleil').textContent = etat.soleil ? 'Soleil : visible' : 'Soleil : caché';
    $('b-vent').setAttribute('aria-pressed', String(etat.vent));
    $('b-noms').setAttribute('aria-pressed', String(etat.noms));
    $('b-thermo-cycle').setAttribute('aria-pressed', String(etat.thermoCycle));
    $('b-vapeur').setAttribute('aria-pressed', String(etat.vapeur));
    $('b-repartition').setAttribute('aria-pressed', String(etat.repartition));
    $('b-agitateur').setAttribute('aria-pressed', String(f.agitation));
    $('b-agitateur').textContent = f.agitation ? 'Agitateur : en marche' : 'Agitateur : arrêté';
    $('mention-vapeur').hidden = !etat.vapeur;
    $('b-vitesse').textContent = 'Vitesse ×' + ({0.25: '¼', 0.5: '½'}[etat.vitesse] || etat.vitesse);
    const pause = $('b-pause');
    pause.hidden = p === 'fusion';
    pause.textContent = etat.enMarche ? 'Pause' : 'Lecture';
    pause.setAttribute('aria-pressed', String(!etat.enMarche));
    $('en-pause').hidden = p === 'fusion' ? f.statut !== 'pause' : etat.enMarche;
    const horsEau = p === 'fusion' && f.statut === 'hors';
    if ($('hors-eau').hidden === horsEau) { $('hors-eau').hidden = !horsEau; ajusterToile(); }   // (le message prend un peu de la hauteur de la courbe)
    $('b-depart').textContent = p === 'bac-a-sable' ? 'Scène de départ' : 'Remettre à zéro';
    const dem = $('b-demarrer');
    dem.textContent = f.statut === 'en-cours' ? 'Pause' : f.statut === 'pause' ? 'Reprendre' : f.statut === 'hors' ? 'Relevés terminés' : 'Démarrer';
    dem.disabled = f.statut === 'hors';
    $('s-masse').disabled = f.statut !== 'pret';
    $('s-masse').value = String(f.masse);
    $('r-plaque').value = String(f.niveau);
    $('v-plaque').textContent = String(f.niveau);
    $('r-air').value = String(etat.tAir);
    $('v-air').textContent = nombre(etat.tAir, 0) + ' °C';
    $('r-mer').value = String(etat.tMer);
    $('v-mer').textContent = nombre(etat.tMer, 0) + ' °C';
  }

  // ---- Fenêtres : confirmation, protocole -----------------------------------------------
  let siOui = null, focusAvant = null;
  function demander(texte, action) {
    focusAvant = document.activeElement;
    siOui = action;
    $('confirmation-texte').textContent = texte;
    $('confirmation-non').hidden = !action;
    $('confirmation-oui').textContent = action ? 'Oui' : 'D’accord';
    $('confirmation').hidden = false;
    $('confirmation-oui').focus();
  }
  function fermerConfirmation(oui) {
    $('confirmation').hidden = true;
    const action = siOui; siOui = null;
    if (oui && action) action();
    if (focusAvant && focusAvant.focus) focusAvant.focus();
  }
  function ouvrirProtocole(ouvrir) {
    $('protocole').hidden = !ouvrir;
    $('b-protocole').setAttribute('aria-expanded', String(ouvrir));
    if (ouvrir) {   // le clavier va sur « Fermer », tout en bas ; la lecture commence en haut
      $('b-fermer-protocole').focus({preventScroll: true});
      $('protocole').querySelector('.boite').scrollTop = 0;
    } else $('b-protocole').focus();
  }

  // ---- Saisie : dessiner au doigt, poser et déplacer les thermomètres ---------------------
  let geste = null;

  function versGrille(event) {
    const r = toile.getBoundingClientRect();
    const x = (event.clientX - r.left - vue.x) / vue.s, y = (event.clientY - r.top - vue.y) / vue.s;
    return {x, y};
  }
  function dansGrille(g) { return g.x >= 0 && g.y >= 0 && g.x < etat.monde.nx && g.y < etat.monde.ny; }

  function thermometreSous(g) {
    // le réservoir ou la tige (38 px au-dessus)
    let meilleur = -1, dMin = Infinity;
    etat.thermometres.forEach((th, k) => {
      const dx = (g.x - th.x) * vue.s, dy = (g.y - th.y) * vue.s;
      const dTige = Math.abs(dx) < 16 && dy < 12 && dy > -60 ? Math.abs(dx) : Infinity;
      const dRes = Math.hypot(dx, dy);
      const dd = Math.min(dRes < 22 ? dRes : Infinity, dTige);
      if (dd < dMin) { dMin = dd; meilleur = k; }
    });
    return meilleur;
  }

  function borner(g) {
    return {x: Math.max(0.5, Math.min(etat.monde.nx - 0.5, g.x)), y: Math.max(0.5, Math.min(etat.monde.ny - 0.5, g.y))};
  }

  function appliquerOutil(i) { etat.monde.appliquerOutil(etat.outil, i); }

  function peindreEn(g) {
    const monde = etat.monde, R = RAYONS_PINCEAU[etat.pinceau];
    if (etat.outil === 'neige') {   // la neige tombe en grains épars
      for (let k = 0; k < 3; k++) {
        const x = Math.floor(g.x + (Math.random() * 2 - 1) * R * 1.5), y = Math.floor(g.y + (Math.random() * 2 - 1) * R);
        if (x >= 0 && y >= 0 && x < monde.nx && y < monde.ny) appliquerOutil(y * monde.nx + x);
      }
      return;
    }
    const x0 = Math.floor(g.x - R), x1 = Math.ceil(g.x + R), y0 = Math.floor(g.y - R), y1 = Math.ceil(g.y + R);
    for (let y = Math.max(0, y0); y <= Math.min(monde.ny - 1, y1); y++) {
      for (let x = Math.max(0, x0); x <= Math.min(monde.nx - 1, x1); x++) {
        if ((x + 0.5 - g.x) ** 2 + (y + 0.5 - g.y) ** 2 <= R * R + 0.3) appliquerOutil(y * monde.nx + x);
      }
    }
    if (etat.outil === 'gomme') {
      etat.thermometres = etat.thermometres.filter(th => Math.hypot(th.x - g.x, th.y - g.y) > R + 1);
      etat.mondes[etat.partie].thermometres = etat.thermometres;
    }
  }

  function peindreTrait(a, b) {
    const R = RAYONS_PINCEAU[etat.pinceau];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / Math.max(0.5, R * 0.6)));
    for (let k = 1; k <= n; k++) peindreEn({x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n});
  }

  function installerSaisie() {
    toile.addEventListener('pointerdown', event => {
      if (geste || !etat.monde) return;
      const g = versGrille(event);
      const p = etat.partie;
      const k = thermometreSous(g);
      const peutDeplacer = p !== 'bac-a-sable' || etat.outil !== 'gomme';
      if (k >= 0 && peutDeplacer && !etat.thermometres[k].fixe) {
        const th = etat.thermometres[k];
        geste = {type: 'thermometre', k, id: event.pointerId, dx: th.x - g.x, dy: th.y - g.y};
      } else if ((p === 'bac-a-sable' && etat.outil === 'thermometre') || (p === 'cycle' && etat.thermoCycle)) {
        if (!dansGrille(g)) return;
        const max = MAX_THERMOS[p];
        if (etat.thermometres.length >= max) etat.thermometres.shift();
        etat.thermometres.push(borner(g));
        etat.mondes[p].thermometres = etat.thermometres;
        geste = {type: 'thermometre', k: etat.thermometres.length - 1, id: event.pointerId, dx: 0, dy: 0};
      } else if (p === 'bac-a-sable') {
        geste = {type: 'peinture', id: event.pointerId, dernier: g};
        if (dansGrille(g)) peindreEn(g);
      } else return;
      event.preventDefault();
      try { toile.setPointerCapture(event.pointerId); } catch (e) { /* pointeur déjà relâché */ }
      majPanneau(); dessiner();
    });
    toile.addEventListener('pointermove', event => {
      if (!geste || event.pointerId !== geste.id) return;
      const g = versGrille(event);
      if (geste.type === 'thermometre') {
        const th = etat.thermometres[geste.k];
        if (th) { Object.assign(th, borner({x: g.x + geste.dx, y: g.y + geste.dy})); oublierEau(th); lireThermos(); }
      } else {
        peindreTrait(geste.dernier, g);
        geste.dernier = g;
      }
      if (!etat.enMarche || (etat.partie === 'fusion' && etat.fusion.statut !== 'en-cours')) { majPanneau(); dessiner(); }
    });
    const fin = event => {
      if (!geste || event.pointerId !== geste.id) return;
      geste = null;
      // l'eau autour d'un thermomètre vient d'être effacée : signalé tout de suite, même en pause
      for (const th of etat.thermometres) if (th.pasEau !== undefined && !etat.monde.thermometreDansLEau(th)) th.pasEau = -Infinity;
      majPanneau(); dessiner();
    };
    toile.addEventListener('pointerup', fin);
    toile.addEventListener('pointercancel', fin);
    toile.addEventListener('contextmenu', event => event.preventDefault());
  }

  // ---- Boutons -----------------------------------------------------------------------------
  function installerBoutons() {
    document.querySelectorAll('#parties button').forEach(b => b.addEventListener('click', () => choisirPartie(b.dataset.partie)));
    document.querySelectorAll('[data-outil]').forEach(b => b.addEventListener('click', () => { etat.outil = b.dataset.outil; majBoutons(); }));
    $('b-pinceau').addEventListener('click', () => { etat.pinceau = (etat.pinceau + 1) % 3; majBoutons(); });
    $('r-air').addEventListener('input', e => {
      etat.tAir = Number(e.target.value);
      const scene = etat.mondes['bac-a-sable'];
      if (scene) scene.monde.tAmb.fill(etat.tAir);
      majBoutons();
    });
    $('r-mer').addEventListener('input', e => {
      etat.tMer = Number(e.target.value);
      const scene = etat.mondes.cycle;
      if (scene) {
        const {monde, infos} = scene, {nx, ny} = monde;
        for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
          const i = y * nx + x;
          if (y > infos.haut[x] + 1) continue;   // sous-sol et cavité : température moyenne de l'année, inchangée
          const ocean = y > infos.ySea && y < infos.haut[x];   // même règle que dans scenes.js
          monde.tAmb[i] = ocean ? etat.tMer : etat.tMer - infos.gradient * Math.max(0, infos.altitude(Math.min(y, infos.ySea)));
        }
      }
      majBoutons();
    });
    $('b-soleil').addEventListener('click', () => {
      etat.soleil = !etat.soleil;
      if (etat.mondes.cycle) etat.mondes.cycle.monde.r.soleil = etat.soleil ? SOLEIL : 0;
      majBoutons(); dessiner();
    });
    $('b-vent').addEventListener('click', () => {
      etat.vent = !etat.vent;
      const sc = etat.mondes.cycle;
      if (sc) sc.monde.r.vent = etat.vent ? sc.infos.vent : null;
      majBoutons();
    });
    $('b-noms').addEventListener('click', () => { etat.noms = !etat.noms; majBoutons(); dessiner(); });
    $('b-thermo-cycle').addEventListener('click', () => { etat.thermoCycle = !etat.thermoCycle; majBoutons(); });
    $('b-vapeur').addEventListener('click', () => { etat.vapeur = !etat.vapeur; majBoutons(); dessiner(); });
    $('b-repartition').addEventListener('click', () => {
      etat.repartition = !etat.repartition;
      $('repartition-matiere').hidden = !etat.repartition;
      if (!etat.repartition) ecrire('repartition', '');
      majBoutons(); ajusterToile(); majPanneau(); dessiner();
    });
    $('energie').addEventListener('toggle', majEnergie);
    $('b-pause').addEventListener('click', () => { etat.enMarche = !etat.enMarche; majBoutons(); });
    $('b-vitesse').addEventListener('click', () => {
      etat.vitesse = VITESSES[(VITESSES.indexOf(etat.vitesse) + 1) % VITESSES.length];
      majBoutons();
    });
    $('b-effacer').addEventListener('click', () => demander('Tout effacer ? Le bac à sable sera vidé.', () => {
      activer(creerScene('bac-a-sable', {vide: true})); majPanneau(); dessiner();
    }));
    $('b-vases').addEventListener('click', () => demander('Charger les vases communicants ? Cette scène remplace le bac à sable actuel.', () => {
      etat.enMarche = false;
      activer(creerScene('bac-a-sable', {vases: true}));
      majBoutons(); majPanneau(); dessiner();
    }));
    $('b-depart').addEventListener('click', () => {
      const p = etat.partie;
      if (p === 'fusion' && !etat.fusion.mesures.length) { activer(creerScene('fusion')); majBoutons(); majPanneau(); dessiner(); return; }
      const texte = p === 'bac-a-sable' ? 'Revenir à la scène de départ ? Ce que tu as construit sera effacé.'
        : p === 'cycle' ? 'Recommencer le cycle de l’eau depuis le début ?'
          : 'Recommencer l’expérience ? Le tableau des mesures sera effacé.';
      demander(texte, () => { activer(creerScene(p)); majBoutons(); majPanneau(); dessiner(); });
    });
    // Expérience de fusion
    $('b-demarrer').addEventListener('click', () => {
      const f = etat.fusion;
      if (f.statut === 'pret') { f.statut = 'en-cours'; f.t0 = etat.monde.temps; f.prochaine = 0; enregistrerSiBesoin(); }
      else if (f.statut !== 'hors') f.statut = f.statut === 'en-cours' ? 'pause' : 'en-cours';
      majBoutons(); dessiner();
    });
    $('r-plaque').addEventListener('input', e => {
      etat.fusion.niveau = Number(e.target.value);
      const sc = etat.mondes.fusion;
      if (sc) sc.monde.r.puissance = etat.fusion.niveau * SC.FUSION.wattsParNiveau;
      majBoutons(); dessiner();
    });
    $('s-masse').addEventListener('change', e => {
      etat.fusion.masse = Number(e.target.value);
      if (etat.fusion.statut === 'pret') { activer(creerScene('fusion')); dessiner(); }
      majBoutons(); majPanneau();
    });
    $('b-agitateur').addEventListener('click', () => {
      etat.fusion.agitation = !etat.fusion.agitation;
      const sc = etat.mondes.fusion;
      if (sc) sc.monde.r.agitation = etat.fusion.agitation;
      majBoutons();
    });
    $('b-csv').addEventListener('click', telechargerCsv);
    // Fenêtres
    $('b-protocole').addEventListener('click', () => ouvrirProtocole($('protocole').hidden));
    $('b-fermer-protocole').addEventListener('click', () => ouvrirProtocole(false));
    $('protocole').addEventListener('click', e => { if (e.target === $('protocole')) ouvrirProtocole(false); });
    $('confirmation-oui').addEventListener('click', () => fermerConfirmation(true));
    $('confirmation-non').addEventListener('click', () => fermerConfirmation(false));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (!$('confirmation').hidden) fermerConfirmation(false);
        else if (!$('protocole').hidden) ouvrirProtocole(false);
        return;
      }
      const cible = e.target && e.target.tagName;
      if (e.key === ' ' && (cible === 'BODY' || cible === 'CANVAS') && $('protocole').hidden && $('confirmation').hidden) {
        e.preventDefault();
        if (etat.partie === 'fusion') $('b-demarrer').click(); else $('b-pause').click();
      }
    });
  }

  // ---- Boucle --------------------------------------------------------------------------------
  function avancer() {
    const monde = etat.monde;
    if (!monde) return;
    const fusion = etat.partie === 'fusion';
    if (fusion ? etat.fusion.statut !== 'en-cours' : !etat.enMarche) return;
    etat.reste += PAS_PAR_IMAGE[etat.partie] * etat.vitesse;   // vitesses ×¼ et ×½ : un pas toutes les 4 ou 2 images
    const voulu = Math.floor(etat.reste);
    etat.reste -= voulu;
    const debut = performance.now();
    for (let k = 0; k < voulu; k++) {
      monde.avancer();
      if (fusion) enregistrerSiBesoin();
      if (performance.now() - debut > BUDGET_MS) break;
    }
  }

  function boucle() {
    requestAnimationFrame(boucle);
    if (document.hidden || !etat.dansLEcran || !etat.monde) return;   // onglet caché ou cadre hors de l'écran : pause
    avancer();
    dessiner(true);
    if (++etat.image % 6 === 0) { majPanneau(); majBoutons(); }
  }

  function demarrer() {
    installerBoutons();
    installerSaisie();
    window.addEventListener('resize', () => { ajusterToile(); dessiner(); });
    if (window.ResizeObserver) new ResizeObserver(() => { ajusterToile(); dessiner(); }).observe($('zone-scene'));
    window.addEventListener('hashchange', () => choisirPartie(partieDuHash(), false));
    if (window.IntersectionObserver) {
      new IntersectionObserver(entrees => { etat.dansLEcran = entrees.some(e => e.isIntersecting); }).observe($('app'));
    }
    choisirPartie(partieDuHash(), false);
    requestAnimationFrame(boucle);
  }

  // État lisible depuis la console et par les tests automatiques
  window.Changements = {
    etat,
    monde: () => etat.monde,
    vue: () => Object.assign({}, vue, {dpr}),
    choisirPartie,
    avancer: n => { for (let k = 0; k < n; k++) { etat.monde.avancer(); if (etat.partie === 'fusion') enregistrerSiBesoin(); } majPanneau(); dessiner(); },
    dessiner: () => { majPanneau(); dessiner(); },
    dessinerRapide: () => dessiner(true),   // ce que fait la boucle à chaque image
    pixelsGrille: () => Array.from(pixels),
    csv: texteCsv,
    lireThermometres: () => etat.thermometres.map(th => etat.monde.lireTemperature(th.x, th.y)),
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();
