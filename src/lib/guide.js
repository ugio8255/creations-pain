// Guides d'assemblage. Durées en minutes, toujours en fourchettes ; ref = températures de la source.
// Chaque création décrit ses étapes dans guide(o) ; les étapes communes sont ici.
import { adapterDuree, G_PAR_OEUF, hauteurMoule, repartir } from './calculs.js'
import { fmtFourchette, fmtN, fmtPct, fmtPlage } from './format.js'

export const g = (x) => `${fmtN(x)} g`
export const oeufs = (x) => `${g(x)} d'œufs (environ ${fmtPct(Math.round((x / G_PAR_OEUF) * 2) / 2)} œufs)`

export function construireGuide(c, { pesees: p, moule, poids }, t) {
  const etapes = []
  const ajouter = (cle, titre, texte, { duree, ref, provisoire = false } = {}) => {
    const d = duree && (ref ? adapterDuree(duree, ref, t) : { duree, estimee: false })
    etapes.push({
      id: cle, titre, texte, provisoire: provisoire || Boolean(d?.estimee),
      duree: d && fmtFourchette(d.duree),
      note: d?.estimee ? `Durée estimée pour ${fmtN(t)} °C, à partir de ${fmtFourchette(duree)} à ${fmtPlage(ref)} °C.` : null,
    })
  }
  c.guide({ c, p, moule, poids, ajouter, forme: moule?.forme ?? 'rectangulaire', couvercle: Boolean(moule?.couvercle), bord: moule ? ` (moule de ${fmtPct(hauteurMoule(moule))} cm)` : '' })
  return etapes
}

/** Proportions du pain de mie de The Perfect Loaf : 7 g de levain mûr, 71 g de farine, 71 g d'eau. */
export function preparerLevain({ p, ajouter }, { provisoire } = {}) {
  const l = repartir(p.levain, { chef: 7, farine: 71, eau: 71 })
  ajouter('levain', 'Préparer le levain', `Mélanger ${g(l.chef)} de levain mûr, ${g(l.farine)} de farine et ${g(l.eau)} d'eau, soit ${g(p.levain)}. Prévoir un peu plus pour les pertes et pour garder du levain. Prêt quand il est gonflé et plein de bulles.`,
    { duree: [660, 720], ref: [23, 24], provisoire })
}

const FACONNAGE_MIE = {
  rectangulaire: (x) => `Rouler les ${x} en un cylindre serré de la longueur du moule. Le poser dans le moule graissé, soudure dessous.`,
  cube: (x) => `Former un seul pâton carré et serré de ${x}, en rabattant les bords vers le centre. Le poser dans le moule graissé, soudure en dessous. Façonnage adapté : la source utilise un moule long.`,
  cylindrique: (x) => `Former une seule boule serrée de ${x} et la poser au centre du moule graissé, soudure dessous. Façonnage adapté : la source utilise un moule long.`,
}

export function faconnerMie({ poids, forme, couvercle, ajouter }, avant = '') {
  ajouter('faconnage', 'Façonner', `${avant}${FACONNAGE_MIE[forme](g(poids))}${couvercle ? ' Graisser aussi le couvercle.' : ''}`, { provisoire: forme !== 'rectangulaire' })
}

export function faconnerBrioche({ poids, forme, ajouter }, { provisoire = false } = {}) {
  const adapte = forme !== 'rectangulaire'
  const b = adapte ? repartir(poids, { a: 1, b: 1, c: 1, d: 1 }) : repartir(poids, { a: 5, b: 5, c: 6, d: 6 })
  ajouter('faconnage', 'Diviser et bouler', adapte
    ? `Diviser en 4 boules d'environ ${g(b.a)}. Les disposer dans le moule graissé, côté lisse vers le haut. Division adaptée : la source utilise un moule long.`
    : `Diviser en 4 : 2 boules d'environ ${g(b.a)} aux extrémités, 2 d'environ ${g(b.c)} au centre, où la pâte lève moins. Les poser dans le moule graissé, côté lisse vers le haut.`, { provisoire: provisoire || adapte })
}

export function appretMie({ couvercle, bord, ajouter }, temps) {
  ajouter('appret', 'Apprêt dans le moule', couvercle
    ? `Laisser le couvercle un peu ouvert pour surveiller. Prêt quand la pâte arrive juste sous le bord${bord}, avant de toucher le couvercle.`
    : `Couvrir. Prêt quand la pâte arrive presque au bord du moule${bord}.`, temps)
}

export function appretBrioche({ bord, ajouter }, temps) {
  ajouter('appret', 'Apprêt dans le moule', `Filmer sans serrer. Prêt quand la brioche atteint les bords du moule${bord}.`, temps)
}

/** Cuisson de la source, avec réserve si le poids de pâte s'écarte de c.poidsCuisson, puis contrôle à cœur. */
export function cuire({ c, poids, ajouter }, texte, duree, provisoire = false) {
  const [min, max] = c.poidsCuisson
  const lourd = poids > max * 1.15
  const leger = poids < min * 0.85
  const reserve = lourd
    ? ` Repère établi pour ${fmtPlage([min, max])} g : avec ${g(poids)}, compter plus long, sans durée sourcée. Baisser un peu le four si la croûte fonce, et se fier à la température à cœur.`
    : leger ? ` Repère établi pour ${fmtPlage([min, max])} g : avec ${g(poids)}, contrôler plus tôt.` : ''
  ajouter('cuisson', 'Cuire', `${texte}${reserve}`, { duree, provisoire: provisoire || lourd || leger })
  ajouter('coeur', 'Contrôler à cœur', `Viser ${fmtPlage(c.coeur)} °C au centre. En dessous, prolonger de 5 min et mesurer à nouveau.`)
}

export const cuireBrioche = (o, provisoire) =>
  cuire(o, `${o.couvercle ? 'Cuire sans le couvercle. ' : ''}Dorer délicatement à l'œuf battu. Enfourner à 180 °C.`, [30, 40], provisoire)

export const demouler = ({ ajouter }, texte) => ajouter('demoulage', 'Démouler et refroidir', texte)
export const demoulerBrioche = (o) => demouler(o, 'Attendre 2 min, démouler, puis laisser refroidir complètement sur une grille avant de trancher.')
