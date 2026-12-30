// Catalogue. Pour ajouter une création : un fichier sur le modèle des autres, puis une ligne dans CREATIONS.
// Champs obligatoires (contrôlés par les tests) :
//   nom, categorie     affichés dans le menu
//   confiance          confirme | varie | estimation ; « estimation » affiche « Provisoire » et exige une alerte
//   pesees             poids de la formule source, clés de INGREDIENTS
//   coef               remplissage en g/L : defaut, min, max, confiance, note
//   coeur, poidsCuisson, sources, valeurs (détail dans l'Aide), guide
// La clé d'une création est enregistrée avec les réglages : ne pas la renommer.
import mieLevain from './mieLevain.js'
import mieLevure from './mieLevure.js'
import briocheLevain from './briocheLevain.js'
import briocheLevure from './briocheLevure.js'

export const CATEGORIES = { mie: 'Pains de mie', brioche: 'Brioches' }

export const CREATIONS = { mieLevain, mieLevure, briocheLevain, briocheLevure }

export const INGREDIENTS = {
  farine: 'Farine', farineComplete: 'Farine complète de blé blanc', eau: 'Eau', lait: 'Lait entier', oeufs: 'Œufs',
  levain: 'Levain liquide (100 %)', levure: 'Levure fraîche', beurre: 'Beurre doux', sucre: 'Sucre', miel: 'Miel', sel: 'Sel',
}

export const estProvisoire = (c) => c.confiance === 'estimation'
