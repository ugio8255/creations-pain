import { appretBrioche, cuireBrioche, demoulerBrioche, faconnerBrioche, g, oeufs } from '../lib/guide.js'
import { v } from '../lib/sources.js'

export default {
  nom: 'Brioche Nanterre', categorie: 'brioche', niveau: 'A', modes: ['moule', 'poids'],
  agent: 'Levure fraîche',
  pesees: { farine: 270, oeufs: 162, levure: 10, beurre: 175, sucre: 37, sel: 5 },
  coef: { source: 285, defaut: 285, min: 285, max: 333, note: 'Même valeur pour les trois moules de la source, en volume nominal.' },
  noms: { farine: 'Farine (moitié T55, moitié gruau)', beurre: 'Beurre froid' },
  conditions: 'Environ 659 g de pâte en 4 boules, moule de 30 × 11 × 7 cm, 2,31 litres.',
  confiance: 'Moyenne à élevée.',
  limites: ['Formule d’un MOF, reprise par un site qui dit avoir ajouté un peu de farine.', 'Moule aux bords inclinés : mesurer le volume à l’eau.'],
  coeur: [88, 93], poidsCuisson: [467, 660], sources: ['urraca'],
  valeurs: [
    v('Formule', 'complète', 'varie', ['urraca'], 'Recette d’un MOF, reprise par un site qui indique avoir ajouté un peu de farine. D’autres formules vont de 40 à 80 % de beurre.'),
    v('Remplissage', '285 g/L', 'varie', ['urraca', 'wordloaf'], 'Même valeur pour les trois moules de la source. Wordloaf : 333 g/L.'),
    v('Apprêt', '1 h 30 à 2 h 30', 'varie', ['urraca', 'dubocal'], '1 h 30 à 25 °C, 2 h à 21 °C selon Du bocal à l’assiette.'),
    v('Cuisson', '180 °C, 30 à 40 min', 'confirme', ['urraca'], 'Pour 470 à 660 g de pâte. Aucune durée sourcée au-delà.'),
    v('À cœur', '88 à 93 °C', 'varie', ['thermo'], 'Un autre article du même site donne 82 à 88 °C.'),
  ],
  guide(o) {
    const { p, ajouter } = o
    ajouter('melange', 'Mélanger sans le beurre', `Garder ${g(p.beurre)} de beurre au frais. Mettre dans la cuve ${oeufs(p.oeufs)}, ${g(p.sucre)} de sucre et ${g(p.sel)} de sel, puis ${g(p.farine)} de farine (moitié T55, moitié gruau). Émietter ${g(p.levure)} de levure fraîche sur la farine, à l'écart du sel. Pas d'autolyse dans cette formule.`)
    ajouter('petrissage', 'Pétrir', 'Pétrir longtemps, jusqu’à une pâte lisse et très élastique, avant tout ajout de beurre. Durée indiquée au robot, en vitesse 3 sur 10.', { duree: [30, 30] })
    ajouter('beurre', 'Incorporer le beurre', 'Ajouter le beurre froid en gros cubes, un quart à la fois. Continuer jusqu’à ce que la pâte soit brillante et ne colle plus à la cuve.')
    ajouter('pointage', 'Pointage', 'Laisser lever couvert à température ambiante, sans rabats.', { duree: [60, 60] })
    ajouter('froid', 'Repos au réfrigérateur', 'Filmer au contact. Une nuit est l’idéal : la pâte froide se façonne mieux.', { duree: [240, 720] })
    faconnerBrioche(o)
    appretBrioche(o, { duree: [90, 150], ref: [20, 25] })
    cuireBrioche(o)
    demoulerBrioche(o)
  },
}
