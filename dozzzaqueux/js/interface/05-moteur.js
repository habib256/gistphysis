/*
 * Dozzzaqueux web — interface, partie 5 : seul passage entre l'interface et le moteur.
 * Aucun autre fichier de l'interface n'appelle Dozzz.* (hors Dozzz.ui).
 */
(function (racine) {
  'use strict';
  var Dozzz = racine.Dozzz, ui = Dozzz.ui;
  var moteur = ui.moteur = {};

  // Fonctions reprises telles quelles. La recherche se fait à l'appel : l'ordre de chargement
  // des fichiers du moteur n'a pas d'importance.
  ['espece', 'chercherEspeces', 'chercherParFormuleBrute', 'electroneutralite', 'neutraliser', 'diluer',
    'especesPossibles', 'reactions', 'preparerDosage', 'calculerDosage', 'creerCalcul', 'calculerPoint',
    'variablesDisponibles', 'evaluerCourbe', 'calculerCourbes', 'analyserExpression', 'contexteExpressions', 'fonctionsDisponibles',
    'lireDoz', 'ecrireDoz', 'definirConductivite', 'indicateurs', 'lireExperience'
  ].forEach(function (nom) {
    moteur[nom] = function () {
      if (typeof Dozzz[nom] !== 'function') throw new Error('Fonction absente du moteur : ' + nom);
      return Dozzz[nom].apply(Dozzz, arguments);
    };
  });
  // Les autres fonctions du moteur passent aussi par ici, sous leur nom.
  Object.keys(Dozzz).forEach(function (nom) {
    if (typeof Dozzz[nom] === 'function' && /^[a-z]/.test(nom) && !moteur[nom]) {
      moteur[nom] = function () { return Dozzz[nom].apply(Dozzz, arguments); };
    }
  });
  /** Le moteur sait-il faire cela ? Sert à masquer un bouton plutôt qu'à échouer. */
  moteur.peut = function (nom) { return typeof Dozzz[nom] === 'function'; };
  moteur.toutes = function () { return Dozzz.catalogue().toutes; };
})(typeof globalThis !== 'undefined' ? globalThis : self);
