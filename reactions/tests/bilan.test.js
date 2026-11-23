'use strict';

const assert = require('node:assert/strict');
const {test} = require('node:test');
const {compterAtomes, calculerBilan, lireCoefficient, diviseurCommun} = require('../bilan.js');
const exercices = require('../equation.js');

test('compte les indices et les groupes avec multiplicateur', () => {
    for (const [formule, resultat] of [
        ['C₂H₅OH', {C: 2, H: 6, O: 1}],
        ['Cu(NO₃)₂', {Cu: 1, N: 2, O: 6}],
        ['Fe2(SO4)3', {Fe: 2, S: 3, O: 12}],
        ['P₄O₁₀', {P: 4, O: 10}],
    ]) assert.deepEqual(Object.fromEntries(compterAtomes(formule)), resultat);

    for (const formule of ['', '2H₂', 'Cl₀', 'Na()', 'Al(OH', 'CaOH)₂']) {
        assert.throws(() => compterAtomes(formule), SyntaxError);
    }
});

test('compare les atomes de part et d’autre et distingue les multiples', () => {
    const compositions = ['H₂', 'O₂', 'H₂O'].map(compterAtomes);
    assert.deepEqual(calculerBilan(compositions, [1, 1, 1], 2), [
        {symbole: 'H', avant: 2, apres: 2},
        {symbole: 'O', avant: 2, apres: 1},
    ]);
    assert.equal(diviseurCommun([2, 1, 2]), 1);
    assert.equal(diviseurCommun([4, 2, 4]), 2);
    assert.deepEqual(['', ' 12 ', '1', '0', '-2', '1e2', '2,5', '2.5', '1000'].map(lireCoefficient),
        [1, 12, 1, null, null, null, null, null, null]);
});

for (const [niveau, questions] of Object.entries(exercices)) {
    test(`${niveau} — ${questions.length} corrections minimales conservent chaque élément`, () => {
        for (const {r, p, c} of questions) {
            const formule = `${r.join(' + ')} → ${p.join(' + ')}`;
            const compositions = [...r, ...p].map(compterAtomes);
            assert.equal(c.length, compositions.length, formule);
            assert.ok(c.every(n => Number.isInteger(n) && n > 0), formule);
            assert.equal(diviseurCommun(c), 1, formule);
            for (const {symbole, avant, apres} of calculerBilan(compositions, c, r.length)) {
                assert.equal(avant, apres, `${formule}, élément ${symbole}`);
            }
        }
    });
}
