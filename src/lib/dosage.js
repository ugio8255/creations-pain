import { CREATIONS } from '../creations/index.js'
import { peser, somme, totaux, volumeMoule } from './calculs.js'

export const POIDS_CREATION = { min: 100, max: 10000 }
export const NOMBRE = { min: 1, max: 100 }
export const POIDS_PIECE = { min: 20, max: 3000 }
export const COTE_PLAQUE = { min: 10, max: 120 }
export const TEMP = { min: 16, max: 32, defaut: 24 }
export const MODES = { moule: 'Un moule', pieces: 'Des pièces', plaque: 'Une plaque', detrempe: 'Un poids de détrempe', poids: 'Un poids de pâte' }

export const cleReglage = (creation, moule) => `${creation}|${moule}`

/**
 * Coefficient d'un couple création + moule : réglé ou mesuré par l'utilisateur, sinon départ de l'application.
 * null si aucun n'est établi : le dosage par moule reste alors bloqué.
 */
export function coefficient(creation, moule, reglages) {
  const { coef } = CREATIONS[creation]
  return (moule && reglages[cleReglage(creation, moule.id)]) || (coef ? { coef: coef.defaut, origine: 'repere' } : null)
}

/** Le mode choisi s'il convient à la création, sinon son premier mode. */
export const modeEffectif = (c) => (CREATIONS[c.creation].modes.includes(c.mode) ? c.mode : CREATIONS[c.creation].modes[0])

/** Pesées de la source, avec les ingrédients qu'elle donne en fourchette. */
export function formule(id, ajustements = {}) {
  const { pesees, reglables = {} } = CREATIONS[id]
  return { ...pesees, ...Object.fromEntries(Object.entries(reglables).map(([k, r]) => [k, ajustements[id]?.[k] ?? r.defaut])) }
}

export const reglagePieces = (c) => {
  const { pieces } = CREATIONS[c.creation]
  return { nombre: pieces.nombre, poids: pieces.formats[0].poids, ...c.pieces?.[c.creation] }
}
export const reglagePlaque = (c) => {
  const { longueur, largeur } = CREATIONS[c.creation].plaque
  return { longueur, largeur, ...c.plaques?.[c.creation] }
}

/**
 * c : état. poids : pâte pesée, hors tourage, cuillères et finitions. facteur : multiple de la recette source.
 * blocage : « moule » si aucun moule n'est choisi, « coefficient » si aucun n'est établi ou calibré.
 */
export function doser(c) {
  const creation = CREATIONS[c.creation]
  const mode = modeEffectif(c)
  const volumique = creation.modes.includes('moule')
  const moule = (volumique && c.moules.find((m) => m.id === c.moule)) || null
  const volume = moule ? volumeMoule(moule) : null
  const reglage = volumique ? coefficient(c.creation, moule, c.reglages) : null
  const commun = { mode, moule, volume, reglage }
  if (mode === 'moule' && !reglage) return { ...commun, blocage: 'coefficient', pesees: null }
  if (mode === 'moule' && !moule) return { ...commun, blocage: 'moule', pesees: null }

  const source = formule(c.creation, c.ajustements)
  const base = somme(source)
  const beurre = creation.tourage?.g ?? 0
  let brut
  if (mode === 'moule') brut = volume * reglage.coef
  else if (mode === 'plaque') {
    const { longueur, largeur } = reglagePlaque(c)
    commun.surface = longueur * largeur
    brut = commun.surface * creation.plaque.coef
  } else if (mode === 'pieces') {
    const { nombre, poids } = reglagePieces(c)
    commun.pate = nombre * poids // pâte tourée comprise
    brut = (commun.pate * base) / (base + beurre)
  } else brut = c.poids
  const poids = Math.round(brut)
  const facteur = poids / base
  const pesees = peser(poids, source)
  return {
    ...commun, poids, facteur, pesees, source,
    tourage: beurre ? (mode === 'pieces' ? Math.round(commun.pate) - poids : Math.round(beurre * facteur)) : null,
    totaux: totaux(pesees, creation.levain?.hydratation),
    coefReel: mode === 'moule' ? reglage.coef : mode === 'poids' && volume ? poids / volume : null,
  }
}
