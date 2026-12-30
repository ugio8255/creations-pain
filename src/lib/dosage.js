import { CREATIONS } from '../creations/index.js'
import { repartir, totaux, volumeMoule } from './calculs.js'

export const POIDS_CREATION = { min: 100, max: 10000 }
export const TEMP = { min: 16, max: 32, defaut: 24 }

export const cleReglage = (creation, moule) => `${creation}|${moule}`

/** Coefficient d'un couple création + moule : réglé, mesuré par un essai, ou repère de la source. */
export function coefficient(creation, moule, reglages) {
  const r = moule && reglages[cleReglage(creation, moule.id)]
  return r ?? { coef: CREATIONS[creation].coef.defaut, origine: 'repere' }
}

/** c : section « creations » de l'état. */
export function doser(c) {
  const moule = c.moules.find((m) => m.id === c.moule) ?? null
  const volume = moule ? volumeMoule(moule) : null
  const reglage = coefficient(c.creation, moule, c.reglages)
  const parMoule = c.mode === 'moule'
  if (parMoule && !moule) return { moule, volume, reglage, pesees: null }
  const poids = Math.round(parMoule ? volume * reglage.coef : c.poids)
  const pesees = repartir(poids, CREATIONS[c.creation].pesees)
  return {
    moule, volume, reglage, poids, pesees, totaux: totaux(pesees),
    coefReel: parMoule ? reglage.coef : volume ? poids / volume : null,
  }
}
