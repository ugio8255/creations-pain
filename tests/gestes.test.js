import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { CREATIONS, HORS_MENU, MENU } from '../src/creations/index.js'
import { ETATS, GESTES, PHASES } from '../src/creations/gestes.js'
import { doser } from '../src/lib/dosage.js'
import { construireGuide } from '../src/lib/guide.js'
import { SOURCES } from '../src/lib/sources.js'
import { depart, reparer } from '../src/etat.js'

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
after(() => vite.close())
const ecran = async (n) => (await vite.ssrLoadModule(`/src/ecrans/${n}.jsx`)).default
const Creations = await ecran('Creations'), Aide = await ecran('Aide')
const texte = (E, c) => renderToStaticMarkup(createElement(E, { c, maj() {} })).replace(/<details>.*?<\/details>/gs, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ')

const moules = [
  { id: 'a', nom: 'Cube', forme: 'cube', longueur: 16.3, largeur: 10, hauteur: 10, diametre: 16, couvercle: true },
  { id: 'b', nom: 'Long', forme: 'rectangulaire', longueur: 30, largeur: 11, hauteur: 7, diametre: 16, couvercle: false },
  { id: 'c', nom: 'Rond', forme: 'cylindrique', longueur: 10, largeur: 10, hauteur: 12, diametre: 16, couvercle: false },
]
const etat = (x) => reparer({ ...depart(), moules, moule: 'b', ...x })
const mode = (id) => CREATIONS[id].modes.find((m) => m !== 'moule')
const guides = (id, moule = 'b') => {
  const d = doser(etat({ creation: id, mode: mode(id), moule }))
  return [construireGuide(CREATIONS[id], d, 24), construireGuide(CREATIONS[id], d, 24, GESTES[id])]
}
const ids = Object.keys(MENU)

test('gestes : les 20 créations du menu, rabats et façonnage sourcés ou lacune écrite', () => {
  assert.deepEqual(Object.keys(GESTES).sort(), ids.sort()); assert.ok(HORS_MENU.every((id) => !GESTES[id]))
  for (const [id, x] of Object.entries(GESTES)) for (const k of ['rabats', 'faconnage']) {
    assert.ok(ETATS[x[k].etat] && x[k].texte && x[k].sources.length, `${id} ${k}`)
    assert.ok(x[k].sources.every((s) => /^https:/.test(SOURCES[s].url)), id)
    assert.ok(CREATIONS[id].sources.includes(x[k].sources[0]), `${id} ${k} : la source de la création d'abord`)
  }
})
test('guide : aucune étape perdue, clés uniques, cuisson intacte', () => {
  for (const id of ids) for (const m of ['a', 'b', 'c']) {
    const [avant, apres] = guides(id, m)
    const cles = apres.map((e) => e.id)
    assert.equal(new Set(cles).size, cles.length, id)
    for (const e of avant) assert.ok(cles.includes(e.id), `${id} ${e.id}`)
    for (const e of apres) assert.ok(PHASES[e.cle] && e.titre && e.texte && !/undefined|NaN|null|[{}]/.test(`${e.titre}${e.texte}${e.duree ?? ''}${e.info ?? ''}`), `${id} ${e.id}`)
    const lire = (l) => { const { titre, texte: t, duree } = l.find((e) => e.id === 'cuisson'); return { titre, t, duree } }
    assert.deepEqual(lire(apres), lire(avant), id)
  }
})
test('guide : durées d’origine inchangées, sauf les rabats de la focaccia ; durées ajoutées connues', () => {
  const changees = [], ajoutees = []
  for (const id of ids) {
    const [avant, apres] = guides(id)
    for (const e of apres) {
      const b = avant.find((x) => x.id === e.id)
      if (b && b.duree !== e.duree) changees.push(`${id} ${e.id} ${b.duree} > ${e.duree}`)
      if (!b && e.duree) ajoutees.push(`${id} ${e.id} ${e.duree}`)
    }
  }
  assert.deepEqual(changees, ['focaccia e2 1 h > 45 min'])
  assert.deepEqual(ajoutees.sort(), ['cereales prefaconnage 15 min', 'completT150 prefaconnage 15 min', 'mieLevain prefaconnage 30 min - 35 min', 'painChocolat detente 30 min'])
})
test('guide : pétrissage, pointage et rabats, préfaçonnage, façonnage, apprêt, cuisson, ressuage, dans cet ordre', () => {
  const rang = { preparation: 0, petrissage: 1, pointage: 2, rabats: 2, froid: 3, tourage: 3, prefaconnage: 4, faconnage: 5, appret: 6, etalage: 7, finition: 7, cuisson: 8, ressuage: 9 }
  assert.deepEqual(Object.keys(rang).sort(), Object.keys(PHASES).sort())
  for (const id of ids) {
    const [, l] = guides(id)
    const r = l.map((e) => rang[e.cle])
    assert.deepEqual(r, [...r].sort((a, b) => a - b), id)
    for (const p of ['petrissage', 'pointage', 'faconnage', 'cuisson']) assert.ok(l.some((e) => e.cle === p), `${id} ${p}`)
    assert.ok(id === 'pita' || l.some((e) => e.cle === 'appret'), id)
    assert.equal(l.some((e) => e.cle === 'rabats'), GESTES[id].rabats.etat !== 'absent', id)
    assert.equal(l.some((e) => e.cle === 'ressuage'), !GESTES[id].ressuage, id)
  }
})
test('écran : gestes visibles sans rien déplier, lacunes annoncées dans le guide et la fiche', () => {
  for (const id of ids) {
    const lu = texte(Creations, etat({ creation: id, mode: mode(id) }))
    const { rabats, faconnage, ressuage } = GESTES[id]
    assert.ok(lu.includes(`Rabats ${ETATS[rabats.etat]} ${rabats.texte}`), id); assert.ok(lu.includes(`Façonnage ${ETATS[faconnage.etat]} ${faconnage.texte}`), id)
    assert.equal(lu.includes('Rabats : non précisés par la source'), rabats.etat === 'absent', id)
    assert.equal(lu.includes('Ressuage : non précisé par la source'), Boolean(ressuage), id)
  }
})
test('moule long : geste de la source ; cube : façonnage adapté conservé', () => {
  const f = (id, m) => guides(id, m)[1].find((e) => e.id === 'faconnage').texte
  assert.match(f('mieLevain', 'b'), /côtés gauche et droit.*soudure dessous/); assert.doesNotMatch(f('mieLevain', 'b'), /Bouler/)
  for (const id of ['mieLevain', 'mieLevure', 'mieComplet']) { assert.match(f(id, 'a'), /un seul pâton carré.*soudure en dessous/); assert.doesNotMatch(f(id, 'a'), /gauche et droit|en long|tiers/) }
})
test('étapes déjà cochées : conservées après la mise à jour', () => {
  const etapes = { campagne: ['e1', 'e2', 'e4'], mieLevain: ['levain', 'pointage', 'demoulage'] }
  const c = etat({ creation: 'campagne', mode: 'poids', etapes })
  assert.deepEqual(c.etapes, etapes); assert.match(texte(Creations, c), /3 étapes sur 9 cochées/)
})
test('aide : guide général des rabats, du façonnage et de la pâte prête', () => {
  const lu = texte(Aide, etat({}))
  for (const m of ['Les rabats', 'Pourquoi', 'Comment', 'Le façonnage', 'Boule', 'Bâtard', 'Pain en moule', 'Où placer la soudure', 'Soudure au-dessus', 'Soudure en dessous', 'Reconnaître une pâte prête', 'test du doigt', '02/01/2027']) assert.ok(lu.includes(m), m)
})
