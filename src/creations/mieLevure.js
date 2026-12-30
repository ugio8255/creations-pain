import { appretMie, cuire, demouler, faconnerMie, g } from '../lib/guide.js'
import { v } from '../lib/sources.js'

export default {
  nom: 'Pain de mie à la levure fraîche', categorie: 'mie', niveau: 'A', modes: ['moule', 'poids'],
  agent: 'Levure fraîche',
  pesees: { farine: 500, eau: 100, lait: 200, levure: 20, beurre: 50, sucre: 20, sel: 10 },
  coef: { defaut: 370, min: 245, max: 371, note: 'Calculé à partir des contenances annoncées des moules (2,43 et 4 litres) ; dimensions intérieures non vérifiées.' },
  conditions: 'Environ 900 g de pâte, moule à pain de mie avec couvercle, présenté comme 27 × 10 cm.',
  confiance: 'Élevée pour la formule, moyenne pour l’origine du coefficient.',
  limites: ['Coefficient à confirmer en mesurant le volume du moule à l’eau.'],
  coeur: [88, 95], poidsCuisson: [900, 1150], sources: ['philippe'],
  valeurs: [
    v('Formule', 'complète', 'confirme', ['philippe'], 'Lait et eau donnés en centilitres, comptés à 10 g par cl.'),
    v('Remplissage', '370 g/L', 'varie', ['philippe', 'calvel', 'wordloaf'], 'Calculé à partir des quantités du chef pour ses moules de 2,43 et 4 litres. Autres repères : 245 à 275 g/L attribués à R. Calvel, 333 g/L pour Wordloaf.'),
    v('Cuisson', '180 °C, 35 à 45 min', 'varie', ['philippe', 'kingarthur'], 'King Arthur retire le couvercle après 25 min.'),
    v('À cœur', '88 à 95 °C', 'varie', ['kingarthur', 'loaf'], 'King Arthur : 88 °C ; The Perfect Loaf : 93 à 95 °C.'),
  ],
  guide(o) {
    const { p, couvercle, ajouter } = o
    ajouter('melange', 'Mélanger', `Mélanger ${g(p.farine)} de farine, ${g(p.sucre)} de sucre et ${g(p.sel)} de sel. Ajouter ${g(p.levure)} de levure fraîche, ${g(p.lait)} de lait tiédi à 25-30 °C, ${g(p.eau)} d'eau et ${g(p.beurre)} de beurre fondu. Pétrir à petite vitesse jusqu'à ce que tout soit lié. Pas d'autolyse dans cette formule.`)
    ajouter('petrissage', 'Pétrir', 'Pétrir à vitesse moyenne. La pâte se décolle de la cuve et s’étire en un voile fin sans se déchirer.', { duree: [8, 10] })
    ajouter('pointage', 'Pointage', 'Laisser lever couvert, sans rabats, jusqu’à ce que le volume double. Chasser ensuite le gaz avec le poing.', { duree: [30, 60], ref: [28, 30] })
    faconnerMie(o)
    appretMie(o, { duree: [30, 45], ref: [28, 28] })
    // King Arthur : 35-45 min à 177 °C ; Chef Philippe : 45 min à 180 °C.
    cuire(o, `${couvercle ? 'Fermer complètement le couvercle.' : 'La source cuit avec un couvercle : sans lui, surveiller la couleur.'} Préchauffer à 220 °C, puis baisser à 180 °C dès l'enfournement (four ventilé).`, [35, 45], !couvercle)
    demouler(o, 'Démouler à chaud sur une grille, puis laisser refroidir complètement avant de trancher.')
  },
}
