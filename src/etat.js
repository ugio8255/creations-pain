import { useCallback, useEffect, useState } from 'react'
import { CREATIONS, MENU, REPLI } from './creations/index.js'
import { COTE_PLAQUE, MODES, NOMBRE, POIDS_CREATION, POIDS_PIECE, TEMP } from './lib/dosage.js'
import { borner, lireMoules, lireReglages, objet } from './lib/transfert.js'

// Le stockage est commun à toutes les applications du domaine : clé propre à celle-ci.
export const CLE = 'creations-pain-v1'

export const depart = () => ({
  creation: 'mieLevure', mode: 'moule', moule: '', poids: 900, temperature: TEMP.defaut,
  moules: [], reglages: {}, etapes: {},
  // Par création : ingrédients en fourchette, nombre et poids des pièces, dimensions de la plaque.
  ajustements: {}, pieces: {}, plaques: {},
})

/** Par création, garde les nombres attendus, ramenés dans leurs bornes. */
const parCreation = (lu, bornes) => Object.fromEntries(Object.entries(CREATIONS).flatMap(([id, c]) => {
  const b = bornes(c)
  const v = objet(objet(lu)[id])
  const garde = Object.entries(b ?? {}).filter(([k]) => Number.isFinite(v[k])).map(([k, x]) => [k, borner(v[k], x)])
  return garde.length ? [[id, Object.fromEntries(garde)]] : []
}))

/** Reprend les données sauvegardées en écartant seulement ce qui est illisible. */
export function reparer(lu) {
  const base = depart()
  const c = objet(lu)
  const nombre = (k) => (Number.isFinite(c[k]) ? c[k] : base[k])
  const moules = lireMoules(c.moules)
  return {
    creation: Object.hasOwn(MENU, c.creation) ? c.creation : Object.hasOwn(CREATIONS, c.creation) ? REPLI : base.creation,
    mode: Object.hasOwn(MODES, c.mode) ? c.mode : base.mode,
    moule: moules.some((m) => m.id === c.moule) ? c.moule : moules[0]?.id ?? '',
    poids: Math.round(borner(nombre('poids'), POIDS_CREATION)),
    temperature: borner(nombre('temperature'), TEMP),
    moules,
    reglages: lireReglages(c.reglages, moules),
    etapes: Object.fromEntries(Object.entries(objet(c.etapes)).filter(([k, l]) => Object.hasOwn(CREATIONS, k) && Array.isArray(l))),
    ajustements: parCreation(c.ajustements, (x) => x.reglables),
    pieces: parCreation(c.pieces, (x) => x.pieces && { nombre: NOMBRE, poids: POIDS_PIECE }),
    plaques: parCreation(c.plaques, (x) => x.plaque && { longueur: COTE_PLAQUE, largeur: COTE_PLAQUE }),
  }
}

function charger() {
  try {
    return reparer(JSON.parse(localStorage.getItem(CLE)))
  } catch {
    return depart() // stockage indisponible ou illisible
  }
}

export function useEtat() {
  const [etat, setEtat] = useState(charger)
  const [sauve, setSauve] = useState(true)
  useEffect(() => {
    try {
      localStorage.setItem(CLE, JSON.stringify(etat))
      setSauve(true)
    } catch {
      setSauve(false)
    }
  }, [etat])
  const maj = useCallback((valeurs) => setEtat((e) => ({ ...e, ...valeurs })), [])
  return { etat, maj, sauve }
}
