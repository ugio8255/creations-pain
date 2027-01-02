// Guides d'assemblage. Durées en minutes, toujours en fourchettes ; ref = températures de la source.
// Une création décrit ses étapes par des données (etapes, cuisson) ou par une fonction guide(o).
import { adapterDuree, G_PAR_OEUF, hauteurMoule, repartir } from './calculs.js'
import { PHASES } from '../creations/gestes.js'
import { fmtFourchette, fmtN, fmtPct, fmtPlage } from './format.js'

export const g = (x) => `${fmtPct(x)} g`
export const oeufs = (x) => `${g(x)} d'œufs (environ ${fmtPct(Math.round((x / G_PAR_OEUF) * 2) / 2)} œufs)`

/** gestes : entrée de GESTES ; absente, le guide reste celui de la création seule. */
export function construireGuide(c, { pesees: p, moule, poids, tourage }, t, gestes) {
  const etapes = []
  const ajouter = (cle, titre, texte, { duree, ref, provisoire = false } = {}) => {
    const d = duree && (ref ? adapterDuree(duree, ref, t) : { duree, estimee: false })
    etapes.push({
      id: cle, titre, texte, provisoire: provisoire || Boolean(d?.estimee),
      duree: d && fmtFourchette(d.duree),
      note: d?.estimee ? `Durée estimée pour ${fmtN(t)} °C, à partir de ${fmtFourchette(duree)} à ${fmtPlage(ref)} °C.` : null,
    })
  }
  const o = { c, p, moule, poids, ajouter, forme: moule?.forme ?? 'rectangulaire', couvercle: Boolean(moule?.couvercle), bord: moule ? ` (moule de ${fmtPct(hauteurMoule(moule))} cm)` : '' }
  if (c.guide) c.guide(o)
  else etapesSimples(o, tourage)
  return gestes ? avecGestes(etapes, gestes, o.forme) : etapes
}

/** Range les étapes par phase et y ajoute les gestes de la source. Une lacune de la source est écrite à l'étape concernée. */
function avecGestes(etapes, { etapes: ordre, rabats, faconnage, ressuage }, forme) {
  const base = Object.fromEntries(etapes.map((e) => [e.id, e]))
  const liste = ordre.map(([phase, id, { titre, texte, duree } = {}]) => {
    const e = base[id] ?? { id, provisoire: false, note: null }
    return {
      ...e, phase: PHASES[phase], cle: phase,
      titre: titre ?? e.titre,
      texte: typeof texte === 'function' ? texte(e.texte, forme) : texte ?? e.texte,
      duree: duree ? fmtFourchette(duree) : e.duree,
      sources: phase === 'rabats' ? rabats.sources : phase === 'faconnage' ? faconnage.sources : undefined,
    }
  })
  const signaler = (phase, info) => { liste.find((e) => e.cle === phase).info = info }
  if (rabats.etat === 'absent') signaler('pointage', `Rabats : non précisés par la source. ${rabats.texte}`)
  else if (rabats.etat === 'partiel') signaler('rabats', rabats.texte)
  if (faconnage.etat !== 'precise') signaler('faconnage', faconnage.texte)
  if (ressuage) signaler('cuisson', ressuage)
  return liste
}

/** Guide décrit par des données : { titre, texte, durée }. {cle} est remplacé par le poids de l'ingrédient. */
function etapesSimples(o, tourage) {
  const { c, p, ajouter } = o
  const poids = { ...p, tourage }
  const provisoire = Boolean(c.etapesProvisoires)
  c.etapes.forEach((e, i) => {
    if (e === 'faconnerMie') return faconnerMie(o)
    const [titre, texte, duree] = e
    ajouter(`e${i + 1}`, titre, texte.replace(/\{(\w+)\}/g, (_, k) => g(poids[k])), { duree, provisoire })
  })
  const { cuisson } = c
  ajouter('cuisson', 'Cuire', `${cuisson.texte} Repère donné pour : ${cuisson.reference}. Pour un autre poids ou un autre format, la source ne donne pas de durée.`, { duree: cuisson.duree, provisoire: cuisson.provisoire })
  if (cuisson.coeur) ajouter('coeur', 'Contrôler à cœur', `Viser ${cuisson.coeur} au centre.`)
  if (c.fin) ajouter('fin', 'Après cuisson', c.fin)
}

const FACONNAGE_MIE = {
  rectangulaire: (x) => `Rouler les ${x} en un cylindre serré de la longueur du moule. Le poser dans le moule graissé, soudure dessous.`,
  cube: (x) => `Former un seul pâton carré et serré de ${x}, en rabattant les bords vers le centre. Le poser dans le moule graissé, soudure en dessous. Façonnage adapté : la source utilise un moule long.`,
  cylindrique: (x) => `Former une seule boule serrée de ${x} et la poser au centre du moule graissé, soudure dessous. Façonnage adapté : la source utilise un moule long.`,
}

export function faconnerMie({ poids, forme, couvercle, ajouter }, avant = '') {
  ajouter('faconnage', 'Façonner', `${avant}${FACONNAGE_MIE[forme](g(poids))}${couvercle ? ' Graisser aussi le couvercle.' : ''}`, { provisoire: forme !== 'rectangulaire' })
}

export function faconnerBrioche({ poids, forme, ajouter }) {
  const adapte = forme !== 'rectangulaire'
  const b = adapte ? repartir(poids, { a: 1, b: 1, c: 1, d: 1 }) : repartir(poids, { a: 5, b: 5, c: 6, d: 6 })
  ajouter('faconnage', 'Diviser et bouler', adapte
    ? `Diviser en 4 boules d'environ ${g(b.a)}. Les disposer dans le moule graissé, côté lisse vers le haut. Division adaptée : la source utilise un moule long.`
    : `Diviser en 4 : 2 boules d'environ ${g(b.a)} aux extrémités, 2 d'environ ${g(b.c)} au centre, où la pâte lève moins. Les poser dans le moule graissé, côté lisse vers le haut.`, { provisoire: adapte })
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

export const cuireBrioche = (o) =>
  cuire(o, `${o.couvercle ? 'Cuire sans le couvercle. ' : ''}Dorer délicatement à l'œuf battu. Enfourner à 180 °C.`, [30, 40])

export const demouler = ({ ajouter }, texte) => ajouter('demoulage', 'Démouler et refroidir', texte)
export const demoulerBrioche = (o) => demouler(o, 'Attendre 2 min, démouler, puis laisser refroidir complètement sur une grille avant de trancher.')
