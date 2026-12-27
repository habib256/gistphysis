// tests/verifier-lot-b.mjs — scénarios d'acceptation 26 à 53 de docs/SPEC-INTERFACE.md (graphique, courbes, exports,
// film, comparaisons) dans Chrome sans écran, tactile émulé. Non nécessaire au fonctionnement de l'app.
//   node tests/verifier-lot-b.mjs [numéro…]      CAPTURES=/dossier pour garder les captures d'écran
import {servir, lancerChrome, ouvrirOnglet, ev, jusqua, pause, capture, redimensionner, toucher, touche, clic, fermer} from './cdp.mjs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {writeFileSync, readFileSync, readdirSync} from 'node:fs';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CAPTURES = process.env.CAPTURES || '', voulus = process.argv.slice(2).map(Number);
const TAILLES = [[1366, 768], [1024, 768], [768, 1024], [640, 360], [360, 640]];
const bilan = [];
let serveur, chrome;
const vrai = (c, t) => { if (!c) throw new Error(t); };
const pres = (a, b, tol, t) => vrai(typeof a === 'number' && Math.abs(a - b) <= tol, t + ' : ' + a + ' au lieu de ' + b);
const photo = async (o, nom) => { if (CAPTURES) { await pause(250); await capture(o, path.join(CAPTURES, nom + '.png')); } };

async function ouvrir(exemple, w = 1024, h = 768, reste = '') {
  // chaque ouverture part d'un appareil neuf : sinon l'app demande quel travail garder
  const {targetId} = await chrome.send('Target.createTarget', {url: 'about:blank'}), {sessionId} = await chrome.send('Target.attachToTarget', {targetId, flatten: true});
  await chrome.send('Storage.clearDataForOrigin', {origin: serveur.base, storageTypes: 'local_storage'}, sessionId); await chrome.send('Target.closeTarget', {targetId});
  const o = await ouvrirOnglet(chrome, serveur.base + '/index.html' + (exemple ? '#exemple=' + encodeURIComponent(exemple) + reste : ''), w, h, {tactile: true});
  // téléchargements interceptés : on garde le contenu au lieu d'écrire un fichier
  await ev(o, "(()=>{window.__t=[];Dozzz.ui.telecharger=(nom,c,type)=>{__t.push({nom,c,type});};})()");
  if (exemple && !reste) await jusqua(o, "Dozzz.ui.graphique.ecran.nbDessins>0 && Dozzz.ui.graphique.ecran.geo && !Dozzz.ui.calcul.enCours()");
  await pause(150);
  return o;
}
async function propre(o) {
  vrai(!o.journal.erreurs.length, 'exceptions : ' + o.journal.erreurs.join(' | '));
  vrai(!o.journal.console.length, 'console : ' + o.journal.console.join(' | '));
  const dehors = o.journal.requetes.filter(u => !u.startsWith(serveur.base) && !/^(data|blob):/.test(u));
  vrai(!dehors.length, 'requêtes extérieures : ' + dehors.join(' '));
}
async function scenario(n, nom, fn, encore) {
  if (voulus.length && !voulus.includes(n)) return;
  const ouverts = [], o = async (...a) => { const x = await ouvrir(...a); ouverts.push(x); return x; };
  try {
    const plus = await fn(o);
    for (const x of ouverts) await propre(x);
    bilan.push([n, true]); console.log('ok     ' + n + '. ' + nom + (plus ? ' — ' + plus : ''));
  } catch (e) {
    // Chrome ne répond plus (machine très chargée) : on le relance et on refait le scénario une fois
    if (/délai dépassé/.test(e.message)) {
      chrome.quit(); await pause(3000); chrome = lancerChrome(); ouverts.length = 0;
      if (!encore) { console.log('…      ' + n + '. Chrome relancé (' + e.message + ')'); return scenario(n, nom, fn, true); }
    }
    bilan.push([n, false]); console.log('ÉCHEC  ' + n + '. ' + nom + ' — ' + e.message);
    if (ouverts.length) await photo(ouverts[ouverts.length - 1], 'echec-' + n).catch(() => {});
  }
  for (const x of ouverts) await fermer(x).catch(() => {});
}

// ------------------------------------------------------------------ gestes et raccourcis
const UI = 'Dozzz.ui', ECR = 'Dozzz.ui.graphique.ecran';
/** Point de l'écran : fractions du cadre du graphique. */
const cadre = (o, u, v) => ev(o, "(()=>{const r=document.getElementById('graphe').getBoundingClientRect(),c=" + ECR + ".geo.cadre;return {x:r.left+c.x+c.l*" + u + ",y:r.top+c.y+c.h*" + v + "}})()");
const doigts = (o, type, l) => o.c.send('Input.dispatchTouchEvent', {type, touchPoints: l.map((p, i) => ({x: p.x, y: p.y, id: i}))}, o.s);
async function glisser(o, a, b, n = 8) {
  await doigts(o, 'touchStart', [a]);
  for (let i = 1; i <= n; i++) { await doigts(o, 'touchMove', [{x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n}]); await pause(16); }
  await doigts(o, 'touchEnd', []); await pause(80);
}
async function pincer(o, a, b, a2, b2, n = 8) {
  await doigts(o, 'touchStart', [a]); await doigts(o, 'touchStart', [a, b]);
  const m = (p, q, i) => ({x: p.x + (q.x - p.x) * i / n, y: p.y + (q.y - p.y) * i / n});
  for (let i = 1; i <= n; i++) { await doigts(o, 'touchMove', [m(a, a2, i), m(b, b2, i)]); await pause(16); }
}
/** Touche un élément au doigt, au milieu, après l'avoir amené à l'écran. */
async function appuyer(o, trouver) {
  const p = await ev(o, "(()=>{const e=" + trouver + ";if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,q=document.elementFromPoint(x,y);return {x,y,libre:!!q&&(e===q||e.contains(q)||q.contains(e)),dessus:q?q.tagName+'#'+q.id+'.'+(q.className.baseVal===undefined?q.className:'')+' « '+q.textContent.slice(0,60)+' »':'',inactif:!!e.disabled}})()");
  vrai(p, 'introuvable : ' + trouver);
  vrai(p.libre && !p.inactif, 'intouchable : ' + trouver + ' ' + JSON.stringify(p));
  await toucher(o, p.x, p.y, 40); await pause(180);
}
const bouton = t => "[...document.querySelectorAll('.dialogue button, .g-cote button, .g-film button, #etape-courbes button, #pied button, #etape-resultats button')].filter(b=>b.offsetParent&&b.textContent.trim().startsWith(" + JSON.stringify(t) + ")).pop()";
const outil = async (o, id) => {
  if (await ev(o, "!document.querySelector('.g-outils').offsetParent")) await appuyer(o, "document.getElementById('g-menu-outils')");
  await appuyer(o, "[...document.querySelectorAll('[data-outil=" + id + "]')].filter(b=>b.offsetParent).pop()");
};
const ecrire = (o, trouver, texte) => ev(o, "(()=>{const e=" + trouver + ";e.value=" + JSON.stringify(texte) + ";e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));})()");
const champ = etiquette => "(()=>{const l=[...document.querySelectorAll('.dialogue label')].filter(l=>l.offsetParent&&l.textContent.trim().startsWith(" + JSON.stringify(etiquette) + "))[0];return l&&document.getElementById(l.htmlFor)})()";
const zoneErreur = "[...document.querySelectorAll('.dialogue [role=alert]')].filter(e=>e.offsetParent).map(e=>e.textContent).join(' ')";
/** Volumes (mL) où la grandeur k varie le plus vite, un maximum par bosse. */
const sauts = (o, k, seuil) => ev(o, "(()=>{const v=" + UI + ".courbes.valeurs(),x=v.x,y=v.ordonnees[" + k + "],l=[];for(let i=1;i<x.length;i++)if(y[i]!==null&&y[i-1]!==null&&x[i]>x[i-1])l.push([(x[i]+x[i-1])/2,Math.abs((y[i]-y[i-1])/(x[i]-x[i-1]))]);const r=[];l.forEach((p,i)=>{if(p[1]>" + seuil + "&&!l.some(q=>Math.abs(q[0]-p[0])<2&&q[1]>p[1]))r.push(p[0]);});return r})()");

const EXEMPLES = readFileSync(path.join(racine, 'js/interface/40-fichiers.js'), 'utf8').match(/\['[A-Za-z0-9_ ]{6,}', '/g).map(s => s.slice(2, -4) + '.doz').filter(s => /_/.test(s));

serveur = await servir(racine);
chrome = lancerChrome();
try {
  await scenario(7, 'les 15 exemples se tracent, une courbe au moins à l’écran', async ouvrirO => {
    vrai(EXEMPLES.length === 15, 'exemples trouvés : ' + EXEMPLES.length);
    let pire = 0;
    for (const [i, x] of EXEMPLES.entries()) {
      const o = await ouvrirO(x);
      const r = await ev(o, "(()=>{const m=" + ECR + ".modele;return {n:m.courbes.length,err:m.courbes.filter(c=>c.erreur).map(c=>c.erreur),d:" + ECR + ".duree}})()");
      vrai(r.n > 0 && !r.err.length, x + ' : ' + JSON.stringify(r));
      pire = Math.max(pire, r.d);
      await photo(o, 'ex-' + String(i + 1).padStart(2, '0'));
      await propre(o); await fermer(o);
    }
    return 'dessin le plus long ' + pire.toFixed(1) + ' ms sur ce Mac';
  });

  await scenario(26, 'acide fort : pH initial, échelles, saut', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    const r = await ev(o, "(()=>{const m=" + ECR + ".modele;return {pH:" + UI + ".courbes.pH()[0],g:m.g.brut,d:m.d.brut}})()");
    pres(r.pH, 2, 0.005, 'pH initial');
    pres(r.g.min, 2, 0.002, 'gauche min'); pres(r.g.max, 11.854, 0.0119, 'gauche max');
    pres(r.d.min, 0.1053305, 1.05e-4, 'droite min'); pres(r.d.max, 0.42596, 4.3e-4, 'droite max');
    const s = await sauts(o, 0, 20); vrai(s.length === 1, 'sauts : ' + s); pres(s[0], 10, 0.05, 'saut');
    return 'gauche ' + r.g.min.toFixed(4) + ' à ' + r.g.max.toFixed(4) + ', droite ' + r.d.min.toFixed(7) + ' à ' + r.d.max.toFixed(7) + ', saut à ' + s[0].toFixed(3) + ' mL';
  });
  await scenario(27, 'acide phosphorique : sauts de pH vers 10 et 20 mL', async ouvrirO => {
    const o = await ouvrirO('H3PO4_par_soude.doz'), k = await ev(o, UI + ".etat.simulation.trace.ordonnees.findIndex(c=>c.expression.trim()==='pH')");
    const s = await sauts(o, k, 0.7);
    vrai(s.some(v => Math.abs(v - 10) < 0.3) && s.some(v => Math.abs(v - 20) < 0.3), 'sauts : ' + s);
    return s.map(v => v.toFixed(2)).join(' et ') + ' mL';
  });
  await scenario(28, 'ions ferreux : variation du potentiel vers 10 mL', async ouvrirO => {
    const o = await ouvrirO('ions_ferreux_par_permanganate.doz'), s = await sauts(o, 0, 0.5);
    vrai(s.some(v => Math.abs(v - 10) < 0.2), 'sauts : ' + s);
    return s.map(v => v.toFixed(2)).join(' ; ') + ' mL';
  });
  await scenario(29, 'réticule au doigt : valeurs du tableau', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    const redessine = await ev(o, ECR + ".nbDessins");
    for (const u of [0.2, 0.5, 0.83]) {
      const p = await cadre(o, u, 0.5); await toucher(o, p.x, p.y, 400); await pause(120);
      const r = await ev(o, "(()=>{const i=" + UI + ".etat.vue.reticule,v=" + UI + ".courbes.valeurs(),l=" + UI + ".graphique.lecture();return {i,x:v.x[i],y:v.ordonnees.map(t=>t[i]),lx:l.x,ly:l.courbes.map(c=>c.y),t:document.getElementById('g-lecture').textContent}})()");
      vrai(r.i !== null && r.lx === r.x && JSON.stringify(r.y) === JSON.stringify(r.ly), JSON.stringify(r));
      const d = await ev(o, "(()=>{const v=" + UI + ".courbes.valeurs().x,g=" + ECR + ".geo,r=document.getElementById('graphe').getBoundingClientRect(),x=g.versX(" + p.x + "-r.left);return Math.abs(v[" + r.i + "]-x)<=Math.min(...v.map(t=>Math.abs(t-x)))+1e-12})()");
      vrai(d, 'pas le point le plus proche');
    }
    vrai(await ev(o, ECR + ".nbDessins") === redessine, 'le graphique entier est redessiné pour le réticule');
    await photo(o, 's29-reticule');
    await outil(o, 'valeurs'); await pause(200);
    const i = await ev(o, UI + ".etat.vue.reticule");
    const ligne = await ev(o, "(()=>{const t=document.querySelector('.dialogue tr.lecture');return t&&t.textContent})()");
    vrai(ligne, 'ligne lue absente du tableau de valeurs (rang ' + i + ')');
    await photo(o, 's29-valeurs');
  });
  await scenario(30, 'abscisse pH : le réticule suit la courbe', async ouvrirO => {
    const o = await ouvrirO('solubilite_zn2_en_fonction_du_ph.doz');
    vrai(!(await ev(o, ECR + ".modele.abscisseV")), 'abscisse V');
    // le doigt est posé sur des points connus : le rang trouvé doit être ce point (ou un point confondu à l'écran)
    const r = await ev(o, "(()=>{const m=" + ECR + ".modele,g=" + ECR + ".geo,b=document.getElementById('graphe').getBoundingClientRect(),c=m.courbes[0],Y=c.cote==='d'?g.D:g.G;return [0.15,0.45,0.8].map(u=>{const i=Math.floor(u*(c.x.length-1));return {i,x:b.left+g.X(c.x[i]),y:b.top+Y(c.y[i])}})})()");
    for (const p of r) {
      await toucher(o, p.x, p.y, 400); await pause(100);
      const d = await ev(o, "(()=>{const m=" + ECR + ".modele,g=" + ECR + ".geo,b=document.getElementById('graphe').getBoundingClientRect(),j=" + UI + ".etat.vue.reticule;return Math.min(...m.courbes.map(c=>{const Y=c.cote==='d'?g.D:g.G;return c.y[j]===null?1e9:Math.hypot(b.left+g.X(c.x[j])-" + p.x + ",b.top+Y(c.y[j])-" + p.y + ")}))})()");
      vrai(d < 2, 'point ' + p.i + ' à ' + d + ' px');
    }
    // pH qui revient en arrière : abscisse artificielle non monotone
    await ev(o, "(()=>{const v=" + UI + ".etat.valeurs;const n=v.x.length;for(let i=0;i<n;i++)v.x[i]=i<n/2?2+8*i/(n/2):10-4*(i-n/2)/(n/2);" + UI + ".graphique.demander();})()"); await pause(150);
    const q = await ev(o, "(()=>{const m=" + ECR + ".modele,g=" + ECR + ".geo,b=document.getElementById('graphe').getBoundingClientRect(),c=m.courbes[0],Y=c.cote==='d'?g.D:g.G,i=Math.floor(0.75*c.x.length);return {i,x:b.left+g.X(c.x[i]),y:b.top+Y(c.y[i])}})()");
    if (q.y > 0) { await toucher(o, q.x, q.y, 400); await pause(100); const j = await ev(o, UI + ".etat.vue.reticule"); vrai(Math.abs(j - q.i) <= 3, 'branche de retour : rang ' + j + ' au lieu de ' + q.i); }
  });
  await scenario(31, 'pincement, double toucher, pas de réticule parasite', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    const a = await cadre(o, 0.45, 0.45), b = await cadre(o, 0.55, 0.55), a2 = await cadre(o, 0.3, 0.3), b2 = await cadre(o, 0.7, 0.7);
    await pincer(o, a, b, a2, b2);
    await doigts(o, 'touchEnd', [b2]); await pause(60);
    await doigts(o, 'touchMove', [{x: b2.x + 40, y: b2.y}]); await doigts(o, 'touchEnd', []); await pause(120);
    let r = await ev(o, "({z:" + UI + ".etat.vue.zoom,r:" + UI + ".etat.vue.reticule})");
    vrai(r.z && r.r === null, JSON.stringify(r)); pres(r.z.x1 - r.z.x0, 0.25, 0.03, 'largeur vue');
    await photo(o, 's31-zoom');
    const p = await cadre(o, 0.5, 0.5); await toucher(o, p.x, p.y, 40); await pause(80); await toucher(o, p.x, p.y, 40); await pause(150);
    vrai(await ev(o, UI + ".etat.vue.zoom===null"), 'double toucher sans effet');
    await pincer(o, await cadre(o, 0.4, 0.5), await cadre(o, 0.6, 0.5), await cadre(o, 0.2, 0.5), await cadre(o, 0.8, 0.5)); await doigts(o, 'touchEnd', []); await pause(100);
    r = await ev(o, UI + ".etat.vue.zoom"); vrai(r && r.y0 === 0 && r.y1 === 1 && r.x1 - r.x0 < 0.5, 'pince horizontale : ' + JSON.stringify(r));
  });
  await scenario(32, 'le panneau défile hors du graphique, jamais depuis lui', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz', 360, 640);
    const c = await cadre(o, 0.5, 0.8), d = await cadre(o, 0.5, 0.1), defil = "[document.scrollingElement.scrollTop,document.getElementById('panneau').scrollTop,document.querySelector('.g-cote').scrollTop,window.scrollY]";
    await glisser(o, c, d); await pause(200);
    vrai((await ev(o, defil)).every(v => v === 0), 'le graphique fait défiler');
    const z = await ev(o, "(()=>{const r=document.querySelector('.g-cote').getBoundingClientRect();return {x:r.left+r.width-30,y:r.bottom-15,h:r.height}})()");
    await glisser(o, z, {x: z.x, y: z.y - Math.min(150, z.h - 30)}, 12); await pause(400);
    const s = await ev(o, defil); vrai(s[2] > 0 && s[0] === 0 && s[3] === 0, 'colonne : ' + s);
    // aucun parent ne reçoit le geste : touch-action
    vrai(await ev(o, "getComputedStyle(document.getElementById('graphe')).touchAction") === 'none', 'touch-action');
  });
  await scenario(33, 'légende dans les quatre coins', async ouvrirO => {
    const o = await ouvrirO('melange_chlorure_iodure_bromure_par_ion_argent.doz');
    await ev(o, UI + ".modifier('presentation',s=>{s.presentation.legende=true;s.presentation.legendeAPart=false})"); await pause(200);
    const L = ECR + ".geo.legende";
    for (const [u, v] of [[-0.3, -0.3], [1.3, -0.3], [1.3, 1.3], [-0.3, 1.3]]) {
      const a = await ev(o, "(()=>{const r=document.getElementById('graphe').getBoundingClientRect(),l=" + L + ";return {x:r.left+l.x+l.l/2,y:r.top+l.y+l.h/2}})()"), b = await cadre(o, u, v);
      await glisser(o, a, {x: Math.max(1, b.x), y: Math.max(1, b.y)}, 14);
      const r = await ev(o, "(()=>{const l=" + L + ",c=" + ECR + ".geo.cadre;return {dedans:l.x>=c.x-0.5&&l.y>=c.y-0.5&&l.x+l.l<=c.x+c.l+0.5&&l.y+l.h<=c.y+c.h+0.5,u:(l.x-c.x)/(c.l-l.l),v:(l.y-c.y)/(c.h-l.h)}})()");
      vrai(r.dedans && Math.abs(r.u - (u > 0 ? 1 : 0)) < 0.02 && Math.abs(r.v - (v > 0 ? 1 : 0)) < 0.02, JSON.stringify(r));
    }
    await photo(o, 's33-legende');
  });
  await scenario(34, 'indicateur : bande déplacée, teinte cohérente', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    await outil(o, 'indicateur');
    const nom = await ev(o, "(()=>{const s=document.querySelector('.g-panneau select');const x=[...s.options].filter(x=>/ph[ée]nolphtal/i.test(x.textContent))[0]||s.options[1];s.value=x.value;s.dispatchEvent(new Event('change',{bubbles:true}));return x.textContent})()"); await pause(200);
    const B = "(()=>{const r=document.getElementById('graphe').getBoundingClientRect(),b=" + ECR + ".geo.indicateur;return b&&{x:r.left+b.x+b.l/2,y:r.top+b.y+b.h/2,l:b.l,h:b.h,mode:b.mode}})()";
    const b = await ev(o, B); vrai(b, 'pas de bande');
    await glisser(o, b, {x: b.x - 180, y: b.y}); const b2 = await ev(o, B); vrai(Math.abs(b.x - 180 - b2.x) < 12, 'bande : ' + b.x + ' → ' + b2.x);
    await photo(o, 's34-indicateur');
    const zones = await ev(o, UI + ".moteur.indicateurs().filter(q=>q.nom===" + UI + ".etat.vue.indicateur.nom)[0].zones");
    const mots = [];
    for (const u of [0.1, 0.9]) {
      const p = await cadre(o, u, 0.95); await toucher(o, p.x, p.y, 400); await pause(120);
      const r = await ev(o, "(()=>{const i=" + UI + ".etat.vue.reticule,n=" + UI + ".etat.vue.indicateur.nom,pH=" + UI + ".courbes.pH()[i];return {pH,mot:" + UI + ".moteur.etatIndicateur(n,pH),t:document.getElementById('g-lecture').textContent}})()");
      vrai(r.mot && r.t.includes(r.mot), JSON.stringify(r)); mots.push('pH ' + r.pH.toFixed(1) + ' : ' + r.mot);
    }
    vrai(mots[0].split(': ')[1] !== mots[1].split(': ')[1], 'même teinte : ' + mots);
    // bande horizontale selon le volume
    await ev(o, "(()=>{const r=[...document.querySelectorAll('.g-panneau input[type=radio]')];if(r[1]){r[1].click()}})()"); await pause(200); await photo(o, 's34-volume');
    return nom + ' ; ' + mots.join(' ; ') + (zones ? '' : ' (zones absentes)');
  });
  await scenario(35, 'valeurs nulles : ligne coupée, NC, jamais 0', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    await ev(o, UI + ".modifier('trace',s=>{s.trace.ordonnees[0].expression='ln(V-5)';s.trace.ordonnees[0].legende='ln(V-5)';})"); await pause(250);
    const r = await ev(o, "(()=>{const v=" + UI + ".courbes.valeurs(),y=v.ordonnees[0];const csv=" + UI + ".exporter.texteCsvCourbes();return {n:y.filter(q=>q===null).length,x:v.x.filter((q,i)=>y[i]===null),csv:csv.split('\\r\\n').slice(0,5),min:" + ECR + ".modele.g.brut.min}})()");
    vrai(r.n > 0 && r.x.every(v => v <= 5), JSON.stringify(r)); vrai(r.csv[2].includes('NC'), 'CSV : ' + r.csv[2]);
    await ev(o, UI + ".graphique.placerReticule(2)"); await pause(120);
    vrai(await ev(o, "document.getElementById('g-lecture').textContent.includes('NC')"), 'lecture sans NC');
    await ev(o, UI + ".graphique.ouvrirValeurs()"); await pause(200);
    vrai(await ev(o, "document.querySelector('.dialogue table').textContent.includes('NC')"), 'tableau sans NC');
    await photo(o, 's35-nc');
    return r.n + ' points non calculables';
  });
  await scenario(36, 'courbe constante tracée et annoncée', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    await ev(o, UI + ".modifier('trace',s=>{s.trace.ordonnees=[Object.assign({},s.trace.ordonnees[0],{expression:'7',legende:'7'})];})"); await pause(250);
    const r = await ev(o, "(()=>{const m=" + ECR + ".modele,g=" + ECR + ".geo;return {c:m.g.constante,y:g.G(7),cy:g.cadre.y,h:g.cadre.h,svg:" + UI + ".exporter.texteSvg().includes('valeur constante')}})()");
    vrai(r.c && r.y > r.cy && r.y < r.cy + r.h && r.svg, JSON.stringify(r)); await photo(o, 's36-constante');
  });
  await scenario(37, 'gamma avec I3[-] sans conductivité', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    await ev(o, "(()=>{const s=" + UI + ".copier(" + UI + ".etat.simulation);s.becher.especes.push({id:'I3[-]',concentration:0.001});s.trace.ordonnees=s.trace.ordonnees.filter(c=>c.expression!=='gamma');s.reactions=[];" + UI + ".remplacer(s,{});return " + UI + ".etapes.aller('courbes',{silencieux:true})})()"); await pause(500);
    vrai(await ev(o, UI + ".etat.etape==='courbes'"), 'étape ' + await ev(o, UI + ".etat.etape+' '+document.body.innerText.slice(-300)"));
    const n0 = await ev(o, UI + ".etat.simulation.trace.ordonnees.length");
    await appuyer(o, bouton('Conductivité')); await pause(400);
    vrai(await ev(o, UI + ".boiteOuverte()&&document.querySelector('.dialogue').textContent.includes('I3−')"), 'pas de boîte'); await photo(o, 's37-conductivite');
    await appuyer(o, bouton('Annuler')); await pause(300);
    vrai(!(await ev(o, "!!" + UI + ".boiteOuverte()")) && await ev(o, UI + ".etat.simulation.trace.ordonnees.length") === n0, 'courbe gardée ou boîte en boucle');
    await appuyer(o, bouton('Conductivité')); await pause(400);
    await ecrire(o, "document.querySelector('.dialogue input[type=text]')", '41'); await appuyer(o, "[...document.querySelectorAll('.dialogue .principal')].pop()"); await pause(400);
    const r = await ev(o, "(()=>{const v=" + UI + ".courbes.valeurs(),k=v.ordonnees.length-1;return {n:" + UI + ".etat.simulation.trace.ordonnees.length,y:v.ordonnees[k]&&v.ordonnees[k][0],e:v.erreursCourbes}})()");
    vrai(r.n === n0 + 1 && r.y > 0, JSON.stringify(r));
  });
  await scenario(38, 'expression refusée, expression acceptée', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz', 1024, 768, '&etape=courbes'); await jusqua(o, "document.querySelector('.g-courbes .g-carte')");
    await photo(o, 's38-courbes');
    await appuyer(o, "document.getElementById('g-autre')");
    const val = "[...document.querySelectorAll('.dialogue .principal')].pop().disabled";
    await ecrire(o, "document.querySelector('.g-expression')", 'pH+'); await pause(400); vrai(await ev(o, val), 'Valider actif pour « pH+ »'); await photo(o, 's38-faux');
    await ecrire(o, "document.querySelector('.g-expression')", '-log10([H[+]])'); await pause(400); vrai(!(await ev(o, val)), 'Valider inactif');
    await photo(o, 's38-juste');
    await appuyer(o, "[...document.querySelectorAll('.dialogue .principal')].pop()"); await pause(300);
    const r = await ev(o, "(()=>{const v=" + UI + ".courbes.valeurs(),k=v.ordonnees.length-1;return [k,v.ordonnees[k][0]]})()"); vrai(r[0] === 2, 'courbe absente'); pres(r[1], 2, 0.01, '−log[H+]');
  });
  await scenario(39, 'solide décoché : courbe inutilisable, les autres intactes', async ouvrirO => {
    const o = await ouvrirO('melange_chlorure_iodure_par_ion_argent.doz');
    const avant = await ev(o, UI + ".etat.simulation.trace.ordonnees.map(c=>JSON.stringify(c))");
    const solide = await ev(o, "(()=>{const s=" + UI + ".etat.simulation,p=" + UI + ".etat.especes.precipites.map(e=>e.id);const q=p.filter(id=>s.trace.ordonnees.some(c=>c.expression.replace(/\\s/g,'').includes(id.replace(/\\s/g,''))));return q[0]||null})()");
    const id = solide || await ev(o, UI + ".etat.especes.precipites[0].id");
    if (!solide) await ev(o, UI + ".modifier('trace',s=>{s.trace.ordonnees.push(Object.assign({},s.trace.ordonnees[0],{expression:'[" + id + "]',legende:'solide'}))})");
    const ref = solide ? avant : await ev(o, UI + ".etat.simulation.trace.ordonnees.map(c=>JSON.stringify(c))");
    await ev(o, "(async()=>{" + UI + ".modifier('validation',s=>{s.validation[" + JSON.stringify(id) + "]=false});return await " + UI + ".etapes.aller('courbes',{silencieux:true})})()"); await pause(400);
    const r = await ev(o, "({c:[...document.querySelectorAll('.g-carte')].map(e=>e.classList.contains('inutilisable')),o:" + UI + ".etat.simulation.trace.ordonnees.map(c=>JSON.stringify(c))})");
    vrai(JSON.stringify(r.o) === JSON.stringify(ref), 'réglages changés'); vrai(r.c.includes(true) && r.c.includes(false), 'cartes : ' + r.c); await photo(o, 's39-cartes');
    await ev(o, UI + ".etapes.aller('graphique',{silencieux:true})"); await pause(400); await photo(o, 's39-graphique');
    return id + ' ; cartes inutilisables : ' + r.c.filter(Boolean).length + ' sur ' + r.c.length;
  });
  await scenario(40, 'faisceau sur OH[-] dans la burette', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    await ev(o, UI + ".modifier('trace',s=>{s.trace.ordonnees=s.trace.ordonnees.filter(c=>c.expression==='pH')})"); await pause(200);
    const depart = await ev(o, "JSON.stringify(" + UI + ".etat.simulation)"), dessin = await ev(o, "document.getElementById('graphe').toDataURL()");
    await outil(o, 'faisceau');
    await ev(o, "(()=>{const s=document.querySelector('.dialogue select'),x=[...s.options].filter(x=>x.textContent.includes('OH[-]')&&/burette/i.test(x.textContent))[0];s.value=x.value;s.dispatchEvent(new Event('change',{bubbles:true}))})()"); await pause(150);
    await ecrire(o, champ('Première valeur'), '0,03'); await ecrire(o, champ('Pas'), '0,01'); await pause(150); await photo(o, 's40-dialogue');
    vrai(await ev(o, "document.querySelector('.dialogue').textContent.includes('Ajuster aussi')"), 'pas de proposition d’ajuster Na[+]');
    await appuyer(o, bouton('Tracer le faisceau')); await jusqua(o, UI + ".etat.comparaisons.faisceau&&!" + UI + ".calcul.enCours()"); await pause(300);
    const s = await ev(o, UI + ".etat.comparaisons.faisceau.series.map(s=>{let m=0,v=0;for(let i=1;i<s.x.length;i++){const p=(s.ordonnees[0][i]-s.ordonnees[0][i-1])/(s.x[i]-s.x[i-1]);if(p>m){m=p;v=(s.x[i]+s.x[i-1])/2}}return v})");
    [50 * 0.01 / 0.03, 12.5, 10].forEach((v, i) => pres(s[i], v, 0.1, 'saut ' + (i + 1)));
    const na = await ev(o, UI + ".etat.comparaisons.faisceau.series.map(s=>s.simulation.burette.especes.map(e=>e.id+' '+e.concentration).join(', '))");
    await photo(o, 's40-faisceau');
    vrai(await ev(o, "JSON.stringify(" + UI + ".etat.simulation)") === depart, 'la simulation a changé');
    await outil(o, 'faisceau'); await appuyer(o, "document.getElementById('g-retirer-faisceau')"); await pause(300);
    vrai(await ev(o, "document.getElementById('graphe').toDataURL()") === dessin, 'la courbe de départ n’est pas rendue à l’identique');
    return 'sauts à ' + s.map(v => v.toFixed(2)).join(', ') + ' mL ; ' + na[0];
  });
  await scenario(41, 'superposition : préfixe A1, refus si abscisses différentes', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    const autre = n => ev(o, "(async()=>{await " + UI + ".fichiers.ouvrirExemple('" + n + "');})()");
    await autre('H3PO4_par_soude.doz'); await pause(400);
    await outil(o, 'superposer'); await photo(o, 's41-dialogue'); await appuyer(o, "document.querySelector('.dialogue .case')"); await appuyer(o, "[...document.querySelectorAll('.dialogue .principal')].pop()"); await pause(300);
    const r = await ev(o, "(()=>{const m=" + ECR + ".modele,s=m.courbes.filter(c=>c.genre==='superposee');return {n:s.length,l:s.map(c=>c.legende),x:m.x.max,t:document.querySelector('.g-legende').textContent}})()");
    vrai(r.n === 2 && /A1\s:\s/.test(r.t), JSON.stringify(r)); await photo(o, 's41-superposition');
    const couvre = await ev(o, "(()=>{const m=" + ECR + ".modele;return m.courbes.every(c=>{const a=c.cote==='d'?m.d:m.g;return c.y.every(v=>v===null||(v>=a.min-1e-9&&v<=a.max+1e-9))&&c.x.every(v=>v===null||(v>=m.x.min-1e-9&&v<=m.x.max+1e-9))})})()"); vrai(couvre, 'échelles non réunies');
    await autre('solubilite_zn2_en_fonction_du_ph.doz'); await pause(400);
    vrai(await ev(o, UI + ".etat.comparaisons.superposees.length===0"), 'superposition gardée après ouverture');
    await outil(o, 'superposer'); await appuyer(o, "document.querySelector('.dialogue .case')");
    const t = await ev(o, zoneErreur); vrai(/même abscisse/.test(t), 'refus : ' + t); await photo(o, 's41-refus');
    return t;
  });
  await scenario(42, 'fichier expérimental : deux formats, ligne fautive', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    const lus = [];
    for (const [nom, t] of [['a.csv', 'V;pH\r\n0;2,00\r\n5;2,35\r\n9,5;3,4\r\n10,5;10,6\r\n20;11,8\r\n'], ['b.txt', 'V pH\n0 2.00\n5 2.35\n9.5 3.4\n10.5 10.6\n20 11.8\n']]) {
      await ev(o, UI + ".comparaisons.dialogueFichier(" + JSON.stringify(t) + ",'" + nom + "')"); await pause(200);
      if (nom === 'a.csv') await photo(o, 's42-fichier');
      await appuyer(o, bouton('Suivant')); await pause(300); if (nom === 'a.csv') await photo(o, 's42-colonnes');
      await appuyer(o, bouton('Tracer')); await pause(300);
      lus.push(await ev(o, "(()=>{const e=" + UI + ".etat.comparaisons.experience;return JSON.stringify([e.x,e.colonnes.map(c=>[c.nom,c.y])])})()"));
    }
    vrai(lus[0] === lus[1] && JSON.parse(lus[0])[0].length === 5 && JSON.parse(lus[0])[1][0][1][2] === 3.4, lus.join(' / ')); await photo(o, 's42-mesures');
    vrai(await ev(o, "document.querySelector('.g-legende').textContent.includes('mesures')"), 'légende');
    await ev(o, UI + ".comparaisons.dialogueFichier('V;pH\\n0;2\\n5;abc\\n10;7\\n','c.csv')"); await pause(200);
    const t = await ev(o, "document.querySelector('.dialogue').textContent"); vrai(/[Ll]igne 3/.test(t), 'numéro de ligne : ' + t.slice(0, 400)); await photo(o, 's42-faute');
    return (t.match(/[^.:]*[Ll]igne 3[^.]*\./) || [''])[0];
  });
  await scenario(43, 'point particulier à 10 mL', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    const r = await ev(o, "(()=>{const u=" + UI + ",s=u.etat.simulation,p=u.etat.resultat.points;let pire=0,n=0;[0,Math.floor(p.length/3),p.length-1].concat(p.map((q,i)=>i).filter(i=>Math.abs(p[i].V*1000-10)<0.02)).forEach(i=>{const c=u.moteur.calculerPoint(s,p[i].V*1000);const q=c.point||c;const a=[...p[i].molesSolutes,...p[i].molesPrecipites],b=[...q.molesSolutes,...q.molesPrecipites];n+=a.length;a.forEach((v,k)=>{const e=Math.abs(v-b[k])/Math.max(Math.abs(v),1e-30);if(v>1e-14&&e>pire)pire=e})});return {pire,n,cles:Object.keys(p[0])}})()");
    vrai(r.n > 0, 'aucune valeur comparée : ' + r.cles); vrai(r.pire < 1e-6, 'écart relatif ' + r.pire);
    await outil(o, 'point'); await ecrire(o, "document.querySelector('.g-panneau input[type=text]')", '10'); await pause(600); await photo(o, 's43-point');
    return 'écart relatif le plus grand ' + r.pire.toExponential(1) + ' ; ' + await ev(o, "JSON.stringify(" + UI + ".etat.vue.point&&" + UI + ".etat.vue.point.y)");
  });
  await scenario(44, 'film : pause, reprise, glissière, Quitter à chaque étape', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    const fini = "JSON.stringify(" + UI + ".etat.simulation)", ref = await ev(o, fini), dessin = await ev(o, "document.getElementById('graphe').toDataURL()"), n = await ev(o, UI + ".etat.resultat.points.length");
    await ev(o, UI + ".reglerPreference('pauseFilm',200)");
    const vues = [];
    for (let k = 0; k < 7; k++) {
      await outil(o, 'film'); await jusqua(o, UI + ".film.enCours()");
      if (k < 6) { await jusqua(o, "(()=>{const f=" + UI + ".film.etat();return f&&f.rang>=" + k + "})()"); await ev(o, "document.getElementById('film-pause').click()"); }
      else await jusqua(o, "(()=>{const f=" + UI + ".film.etat();return f&&f.temps===2&&f.t>0.05})()");
      if (k === 2 || k === 6) await photo(o, 's44-film-' + k);
      vues.push(await ev(o, UI + ".etat.etape"));
      await ev(o, "document.getElementById('film-quitter').click()"); await jusqua(o, "!" + UI + ".film.enCours()&&" + UI + ".etat.etape==='graphique'"); await pause(250);
      vrai(await ev(o, fini) === ref && await ev(o, UI + ".graphique.ecran.progres===null&&" + UI + ".etat.resultat.points.length===" + n), 'état changé après Quitter à l’étape ' + k);
      vrai(await ev(o, "document.getElementById('graphe').toDataURL()") === dessin, 'dessin différent après Quitter ' + k);
      vrai(!(await ev(o, "document.getElementById('panneau').hasAttribute('inert')||document.getElementById('app').style.bottom")), 'app encore bridée');
    }
    // pause et reprise pendant la courbe, glissière, fin
    await outil(o, 'film'); await jusqua(o, "(()=>{const f=" + UI + ".film.etat();return f&&f.temps===2&&f.t>0.1})()");
    await appuyer(o, "document.getElementById('film-pause')"); const a = await ev(o, UI + ".film.etat().t"); await pause(300); vrai(await ev(o, UI + ".film.etat().t") === a, 'la pause n’arrête pas');
    await ev(o, "(()=>{const g=document.querySelector('.g-film input[type=range]');g.value=500;g.dispatchEvent(new Event('input',{bubbles:true}))})()"); await pause(200);
    const p = await ev(o, "(()=>{const v=" + UI + ".graphique.ecran.progres;return " + UI + ".courbes.valeurs().x[v]})()"); pres(p, 10, 0.2, 'glissière au milieu'); await photo(o, 's44-glissiere');
    await appuyer(o, "document.getElementById('film-pause')"); await pause(400); vrai(await ev(o, UI + ".film.etat().t>0.5"), 'pas de reprise');
    await jusqua(o, UI + ".film.etat().fini", 150); vrai(await ev(o, UI + ".graphique.ecran.progres===" + UI + ".etat.resultat.points.length-1"), 'film fini avant le dernier point');
    await ev(o, "document.getElementById('film-quitter').click()"); await jusqua(o, "!" + UI + ".film.enCours()"); await pause(250); vrai(await ev(o, fini) === ref, 'état final');
    return vues.join(', ');
  });
  await scenario(45, 'PNG et SVG : mêmes courbes, XML valide, rien d’extérieur', async ouvrirO => {
    let pire = 0;
    for (const x of ['acide_fort_par_soude.doz', 'melange_chlorure_iodure_bromure_par_ion_argent.doz', 'H3PO4_par_soude_derivee_pH.doz', 'solubilite_zn2_en_fonction_du_ph.doz']) {
      const o = await ouvrirO(x), i = x.slice(0, 12);
      const r = await ev(o, "(async()=>{const o={largeur:1600,hauteur:1000},E=" + UI + ".exporter,t=E.texteSvg(o),d=new DOMParser().parseFromString(t,'image/svg+xml');const err=d.querySelector('parsererror');const u=URL.createObjectURL(new Blob([t],{type:'image/svg+xml'})),im=new Image();await new Promise((a,b)=>{im.onload=a;im.onerror=()=>b(new Error('SVG illisible'));im.src=u});const c=document.createElement('canvas');c.width=1600;c.height=1000;const g=c.getContext('2d');g.drawImage(im,0,0,1600,1000);const k=E.canevas(o),A=g.getImageData(0,0,1600,1000).data,B=k.getContext('2d').getImageData(0,0,1600,1000).data;let n=0,encre=0;const ec=(U,p,W,q)=>Math.abs(U[p]-W[q])+Math.abs(U[p+1]-W[q+1])+Math.abs(U[p+2]-W[q+2]);const seul=(U,W,p)=>{for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const q=p+4*(dx+1600*dy);if(q>=0&&q<W.length&&ec(U,p,W,q)<=240)return false}return true};for(let p=0;p<A.length;p+=4){if(ec(A,p,B,p)>240&&(seul(A,B,p)||seul(B,A,p)))n++;if(B[p]+B[p+1]+B[p+2]<600)encre++;}return {err:err&&err.textContent,n,encre,t,png:k.toDataURL(),ref:/(href|src)\\s*=\\s*[\"'](?!#)/.test(t)||/url\\((?!#)/.test(t)||/@import/.test(t),legendes:" + ECR + ".modele.courbes.every(q=>d.documentElement.textContent.includes(q.nom))}})()");
      vrai(!r.err, 'XML : ' + r.err); vrai(!r.ref, 'référence extérieure'); vrai(r.legendes, 'numéro absent');
      if (CAPTURES) { writeFileSync(path.join(CAPTURES, 's45-' + i + '.svg'), r.t); writeFileSync(path.join(CAPTURES, 's45-' + i + '.png'), Buffer.from(r.png.split(',')[1], 'base64')); }
      pire = Math.max(pire, r.n / r.encre); if (process.env.DETAIL) console.log('         ' + x + ' : ' + r.n + ' sur ' + r.encre); vrai(r.n / r.encre < 0.005, x + ' : ' + r.n + ' points différents sur ' + r.encre + ' encrés');
    }
    return 'écart le plus grand, à un pixel de décalage près : ' + (100 * pire).toFixed(3) + ' % des points encrés';
  });
  await scenario(46, 'CSV : point-virgule, virgule, marque d’ordre, guillemets', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    const [a, b] = await ev(o, "[" + UI + ".exporter.texteCsvResultats()," + UI + ".exporter.texteCsvCourbes()]");
    for (const t of [a, b]) {
      const l = t.split('\r\n').filter(Boolean), n = l[0].split(';').length;
      vrai(l.length > 50 && l.every(x => x.split(';').length === n), 'colonnes inégales');
      vrai(l.slice(2).every(x => x.split(';').every(c => c === 'NC' || /^-?\d+(,\d+)?(E[-+]?\d+)?$/i.test(c))), 'nombre illisible : ' + l[1]);
    }
    if (CAPTURES) { writeFileSync(path.join(CAPTURES, 's46-resultats.csv'), a); writeFileSync(path.join(CAPTURES, 's46-courbes.csv'), b); }
    const octets = await ev(o, "(async()=>{" + UI + ".exporter.csvCourbes();const c=__t[__t.length-1].c;return Array.from(new Uint8Array(await c.arrayBuffer())).slice(0,3)})()");
    vrai(octets.join() === '239,187,191', 'marque d’ordre : ' + octets);
    await outil(o, 'exporter'); await photo(o, 's46-export');
    await ev(o, "document.getElementById('g-rw3')&&document.getElementById('g-rw3').click()"); await pause(200);
    const t = await ev(o, "__t.map(x=>x.nom+' '+(x.c.length||x.c.byteLength||x.c.size))");
    return b.split('\r\n').slice(0, 2).join(' | ') + ' ; ' + t.join(', ');
  });

  // ------------------------------------------------------------------ affichage : écrans du lot B
  const ETAPES = ['resultats', 'courbes', 'graphique'];
  await scenario(47, 'cinq tailles : aucun débordement', async ouvrirO => {
    for (const [w, h] of TAILLES) {
      const o = await ouvrirO('melange_chlorure_iodure_bromure_par_ion_argent.doz', w, h);
      for (const e of ETAPES) {
        await ev(o, UI + ".etapes.aller('" + e + "',{silencieux:true})"); await pause(250); await photo(o, 's47-' + w + '-' + e);
        const r = await ev(o, "(()=>{const s=document.scrollingElement,p=document.getElementById('panneau'),dehors=[...document.querySelectorAll('#etape-" + e + " *, #pied *')].filter(x=>{if(!x.offsetParent||x.closest('.g-defile,.lu'))return false;const r=x.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left<-1)}).map(x=>x.className||x.tagName);return {s:s.scrollWidth>innerWidth||s.scrollHeight>innerHeight,p:p.scrollWidth>p.clientWidth,dehors:dehors.slice(0,4),b:[...document.querySelectorAll('#pied .principal, #etapes-compactes, #etapes [aria-selected=true]')].some(b=>b.offsetParent&&b.getBoundingClientRect().bottom<=innerHeight)}})()");
        vrai(!r.s && !r.p && !r.dehors.length && r.b, w + '×' + h + ' ' + e + ' : ' + JSON.stringify(r));
      }
    }
  });
  await scenario(48, 'cinq tailles : cibles d’au moins 44 px', async ouvrirO => {
    const petites = [];
    for (const [w, h] of TAILLES) {
      const o = await ouvrirO('acide_fort_par_soude.doz', w, h);
      const mesurer = async ou => (await ev(o, "[...document.querySelectorAll('button,select,input,summary,a[href],.case,textarea')].filter(x=>x.offsetParent&&!x.closest('[hidden]')&&!(x.tagName==='INPUT'&&/radio|checkbox/.test(x.type))).map(x=>[x,x.getBoundingClientRect()]).filter(([x,r])=>r.width>0&&(r.width<43.5||r.height<43.5)).map(([x,r])=>(x.id||x.className||x.tagName)+' '+Math.round(r.width)+'×'+Math.round(r.height))")).forEach(t => petites.push(w + ' ' + ou + ' ' + t));
      for (const e of ETAPES) { await ev(o, UI + ".etapes.aller('" + e + "',{silencieux:true})"); await pause(200); await mesurer(e); }
      // les outils au doigt : colonne, ou bouton « Outils » sur petit écran
      if (await ev(o, "!!document.getElementById('g-menu-outils').offsetParent")) { await appuyer(o, "document.getElementById('g-menu-outils')"); await mesurer('menu'); await photo(o, 's48-' + w + '-menu'); await touche(o, 'Escape', 'Escape', 27); await pause(150); }
      await outil(o, 'legende'); vrai(await ev(o, "!!document.querySelector('.g-panneau').offsetParent"), w + ' : outil Légende pas ouvert'); await mesurer('legende'); await ev(o, UI + '.graphique.fermerPanneau()');
      for (const [n, f] of [['echelles', 'courbes.dialogueEchelles()'], ['presentation', 'courbes.dialoguePresentation()'], ['fiche', 'courbes.fiche(0)'], ['point', 'graphique.ouvrirPoint()'], ['valeurs', 'graphique.ouvrirValeurs()'], ['exporter', 'exporter.ouvrir()']]) {
        await ev(o, "(()=>{" + UI + "." + f + "})()"); await pause(200); await mesurer(n); await photo(o, 's48-' + w + '-' + n);
        const large = await ev(o, "(()=>{const c=document.querySelector('.dialogue .corps');return c?c.scrollWidth-c.clientWidth:0})()"); if (large > 1) petites.push(w + ' ' + n + ' déborde de ' + large + ' px');
        await touche(o, 'Escape', 'Escape', 27); await pause(150);
        if (await ev(o, "!!document.querySelector('.g-panneau:not([hidden])')")) await ev(o, UI + ".graphique.fermerPanneau()");
      }
    }
    vrai(!petites.length, [...new Set(petites)].join(' ; '));
  });
  await scenario(49, 'rotation : zoom, réticule et saisie gardés', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz', 768, 1024);
    await ev(o, "(()=>{" + UI + ".graphique.fixerZoom({x0:0.4,x1:0.6,y0:0,y1:1});" + UI + ".graphique.placerReticule(40)})()"); await pause(150);
    const a = await ev(o, "JSON.stringify([" + UI + ".etat.vue.zoom," + UI + ".etat.vue.reticule," + UI + ".etat.etape])");
    await redimensionner(o, 1024, 768, {tactile: true}); await pause(400);
    vrai(await ev(o, "JSON.stringify([" + UI + ".etat.vue.zoom," + UI + ".etat.vue.reticule," + UI + ".etat.etape])") === a, 'vue perdue');
    vrai(await ev(o, "(()=>{const c=document.getElementById('graphe').getBoundingClientRect(),z=document.querySelector('.g-zone').getBoundingClientRect();return Math.abs(c.width-z.width)<1.5&&Math.abs(c.height-z.height)<1.5})()"), 'dessin pas à la taille'); await photo(o, 's49-rotation');
    await ev(o, UI + ".courbes.fiche(null,'')"); await pause(150); await ecrire(o, "document.querySelector('.g-expression')", 'V*2'); await redimensionner(o, 768, 1024, {tactile: true}); await pause(300);
    vrai(await ev(o, "document.querySelector('.g-expression').value") === 'V*2', 'saisie perdue');
  });
  await scenario(50, 'graphique au clavier', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    await ev(o, "document.getElementById('graphe').focus()");
    await touche(o, 'ArrowRight', 'ArrowRight', 39); await touche(o, 'ArrowRight', 'ArrowRight', 39); await touche(o, 'ArrowRight', 'ArrowRight', 39, 8); await pause(100);
    vrai(await ev(o, UI + ".etat.vue.reticule") === 11, 'rang ' + await ev(o, UI + ".etat.vue.reticule"));
    await touche(o, '+', 'Equal', 187, 0, '+'); await pause(100); vrai(await ev(o, "!!" + UI + ".etat.vue.zoom"), 'zoom'); await touche(o, '0', 'Digit0', 48, 0, '0'); await pause(100); vrai(await ev(o, UI + ".etat.vue.zoom===null"), 'tout voir');
    await touche(o, 'End', 'End', 35); await pause(80); vrai(await ev(o, UI + ".etat.vue.reticule===" + UI + ".etat.resultat.points.length-1"), 'fin'); await touche(o, 'Escape', 'Escape', 27); await pause(80); vrai(await ev(o, UI + ".etat.vue.reticule===null"), 'Échap');
    // tout est atteignable à la tabulation, et le focus se voit
    const vus = [];
    for (let i = 0; i < 40; i++) { await touche(o, 'Tab', 'Tab', 9); const r = await ev(o, "(()=>{const e=document.activeElement,s=getComputedStyle(e);return {n:e.getAttribute('data-outil')||e.id||e.tagName,c:e===document.body||s.outlineStyle!=='none'}})()"); vrai(r.c, 'focus invisible sur ' + r.n); vus.push(r.n); }
    ['g-avant', 'g-plus', 'echelles', 'film', 'faisceau', 'experience'].forEach(n => vrai(vus.includes(n), n + ' hors de portée du clavier (' + vus.join(' ') + ')'));
  });
  await scenario(51, 'niveaux de gris : courbes numérotées', async ouvrirO => {
    const o = await ouvrirO('melange_chlorure_iodure_bromure_par_ion_argent.doz');
    await ev(o, "document.documentElement.style.filter='grayscale(1)'"); await photo(o, 's51-gris');
    const r = await ev(o, "(()=>{const m=" + ECR + ".modele,t=" + UI + ".exporter.texteSvg();return m.courbes.map(c=>(t.match(new RegExp('>'+c.nom+'</text>','g'))||[]).length)})()");
    vrai(r.every(n => n >= 1), 'numéros écrits : ' + r); return r.length + ' courbes';
  });
  await scenario(52, 'mouvement réduit : le film n’avance pas seul', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    await o.c.send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-motion', value: 'reduce'}]}, o.s);
    await ev(o, UI + ".reglerPreference('pauseFilm',200)"); await outil(o, 'film'); await jusqua(o, UI + ".film.enCours()"); await pause(900);
    vrai(await ev(o, UI + ".film.etat().rang===0&&" + UI + ".etat.etape==='becher'"), 'le film avance seul'); await photo(o, 's52-calme');
    for (let i = 0; i < 6; i++) { await appuyer(o, "document.getElementById('film-suivante')"); await pause(250); }
    await jusqua(o, UI + ".film.etat().temps===2"); const t = await ev(o, UI + ".film.etat().t"); await pause(500); vrai(await ev(o, UI + ".film.etat().t") === t, 'la courbe avance seule');
    await ev(o, "document.getElementById('film-quitter').click()"); await pause(300);
  });
  // ------------------------------------------------------------------ relecture indépendante du 27/12/2026
  await scenario(54, 'relecture 1 : « Annuler » périmé sans effet', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz', 1024, 768, '&etape=courbes'); await jusqua(o, "document.querySelector('.g-courbes .g-carte')");
    await ev(o, "(()=>{const m=" + UI + ".message;" + UI + ".message=(t,p)=>{if(p&&p.action)window.__annuler=p.action.fn;return m(t,p)}})()");
    const n = UI + ".etat.simulation.trace.ordonnees.map(c=>c.expression).join()", avant = await ev(o, n), supprimer = "document.querySelectorAll('.g-carte')[1].querySelectorAll('button')[1]";
    await appuyer(o, supprimer); vrai(await ev(o, n) === 'pH', 'pas supprimée');
    await ev(o, '__annuler()'); vrai(await ev(o, n) === avant, 'Annuler ne rend pas la courbe'); await pause(150);
    await appuyer(o, supprimer);
    await ev(o, UI + ".fichiers.ouvrirExemple('H3PO4_par_soude.doz')"); await pause(300);
    const neuf = await ev(o, n); await ev(o, '__annuler()'); await pause(100);
    vrai(await ev(o, n) === neuf && !neuf.includes('gamma'), 'courbe ajoutée au nouveau dosage : ' + await ev(o, n));
  });
  await scenario(55, 'relecture 2 : recharger ou changer de dosage pendant le film', async ouvrirO => {
    const o = await ouvrirO('acide_fort_par_soude.doz');
    await ev(o, UI + ".reglerPreference('pauseFilm',200);" + UI + ".modifier('trace',s=>{s.trace.ordonnees[0].epaisseur=2})"); await pause(200);
    const milieu = "(()=>{const f=" + UI + ".film.etat();return f&&f.temps===2&&f.t>0.2&&" + ECR + ".progres>0})()";
    await outil(o, 'film'); await jusqua(o, milieu);
    await ev(o, "document.getElementById('film-pause').click()"); await pause(1300);           // laisse passer la sauvegarde différée
    await o.c.send('Page.navigate', {url: serveur.base + '/index.html?recharge'}, o.s); await pause(600);
    await jusqua(o, "document.readyState==='complete'&&window.Dozzz&&" + UI + ".fichiers.travail()");
    const garde = await ev(o, "localStorage.getItem('dozzzaqueux:travail')"); vrai(!/"progres":\d/.test(garde), 'avancement sauvegardé');
    // même un ancien travail qui le contiendrait ne tronque rien
    await ev(o, "(async()=>{const t=" + UI + ".fichiers.travail();t.etape='graphique';t.vue=Object.assign({},t.vue,{progres:5});await " + UI + ".fichiers.reprendre(t)})()"); await jusqua(o, ECR + ".geo"); await pause(300);
    const entiere = "(()=>{const m=" + ECR + ".modele,g=" + ECR + ".geo;return m.progres===null&&g.etiquettes.every(e=>e.bout[0]>g.cadre.x+0.9*g.cadre.l)})()";
    vrai(await ev(o, entiere), 'courbe tronquée après rechargement');
    await outil(o, 'film'); await jusqua(o, milieu);
    await ev(o, UI + ".fichiers.ouvrirExemple('H3PO4_par_soude.doz')"); await jusqua(o, "!" + UI + ".calcul.enCours()&&" + UI + ".etat.etape==='graphique'&&" + UI + ".etat.resultat"); await pause(400);
    vrai(await ev(o, "!" + UI + ".film.enCours()&&!document.querySelector('.g-film')&&!document.getElementById('panneau').hasAttribute('inert')&&" + entiere), 'film pas abandonné proprement');
  });
  await scenario(56, 'relecture 3 : aucune pastille sur un point mesuré', async ouvrirO => {
    for (const [w, h] of [[1024, 768], [360, 640]]) {
      const o = await ouvrirO('acide_fort_par_soude.doz', w, h);
      for (const pts of [[[0, 2], [5, 2.35], [9.5, 3.4], [10.5, 10.6], [20, 11.8]], [[2, 2.1], [8, 3], [12, 11.2]], Array.from({length: 40}, (_, i) => [i / 2, 2 + i / 4])]) {
        await ev(o, "(()=>{const C=" + UI + ".comparaisons,p=" + JSON.stringify(pts) + ";C.poserExperience(p.map(q=>q[0]),[C.reglageColonne('pH',p.map(q=>q[1]),0)],true)})()"); await pause(250);
        const r = await ev(o, "(()=>{const g=" + ECR + ".geo,h=g.T*1.45;return {n:g.mesures.length,m:g.etiquettes.some(e=>e.texte==='m1'),c:g.mesures.filter(p=>g.etiquettes.some(e=>p[0]>e.x&&p[0]<e.x+e.l&&Math.abs(p[1]-e.y)<h/2)).length}})()");
        vrai(r.n === pts.length && r.m && r.c === 0, w + ' : ' + JSON.stringify(r)); await photo(o, 's56-' + w + '-' + pts.length);
      }
    }
  });
  await scenario(57, 'relecture 4, 5, 6, 8 : filtre, noms courts, charges, unités', async ouvrirO => {
    let o = await ouvrirO('acide_ethanoique_par_soude_comparaison_henderson.doz');
    const legende = "[...document.querySelectorAll('.g-legende-texte')].map(e=>e.textContent)", expr = UI + ".etat.simulation.trace.ordonnees.map(c=>c.expression)";
    const avant = await ev(o, expr); let l = await ev(o, legende); const nom = l[1]; vrai(l[1].length < 45, 'nom long : ' + l[1]);
    await ev(o, UI + ".graphique.ouvrirValeurs()"); await pause(200); vrai(await ev(o, "document.querySelector('.dialogue thead').textContent.includes(" + JSON.stringify(avant[1]) + ")"), 'expression complète absente du tableau'); await photo(o, 's57-tableau');
    await touche(o, 'Escape', 'Escape', 27); await pause(150);
    await ev(o, UI + ".comparaisons.lancerFaisceau(" + UI + ".moteur.parametresFaisceau(" + UI + ".etat.simulation).filter(p=>/OH/.test(p.libelle))[0],[0.08,0.1],'Na[+]')"); await pause(400);
    l = await ev(o, legende); vrai(l.length === 4 && l.every(t => t.length < 75), 'faisceau : ' + l.join(' | ')); await photo(o, 's57-faisceau');
    await ev(o, UI + ".comparaisons.retirerFaisceau();" + UI + ".courbes.fiche(1)"); await pause(200); vrai(await ev(o, "document.querySelector('.g-expression').value") === avant[1], 'fiche');
    // filtre sans accent ni majuscule
    await ev(o, "[...document.querySelectorAll('.g-replie')][0].open=true"); const compte = async q => { await ecrire(o, "document.querySelector('.g-replie input[type=search]')", q); return ev(o, "document.querySelectorAll('.g-grandeur').length"); };
    const n = [await compte('éthanoïque'), await compte('ETHANOIQUE'), await compte('zzz')]; vrai(n[0] > 0 && n[0] === n[1] && n[2] === 0, 'filtre : ' + n);
    o = await ouvrirO('melange_chlorure_iodure_par_ion_argent.doz'); const brut = await ev(o, expr);
    l = await ev(o, legende); const svg = await ev(o, UI + ".exporter.texteSvg()");
    vrai(l[0].includes('p[Ag+]') && svg.replace(/<[^>]*>/g, '').includes('p[Ag+]') && !/\[\d*[+-]\]/.test(svg.replace(/<title>.*?<\/desc>/s, '')), 'charges : ' + l[0]); vrai(brut[0].includes('[+]') && !brut.join().includes('⁺'), 'expression modifiée'); await photo(o, 's57-charges');
    await ev(o, "(async()=>{await " + UI + ".fichiers.ouvrirExemple('acide_fort_par_soude.doz');await new Promise(r=>setTimeout(r,300));await " + UI + ".fichiers.ouvrirExemple('H3PO4_par_soude.doz');})()"); await pause(400);
    await ev(o, UI + ".etat.comparaisons.superposees=[" + UI + ".comparaisons.historique().filter(h=>h.courbes.some(c=>c.unite==='S/m'))[0]];" + UI + ".graphique.rafraichir()"); await pause(300);
    l = await ev(o, legende); vrai(l.some(t => t.includes('gamma (S/m)')) && l.some(t => t.includes('(mol/L)')), 'unités : ' + l.join(' | ')); await photo(o, 's57-unites');
    return nom + ' | ' + l.slice(1, 3).concat(l.slice(-1)).join(' | ');
  });
  await scenario(58, 'relecture R3, m5 : indices et exposants dessinés, comme ui.formule', async ouvrirO => {
    let o = await ouvrirO('melange_chlorure_iodure_bromure_par_ion_argent.doz');
    const r = await ev(o, "(()=>{const C=" + UI + ".courbes,ecarts=[];let n=0;const M=" + UI + ".moteur;const ids=Dozzz.catalogue().toutes.map(e=>e.id);ids.forEach(id=>{const f=document.createElement('p');f.appendChild(" + UI + ".formule(id));const a=[...f.querySelectorAll('.formule sub,.formule sup')].map(e=>e.tagName+e.textContent).join();const b=C.niveaux(C.lisible(id)).filter(q=>q.n).map(q=>(q.n<0?'SUB':'SUP')+q.t).join();if(/\\d[.]\\d/.test(id))return;n++;if(a&&a!==b)ecarts.push(id+' '+a+' / '+b)});return {n,ecarts}})()");
    r.ecarts = r.ecarts.filter(t => !/^UO2\((Acac|salicylate)\)/.test(t));      // ui.formule y oublie l'indice
    vrai(r.n > 100 && r.ecarts.length === 0, r.ecarts.length + ' écarts sur ' + r.n + ' : ' + r.ecarts.slice(0, 12).join(' | '));
    const niv = t => ev(o, UI + ".courbes.niveaux(" + JSON.stringify(t) + ").map(m=>m.n<0?'_'+m.t:m.n?'^'+m.t:m.t).join('')");
    for (const [t, v] of [['V0+log10(V)', 'V0+log10(V)'], ['MnO4⁻', 'MnO_4^−'], ['N(Fe(OH)3(s))', 'N(Fe(OH)_3(s))'], ['(×10⁻³ mol)', '(×10^−3 mol)'], ['50mL de SO4²⁻ (0.05 mol/L)', '50mL de SO_4^2− (0.05 mol/L)']]) vrai(await niv(t) === v, t + ' : ' + await niv(t));
    const svg = await ev(o, UI + ".exporter.texteSvg()"), dessin = svg.replace(/<title>[\s\S]*<\/desc>/, '');
    vrai(!/[⁰¹²³⁴-⁹⁺⁻₀-₉]/.test(dessin) && /<tspan/.test(dessin) && /−<\/tspan>/.test(dessin), 'petits caractères Unicode dans le SVG');
    // largeur mesurée = largeur des morceaux posés ; exposant plus haut que l'indice, sans chevauchement
    const p = await ev(o, "(()=>{const G=" + UI + ".graphique,c=document.createElement('canvas').getContext('2d'),s=new G.SurfaceCanvas(c),l=[];const f=c.fillText;c.fillText=(t,x,y)=>l.push({t,x,y,l:c.measureText(t).width});s.texte('SO4²⁻',10,20,{taille:20});return {l,m:s.mesurer('SO4²⁻',20)}})()");
    const [so, q, ch] = p.l; vrai(p.l.length === 3 && q.y > so.y && ch.y < so.y && ch.x > q.x + q.l + 1 && Math.abs(ch.x + ch.l - 10 - p.m) < 0.01, JSON.stringify(p));
    await photo(o, 's58-1024'); await photo(await ouvrirO('melange_chlorure_iodure_bromure_par_ion_argent.doz', 360, 640), 's58-360');
    return r.n + ' espèces';
  });
  await scenario(59, 'relecture m1, m3, m4, m6 : 200 %, message, conductivités, reprise', async ouvrirO => {
    let o = await ouvrirO('acide_fort_par_soude.doz', 360, 640, '&etape=courbes'); await jusqua(o, "document.querySelector('.g-courbes .g-carte')");
    await o.c.send('Page.setFontSizes', {fontSizes: {standard: 32, fixed: 26}}, o.s); await pause(300);
    const dehors = await ev(o, "[...document.querySelectorAll('.g-carte .g-carte-boutons button')].map(b=>b.getBoundingClientRect()).filter(r=>r.right>innerWidth||r.left<0||r.width<44).length+(document.getElementById('panneau').scrollWidth>document.getElementById('panneau').clientWidth?100:0)");
    vrai(await ev(o, 'parseFloat(getComputedStyle(document.body).fontSize)') === 32 && dehors === 0, 'boutons hors de l’écran : ' + dehors); await ev(o, "document.querySelector('.g-carte-boutons').scrollIntoView({block:'center'})"); await photo(o, 's59-200');
    // conductivité manquante : I3[-]
    o = await ouvrirO('acide_fort_par_soude.doz');
    await ev(o, "(()=>{const s=" + UI + ".copier(" + UI + ".etat.simulation);s.becher.especes.push({id:'I3[-]',concentration:0.001});s.trace.ordonnees=s.trace.ordonnees.filter(c=>c.expression!=='gamma');s.reactions=[];" + UI + ".remplacer(s,{});return " + UI + ".etapes.aller('courbes',{silencieux:true})})()"); await pause(500);
    await ev(o, UI + ".courbes.ajouter('gamma')"); await pause(250);
    const boite = await ev(o, "(()=>{const d=document.querySelector('.dialogue');return d&&{t:d.textContent,s:d.querySelectorAll('label sup').length,p:d.querySelectorAll('p sup').length}})()");
    vrai(boite && !/\[\d*[+-]\]/.test(boite.t) && boite.s === 1 && boite.p === 1, 'boîte : ' + JSON.stringify(boite)); await photo(o, 's59-conductivites');
    await appuyer(o, bouton('Annuler')); const msg = "(e=>!e.hidden&&e.textContent)(document.getElementById('message'))"; vrai(/Conductivité retirée/.test(await ev(o, msg)), 'message absent');
    await ev(o, UI + ".courbes.ajouter('gamma')"); await pause(150); vrai(!await ev(o, msg), 'message encore là : ' + await ev(o, msg));
    await ecrire(o, "document.querySelector('.dialogue input')", '80'); await appuyer(o, bouton('Valider'));
    // reprise après un film interrompu
    o = await ouvrirO('acide_fort_par_soude.doz'); await ev(o, UI + ".reglerPreference('pauseFilm',200);" + UI + ".graphique.placerReticule(30);" + UI + ".modifier('trace',s=>{s.trace.ordonnees[0].epaisseur=2})");
    await outil(o, 'film'); await jusqua(o, "(()=>{const f=" + UI + ".film.etat();return f&&f.temps===2&&f.t>0.6})()"); await ev(o, "document.getElementById('film-pause').click()"); await pause(1300);
    await o.c.send('Page.navigate', {url: serveur.base + '/index.html?recharge'}, o.s); await pause(600); await jusqua(o, "document.readyState==='complete'&&window.Dozzz&&" + UI + ".fichiers.travail()");
    await ev(o, "(async()=>{const t=" + UI + ".fichiers.travail();t.etape='graphique';await " + UI + ".fichiers.reprendre(t)})()"); await jusqua(o, ECR + ".geo"); await pause(250);
    vrai(await ev(o, UI + ".etat.vue.reticule") === 30, 'réticule repris au rang ' + await ev(o, UI + ".etat.vue.reticule"));
  });
  await scenario(53, 'aucun caractère d’Unicode 11 ou plus, rien d’interdit', async () => {
    const f = readdirSync(path.join(racine, 'js/interface')).filter(n => /^(5|6|7)\d-/.test(n)).map(n => 'js/interface/' + n).concat(['css/graphique.css']);
    for (const n of f) {
      const t = readFileSync(path.join(racine, n), 'utf8'), rares = [...new Set([...t].filter(c => c.codePointAt(0) > 0x2BFF || (c.codePointAt(0) > 0x2300 && c.codePointAt(0) < 0x2C00)))];
      vrai(!rares.length, n + ' : ' + rares.join(' '));
      vrai(!/\?\.[a-z(\[]|\?\?|\.at\(|structuredClone|replaceAll|:has\(|\binset\s*:|aspect-ratio|<dialog|dvh|color-mix/.test(t.replace(/\/\*[\s\S]*?\*\//g, '')), n + ' : syntaxe trop récente');
    }
  });
} finally { chrome.quit(); await serveur.close(); }
const rates = bilan.filter(b => !b[1]).map(b => b[0]);
console.log('\n' + (bilan.length - rates.length) + ' scénarios réussis sur ' + bilan.length + (rates.length ? ' ; échecs : ' + rates.join(', ') : ''));
process.exit(rates.length ? 1 : 0);
