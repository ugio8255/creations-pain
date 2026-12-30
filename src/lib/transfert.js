// Moules et coefficients : contrôle des données lues, exportation et importation.
import { CREATIONS } from '../creations/index.js'
import { COEF, COTE, FORMES_MOULE, NOUVEAU_MOULE } from './calculs.js'
import { cleReglage } from './dosage.js'

export const FORMAT = 'moules-pain'

const nombre = (x) => typeof x === 'number' && Number.isFinite(x)
export const objet = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {})
export const borner = (x, { min, max }) => Math.min(max, Math.max(min, x))

/** Écarte les moules illisibles et ramène les cotes dans les bornes. */
export function lireMoules(liste) {
  const vus = new Set()
  return (Array.isArray(liste) ? liste : [])
    .filter((m) => m && typeof m.id === 'string' && /^[^|]+$/.test(m.id) && typeof m.nom === 'string' && m.nom.trim()
      && Object.hasOwn(FORMES_MOULE, m.forme) && !vus.has(m.id) && vus.add(m.id))
    .map((m) => ({
      ...NOUVEAU_MOULE, id: m.id, nom: m.nom.slice(0, 60), forme: m.forme, couvercle: m.couvercle === true,
      ...Object.fromEntries(['longueur', 'largeur', 'hauteur', 'diametre'].filter((k) => nombre(m[k])).map((k) => [k, borner(m[k], COTE)])),
    }))
}

export function lireReglages(reglages, moules) {
  return Object.fromEntries(Object.entries(objet(reglages)).filter(([k, r]) => {
    const [creation, moule] = k.split('|')
    return Object.hasOwn(CREATIONS, creation) && moules.some((m) => m.id === moule) && nombre(r?.coef) && r.coef >= COEF.min && r.coef <= COEF.max
      && (r.origine === 'manuel' || (r.origine === 'essai' && nombre(r.hauteur) && r.hauteur > 0 && nombre(r.avant)))
  }))
}

export const exporterMoules = ({ moules, reglages }) => JSON.stringify({ format: FORMAT, version: 1, moules, reglages }, null, 2)

/** Lit un fichier exporté ; lève une erreur lisible s'il ne convient pas. */
export function lireFichier(texte) {
  let d
  try { d = JSON.parse(texte) } catch { throw new Error('Ce fichier n’est pas lisible.') }
  if (d?.format !== FORMAT || d.version !== 1) throw new Error('Ce fichier n’est pas une exportation de moules.')
  const moules = lireMoules(d.moules)
  if (!moules.length) throw new Error('Ce fichier ne contient aucun moule.')
  return { moules, reglages: lireReglages(d.reglages, moules) }
}

const contenu = ({ nom, forme, couvercle, longueur, largeur, hauteur, diametre }) =>
  JSON.stringify([nom, forme, couvercle, ...{ cube: [longueur], cylindrique: [diametre, hauteur], rectangulaire: [longueur, largeur, hauteur] }[forme]])

/**
 * Ajoute les moules lus à ceux de l'état, sans rien écraser : un moule identique est ignoré,
 * un moule différent portant le même identifiant est ajouté à part. Un coefficient déjà réglé ici est gardé.
 */
export function fusionnerMoules(c, lu) {
  const moules = [...c.moules]
  const reglages = { ...c.reglages }
  let ajoutes = 0
  for (const m of lu.moules) {
    const present = moules.find((x) => contenu(x) === contenu(m))
    let id = present?.id ?? m.id
    if (!present) {
      for (let i = 2; moules.some((x) => x.id === id); i++) id = `${m.id}-${i}`
      moules.push({ ...m, id })
      ajoutes++
    }
    for (const creation of Object.keys(CREATIONS)) {
      const r = lu.reglages[cleReglage(creation, m.id)]
      if (r) reglages[cleReglage(creation, id)] ??= r
    }
  }
  return { moules, reglages, moule: c.moule || moules[0]?.id || '', ajoutes, ignores: lu.moules.length - ajoutes }
}

/** Moules laissés par le Calculateur pain dans ce navigateur : même domaine, donc même stockage. Lecture seule. */
export function lireCalculateur(stockage = globalThis.localStorage) {
  try {
    const c = JSON.parse(stockage.getItem('pain-maison-v2'))?.creations
    const moules = lireMoules(c?.moules)
    return moules.length ? { moules, reglages: lireReglages(c.reglages, moules) } : null
  } catch {
    return null
  }
}
