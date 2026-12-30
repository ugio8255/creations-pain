// Catalogue. Ajouter une création : une entrée dans le fichier de sa catégorie. Champs contrôlés par les tests :
//   nom, categorie, niveau   A : formule complète ; B : « Provisoire », voir aussi HORS_MENU
//   modes                    moule | poids | pieces | plaque | detrempe ; le premier sert de repli
//   agent, sources, conditions, confiance, limites
//   pesees                   grammes de la source, clés de INGREDIENTS ; noms : libellés propres à la création
//   levain                   hydratation (%), hypothese: true si la source ne la donne pas
//   reglables                ingrédients donnés en fourchette par la source
//   hors, finition, tourage  hors du poids de pâte : cuillères, garnitures, beurre de tourage
//   coef                     g/L ; ABSENT si non établi : le dosage par moule est alors bloqué jusqu'à un essai
//   plaque                   coefficient en g/cm² ; pieces : nombre et formats
//   etapes, cuisson          cuisson.reference obligatoire ; ou guide(o) pour un guide sur mesure
// La clé d'une création est enregistrée avec les réglages : ne pas la renommer.
import mieLevain from './mieLevain.js'
import mieLevure from './mieLevure.js'
import briocheNanterre from './briocheNanterre.js'
import painsEnMoule from './painsEnMoule.js'
import painsSpeciaux from './painsSpeciaux.js'
import brioches from './brioches.js'
import pizzas from './pizzas.js'
import viennoiseries from './viennoiseries.js'

export const CATEGORIES = {
  mie: 'Pains de mie et pains en moule', speciaux: 'Pains spéciaux', brioche: 'Brioches et pâtes levées sucrées',
  pizza: 'Pizza, focaccia et pains plats', viennoiserie: 'Viennoiseries',
}

const { briocheNature, briocheLevain, ...autresBrioches } = brioches
export const CREATIONS = {
  mieLevain, mieLevure, ...painsEnMoule, ...painsSpeciaux,
  // briocheLevure : clé d'origine de la Nanterre, gardée pour les coefficients déjà enregistrés.
  briocheNature, briocheLevain, briocheLevure: briocheNanterre, ...autresBrioches,
  ...pizzas, ...viennoiseries,
}

/**
 * Créations gardées avec leurs formules et leurs sources, mais pas proposées, en attendant validation.
 * Pour en réactiver une : retirer sa clé de cette liste.
 */
export const HORS_MENU = ['multicereales', 'westphalien', 'shokupan', 'campagneMoule', 'briocheLevain', 'kouglof', 'focacciaLevain', 'naan', 'painRaisins']
export const MENU = Object.fromEntries(Object.entries(CREATIONS).filter(([id]) => !HORS_MENU.includes(id)))
export const REPLI = 'mieLevain'

export const INGREDIENTS = {
  farine: 'Farine', farine2: 'Farine, second type', farineComplete: 'Farine complète', seigle: 'Farine de seigle', seigleMoyen: 'Farine de seigle moyen',
  farineBiga: 'Farine à pain, biga', farineTangzhong: 'Farine forte, tangzhong',
  eau: 'Eau', eauBiga: 'Eau froide, biga', eauTangzhong: 'Eau, tangzhong', lait: 'Lait entier', laitTangzhong: 'Lait entier, tangzhong', laitPoudre: 'Lait en poudre', yaourt: 'Yaourt nature entier',
  oeufs: 'Œufs', oeufsLait: 'Œufs complétés de lait écrémé', levain: 'Levain liquide (100 %)', levainOuPate: 'Levain liquide ou pâte fermentée',
  levure: 'Levure fraîche', levureInstantanee: 'Levure instantanée', beurre: 'Beurre doux', beurreSale: 'Beurre demi-sel', huile: 'Huile d’olive vierge extra',
  sucre: 'Sucre', sucreBrun: 'Sucre brun', sucreInverti: 'Sucre inverti', cassonade: 'Cassonade', miel: 'Miel', sel: 'Sel',
  fecule: 'Farine de pomme de terre', avoine: 'Flocons d’avoine', flocons: 'Flocons de blé malté ou d’avoine', semouleMais: 'Semoule de maïs', bleConcasse: 'Blé concassé',
  tournesol: 'Graines de tournesol', graines: 'Céréales et graines mélangées', noix: 'Noix', raisins: 'Raisins',
}

export const nomIngredient = (c, k) => c.noms?.[k] ?? INGREDIENTS[k]
export const estProvisoire = (c) => c.niveau === 'B'
/** Le volume d'un moule a-t-il un sens pour cette création ? */
export const parVolume = (c) => c.modes.includes('moule')
