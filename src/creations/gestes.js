// Rabats, préfaçonnage, façonnage et ressuage de chaque création du menu, tels que les sources les décrivent.
// Les formules, durées et cuissons restent dans les fichiers de catégorie : ce fichier ne fait que compléter le guide.
//   rabats, faconnage   etat : precise | partiel | absent ; texte : résumé de la fiche ; sources
//   ressuage            seulement si la source ne dit rien : phrase affichée avec la cuisson
//   etapes              toutes les étapes, dans l'ordre : [phase, clé, changements]
//                       clé déjà présente dans le guide : l'étape est reprise, avec les changements donnés
//                       clé nouvelle : titre et texte obligatoires
//                       texte : chaîne, ou fonction (texte d'origine, forme du moule)
// Les clés sont enregistrées avec les étapes cochées : ne pas les renommer.
export const PHASES = {
  preparation: 'Préparation', petrissage: 'Pétrissage', pointage: 'Pointage', rabats: 'Rabats', froid: 'Repos au froid', tourage: 'Tourage',
  prefaconnage: 'Préfaçonnage et détente', faconnage: 'Façonnage', appret: 'Apprêt', etalage: 'Étalage', finition: 'Finition', cuisson: 'Cuisson', ressuage: 'Ressuage',
}
export const ETATS = { precise: 'Précisé par la source', partiel: 'En partie précisé par la source', absent: 'Non précisé par la source' }

const SANS_RESSUAGE = 'Ressuage : non précisé par la source. Repère général dans l’Aide.'
const SANS_RABATS = 'La source ne mentionne aucun rabat.'
const LEXIQUE = 'Le lexique du site définit « rompre » ainsi : rabattre la pâte en la repliant plusieurs fois sur elle-même, pour chasser le gaz et la ramener à son volume initial.'
const rompre = (quand, geste) => ({ titre: 'Rompre la pâte, 1 fois', texte: `${quand} ${geste} ${LEXIQUE}` })
// Le geste de la source vaut pour un moule long ; les autres formes gardent le façonnage adapté, déjà signalé.
const enMoule = (geste, retire = '') => (base, forme) => (forme === 'rectangulaire' ? `${geste} ` : '') + base.replace(retire, '')
const BOULER = 'Bouler, puis laisser détendre 30 à 35 min. '

export const GESTES = {
  mieLevain: {
    rabats: { etat: 'precise', sources: ['loaf'], texte: '3 séries espacées de 30 min, la première 30 min après le début du pointage. 4 plis par série.' },
    faconnage: { etat: 'precise', sources: ['loaf'], texte: 'Boule, détente de 30 à 35 min, puis cylindre serré, soudure en dessous. La source ne traite que des moules longs.' },
    etapes: [
      ['preparation', 'levain'], ['petrissage', 'melange'], ['petrissage', 'ajouts'], ['petrissage', 'beurre'],
      ['pointage', 'pointage', { titre: 'Pointage', texte: 'Laisser lever couvert, avec les rabats de l’étape suivante au début. Prêt vers +40 % de volume : pâte lisse, bombée au bord et pleine de bulles. Sinon, attendre encore 15 min et vérifier à nouveau.' }],
      ['rabats', 'rabats', { titre: 'Rabats : 3 séries, toutes les 30 min', texte: 'Première série 30 min après le début du pointage. Mains mouillées, saisir un bord, l’étirer et le replier par-dessus la pâte. Tourner le bac d’un demi-tour et recommencer, puis d’un quart de tour, puis encore d’un demi-tour : 4 plis par série. Laisser ensuite reposer couvert jusqu’à la fin du pointage.' }],
      ['prefaconnage', 'prefaconnage', { titre: 'Bouler et laisser détendre', texte: 'Former une boule moyennement serrée, puis la laisser sur le plan de travail jusqu’à ce qu’elle se relâche.', duree: [30, 35] }],
      ['faconnage', 'faconnage', { texte: enMoule('Retourner la boule sur le plan légèrement fariné. Replier les côtés gauche et droit vers le milieu, en les chevauchant un peu. Rouler en partant du bord le plus éloigné.', BOULER) }],
      ['appret', 'appret'], ['cuisson', 'cuisson'], ['cuisson', 'coeur'], ['ressuage', 'demoulage'],
    ],
  },
  mieLevure: {
    rabats: { etat: 'precise', sources: ['philippe'], texte: 'Pas de série de rabats : la pâte est rompue une seule fois, à la fin du pointage.' },
    faconnage: { etat: 'precise', sources: ['philippe'], texte: 'Un seul boudin régulier, soudure en dessous. Ni préfaçonnage ni détente dans la source.' },
    etapes: [
      ['petrissage', 'melange'], ['petrissage', 'petrissage'],
      ['pointage', 'pointage', { texte: 'Mettre la pâte en boule et laisser lever couvert, jusqu’à ce que le volume double.' }],
      ['rabats', 'rabats', rompre('Quand la pâte a doublé,', 'y plonger le poing pour chasser le gaz.')],
      ['faconnage', 'faconnage', { texte: enMoule('Disposer la pâte en long et la rabattre un peu sur elle-même, en appuyant avec la paume pour bien la faire adhérer.') }],
      ['appret', 'appret'], ['cuisson', 'cuisson'], ['cuisson', 'coeur'], ['ressuage', 'demoulage'],
    ],
  },
  mieComplet: {
    rabats: { etat: 'absent', sources: ['kaComplet'], texte: SANS_RABATS },
    faconnage: { etat: 'partiel', sources: ['kaComplet', 'kaMie'], texte: 'La source demande un boudin au dessus bien aplati, sans détailler le geste ni la soudure. Le geste et la soudure en dessous viennent du cahier de cours de la même maison, pour un autre pain de mie.' },
    etapes: [
      ['petrissage', 'e1'], ['pointage', 'e2', { texte: 'Laisser lever couvert, jusqu’à une pâte gonflée, pas forcément doublée.' }],
      ['faconnage', 'faconnage', { texte: (base, forme) => `${enMoule('Étaler la pâte en rectangle, de la longueur du moule. Replier le tiers du haut vers le centre et appuyer pour souder. Rabattre un peu les petits côtés, puis rouler vers soi et pincer la soudure.')(base, forme)} Aplatir le dessus autant que possible.` }],
      ['appret', 'e4'], ['cuisson', 'cuisson'], ['cuisson', 'coeur'],
      ['ressuage', 'ressuage', { titre: 'Démouler et refroidir', texte: 'Démouler sur une grille et laisser refroidir complètement.' }],
    ],
  },
  campagne: {
    rabats: { etat: 'precise', sources: ['kayserCampagne'], texte: '1 rabat à mi-parcours du pointage : plier la pâte en deux.' },
    faconnage: { etat: 'precise', sources: ['kayserCampagne'], texte: 'Boule, détente de 30 min, puis bâtard ovale. Soudure au-dessus pendant l’apprêt, en dessous à la cuisson.' },
    etapes: [
      ['petrissage', 'e1'], ['pointage', 'e2', { texte: 'Former une boule et laisser lever sous un linge légèrement humide.' }],
      ['rabats', 'rabats', { titre: 'Rabat : 1 fois, à mi-parcours', texte: 'Au milieu du pointage, soit après 1 h, plier la pâte en deux. Couvrir et laisser finir de lever.' }],
      ['prefaconnage', 'e3', { titre: 'Bouler et laisser détendre', texte: 'Reformer délicatement une boule et la laisser reposer sous un linge.' }],
      ['faconnage', 'e4', { titre: 'Façonner en bâtard', texte: 'Aplatir délicatement avec la paume. Replier d’un tiers et presser avec les doigts. Tourner d’un demi-tour, replier d’un peu plus d’un tiers et presser à nouveau. Plier en deux dans la longueur et souder les bords avec la base de la main. Rouler en une forme ovale, allongée et ventrue. Poser sur un torchon fariné, soudure au-dessus.' }],
      ['appret', 'e5', { texte: 'Laisser lever sous un linge légèrement humide.' }],
      ['finition', 'lamage', { titre: 'Retourner et lamer', texte: 'Déposer le pain sur une plaque avec papier cuisson, soudure en dessous. Lamer une fois dans la longueur, ou deux fois en travers.' }],
      ['cuisson', 'cuisson'], ['ressuage', 'ressuage', { titre: 'Ressuage', texte: 'À la sortie du four, laisser refroidir sur une grille.' }],
    ],
  },
  completT150: {
    rabats: { etat: 'partiel', sources: ['inbp'], texte: '1 rabat, seulement si nécessaire, avant la mise au froid. Le geste n’est pas décrit.' },
    faconnage: { etat: 'partiel', sources: ['inbp'], texte: 'Boule, détente d’environ 15 min, puis bâtard. Le geste et la place de la soudure ne sont pas décrits : voir le guide général dans l’Aide.' },
    etapes: [
      ['petrissage', 'e1'], ['pointage', 'e2'],
      ['rabats', 'rabats', { titre: 'Rabat : 1 fois, si nécessaire', texte: 'Après l’heure à température ambiante, donner un rabat si nécessaire, puis mettre la pâte au froid.' }],
      ['prefaconnage', 'prefaconnage', { titre: 'Peser, bouler et laisser détendre', texte: 'Peser des pâtons de 360 g, les bouler, puis les laisser se détendre environ 15 min.', duree: [15, 15] }],
      ['faconnage', 'e3', { titre: 'Façonner en bâtards', texte: 'Donner aux pâtons une forme de bâtard.' }],
      ['appret', 'e4'], ['finition', 'lamage', { titre: 'Fariner et lamer', texte: 'Fariner les pâtons, puis les lamer en saucisson.' }],
      ['cuisson', 'cuisson'], ['ressuage', 'ressuage', { titre: 'Ressuage', texte: 'Laisser refroidir sur une grille.' }],
    ],
  },
  cereales: {
    rabats: { etat: 'absent', sources: ['kayserCereales'], texte: SANS_RABATS },
    faconnage: { etat: 'precise', sources: ['kayserCereales'], texte: 'Boules, détente d’environ 15 min, puis pains pliés et soudés. La place de la soudure sur la plaque n’est pas écrite.' },
    ressuage: SANS_RESSUAGE,
    etapes: [
      ['preparation', 'e1'], ['petrissage', 'e2'], ['pointage', 'e3', { texte: 'Former une boule et laisser lever, couverte d’un linge propre.' }],
      ['prefaconnage', 'prefaconnage', { titre: 'Diviser, bouler et laisser détendre', texte: 'Diviser la pâte, préformer des boules et les laisser une quinzaine de minutes sur le plan légèrement fariné.', duree: [15, 15] }],
      ['faconnage', 'e4', { texte: 'Étaler chaque pâton en rectangle avec les mains. Plier le haut sur le milieu et coller avec les doigts. Plier le milieu sur le bas et fermer la soudure avec les doigts. Allonger très légèrement, en vérifiant que la soudure reste bien fermée. Passer le dessus dans l’eau, puis dans le reste des graines. Poser sur une plaque avec papier cuisson.' }],
      ['appret', 'e5', { texte: 'Laisser lever à température ambiante, puis lamer sur toute la longueur.' }], ['cuisson', 'cuisson'],
    ],
  },
  seigleNoix: {
    rabats: { etat: 'absent', sources: ['kaSeigle'], texte: SANS_RABATS },
    faconnage: { etat: 'partiel', sources: ['kaSeigle'], texte: 'Forme ronde ou ovale, au choix. Le geste et la place de la soudure ne sont pas décrits.' },
    ressuage: SANS_RESSUAGE,
    etapes: [
      ['preparation', 'e1'], ['petrissage', 'e2'], ['pointage', 'e3'],
      ['faconnage', 'e4', { texte: 'Diviser au poids voulu et former des pains ronds ou ovales. La pâte est très collante.' }],
      ['appret', 'e5'], ['cuisson', 'cuisson'],
    ],
  },
  burger: {
    rabats: { etat: 'absent', sources: ['kaBurger'], texte: SANS_RABATS },
    faconnage: { etat: 'precise', sources: ['kaBurger'], texte: 'Boules aplaties avec la paume, à environ 7,6 cm de diamètre. La place de la soudure n’est pas écrite.' },
    etapes: [
      ['petrissage', 'e1'], ['pointage', 'e2', { texte: 'Laisser lever couvert, jusqu’à presque doubler.' }],
      ['faconnage', 'e3', { texte: 'Dégazer doucement, diviser et former des boules. Aplatir chaque boule avec la paume, à environ 7,6 cm. Poser sur une plaque graissée ou avec papier cuisson.' }],
      ['appret', 'e4', { texte: 'Laisser lever couvert. Prêt quand les pains sont nettement gonflés.' }], ['finition', 'e5'], ['cuisson', 'cuisson'],
      ['ressuage', 'ressuage', { titre: 'Ressuage', texte: 'Laisser refroidir sur une grille avant de couper en deux.' }],
    ],
  },
  ciabatta: {
    rabats: { etat: 'precise', sources: ['kaCiabatta'], texte: '1 série après 1 h de pointage, de 8 à 12 plis dans le bol.' },
    faconnage: { etat: 'precise', sources: ['kaCiabatta'], texte: 'Pas de boulage ni de soudure : la pâte est étirée en rectangle, puis coupée.' },
    etapes: [
      ['preparation', 'e1'], ['petrissage', 'e2'], ['pointage', 'e3', { texte: 'Laisser lever couvert 1 h, faire les rabats, puis laisser lever encore 1 h.' }],
      ['rabats', 'rabats', { titre: 'Rabats : 1 série, après 1 h', texte: 'Main mouillée, saisir un bord de la pâte, le soulever, puis l’appuyer fermement au milieu. Répéter 8 à 12 fois en faisant le tour du bol.' }],
      ['faconnage', 'e4', { titre: 'Étirer et couper', texte: 'Verser la pâte sur un plan très fariné et fariner le dessus. L’étirer doucement en rectangle d’environ 20 × 25 cm, puis couper 2 pains d’environ 10 × 25 cm. Les poser sur un papier cuisson ou une toile farinés, à environ 15 cm l’un de l’autre. Dimensions de la source, pour environ 804 g de pâte.' }],
      ['appret', 'e5', { texte: 'Laisser lever couvert. Prêt quand la marque du doigt reste visible quelques secondes et se comble très lentement. Si elle revient aussitôt, attendre encore.' }], ['cuisson', 'cuisson'],
      ['ressuage', 'ressuage', { titre: 'Ressuage dans le four éteint', texte: 'Éteindre le four, retirer la pierre et laisser les pains sur la grille du milieu, porte entrouverte d’environ 5 cm, jusqu’à refroidissement complet.' }],
    ],
  },
  briocheNature: {
    rabats: { etat: 'precise', sources: ['philippeBrioche'], texte: 'Pas de série de rabats : la pâte est rompue une fois doublée, puis à nouveau le lendemain, à la sortie du froid.' },
    faconnage: { etat: 'precise', sources: ['philippeBrioche'], texte: 'Bande frangée, roulée en escargot, pour des moules de 7 cm. Aucun façonnage donné pour un grand moule.' },
    etapes: [
      ['petrissage', 'e1'], ['petrissage', 'e2'], ['petrissage', 'e3'],
      ['pointage', 'e4', { texte: 'Couvrir et laisser doubler de volume à température ambiante.' }],
      ['rabats', 'rabats', rompre('Quand la pâte a doublé,', 'la rompre avec la main.')],
      ['froid', 'e5', { texte: 'Couvrir la surface de film et laisser une nuit au froid. La pâte lève encore un peu.' }],
      ['faconnage', 'e6', { titre: 'Façonner les briochettes', texte: 'Sur un plan fariné, rompre la pâte froide en la remettant en boule. En étaler un morceau en bande d’environ 30 cm sur 10 à 12 cm et la couper en 2 bandes. Y former des franges de 1 cm de large sur 2 cm de long. Rouler en escargot, redresser et placer en moule de 7 cm.' }],
      ['appret', 'e7', { texte: 'Laisser lever dans un endroit tiède, 30 à 35 °C au plus, puis dorer.' }], ['cuisson', 'cuisson'],
      ['ressuage', 'ressuage', { titre: 'Ressuage', texte: 'Laisser refroidir avant de servir.' }],
    ],
  },
  briocheLevure: {
    rabats: { etat: 'absent', sources: ['urraca'], texte: SANS_RABATS },
    faconnage: { etat: 'precise', sources: ['urraca', 'nanterre'], texte: '4 boules, les plus grosses au centre, côté lisse vers le haut et soudure en dessous. Boulage décrit par les deux sources.' },
    etapes: [
      ['petrissage', 'melange'], ['petrissage', 'petrissage'], ['petrissage', 'beurre'],
      ['pointage', 'pointage', { texte: 'Laisser lever couvert à température ambiante.' }], ['froid', 'froid'],
      ['faconnage', 'faconnage', { texte: (base) => `${base} Pour chaque boule : aplatir, ramener les bords vers le centre, retourner, puis bouler dans le creux de la main en tournant sur le plan. La soudure, appelée clé, reste toujours en dessous.` }],
      ['appret', 'appret'], ['cuisson', 'cuisson'], ['cuisson', 'coeur'], ['ressuage', 'demoulage'],
    ],
  },
  briocheTressee: {
    rabats: { etat: 'precise', sources: ['philippeTresse'], texte: 'Pas de série de rabats : la pâte est rompue une seule fois, après 30 min de pointage.' },
    faconnage: { etat: 'precise', sources: ['philippeTresse'], texte: '3 boudins d’environ 35 cm, tressés, extrémités repliées dessous.' },
    etapes: [
      ['petrissage', 'e1'], ['petrissage', 'e2'], ['pointage', 'e3'],
      ['rabats', 'rabats', rompre('À la fin du pointage,', 'rompre la pâte avec le poing.')],
      ['froid', 'e4', { texte: 'Filmer au contact et mettre au froid, pour une pâte ferme, plus facile à travailler.' }],
      ['faconnage', 'e5', { titre: 'Façonner la tresse', texte: 'Diviser chaque tresse en 3 pâtons égaux. Aplatir un pâton avec la paume, ramener le haut vers le centre, de gauche à droite, et continuer jusqu’à ce qu’il soit roulé sur lui-même. L’allonger en boudin d’environ 35 cm. Souder les 3 boudins à une extrémité, puis ramener le boudin extérieur vers le centre, une fois à droite, une fois à gauche. Coller les 3 bouts et les replier dessous.' }],
      ['appret', 'e6'], ['cuisson', 'cuisson'],
      ['ressuage', 'ressuage', { titre: 'Ressuage', texte: 'Laisser refroidir entièrement avant de déguster.' }],
    ],
  },
  briochettesChocolat: {
    rabats: { etat: 'precise', sources: ['philippePepites'], texte: 'Pas de série de rabats : la pâte est rompue une seule fois, quand elle a doublé.' },
    faconnage: { etat: 'precise', sources: ['philippePepites'], texte: 'Boules de 50 g, roulées dans la paume. La place de la soudure n’est pas écrite.' },
    etapes: [
      ['petrissage', 'e1'], ['petrissage', 'e2'], ['pointage', 'e3'],
      ['rabats', 'rabats', rompre('Quand la pâte a doublé,', 'la rompre avec le dos de la main pour chasser le plus de gaz possible.')],
      ['froid', 'e4', { texte: 'Filmer au contact et laisser une nuit au froid.' }],
      ['faconnage', 'e5', { texte: 'Peser des morceaux de 50 g. Bouler chacun dans la paume, en le faisant tourner sur le plan fariné, puis le poser dans un moule de 7 cm.' }],
      ['appret', 'e6'], ['cuisson', 'cuisson'],
      ['ressuage', 'ressuage', { titre: 'Démouler et refroidir', texte: 'Démouler et laisser refroidir sur une grille.' }],
    ],
  },
  pizzaNapolitaine: {
    rabats: { etat: 'absent', sources: ['avpn'], texte: SANS_RABATS },
    faconnage: { etat: 'precise', sources: ['avpn'], texte: 'Boules formées à la main, puis disque ouvert à la main, sans rouleau ni presse. La place de la soudure n’est pas écrite.' },
    etapes: [
      ['petrissage', 'e1'], ['petrissage', 'e2'], ['pointage', 'e3', { texte: 'Laisser reposer la pâte sous un linge humide. La source ne donne pas de durée pour cette seule étape.' }],
      ['faconnage', 'e4', { texte: 'Couper une portion à la spatule et la former en boule à la main, par un geste qui rappelle la mise en forme de la mozzarella.' }],
      ['appret', 'e5'],
      ['etalage', 'e6', { texte: 'Passer vite le pâton dans la farine. Presser avec les doigts des deux mains pour chasser l’air du centre vers le bord, jusqu’à la taille d’une main. Élargir en soulevant, en étirant et en tournant le disque. Ni rouleau ni presse. Garnir.' }],
      ['cuisson', 'cuisson'],
      ['ressuage', 'ressuage', { titre: 'À la sortie du four', texte: 'Laisser reposer quelques secondes à l’entrée du four, puis poser sur l’assiette. Pas de ressuage.' }],
    ],
  },
  pizzaRomaine: {
    rabats: { etat: 'precise', sources: ['confraternita'], texte: 'Aucun avec un pétrin. Variante sans pétrissage : 4 séries de plis en trois, espacées de 15 min, la première 1 h après le mélange.' },
    faconnage: { etat: 'precise', sources: ['confraternita'], texte: 'Pâton fermé par un ou plusieurs plis, selon la force voulue, puis étalé du bout des doigts. La place de la soudure n’est pas écrite.' },
    etapes: [
      ['petrissage', 'e1'], ['pointage', 'e2'],
      ['rabats', 'rabats', { titre: 'Rabats : seulement sans pétrissage', texte: 'Avec un pétrin, la source ne prévoit pas de rabats. Dans sa variante sans pétrissage, mélanger à peine et attendre 1 h. Sur un plan fariné, plier la pâte en trois, 2 ou 3 fois de suite. Faire 4 séries en tout, espacées de 15 min, puis mettre directement au froid.' }],
      ['faconnage', 'faconnage', { titre: 'Former le pâton', texte: 'Sur un plan fariné, peser le pâton et le fermer par un ou plusieurs plis, selon la force voulue.' }],
      ['appret', 'e3', { titre: 'Apprêt', texte: 'Laisser lever en boîte fermée, à température ambiante.' }],
      ['etalage', 'e4', { texte: 'Retourner le pâton sur un lit de farine et fariner le dessus. L’étaler du bout des doigts en rectangle, sans chasser les bulles. Le passer sur les avant-bras, puis dans la plaque légèrement huilée. Le répartir jusque dans les angles, puis garnir.' }],
      ['cuisson', 'cuisson'], ['ressuage', 'ressuage', { titre: 'Ressuage', texte: 'Poser la pizza sur une grille, pour garder le fond croustillant.' }],
    ],
  },
  focaccia: {
    rabats: { etat: 'precise', sources: ['kaFocaccia'], texte: '4 séries espacées de 15 min, la première 15 min après le mélange. 8 à 12 plis par série.' },
    faconnage: { etat: 'precise', sources: ['kaFocaccia'], texte: 'Pas de boulage ni de soudure : la pâte est retournée une fois dans le moule huilé.' },
    etapes: [
      ['petrissage', 'e1'],
      ['rabats', 'e2', { titre: 'Rabats : 4 séries, toutes les 15 min', texte: 'Main mouillée, saisir un bord de la pâte, le soulever et l’appuyer au centre. Répéter 8 à 12 fois en faisant le tour du bol, puis retourner la pâte, côté lisse vers le haut. Couvrir 15 min entre deux séries.', duree: [45, 45] }],
      ['pointage', 'e3', { texte: 'Laisser lever couvert. Prêt quand la pâte a presque doublé et qu’elle est très gonflée.' }],
      ['faconnage', 'faconnage', { titre: 'Mettre en moule', texte: 'Verser doucement la pâte au centre du moule huilé. La retourner d’un geste rapide pour l’enrober d’huile, en la manipulant le moins possible.' }],
      ['appret', 'e4', { texte: 'Couvrir et laisser lever. Prêt quand la pâte tremble, remplit presque les angles et arrive tout près du bord.' }], ['finition', 'e5'], ['cuisson', 'cuisson'],
      ['ressuage', 'ressuage', { titre: 'Ressuage', texte: 'Laisser refroidir complètement sur une grille.' }],
    ],
  },
  pita: {
    rabats: { etat: 'absent', sources: ['kaPita'], texte: SANS_RABATS },
    faconnage: { etat: 'precise', sources: ['kaPita'], texte: 'Boules, détente de 15 min, puis disques abaissés au rouleau. Aucun apprêt ensuite.' },
    etapes: [
      ['petrissage', 'e1'], ['pointage', 'e2'],
      ['prefaconnage', 'e3', { titre: 'Diviser, bouler et laisser détendre', texte: 'Aplatir doucement la pâte, la diviser et former des boules sans trop serrer. Couvrir et laisser reposer à température ambiante.' }],
      ['faconnage', 'e4', { titre: 'Abaisser en disques', texte: 'Sur un plan légèrement fariné, étaler chaque boule au rouleau en disque d’environ 17,8 cm, épais d’environ 3 mm. Pas d’apprêt : cuire tout de suite.' }],
      ['cuisson', 'cuisson'], ['ressuage', 'fin', { texte: 'Empiler les pitas dans un linge propre et les envelopper, pour qu’elles restent souples. Pas de ressuage.' }],
    ],
  },
  croissant: {
    rabats: { etat: 'absent', sources: ['elleVireCroissant'], texte: 'La source ne mentionne aucun rabat. Elle fait seulement resserrer la pâte après le pointage.' },
    faconnage: { etat: 'partiel', sources: ['elleVireCroissant'], texte: 'Triangles enroulés. La source ne dit pas où placer la pointe. Elle écrit une base de 7 cm dans la méthode et de 8 cm dans le résumé.' },
    ressuage: SANS_RESSUAGE,
    etapes: [
      ['petrissage', 'e1'], ['pointage', 'e2', { texte: 'Laisser lever, resserrer la pâte, refroidir, puis garder une nuit au réfrigérateur.' }], ['tourage', 'e3'],
      ['faconnage', 'e4', { titre: 'Détailler et enrouler', texte: 'Abaisser à 3 mm, bien détendre la pâte, puis couper des triangles de 8 × 35 cm et les enrouler.' }], ['appret', 'e5'], ['cuisson', 'cuisson'],
    ],
  },
  painChocolat: {
    rabats: { etat: 'absent', sources: ['valrhona'], texte: SANS_RABATS },
    faconnage: { etat: 'partiel', sources: ['valrhona'], texte: 'Rectangles de 16 × 8 cm, façonnés autour de 2 bâtons sans écraser le feuilletage. La place de la soudure n’est pas écrite.' },
    ressuage: SANS_RESSUAGE,
    etapes: [
      ['petrissage', 'e1'], ['pointage', 'e2'], ['tourage', 'e3'],
      ['prefaconnage', 'detente', { titre: 'Détente au froid', texte: 'Laisser la pâte se détendre au réfrigérateur avant de l’abaisser.', duree: [30, 30] }],
      ['faconnage', 'e4', { titre: 'Détailler et rouler', texte: 'Abaisser à 3,5 mm, couper des rectangles de 16 × 8 cm et rouler autour de 2 bâtons, sans écraser le feuilletage. Déposer sur une plaque.' }], ['appret', 'e5'], ['cuisson', 'cuisson'],
    ],
  },
  briocheFeuilletee: {
    rabats: { etat: 'partiel', sources: ['elleVireBrioche'], texte: '1 rabat, à la fin des 45 min de pointage. Le geste n’est pas décrit.' },
    faconnage: { etat: 'precise', sources: ['elleVireBrioche'], texte: '3 bandes superposées et enroulées, extrémités soudées par le dessous.' },
    etapes: [
      ['petrissage', 'e1'], ['pointage', 'e2', { titre: 'Pointage', texte: 'Bouler, puis laisser lever.' }],
      ['rabats', 'rabats', { titre: 'Rabat : 1 fois, après le pointage', texte: 'Rabattre la pâte, l’étaler en rectangle, puis la garder une nuit au réfrigérateur.' }], ['tourage', 'e3'],
      ['faconnage', 'e4', { titre: 'Détailler et enrouler', texte: 'Abaisser à 3 mm et couper des bandes de 18 × 2 cm. En superposer 3, appuyer sur une extrémité pour les coller, puis les enrouler. Souder les extrémités par le dessous. Marquer le centre avec le pouce trempé dans l’huile.' }],
      ['appret', 'e5', { texte: 'Laisser lever en cercles à 26 °C, environ 2 h 15. Avant de cuire, marquer à nouveau le centre.' }], ['cuisson', 'cuisson'],
      ['ressuage', 'ressuage', { titre: 'Ressuage', texte: 'Laisser refroidir.' }],
    ],
  },
}
