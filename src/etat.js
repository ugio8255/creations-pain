import { useCallback, useEffect, useState } from 'react'
import { CREATIONS } from './creations/index.js'
import { POIDS_CREATION, TEMP } from './lib/dosage.js'
import { borner, lireMoules, lireReglages, objet } from './lib/transfert.js'

// Le stockage est commun à toutes les applications du domaine : clé propre à celle-ci.
export const CLE = 'creations-pain-v1'

export const depart = () => ({
  creation: 'mieLevure', mode: 'moule', moule: '', poids: 900, temperature: TEMP.defaut,
  moules: [], reglages: {}, etapes: {},
})

/** Reprend les données sauvegardées en écartant seulement ce qui est illisible. */
export function reparer(lu) {
  const base = depart()
  const c = objet(lu)
  const nombre = (k) => (Number.isFinite(c[k]) ? c[k] : base[k])
  const moules = lireMoules(c.moules)
  return {
    creation: Object.hasOwn(CREATIONS, c.creation) ? c.creation : base.creation,
    mode: c.mode === 'poids' ? 'poids' : 'moule',
    moule: moules.some((m) => m.id === c.moule) ? c.moule : moules[0]?.id ?? '',
    poids: Math.round(borner(nombre('poids'), POIDS_CREATION)),
    temperature: borner(nombre('temperature'), TEMP),
    moules,
    reglages: lireReglages(c.reglages, moules),
    etapes: Object.fromEntries(Object.entries(objet(c.etapes)).filter(([k, l]) => Object.hasOwn(CREATIONS, k) && Array.isArray(l))),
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
