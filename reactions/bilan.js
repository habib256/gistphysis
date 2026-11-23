// Décompte des atomes dans les formules neutres du jeu.
'use strict';

(function (racine) {
    const chiffresEnIndice = '₀₁₂₃₄₅₆₇₈₉';
    const normaliserIndices = formule => formule.replace(/[₀-₉]/g, chiffre => chiffresEnIndice.indexOf(chiffre));

    function compterAtomes(formule) {
        const groupes = [new Map()];
        const formuleNormalisee = normaliserIndices(formule);
        const morceaux = formuleNormalisee.match(/[A-Z][a-z]?|[1-9][0-9]*|[()]/g) || [];
        const invalide = () => new SyntaxError(`Formule invalide : ${formule}`);
        if (morceaux.join('') !== formuleNormalisee) throw invalide();

        const ajouter = (groupe, atome, nombre) => {
            const total = (groupe.get(atome) || 0) + nombre;
            if (!Number.isSafeInteger(total)) throw invalide();
            groupe.set(atome, total);
        };
        for (let i = 0; i < morceaux.length; i++) {
            const morceau = morceaux[i];
            if (morceau === '(') {
                groupes.push(new Map());
                continue;
            }
            const groupe = groupes[groupes.length - 1];
            const nombre = /^[1-9]/.test(morceaux[i + 1] || '') ? Number(morceaux[++i]) : 1;
            if (morceau === ')') {
                if (groupes.length === 1 || groupe.size === 0) throw invalide();
                groupes.pop();
                for (const [atome, quantite] of groupe) ajouter(groupes[groupes.length - 1], atome, quantite * nombre);
            } else {
                if (!/^[A-Z]/.test(morceau)) throw invalide();
                ajouter(groupe, morceau, nombre);
            }
        }
        if (groupes.length !== 1 || groupes[0].size === 0) throw invalide();
        return groupes[0];
    }

    function calculerBilan(compositions, coefficients, nbReactifs) {
        const elements = new Map();
        for (const [i, composition] of compositions.entries()) {
            const cote = i < nbReactifs ? 'avant' : 'apres';
            for (const [symbole, nombre] of composition) {
                if (!elements.has(symbole)) elements.set(symbole, {symbole, avant: 0, apres: 0});
                elements.get(symbole)[cote] += nombre * coefficients[i];
            }
        }
        return [...elements.values()];
    }

    function lireCoefficient(texte) {
        const valeur = texte.trim();
        if (valeur === '') return 1;
        // Trois chiffres suffisent pour les exercices et laissent la place aux essais de multiples.
        return /^\d{1,3}$/.test(valeur) && Number(valeur) > 0 ? Number(valeur) : null;
    }

    function diviseurCommun(coefficients) {
        return coefficients.reduce((a, b) => {
            while (b) [a, b] = [b, a % b];
            return a;
        });
    }

    const api = {normaliserIndices, compterAtomes, calculerBilan, lireCoefficient, diviseurCommun};
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else racine.BilanChimique = api;
})(globalThis);
