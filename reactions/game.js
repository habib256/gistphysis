'use strict';

(function (racine) {
    const bilan = typeof module !== 'undefined' && module.exports ? require('./bilan.js') : racine.BilanChimique;
    const {normaliserIndices, compterAtomes, calculerBilan, lireCoefficient, diviseurCommun} = bilan;
    const id = nom => document.getElementById(nom);

    function formuleEnHTML(formule) {
        const fragment = document.createDocumentFragment();
        for (const partie of normaliserIndices(formule).split(/(\d+)/)) {
            if (/^\d+$/.test(partie)) {
                const indice = document.createElement('sub');
                indice.textContent = partie;
                fragment.append(indice);
            } else {
                fragment.append(partie);
            }
        }
        return fragment;
    }

    class Game {
        constructor(reactionsData) {
            this.reactionsData = reactionsData;
            this.menu = id('menu');
            this.quiz = id('quiz');
            this.fin = id('end');
            this.formulaire = id('answerForm');
            this.feedback = id('feedback');
            this.valider = id('validate-answer');
            this.correction = id('show-solution');
            this.suivant = id('next-question');
            this.bilanAtomes = id('atom-counts');

            for (const bouton of this.menu.querySelectorAll('[data-level]')) {
                bouton.addEventListener('click', () => this.startLevel(bouton.dataset.level));
            }
            this.formulaire.addEventListener('submit', event => {
                event.preventDefault();
                this.checkAnswer();
            });
            this.formulaire.addEventListener('input', event => {
                event.target.removeAttribute('aria-invalid');
                this.annoncer('');
                this.afficherBilan(this.coefficients());
            });
            this.correction.addEventListener('click', () => this.montrerCorrection());
            this.suivant.addEventListener('click', () => {
                if (!this.terminee) return;
                this.currentQuestionIndex++;
                if (this.currentQuestionIndex === this.questions.length) this.endQuiz();
                else this.displayQuestion();
            });
            id('change-level').addEventListener('click', () => this.showMenu());
            id('backToMenu').addEventListener('click', () => this.showMenu());
            id('replay-level').addEventListener('click', () => this.startLevel(this.currentLevel));
        }

        startLevel(level) {
            const questions = this.reactionsData[level];
            if (!questions?.length) return;
            this.currentLevel = level;
            this.questions = this.shuffleArray([...questions]);
            this.currentQuestionIndex = 0;
            this.score = 0;
            this.menu.hidden = this.fin.hidden = true;
            this.quiz.hidden = false;
            id('level-name').textContent = this.menu.querySelector(`[data-level="${level}"] .level-name`).textContent;
            this.displayQuestion();
        }

        displayQuestion() {
            const question = this.questions[this.currentQuestionIndex];
            this.compositions = [...question.r, ...question.p].map(compterAtomes);
            this.terminee = false;
            this.annoncer('');
            this.valider.hidden = this.valider.disabled = false;
            this.correction.hidden = this.suivant.hidden = true;
            this.suivant.textContent = this.currentQuestionIndex + 1 === this.questions.length ? 'Voir le résultat' : 'Question suivante';
            id('reactionDescription').textContent = question.description;

            this.champs = [];
            this.afficherCote(id('reactants'), question.r);
            this.afficherCote(id('products'), question.p);
            this.bilanAtomes.replaceChildren();
            this.lignes = calculerBilan(this.compositions, this.coefficients(), question.r.length).map(({symbole}) => {
                const ligne = this.bilanAtomes.insertRow();
                const element = document.createElement('th');
                element.scope = 'row';
                element.textContent = symbole;
                ligne.append(element);
                const avant = ligne.insertCell(), apres = ligne.insertCell(), etat = ligne.insertCell();
                return {ligne, avant, apres, etat};
            });
            this.afficherBilan(this.coefficients());
            this.updateScoreDisplay();
            id('progress').textContent = `Question ${this.currentQuestionIndex + 1} sur ${this.questions.length}`;
            id('progress').focus();
        }

        afficherCote(conteneur, formules) {
            conteneur.replaceChildren();
            for (const [index, formule] of formules.entries()) {
                if (index) {
                    const plus = document.createElement('span');
                    plus.className = 'equation-plus';
                    plus.textContent = '+';
                    conteneur.append(plus);
                }
                const terme = document.createElement('label');
                terme.className = 'equation-term';
                const input = document.createElement('input');
                input.type = 'text';
                input.inputMode = 'numeric';
                input.autocomplete = 'off';
                input.spellcheck = false;
                input.className = 'coeff-input';
                input.value = input.placeholder = '1';
                input.setAttribute('aria-label', `Coefficient devant ${formule}`);
                input.addEventListener('focus', () => input.select());
                this.champs.push(input);
                const texte = document.createElement('span');
                texte.append(formuleEnHTML(formule));
                terme.append(input, texte);
                conteneur.append(terme);
            }
        }

        coefficients() {
            return this.champs.map(champ => lireCoefficient(champ.value));
        }

        afficherBilan(coefficients) {
            const question = this.questions[this.currentQuestionIndex];
            const nbReactifs = question.r.length;
            const avantValide = !coefficients.slice(0, nbReactifs).includes(null);
            const apresValide = !coefficients.slice(nbReactifs).includes(null);
            const comptes = calculerBilan(this.compositions, coefficients, nbReactifs);
            comptes.forEach(({avant: a, apres: b}, index) => {
                const {ligne, avant, apres, etat} = this.lignes[index];
                const valide = avantValide && apresValide, egal = a === b;
                avant.textContent = avantValide ? a : '—';
                apres.textContent = apresValide ? b : '—';
                etat.textContent = valide ? (egal ? 'Égal' : 'Différent') : '—';
                ligne.dataset.etat = valide ? (egal ? 'egal' : 'different') : '';
            });
            return comptes;
        }

        annoncer(message, statut = '') {
            this.feedback.textContent = message;
            this.feedback.dataset.statut = statut;
        }

        checkAnswer() {
            if (!this.champs || this.terminee || this.quiz.hidden) return;
            const coefficients = this.coefficients();
            const premierInvalide = coefficients.indexOf(null);
            for (const [index, champ] of this.champs.entries()) {
                if (coefficients[index] === null) champ.setAttribute('aria-invalid', 'true');
                else champ.removeAttribute('aria-invalid');
            }
            if (premierInvalide !== -1) {
                this.annoncer('Saisissez des coefficients entiers de 1 à 999. Un champ vide vaut 1.', 'essayer');
                this.champs[premierInvalide].focus();
                return;
            }

            const ecarts = this.afficherBilan(coefficients).filter(({avant, apres}) => avant !== apres);
            if (ecarts.length) {
                this.correction.hidden = false;
                this.annoncer(`Les nombres d’atomes diffèrent pour ${ecarts.map(({symbole}) => symbole).join(', ')}.`, 'essayer');
                return;
            }

            const diviseur = diviseurCommun(coefficients);
            if (diviseur > 1) {
                this.correction.hidden = false;
                this.annoncer(`Les atomes sont équilibrés. Divisez tous les coefficients par ${diviseur}.`, 'essayer');
                return;
            }

            this.score++;
            this.updateScoreDisplay();
            this.terminerQuestion('Équation équilibrée avec les plus petits coefficients entiers.', 'reussi');
        }

        montrerCorrection() {
            if (this.correction.hidden || this.terminee) return;
            const coefficients = this.questions[this.currentQuestionIndex].c;
            for (const [index, champ] of this.champs.entries()) champ.value = coefficients[index];
            this.afficherBilan(coefficients);
            this.terminerQuestion('Correction affichée. Comparez les nombres d’atomes des deux côtés.', 'corrige');
        }

        terminerQuestion(message, statut) {
            this.terminee = true;
            this.valider.hidden = this.valider.disabled = this.correction.hidden = true;
            for (const champ of this.champs) {
                champ.removeAttribute('aria-invalid');
                champ.readOnly = true;
            }
            this.annoncer(message, statut);
            this.suivant.hidden = false;
            this.suivant.focus();
        }

        updateScoreDisplay() {
            id('score').textContent = `Score ${this.score} / ${this.questions.length}`;
        }

        endQuiz() {
            this.quiz.hidden = true;
            this.fin.hidden = false;
            id('finalScore').textContent = `Vous avez équilibré ${this.score} des ${this.questions.length} équations.`;
            id('endTitle').focus();
        }

        showMenu() {
            this.quiz.hidden = this.fin.hidden = true;
            this.menu.hidden = false;
            this.menu.querySelector(`[data-level="${this.currentLevel}"]`)?.focus();
        }

        shuffleArray(array) {
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array;
        }
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = Game;
    } else {
        racine.Game = Game;
        document.addEventListener('DOMContentLoaded', () => { racine.currentGame = new Game(racine.reactionsData); });
    }
})(globalThis);
