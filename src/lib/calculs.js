// Calculs purs : moules, levain, répartition au gramme, durées. Sans React ni catalogue.
export const FORMES_MOULE = {
  rectangulaire: { nom: 'Rectangulaire', champs: ['longueur', 'largeur', 'hauteur'] },
  cube: { nom: 'Cube', champs: ['longueur'] },
  cylindrique: { nom: 'Cylindrique', champs: ['diametre', 'hauteur'] },
}
export const COTE = { min: 3, max: 80 } // cm
export const COEF = { min: 50, max: 1500 } // g de pâte par litre de moule
export const G_PAR_OEUF = 50
export const NOUVEAU_MOULE = { nom: '', forme: 'rectangulaire', longueur: 25, largeur: 10, hauteur: 10, diametre: 16, couvercle: false }

export const hauteurMoule = (m) => (m.forme === 'cube' ? m.longueur : m.hauteur)

/** Volume intérieur en litres. */
export function volumeMoule(m) {
  if (m.forme === 'cube') return m.longueur ** 3 / 1000
  if (m.forme === 'cylindrique') return (Math.PI * (m.diametre / 2) ** 2 * m.hauteur) / 1000
  return (m.longueur * m.largeur * m.hauteur) / 1000
}

export const somme = (o) => Object.values(o).reduce((a, b) => a + b, 0)

const FARINES = ['farine', 'farine2', 'farineComplete', 'seigle', 'seigleMoyen', 'farineBiga', 'farineTangzhong']
const EAUX = ['eau', 'eauBiga', 'eauTangzhong']
const total = (pesees, cles) => cles.reduce((s, k) => s + (pesees[k] ?? 0), 0)

/** Totaux, levain décomposé en farine et eau selon son hydratation (%). */
export function totaux(pesees, hydratation = 100) {
  const levain = pesees.levain ?? 0
  const farineLevain = levain / (1 + hydratation / 100)
  const eauLevain = levain - farineLevain
  return { farineLevain, eauLevain, farine: total(pesees, FARINES) + farineLevain, eau: total(pesees, EAUX) + eauLevain }
}

/** Pourcentages du boulanger : farine totale, levain compris = 100 %. */
export function pourcentages(pesees, hydratation) {
  const f = totaux(pesees, hydratation).farine
  return Object.fromEntries(Object.entries(pesees).map(([k, g]) => [k, (g / f) * 100]))
}

/** Répartit un poids entier entre des parts, au gramme, sans perdre ni ajouter un gramme. */
export function repartir(poids, parts) {
  const total = Math.round(poids)
  const s = somme(parts)
  const exacts = Object.entries(parts).map(([k, p]) => [k, (total * p) / s])
  const res = Object.fromEntries(exacts.map(([k, x]) => [k, Math.floor(x)]))
  const reste = total - somme(res)
  exacts.sort((a, b) => (b[1] % 1) - (a[1] % 1)).slice(0, reste).forEach(([k]) => { res[k] += 1 })
  return res
}

/**
 * Pesées d'un poids entier. Un ingrédient de moins de 5 g est donné au dixième, pour ne pas
 * arrondir la levure de moitié ; le plus gros ingrédient absorbe l'écart et la somme reste exacte.
 */
export function peser(poids, parts) {
  const cible = Math.round(poids)
  const s = somme(parts)
  const fins = Object.fromEntries(Object.entries(parts).filter(([, p]) => (cible * p) / s < 5).map(([k, p]) => [k, Math.max(1, Math.round((cible * p * 10) / s))]))
  if (!Object.keys(fins).length) return repartir(cible, parts)
  const reste = cible * 10 - somme(fins) // en dixièmes de gramme
  const entiers = repartir(Math.floor(reste / 10), Object.fromEntries(Object.entries(parts).filter(([k]) => !(k in fins))))
  const gros = Object.keys(entiers).reduce((a, b) => (entiers[b] > entiers[a] ? b : a))
  return Object.fromEntries(Object.keys(parts).map((k) => [k, k in fins ? fins[k] / 10 : k === gros ? (entiers[k] * 10 + (reste % 10)) / 10 : entiers[k]]))
}

/** Coefficient corrigé après essai : coefficient × hauteur du moule ÷ hauteur obtenue. */
export const calibrer = (coef, hauteur, obtenue) => (coef * hauteur) / obtenue

/** Durée adaptée à la température : le double pour 8 °C de moins (estimation). */
export function adapterDuree([a, b], [r0, r1], t) {
  if (t >= r0 && t <= r1) return { duree: [a, b], estimee: false }
  const k = 2 ** (((t < r0 ? r0 : r1) - t) / 8)
  return { duree: [a, b].map((x) => Math.round((x * k) / 5) * 5), estimee: true }
}
