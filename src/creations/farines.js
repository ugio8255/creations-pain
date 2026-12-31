// Farines de chaque création du menu, telles que les sources les nomment. Lecture seule : aucun calcul ne s'en sert.
//   cles        ingrédients concernés dans pesees ; plusieurs références peuvent viser le même
//   pour        usage dans la création
//   nom         nom exact dans la source ; ABSENT si elle ne précise pas la farine
//   nature      grain et degré d'extraction ; force : protéines, W
//   choix       choix français, toujours présenté comme un essai si la source n'est pas française
//   limite      ce qui n'est pas établi ; vigilance : seulement si fondée par la source ou la nature de la farine
//   sources     fiches consultées en plus de celles de la création
export const NON_PRECISEE = 'Farine non précisée par la source'

const INCONNUES = 'Protéines et W non publiés par la source.'
const T65 = 'Blé tendre, type 65 : 0,62 à 0,75 % de cendres.'
const LIMITE_TYPE = 'Le type T indique le taux de cendres, pas la force : deux farines du même type peuvent se comporter différemment.'

const toutUsage = (x) => ({
  nom: 'King Arthur Unbleached All-Purpose Flour',
  nature: 'Farine blanche de blé, non blanchie. Taux d’extraction non publié.',
  force: '11,7 % de protéines selon le fabricant ; W non publié.',
  choix: 'Essayer une T55 affichant environ 11,7 % de protéines.',
  limite: 'Équivalence exacte non établie. Le fabricant déclare équivalente à une T55 une autre de ses farines, Sir Galahad, qui a le même taux de protéines.',
  sources: ['kaFarinePain', 'kaGalahad'],
  ...x,
})
const aPain = (x) => ({
  nom: 'King Arthur Unbleached Bread Flour',
  nature: 'Farine blanche de blé, non blanchie. Taux d’extraction non publié.',
  force: '12,7 % de protéines selon le fabricant ; W non publié.',
  choix: 'Essayer une farine blanche affichant environ 12,7 % de protéines. Choisir sur ce taux plutôt que sur le type T.',
  limite: 'Aucune équivalence avec un type français établie.',
  vigilance: 'Pâte très hydratée : une farine moins riche en protéines absorbe en général moins d’eau et donne une pâte plus coulante.',
  sources: ['kaFarinePain'],
  ...x,
})
const juliette = {
  cles: ['farine'], pour: 'Farine', nom: 'Farine type 45',
  nature: 'Blé tendre, type 45 : moins de 0,50 % de cendres. La boutique du site propose la « Farine de blé Type 45 Juliette » (Moulins Soufflet).',
  force: 'Protéines et W non publiés, ni par la recette ni par la fiche de la boutique.',
  choix: 'T45, comme la source.', limite: LIMITE_TYPE, sources: ['juliette', 'typesFarine'],
}
const levainInconnu = {
  cles: ['levain'], pour: 'Farine du levain', nature: 'La source écrit seulement « levain liquide » ou « levain naturel ».', force: INCONNUES,
  limite: 'Aucune farine à recommander d’après la source.',
}
const t65Kayser = {
  cles: ['farine'], pour: 'Farine de blé', nom: 'Farine de blé T65', nature: T65, force: INCONNUES,
  choix: 'T65, comme la source.', limite: LIMITE_TYPE, sources: ['typesFarine'],
}

export const FARINES = {
  mieLevain: [
    toutUsage({
      cles: ['farine', 'levain'], pour: 'Pâte et levain', nom: 'White flour (11.7% protein; King Arthur All-Purpose Flour)',
      nature: 'Farine blanche de blé, à teneur moyenne en protéines (« medium-protein white flour or all-purpose flour »). Taux d’extraction non publié.',
      force: '11,7 % de protéines selon la source ; W non publié.',
      vigilance: 'Si le pain s’affaisse, la source conseille de retirer 20 g d’eau ou de lait de la recette d’origine pour s’adapter à sa farine.',
    }),
  ],
  mieLevure: [juliette],
  mieComplet: [
    {
      cles: ['farineComplete'], pour: 'Farine de blé complet', nom: 'King Arthur Golden Wheat Flour',
      nature: 'Farine complète de blé blanc dur.',
      force: '12,2 % de protéines selon le fabricant ; W non publié.',
      choix: 'Essayer une farine complète T150 fine : choix à valider par un essai.',
      limite: 'Équivalence exacte non établie. T110 non recommandée ici : elle est semi-complète et ne correspond pas au 100 % complet.',
      vigilance: 'Absorption d’eau à surveiller, elle varie avec la finesse du son. Une T150 de blé roux peut donner un goût plus marqué : le fabricant décrit son blé blanc comme plus doux.',
      sources: ['kaGolden', 'kaGoldenSac', 'typesFarine'],
    },
    {
      cles: ['fecule'], pour: 'Farine de pomme de terre', nom: 'Potato flour, or dried potato flakes',
      nature: 'Pomme de terre, sans blé. La source admet à la place le même poids de flocons pour purée.',
      force: 'Sans objet : pas de gluten.',
      choix: 'Flocons de pomme de terre pour purée, 46 g pour la recette d’origine : remplacement donné par la source.',
      limite: 'Marque et finesse non précisées par la source.',
      vigilance: 'Ne pas confondre avec la fécule, qui est de l’amidon seul : la source ne la propose pas.',
    },
  ],
  campagne: [
    t65Kayser,
    {
      cles: ['seigle'], pour: 'Farine de seigle', nom: 'Farine de seigle', nature: 'Seigle ; type et degré d’extraction non précisés par la source.', force: INCONNUES,
      limite: 'Aucun type de seigle à recommander d’après la source.',
      vigilance: 'Plus le seigle est complet, plus il absorbe d’eau.',
    },
    levainInconnu,
  ],
  completT150: [
    {
      cles: ['farineComplete'], pour: 'Pâte', nom: 'Farine complète bio T150', nature: 'Blé complet, type 150 : plus de 1,40 % de cendres. Mouture non précisée.', force: INCONNUES,
      choix: 'T150 bio, comme la source.', limite: 'Finesse, protéines et W non précisés.',
      vigilance: 'Absorption variable selon la finesse du son : la source prévoit d’ajouter de l’eau en fin de pétrissage si besoin.', sources: ['typesFarine'],
    },
    {
      cles: ['levain'], pour: 'Levain dur', nom: 'Levain dur T150', nature: 'Farine T150 ; bio non précisé pour le levain.', force: INCONNUES,
      choix: 'T150, comme la source.', limite: 'Proportions de farine et d’eau du levain non données.',
    },
  ],
  cereales: [t65Kayser, levainInconnu],
  seigleNoix: [
    {
      cles: ['seigle', 'levain'], pour: 'Seigle complet, pâte et levain', nom: 'Whole Rye', nature: 'Seigle complet, son compris.', force: INCONNUES,
      choix: 'Prendre une farine de seigle complète, ou intégrale.', limite: 'Marque et finesse non précisées ; aucun type T français établi.',
      vigilance: 'Le seigle forme peu de gluten : pâte collante, c’est normal. Contrôler l’hydratation au mélange, comme la source le demande.',
    },
    {
      cles: ['seigleMoyen'], pour: 'Seigle moyen', nom: 'Medium Rye', nature: 'Seigle dit « moyen » ; degré d’extraction non précisé.', force: INCONNUES,
      limite: 'Aucun type T français établi : la source ne permet pas de recommander une farine précise.',
    },
    {
      cles: ['farine'], pour: 'Farine de blé', nom: 'King Arthur Sir Galahad Flour', nature: 'Farine blanche de blé, 0,50 % de cendres, maltée et enrichie.',
      force: '11,7 % de protéines selon le fabricant ; W non publié.',
      choix: 'T55 : équivalence déclarée par le fabricant.', limite: 'Une T55 française n’est pas forcément maltée ni aussi riche en protéines : viser environ 11,7 %.',
      sources: ['kaGalahad'],
    },
  ],
  burger: [toutUsage({ cles: ['farine'], pour: 'Farine' })],
  ciabatta: [aPain({ cles: ['farineBiga', 'farine'], pour: 'Biga et pâte' })],
  briocheNature: [juliette],
  briocheLevure: [
    {
      cles: ['farine'], pour: 'Première moitié', nom: 'Farine type 55', nature: 'Blé tendre, type 55 : 0,50 à 0,60 % de cendres.', force: INCONNUES,
      choix: 'T55, comme la source.', limite: LIMITE_TYPE, sources: ['typesFarine'],
    },
    {
      cles: ['farine'], pour: 'Seconde moitié', nom: 'Gruau', nature: 'Farine de gruau, issue de blé de force ; type non précisé par la source.', force: INCONNUES,
      choix: 'Farine de gruau. Repère : en Label Rouge, elle est de type 45, avec au moins 12,5 % de protéines sur matière sèche et un W d’au moins 250.',
      limite: 'La source ne demande pas le Label Rouge : ces seuils ne viennent pas d’elle.',
      vigilance: 'Beaucoup de beurre : une farine trop faible rend la pâte difficile à lier.', sources: ['gruauInao'],
    },
  ],
  briocheTressee: [
    {
      cles: ['farine'], pour: 'Farine', nom: 'Farine de Gruau type 45', nature: 'Gruau de blé, type 45. La boutique du site propose la « Farine de Gruau Bagatelle T45 » Label Rouge (Moulin Maury).',
      force: 'Non publiés par la recette. Bagatelle : 12 g de protéines pour 100 g ; W 250 au moins pour le Label Rouge.',
      choix: 'Gruau T45, comme la source.', limite: 'La recette n’impose ni marque, ni protéines, ni W.', sources: ['bagatelle', 'gruauInao'],
    },
  ],
  briochettesChocolat: [juliette],
  pizzaNapolitaine: [
    {
      cles: ['farine'], pour: 'Farine 00', nom: 'Wheat flour type “00”', nature: 'Blé tendre, type italien 00 : moins de 0,55 % de cendres.',
      force: '11,5 à 13,5 % de protéines ; W 250 à 320 ; P/L 0,50 à 0,70 ; absorption 55 à 62 %.',
      choix: 'Farine italienne 00 respectant ces valeurs. À défaut, farine blanche française choisie sur W 250 à 320 et les protéines, non sur le type T.',
      limite: 'Équivalence entre 00 et un type T non établie par le document lu.',
      vigilance: 'La quantité de farine pour 1 litre d’eau dépend de son absorption.',
    },
    {
      cles: ['farine'], pour: 'Ou farine 0', nom: 'Flour type “0”', nature: 'Blé tendre, type italien 0 : moins de 0,65 % de cendres.',
      force: '11 à 13,5 % de protéines ; W 250 à 320 ; P/L 0,55 à 0,70 ; absorption 55 à 62 %.',
      choix: 'Mêmes critères que pour la 00.', limite: 'Équivalence entre 0 et un type T non établie par le document lu.',
    },
  ],
  pizzaRomaine: [
    {
      cles: ['farine'], pour: 'Farine', nom: 'Farina di grano tenero 00 o 0', nature: 'Blé tendre, type italien 00 ou 0, sans additif.',
      force: '15 à 16 % de protéines ; W 300 à 380 ; P/L 0,50 à 0,60 ; absorption 58 à 62 %.',
      choix: 'Farine de force choisie sur ces valeurs, non sur le type T.', limite: 'Équivalence avec un type T non établie.',
      vigilance: 'Une farine courante est trop faible pour 80 % d’eau et environ 48 h de maturation.',
    },
  ],
  focaccia: [toutUsage({ cles: ['farine'], pour: 'Farine', vigilance: 'Pâte très hydratée, montée par des plis : une T55 plus pauvre en protéines peut donner une pâte trop coulante.' })],
  pita: [toutUsage({ cles: ['farine'], pour: 'Farine' })],
  croissant: [
    {
      cles: ['farine'], pour: 'Première moitié', nom: 'Farine de tradition', nature: 'Blé ; type non précisé par la source.', force: INCONNUES,
      choix: 'Farine de blé vendue sous le nom « tradition ».', limite: 'Type T, protéines et W non précisés.',
    },
    {
      cles: ['farine2'], pour: 'Seconde moitié', nom: 'Farine à haute teneur en gluten', nature: 'Blé ; type non précisé par la source.', force: 'Taux de protéines et W non chiffrés par la source.',
      choix: 'Farine de force. Repère emprunté à une autre recette de la même marque, la brioche feuilletée : T45 à environ 14 % de protéines.',
      limite: 'La recette du croissant ne donne elle-même ni type ni taux.', sources: ['elleVireBrioche'],
      vigilance: 'Une farine trop faible se déchire plus facilement au tourage.',
    },
  ],
  painChocolat: [
    {
      cles: ['farine'], pour: 'Farine', nom: 'Farine de Gruau', nature: 'Farine de gruau, issue de blé de force ; type non précisé par la source.', force: INCONNUES,
      choix: 'Farine de gruau. Repère : en Label Rouge, elle est de type 45, avec au moins 12,5 % de protéines sur matière sèche et un W d’au moins 250.',
      limite: 'La source ne demande pas le Label Rouge : ces seuils ne viennent pas d’elle.', sources: ['gruauInao'],
    },
  ],
  briocheFeuilletee: [
    {
      cles: ['farine'], pour: 'Farine T45', nom: 'Farine T45 (environ 14 % de protéines)', nature: 'Blé tendre, type 45 : moins de 0,50 % de cendres.', force: 'Environ 14 % de protéines selon la source ; W non publié.',
      choix: 'T45 de force, à environ 14 % de protéines, comme la source.', limite: 'Marque et W non précisés.',
      vigilance: 'Une T45 ordinaire a souvent moins de protéines : vérifier le sachet.', sources: ['typesFarine'],
    },
    {
      cles: ['farine2'], pour: 'Farine T55', nom: 'Farine T55 (environ 11 % de protéines)', nature: 'Blé tendre, type 55 : 0,50 à 0,60 % de cendres.', force: 'Environ 11 % de protéines selon la source ; W non publié.',
      choix: 'T55 à environ 11 % de protéines, comme la source.', limite: 'Marque et W non précisés.', sources: ['typesFarine'],
    },
  ],
}
