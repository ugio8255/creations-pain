import { appretBrioche, cuireBrioche, demoulerBrioche, faconnerBrioche, g, oeufs, preparerLevain } from '../lib/guide.js'
import { v } from '../lib/sources.js'

export default {
  nom: 'Brioche au levain liquide', categorie: 'brioche', confiance: 'estimation',
  alerte: 'La formule vient de petits pains briochés au levain, cuits sans moule. Le coefficient, le façonnage et la cuisson en moule sont adaptés de la brioche à la levure.',
  pesees: { farine: 278, farineComplete: 185, lait: 148, oeufs: 185, levain: 185, beurre: 162, sucre: 46, sel: 10 },
  coef: { defaut: 285, min: 285, max: 333, confiance: 'estimation', note: 'Repris de la brioche à la levure, faute de source propre.' },
  coeur: [88, 93], poidsCuisson: [467, 660], sources: ['buns'],
  valeurs: [
    v('Formule', 'adaptée de petits pains briochés', 'estimation', ['buns'], 'Aucune formule professionnelle en moule trouvée. L’hydratation de leur levain n’est pas précisée ; l’application suppose 100 %.'),
    v('Remplissage', '285 g/L', 'estimation', [], 'Repris de la brioche à la levure.'),
    v('Cuisson', '180 °C, 30 à 40 min', 'estimation', [], 'Reprise de la brioche à la levure.'),
    v('À cœur', '88 à 93 °C', 'varie', ['thermo'], 'Un autre article du même site donne 82 à 88 °C.'),
  ],
  guide(o) {
    const { p, ajouter } = o
    preparerLevain(o, { provisoire: true })
    ajouter('melange', 'Mélanger sans le beurre', `Mélanger ${oeufs(p.oeufs)}, ${g(p.sucre)} de sucre, ${g(p.lait)} de lait froid et ${g(p.levain)} de levain. Ajouter ${g(p.sel)} de sel, ${g(p.farine)} de farine blanche et ${g(p.farineComplete)} de farine complète. Laisser reposer couvert.`, { duree: [10, 10] })
    ajouter('petrissage', 'Pétrir', 'Pétrir jusqu’à ce que la pâte se décolle des parois.', { duree: [4, 6] })
    ajouter('beurre', 'Incorporer le beurre', `Ajouter ${g(p.beurre)} de beurre souple, non fondu, morceau par morceau. Si la pâte chauffe trop, la refroidir 15 min.`, { duree: [8, 10] })
    ajouter('pointage', 'Pointage avec rabats', 'Deux séries de rabats espacées de 30 min, la première 30 min après le pétrissage. Laisser gonfler, puis passer au froid.', { duree: [60, 120], ref: [22, 24], provisoire: true })
    ajouter('froid', 'Repos au réfrigérateur', 'Couvrir. Une nuit est possible : la pâte froide se façonne mieux.', { duree: [60, 120] })
    faconnerBrioche(o, { provisoire: true })
    appretBrioche(o, { duree: [150, 180], ref: [22, 24], provisoire: true })
    cuireBrioche(o, true)
    demoulerBrioche(o)
  },
}
