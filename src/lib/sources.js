export const SOURCES = {
  loaf: { nom: 'The Perfect Loaf, pain de mie', url: 'https://www.theperfectloaf.com/pain-de-mie/' },
  philippe: { nom: 'Meilleur du Chef, pain de mie', url: 'https://www.meilleurduchef.com/fr/recette/pain-mie.html' },
  kingarthur: { nom: 'King Arthur, pain de mie', url: 'https://www.kingarthurbaking.com/recipes/pain-de-mie-recipe' },
  urraca: { nom: 'Cuisine d’Aubéry, brioche de Philippe Urraca (MOF)', url: 'https://cuisinedaubery.com/recipe/brioche-de-nanterre' },
  buns: { nom: 'The Perfect Loaf, petits pains briochés', url: 'https://www.theperfectloaf.com/brioche-hamburger-buns/' },
  calvel: { nom: 'The Fresh Loaf, chiffres attribués à R. Calvel', url: 'https://thefreshloaf.com/comment/483400' },
  wordloaf: { nom: 'Wordloaf, taille des moules', url: 'https://wordloaf.substack.com/p/size-matters' },
  dubocal: { nom: 'Du bocal à l’assiette, brioche Nanterre', url: 'https://dubocalalassiette.fr/blog/brioche-nanterre-moule/' },
  thermo: { nom: 'ThermoWorks, brioche', url: 'https://blog.thermoworks.com/brioche-cinnamon-roll-temperatures/' },
}

export const CONFIANCE = { confirme: 'Confirmé', varie: 'Varie selon les sources', estimation: 'Provisoire' }

/** Une valeur affichée dans l'Aide : degré de confiance obligatoire, sources si elles existent. */
export const v = (nom, valeur, confiance, sources = [], note) => ({ nom, valeur, confiance, sources, note })

export const VALEURS_COMMUNES = [
  v('Levain dans les totaux', 'moitié farine, moitié eau', 'confirme', ['loaf'], 'Pour un levain liquide à 100 % d’hydratation.'),
  v('Fin d’apprêt', 'au bord du moule', 'confirme', ['philippe', 'loaf', 'dubocal']),
  v('Durées à une autre température', 'doublées pour 8 °C de moins', 'estimation', [], 'Règle approximative ; les étapes concernées portent la mention « Provisoire ».'),
  v('Pain de mie en moule cube', 'un seul pâton carré, soudure en dessous', 'estimation', [], 'Adapté : les sources ne traitent que des moules longs.'),
  v('Autres moules non longs', '1 boule en cylindre, 4 boules de brioche en cube ou en cylindre', 'estimation', [], 'Adapté : les sources ne traitent que des moules longs.'),
]
