// tests/verifier-clignotement.mjs — aucune image noire pendant une recherche ou un décodage lent
//
//   node tests/verifier-clignotement.mjs
//
// Défaut (décembre 2026, tablettes Android 8.1) : tant que la nouvelle image n'est pas décodée
// (readyState < 2), dessiner l'élément vidéo ne fait rien ; l'app, qui venait de peindre le
// fond en noir, montrait donc une image noire. Firefox le fait à chaque recherche ; Chrome de
// bureau non : ici on simule le décodage lent (readyState = 1 et drawImage sans effet pendant
// 250 ms après chaque recherche, ou tant que le test le demande) dans Chrome sans écran.
// Après chaque draw(), le canevas est réduit à 16 × 12 pixels ; noire = plus de 90 % de pixels
// presque noirs. Vérifie aussi qu'aucun point n'est accepté avant l'image demandée, et qu'une
// image de l'ancienne vidéo ne reste pas après un changement de vidéo.
// Le script n'est pas nécessaire au fonctionnement de l'app.

import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {servir, lancerChrome, ouvrirOnglet, ev, jusqua, pause} from './cdp.mjs';

const RACINE = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const echecs = [];
function verifier(nom, ok, detail) {
  console.log((ok ? '  ok   ' : '  ÉCHEC ') + nom + (detail !== undefined ? ' — ' + JSON.stringify(detail).slice(0, 400) : ''));
  if (!ok) echecs.push(nom);
}

const OUTILS = `(()=>{
  // Décodage lent simulé, pour tous les éléments vidéo
  const P=HTMLMediaElement.prototype, rs=Object.getOwnPropertyDescriptor(P,'readyState'), fin=new WeakMap();
  window.__bloque=false; window.__retard=250;
  const lent=v=>__bloque||performance.now()<(fin.get(v)||0);
  document.addEventListener('seeking',e=>fin.set(e.target,performance.now()+__retard),true);
  Object.defineProperty(P,'readyState',{configurable:true,get(){const r=rs.get.call(this);return lent(this)?Math.min(r,1):r;}});
  const C=CanvasRenderingContext2D.prototype, dessiner=C.drawImage;
  C.drawImage=function(s){if(s instanceof HTMLVideoElement&&lent(s))return;return dessiner.apply(this,arguments);};
  // Compte des images noires, après chaque draw()
  const c=document.createElement('canvas');c.width=16;c.height=12;const x=c.getContext('2d',{willReadFrequently:true});
  window.__pixels=s=>{x.clearRect(0,0,16,12);x.drawImage(s,0,0,16,12);return Array.from(x.getImageData(0,0,16,12).data);};
  window.__noire=s=>{const d=__pixels(s);let n=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]<30)n++;return n>0.9*192;};
  window.__compte={dessins:0,noires:0};
  const draw0=window.draw;
  window.draw=function(){draw0();__compte.dessins++;if(__noire(canvasElt))__compte.noires++;};
  window.__raz=()=>{__compte.dessins=__compte.noires=0;};
  window.__pret=async()=>{for(let i=0;i<200;i++){if(lecteur().pret())return true;await __ms(25);}return false;};
  window.__ms=t=>new Promise(r=>setTimeout(r,t));
  return true;})()`;

const srv = await servir(RACINE);
const c = lancerChrome();
try {
  const o = await ouvrirOnglet(c, srv.base + '/index.html', 1024, 768);
  await jusqua(o, 'lecteur().pret()');
  await pause(500); // mise en page terminée
  await ev(o, OUTILS);

  let r = await ev(o, `(async()=>{for(let k=0;k<6;k++){lecteur().nextFrame();await __pret();}await __ms(100);return {...__compte,image:lecteur().image};})()`);
  verifier('avancer image par image : aucune image noire', r.dessins > 5 && r.noires === 0 && r.image === 6, r);

  r = await ev(o, `(async()=>{__raz();lecteur().jumpToStart();await __pret();lecteur().play();await __ms(200);__bloque=true;await __ms(200);__bloque=false;await __ms(100);lecteur().pause(true);await __pret();return {...__compte};})()`);
  verifier('lecture, décodage en retard, pause : aucune image noire', r.dessins > 5 && r.noires === 0, r);

  // Redimensionnement du canevas pendant que l'image n'est pas décodée
  r = await ev(o, `(async()=>{__raz();__bloque=true;const t=[];for(const w of [500,420]){resizeCanvas(w,Math.round(w*.8));t.push(__noire(canvasElt));}await __ms(100);__bloque=false;tailleAffichee={w:0,h:0,d:0};ajusterTaille();return {...__compte,juste:t};})()`);
  verifier('canevas redimensionné pendant le décodage : redessiné aussitôt, jamais noir', r.noires === 0 && !r.juste.includes(true), r);

  // Loupe : elle agrandit l'image affichée, même pendant le décodage
  r = await ev(o, `(async()=>{await __pret();__bloque=true;await __ms(50);const s=sourceLoupe();const n=!s||__noire(s)||s instanceof HTMLVideoElement;__bloque=false;return {noire:n};})()`);
  verifier('loupe : source jamais noire pendant le décodage', !r.noire, r);

  // Aucun point avant l'image demandée, même après le délai de secours (1,5 s)
  r = await ev(o, `(async()=>{data.clearAllPoints();await __pret();lecteur().allerImage(0);await __pret();await __ms(60);const avant=__pixels(canvasElt).join();__bloque=true;lecteur().allerImage(12);await __ms(1900);
    const pret=lecteur().pret();traiterPointage(100,100);const n=data.getTotalPointCount();
    __bloque=false;const ok=await __pret();
    // Dès que l'app est prête : l'image gardée est celle de l'élément vidéo (image 12)
    const s=sourceLoupe(),a=__pixels(s),b=__pixels(lecteur().elt);let ecart=0;a.forEach((v,i)=>ecart=Math.max(ecart,Math.abs(v-b[i])));
    await __ms(100);return {pret,n,ok,ecart,indice:lecteur().indiceImage(),image:lecteur().image,change:__pixels(canvasElt).join()!==avant};})()`);
  verifier('image non décodée (1,9 s) : aucun point accepté', !r.pret && r.n === 0, r);
  verifier('puis l’image acceptée est exactement l’image demandée', r.ok && r.ecart <= 2 && r.indice === 12 && r.image === 12 && r.change, r);

  // Lecture depuis la dernière image, sans attendre que le lecteur soit prêt : la lecture
  // remplace la recherche en cours, elle n'est ni ramenée au début ni déclarée impossible
  r = await ev(o, `(async()=>{const res=[];let n=0;const compter=()=>n++;lecteur().elt.addEventListener('seeking',compter);
    for(const attendre of [false,true])for(const retard of [0,60,150,250,400]){const l=lecteur();l.deplacementImpossible=false;__retard=retard;
      l.allerImage(l.derniereImage());if(attendre){await __pret();await __ms(100);}n=0;l.play();const joue=l.isPlaying;
      for(let i=0;i<80&&l.isPlaying;i++)await __ms(50);
      const ok=await __pret();res.push({attendre,retard,joue,recherches:n,impossible:l.deplacementImpossible,ok,image:l.image});}
    lecteur().elt.removeEventListener('seeking',compter);lecteur().deplacementImpossible=false;__retard=250;return res;})()`);
  verifier('Lecture depuis la dernière image (10 essais) : lue une fois jusqu’au bout, pointage toujours possible',
    r.every(e => e.joue && e.ok && !e.impossible && e.recherches <= 3 && e.image === 16), r.filter(e => !(e.joue && e.ok && !e.impossible && e.recherches <= 3 && e.image === 16)));

  // Consigne : inchangée pendant les recherches normales, puis attente, puis conseil
  r = await ev(o, `(async()=>{const lire=()=>document.getElementById('instructions').textContent;data.clearAllPoints();messageTemporaire.fin=0;
    lecteur().jumpToStart();await __pret();await __ms(100);const vus=new Set(),f=window.majTextes;window.majTextes=()=>{f();vus.add(lire());};
    for(let k=0;k<4;k++){lecteur().nextFrame();await __pret();await __ms(60);}window.majTextes=f;
    const normal=[...vus];__bloque=true;lecteur().nextFrame();await __ms(1500);const attente=lire();
    lecteur().derniereDemande-=6000;await __ms(150);const long=lire();traiterPointage(100,100);const touche=lire();
    __bloque=false;await __pret();await __ms(150);return {normal,attente,long,touche,apres:lire(),n:data.getTotalPointCount()};})()`);
  verifier('consigne : stable pendant 4 recherches normales', r.normal.length === 1 && !/prépare|bloquée/.test(r.normal[0]), r.normal);
  verifier('décodage bloqué : « L’image se prépare », puis conseil de recharger, puis retour à la consigne',
    /prépare/.test(r.attente) && /recharge/.test(r.long) && /recharge/.test(r.touche) && r.apres === r.normal[0] && r.n === 0, r);

  // Doigt (ou bouton de souris) posé pendant la recherche, levé sur la nouvelle image
  r = await ev(o, `(async()=>{const b=canvasElt.getBoundingClientRect(),X=b.left+200,Y=b.top+200;
    const E=n=>{const t=new Touch({identifier:1,target:canvasElt,clientX:X,clientY:Y}),l=n==='touchend'?[]:[t];canvasElt.dispatchEvent(new TouchEvent(n,{cancelable:true,bubbles:true,changedTouches:[t],touches:l,targetTouches:l}));};
    const M=n=>canvasElt.dispatchEvent(new MouseEvent(n,{bubbles:true,cancelable:true,button:0,detail:1,clientX:X,clientY:Y}));
    const images=()=>data.points[0].map(p=>p.image).join();const res={};
    for(const [nom,poser,lever] of [['doigt',()=>E('touchstart'),()=>E('touchend')],['souris',()=>M('mousedown'),()=>{M('mouseup');M('click');}]]){
      data.clearAllPoints();lecteur().allerImageChoisie(0);await __pret();await __ms(300);lecteur().allerImageChoisie(6);await __ms(60);poser();await __ms(60);const loupe=loupeVisible();await __pret();await __ms(60);lever();
      const refus=images(),texte=document.getElementById('instructions').textContent;
      await __ms(300);poser();await __ms(80);lever();res[nom]={refus,texte,loupe,normal:images()};await __pret();}
    data.clearAllPoints();messageTemporaire.fin=0;return res;})()`);
  for (const nom of ['doigt', 'souris']) verifier(nom + ' posé avant l’arrivée de l’image : point refusé avec un message ; le toucher suivant est accepté',
    r[nom].refus === '' && /a changé/.test(r[nom].texte) && r[nom].normal === '6' && (nom === 'souris' || r[nom].loupe), r[nom]);

  // Visée longue : posé sur l'ancienne image, levé quand la nouvelle est affichée depuis 500 ms → accepté
  // Fin de lecture : posé pendant la recherche de la dernière image → retour à l'image de travail
  r = await ev(o, `(async()=>{const b=canvasElt.getBoundingClientRect(),X=b.left+200,Y=b.top+200;
    const E=n=>{const t=new Touch({identifier:1,target:canvasElt,clientX:X,clientY:Y}),l=n==='touchend'?[]:[t];canvasElt.dispatchEvent(new TouchEvent(n,{cancelable:true,bubbles:true,changedTouches:[t],touches:l,targetTouches:l}));};
    const M=n=>canvasElt.dispatchEvent(new MouseEvent(n,{bubbles:true,cancelable:true,button:0,detail:1,clientX:X,clientY:Y}));
    const images=()=>data.points[0].map(p=>p.image).join();const res={};
    for(const [nom,poser,lever] of [['doigt',()=>E('touchstart'),()=>E('touchend')],['souris',()=>M('mousedown'),()=>{M('mouseup');M('click');}]]){
      data.clearAllPoints();lecteur().allerImageChoisie(0);await __pret();await __ms(300);lecteur().allerImageChoisie(6);await __ms(60);poser();await __pret();await __ms(500);lever();
      const long=images();await __pret();data.clearAllPoints();const l=lecteur();
      l.allerImageChoisie(0);await __pret();l.play();for(let i=0;i<2000&&l.isPlaying;i++)await __ms(2);
      const depart=l.enDeplacement;poser();await __pret();await __ms(20);lever();
      const un={points:images(),image:l.image,aLu:l.aLu,texte:document.getElementById('instructions').textContent};
      await __pret();await __ms(400);poser();await __ms(60);lever();const deux=images();await __pret();
      // Levé avant même que la dernière image soit prête : deux touchers aussi
      data.clearAllPoints();l.allerImageChoisie(0);await __pret();l.play();for(let i=0;i<2000&&l.isPlaying;i++)await __ms(2);
      poser();lever();const tot={image:l.image,points:images()};await __pret();await __ms(400);poser();await __ms(60);lever();tot.deux=images();
      res[nom]={long,depart,un,deux,tot};await __pret();}
    data.clearAllPoints();messageTemporaire.fin=0;return res;})()`);
  for (const nom of ['doigt', 'souris']) {
    verifier(nom + ' levé 500 ms après l’arrivée de l’image : point accepté sur cette image', r[nom].long === '6', r[nom].long);
    verifier(nom + ' posé à la fin de la lecture : retour à l’image de travail sans point, puis le 2e toucher pointe',
      r[nom].depart && r[nom].un.points === '' && r[nom].un.image === 0 && r[nom].un.aLu === false && /Retour/.test(r[nom].un.texte) && r[nom].deux === '0' &&
      r[nom].tot.image === 0 && r[nom].tot.points === '' && r[nom].tot.deux === '0', r[nom]);
  }

  // Flèche maintenue (une demande toutes les 40 ms, aucune image n'arrive) : pas de fausse alerte ;
  // puis une vraie attente de 6 s après la dernière demande donne le conseil
  r = await ev(o, `(async()=>{const lire=()=>document.getElementById('instructions').textContent,l=lecteur();const vus=new Set();__retard=250;
    l.allerImageChoisie(0);await __pret();const t=performance.now();let k=0;
    while(performance.now()-t<7000){l.allerImageChoisie(1+k++%15);await __ms(40);vus.add(lire());}
    const attente=l.dureeAttente();__bloque=true;await __ms(6400);const apres=lire();__bloque=false;await __pret();await __ms(100);return {vus:[...vus],demandes:k,attente:Math.round(attente),apres};})()`);
  verifier('flèche maintenue 7 s : jamais « Image bloquée » ; 6 s après la dernière demande : conseil',
    r.attente > 6000 && !r.vus.some(t => /bloquée/.test(t)) && /bloquée/.test(r.apres), r);

  // Changement de vidéo : message de chargement, jamais l'ancienne image
  r = await ev(o, `(async()=>{const m=[],f=window.messageSurImage;window.messageSurImage=t=>{m.push(t);f(t);};__bloque=true;
    chargerVideo(videoFiles.findIndex(v=>v.path==='videos/parabolique.mp4'));await __ms(1200);redraw();
    const s=sourceLoupe();const res={charge:lecteur().isLoaded,message:m.length>0&&/^Chargement/.test(m[m.length-1]),noire:__noire(canvasElt),source:!!s&&!(s instanceof HTMLVideoElement)};
    m.length=0;__bloque=false;res.pret=await __pret();await __ms(100);res.apres=__noire(canvasElt);
    lecteur().erreur='Impossible de lire cette vidéo.';redraw();res.erreur=m.includes(lecteur().erreur);window.messageSurImage=f;return res;})()`);
  verifier('changement de vidéo : message de chargement, pas l’ancienne image', r.message && r.noire && !r.source, r);
  verifier('puis la nouvelle vidéo s’affiche ; le message d’erreur reste prioritaire', r.pret && !r.apres && r.erreur, r);

  // Caméra (simulée par Chrome) : flux en retard
  r = await ev(o, `(async()=>{chargerWebcam();for(let i=0;i<200&&!(lecteur().isLoaded&&lecteur().cam.readyState>=2);i++)await __ms(50);await __ms(500);__raz();__bloque=true;await __ms(300);__bloque=false;return {...__compte};})()`);
  verifier('caméra en direct, flux en retard : aucune image noire', r.dessins > 1 && r.noires === 0, r);
  verifier('aucune erreur JavaScript', o.journal.erreurs.length === 0, o.journal.erreurs);
} catch (e) {
  console.error(e);
  echecs.push('exception ' + e.message);
} finally {
  c.quit();
  await srv.close();
}
console.log(echecs.length ? '\n' + echecs.length + ' échec(s) : ' + echecs.join(' | ') : '\nTout est vérifié.');
process.exitCode = echecs.length ? 1 : 0;
