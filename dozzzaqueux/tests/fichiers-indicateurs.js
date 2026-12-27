'use strict';
const assert = require('assert');
const { charger } = require('./charger-moteur.js');
const D = charger();
const l = D.indicateurs();
assert.strictEqual(l.length, 27);
assert.strictEqual(l.filter((i) => i.zones.length === 2).length, 2);
l.forEach((i) => {
  i.zones.forEach((z) => { assert(z.de < z.a); assert(/^#[0-9a-f]{6}$/.test(z.couleurAcide) && /^#[0-9a-f]{6}$/.test(z.couleurBase)); });
  for (let pH = -2; pH <= 16; pH += 0.25) assert(/^#[0-9a-f]{6}$/.test(D.couleurIndicateur(i, pH)), i.nom + ' ' + pH);
});
const canaux = (c) => [1, 3, 5].map((k) => parseInt(c.substr(k, 2), 16));
const ecart = (a, b) => Math.max(...canaux(a).map((x, k) => Math.abs(x - canaux(b)[k])));
// Loin du virage : la teinte pure (troncature : une unité d'écart possible).
l.forEach((i) => {
  assert(ecart(D.couleurIndicateur(i, -20), i.zones[0].couleurAcide) <= 1, i.nom);
  assert(ecart(D.couleurIndicateur(i, 40), i.zones[i.zones.length - 1].couleurBase) <= 1, i.nom);
});
// Bleu de bromothymol au centre du virage (6,8) : teinte (60+238)/2 = 149, calcul à la main de HSV_RGB.
// S = 253,5/255 ; V = 254/255 ; secteur 2, f = 149/60 - 2 -> R = 1,49 ; V = 254 ; B = 254·(1-S·(1-f)) = 123,5.
assert.strictEqual(D.couleurIndicateur('Bleu de bromothymol', 6.8), '#01fe7b');
const ph = l.filter((i) => i.nomOrigine === 'Phenolphtaleine')[0];
assert(ph.nom === 'Phénolphtaléine' && ph.zones[0].acideIncolore && !ph.zones[0].baseIncolore && ph.zones[0].couleurAcide === '#ffffff');
assert.strictEqual(D.etatIndicateur(ph, 7), 'teinte acide'); assert.strictEqual(D.etatIndicateur(ph, 9), 'zone de virage'); assert.strictEqual(D.etatIndicateur(ph, 10), 'teinte basique');
assert.strictEqual(D.etatIndicateur('Bleu de thymol', 5), 'teinte intermédiaire');
assert.strictEqual(D.couleurIndicateur(ph, null), null); assert.strictEqual(D.couleurIndicateur('inconnu', 7), null);
assert.strictEqual(D.bandeIndicateurPH(ph, 0, 14).length, 480);
assert.strictEqual(D.bandeIndicateurVolume(ph, [0, 1, 2], [7, 9, 12]).length, 2);
console.log('fichiers-indicateurs : réussi');
