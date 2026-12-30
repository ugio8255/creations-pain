import { repartir } from '../lib/calculs.js'
import { appretMie, cuire, demouler, faconnerMie, g } from '../lib/guide.js'
import { v } from '../lib/sources.js'

export default {
  nom: 'Pain de mie au levain liquide', categorie: 'mie', niveau: 'A', modes: ['moule', 'poids'],
  agent: 'Levain liquide seul',
  pesees: { farine: 764, eau: 330, levain: 149, lait: 184, beurre: 100, miel: 58, sel: 15 },
  coef: { source: 339, defaut: 360, min: 245, max: 381, note: 'La source met 800 g dans 2,36 litres, soit 339 g/L. Le départ à 360 g/L correspond à 850 g dans le même moule.' },
  conditions: '1 600 g de pâte pour 2 pains de 800 g ; moules Pullman 9 × 4 × 4 pouces, environ 2,36 litres.',
  confiance: 'Élevée pour la formule.',
  limites: ['Très gros moule : cuisson à valider par la température à cœur.'],
  levain: { hydratation: 100 },
  coeur: [93, 95], poidsCuisson: [800, 900], sources: ['loaf'],
  valeurs: [
    v('Formule', 'complète', 'confirme', ['loaf'], 'Pourcentages recalculés sur la farine totale, levain compris.'),
    v('Remplissage', '360 g/L, de 339 à 381', 'varie', ['loaf', 'calvel', 'wordloaf'], 'Calculé à partir de 800-900 g pour un moule de 2,36 litres. Autres repères : 245 à 275 g/L attribués à R. Calvel, 333 g/L pour Wordloaf. Des valeurs jusqu’à 490 g/L circulent, non retrouvées dans les pages relues.'),
    v('Cuisson', '220 °C 15 min, puis 175 °C 30-35 min', 'confirme', ['loaf'], 'Pour 800 à 900 g de pâte.'),
    v('À cœur', '93 à 95 °C', 'confirme', ['loaf']),
  ],
  guide(o) {
    const { p, couvercle, ajouter } = o
    const e = repartir(p.eau, { autolyse: 305, ajout: 25 })
    const l = repartir(p.levain, { chef: 7, farine: 71, eau: 71 })
    ajouter('levain', 'Préparer le levain', `Mélanger ${g(l.chef)} de levain mûr, ${g(l.farine)} de farine et ${g(l.eau)} d'eau, soit ${g(p.levain)}. Prévoir un peu plus pour les pertes et pour garder du levain. Prêt quand il est gonflé et plein de bulles.`,
      { duree: [660, 720], ref: [23, 24] })
    ajouter('melange', 'Mélanger, puis autolyse', `Mélanger à vitesse lente ${g(p.farine)} de farine, ${g(p.lait)} de lait, ${g(e.autolyse)} d'eau et les ${g(p.levain)} de levain. Couvrir et laisser reposer. Viser une pâte à environ 25 °C.`, { duree: [30, 30] })
    ajouter('ajouts', 'Ajouter miel, sel et eau', `Ajouter ${g(p.miel)} de miel, ${g(p.sel)} de sel et les ${g(e.ajout)} d'eau restants. Pétrir jusqu'à ce que la pâte s'accroche au crochet.`, { duree: [8, 10] })
    ajouter('beurre', 'Incorporer le beurre', `Ajouter ${g(p.beurre)} de beurre à température ambiante, morceau par morceau, en attendant que chacun soit absorbé. La pâte reste très souple.`, { duree: [5, 8] })
    ajouter('pointage', 'Pointage avec rabats', 'Trois séries de rabats espacées de 30 min, la première après 30 min, puis repos couvert. Prêt vers +40 % de volume : pâte bombée et pleine de bulles.', { duree: [240, 300], ref: [23, 24] })
    faconnerMie(o, 'Bouler, puis laisser détendre 30 à 35 min. ')
    appretMie(o, { duree: [165, 180], ref: [23, 24] })
    cuire(o, `${couvercle ? 'Fermer le couvercle.' : 'Sans couvercle, dorer à l’œuf battu avec un peu de lait.'} Enfourner à 220 °C pendant 15 min, puis baisser à 175 °C.`, [45, 50])
    demouler(o, 'Attendre 10 min, démouler, puis laisser refroidir complètement sur une grille avant de trancher : 1 à 2 h.')
  },
}
