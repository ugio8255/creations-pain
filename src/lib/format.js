const nf = (max) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: max })
const n0 = nf(0), n1 = nf(1), n2 = nf(2)

/** Grammes ou pourcentages : deux décimales sous 10, une au-delà. */
export const fmtPct = (p) => (Math.abs(p) < 10 ? n2 : n1).format(p)
export const fmtSurface = (n) => nf(3).format(n)
export const fmtN = (n) => n0.format(n)

export function fmtDuree(min) {
  const m = Math.round(min)
  const h = Math.floor(m / 60)
  const reste = m % 60
  if (!h) return `${reste} min`
  return reste ? `${h} h ${String(reste).padStart(2, '0')}` : `${h} h`
}

/** Fourchettes : « 68-72 », « 6 h - 7 h ». Une seule valeur si les bornes sont égales. */
export const fmtPlage = ([a, b]) => (n2.format(a) === n2.format(b) ? n2.format(a) : `${n2.format(a)}-${n2.format(b)}`)
export const fmtFourchette = ([a, b]) => (a === b ? fmtDuree(a) : `${fmtDuree(a)} - ${fmtDuree(b)}`)

/** Lit un nombre tapé à la française (virgule acceptée) ; null si invalide. */
export function lireNombre(texte) {
  const s = String(texte).replace(/[\s\u00a0\u202f]/g, '').replace(',', '.')
  return /^\d*\.?\d+$|^\d+\.$/.test(s) ? Number(s) : null
}
