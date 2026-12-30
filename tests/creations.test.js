import test from 'node:test'
import assert from 'node:assert/strict'
import { CATEGORIES, CREATIONS, estProvisoire, INGREDIENTS } from '../src/creations/index.js'
import { adapterDuree, calibrer, hauteurMoule, NOUVEAU_MOULE, pourcentages as pct, repartir, totaux, volumeMoule } from '../src/lib/calculs.js'
import { cleReglage, doser } from '../src/lib/dosage.js'
import { construireGuide as guide } from '../src/lib/guide.js'
import { lireNombre } from '../src/lib/format.js'
import { CONFIANCE, SOURCES, VALEURS_COMMUNES } from '../src/lib/sources.js'
import { exporterMoules, fusionnerMoules, lireCalculateur, lireFichier } from '../src/lib/transfert.js'
import { depart, reparer } from '../src/etat.js'

const pourcentages = (id) => pct(CREATIONS[id].pesees)
const construireGuide = (id, d, t) => guide(CREATIONS[id], d, t)
const proche = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) < tol, `${a} ≠ ${b}`)
const somme = (o) => Object.values(o).reduce((a, b) => a + b, 0)
const ids = Object.keys(CREATIONS)
const cube = { ...NOUVEAU_MOULE, id: 'a', nom: 'Cube', forme: 'cube', longueur: 16.3, couvercle: true }
const long = { ...NOUVEAU_MOULE, id: 'b', nom: 'Long', longueur: 30, largeur: 11, hauteur: 7 }
const rond = { ...NOUVEAU_MOULE, id: 'c', nom: 'Rond', forme: 'cylindrique', diametre: 16, hauteur: 12 }
const etat = (x) => ({ ...depart(), moules: [cube, long, rond], moule: 'a', ...x })

test('volume : cube de 16,3 cm = 4,33 litres', () => {
  proche(volumeMoule(cube), 4.330747, 1e-6)
  assert.equal(volumeMoule(cube).toFixed(2), '4.33'); assert.equal(hauteurMoule(cube), 16.3)
})
test('volume : cylindre et parallélépipède', () => {
  proche(volumeMoule(rond), (Math.PI * 64 * 12) / 1000, 1e-9); proche(volumeMoule(rond), 2.4127, 1e-4)
  proche(volumeMoule(long), 2.31, 1e-9)
})
test('cube à 377 g/L : environ 1 633 g, somme des ingrédients exacte', () => {
  for (const creation of ids) {
    const d = doser(etat({ creation, reglages: { [cleReglage(creation, 'a')]: { coef: 377, origine: 'manuel' } } }))
    assert.equal(d.poids, 1633); assert.equal(somme(d.pesees), 1633)
    assert.ok(Object.values(d.pesees).every((g) => Number.isInteger(g) && g > 0))
  }
})
test('dosage direct : tous les poids tombent juste et suivent la formule', () => {
  for (const creation of ids) for (const poids of [100, 333, 900, 10000]) {
    const d = doser(etat({ creation, mode: 'poids', poids }))
    assert.equal(somme(d.pesees), poids)
    const source = CREATIONS[creation].pesees
    for (const k of Object.keys(source)) assert.ok(Math.abs(d.pesees[k] - (poids * source[k]) / somme(source)) < 1)
  }
  assert.equal(doser(etat({ mode: 'poids', moules: [], moule: '' })).poids, 900)
  assert.equal(doser(etat({ moules: [], moule: '' })).pesees, null)
})
test('levain décomposé en farine et eau dans les totaux', () => {
  const t = totaux({ farine: 764, eau: 330, levain: 149 })
  proche(t.farineLevain, 74.5); proche(t.eauLevain, 74.5); proche(t.farine, 838.5); proche(t.eau, 404.5)
  const p = pourcentages('mieLevain')
  proche(p.levain, (149 / 838.5) * 100); proche(p.farine + p.levain / 2, 100)
  proche(pourcentages('briocheLevure').farine, 100); proche(pourcentages('mieLevure').lait, 40)
})
test('coefficients de départ : ceux que donnent les moules des sources', () => {
  proche(900 / 2.43, CREATIONS.mieLevure.coef.defaut, 1)
  proche(somme(CREATIONS.briocheLevure.pesees) / volumeMoule(long), CREATIONS.briocheLevure.coef.defaut, 1)
  proche(850 / (9 * 4 * 4 * 0.016387064), CREATIONS.mieLevain.coef.defaut, 1)
  for (const c of Object.values(CREATIONS)) assert.ok(c.coef.defaut >= c.coef.min && c.coef.defaut <= c.coef.max)
})
test('calibration : 323 g/L, moule 16,3 cm, obtenu 14,3 cm, environ 368 g/L', () => {
  assert.equal(Math.round(calibrer(323, 16.3, 14.3)), 368)
  assert.ok(calibrer(323, 16.3, 18) < 323)
})
test('coefficient mesuré : propre au couple création + moule', () => {
  const reglages = { 'mieLevure|a': { coef: 368, origine: 'essai', hauteur: 14.3, avant: 323 } }
  assert.equal(doser(etat({ creation: 'mieLevure', reglages })).reglage.coef, 368)
  assert.equal(doser(etat({ creation: 'mieLevure', moule: 'b', reglages })).reglage.origine, 'repere')
  assert.equal(doser(etat({ creation: 'mieLevain', reglages })).reglage.origine, 'repere')
  proche(doser(etat({ mode: 'poids', poids: 1000 })).coefReel, 1000 / volumeMoule(cube))
})
test('répartition au gramme : jamais de gramme perdu', () => {
  assert.deepEqual(repartir(10, { a: 1, b: 1, c: 1 }), { a: 4, b: 3, c: 3 })
  for (let p = 1; p < 300; p++) assert.equal(somme(repartir(p, CREATIONS.briocheLevain.pesees)), p)
})
test('durées : fourchette de la source, sinon estimation signalée', () => {
  assert.deepEqual(adapterDuree([60, 120], [22, 24], 23), { duree: [60, 120], estimee: false })
  assert.deepEqual(adapterDuree([60, 120], [24, 24], 16), { duree: [120, 240], estimee: true })
  assert.ok(adapterDuree([60, 120], [24, 24], 28).duree[0] < 60)
})
test('guide : complet pour chaque création, chaque moule et sans moule', () => {
  for (const creation of ids) for (const moule of ['a', 'b', 'c', '']) for (const t of [16, 24, 32]) {
    const d = doser(etat({ creation, moule, mode: 'poids', poids: 900 }))
    const e = construireGuide(creation, d, t)
    const cles = e.map((x) => x.id)
    assert.equal(new Set(cles).size, cles.length)
    assert.equal(cles.includes('levain'), creation.endsWith('Levain'))
    for (const k of ['melange', 'pointage', 'faconnage', 'appret', 'cuisson', 'coeur', 'demoulage']) assert.ok(cles.includes(k), k)
    assert.ok(!e.some((x) => /undefined|NaN|null/.test(`${x.titre}${x.texte}${x.duree ?? ''}`)))
    if (creation === 'briocheLevain') assert.ok(e.find((x) => x.id === 'cuisson').provisoire)
  }
})
test('guide : couvercle, hauteur sous le bord et pâte trop lourde pour le repère', () => {
  const texte = (x, cle) => construireGuide('mieLevure', doser(etat({ creation: 'mieLevure', ...x })), 24).find((e) => e.id === cle)
  assert.match(texte({}, 'appret').texte, /sous le bord \(moule de 16,3 cm\)/)
  assert.match(texte({}, 'cuisson').texte, /sans durée sourcée/); assert.ok(texte({}, 'cuisson').provisoire)
  assert.ok(!texte({ mode: 'poids', poids: 900 }, 'cuisson').provisoire)
  assert.match(texte({ moule: 'b' }, 'cuisson').texte, /surveiller la couleur/)
})
test('guide : pain de mie en moule cube, un seul pâton carré, soudure en dessous', () => {
  for (const id of ids.filter((x) => CREATIONS[x].categorie === 'mie')) {
    const f = construireGuide(id, doser(etat({ creation: id })), 24).find((e) => e.id === 'faconnage')
    assert.match(f.texte, /un seul pâton carré/); assert.match(f.texte, /soudure en dessous/)
    assert.doesNotMatch(f.texte, /quatre|4 (boules|pâtons)/); assert.ok(f.provisoire)
  }
})
test('sauvegarde : moules, coefficients et étapes conservés, données abîmées écartées', () => {
  const c = etat({
    creation: 'briocheLevure', moule: 'c', temperature: 20, etapes: { briocheLevure: ['melange'] },
    reglages: { 'briocheLevure|c': { coef: 300, origine: 'essai', hauteur: 11, avant: 275 } },
  })
  assert.deepEqual(reparer(JSON.parse(JSON.stringify(c))), c)
  const r = reparer({
    creation: 'toString', moule: 'zz', poids: 1, moules: [null, { id: 'x' }, { ...cube, longueur: 1e9 }, cube],
    reglages: { 'mieLevure|a': { coef: 1e9, origine: 'manuel' }, 'mieLevure|absent': { coef: 300, origine: 'manuel' } }, etapes: { mieLevure: 3 },
  })
  assert.equal(r.creation, 'mieLevure'); assert.equal(r.moule, 'a'); assert.equal(r.poids, 100)
  assert.equal(r.moules.length, 1); assert.equal(r.moules[0].longueur, 80); assert.deepEqual(r.reglages, {}); assert.deepEqual(r.etapes, {})
  for (const x of [null, 3, [], 'a']) assert.deepEqual(reparer(x), depart())
})
test('exportation puis importation : cube de 16,3 cm, couvercle et coefficient retrouvés', () => {
  const reglages = { 'mieLevure|a': { coef: 368, origine: 'essai', hauteur: 14.3, avant: 323 } }
  const lu = lireFichier(exporterMoules(etat({ moules: [cube], reglages })))
  const r = fusionnerMoules(depart(), lu)
  assert.deepEqual(r, { moules: [cube], reglages, moule: 'a', ajoutes: 1, ignores: 0 })
  assert.equal(volumeMoule(r.moules[0]).toFixed(2), '4.33'); assert.equal(r.moules[0].couvercle, true)
})
test('importation : rien n’est écrasé, deux fois le même fichier ne double rien', () => {
  const lu = { moules: [cube], reglages: { 'mieLevure|a': { coef: 368, origine: 'manuel' }, 'mieLevain|a': { coef: 350, origine: 'manuel' } } }
  const c = etat({ moules: [cube], reglages: { 'mieLevure|a': { coef: 400, origine: 'manuel' } } })
  const r = fusionnerMoules(c, lu)
  assert.equal(r.ajoutes, 0); assert.equal(r.moules.length, 1)
  assert.equal(r.reglages['mieLevure|a'].coef, 400); assert.equal(r.reglages['mieLevain|a'].coef, 350)
  const autre = fusionnerMoules(etat({ moules: [{ ...cube, longueur: 10 }], reglages: {} }), lu)
  assert.deepEqual(autre.moules.map((m) => [m.id, m.longueur]), [['a', 10], ['a-2', 16.3]])
  assert.equal(autre.reglages['mieLevure|a-2'].coef, 368); assert.equal(autre.reglages['mieLevure|a'], undefined)
})
test('importation : fichiers étrangers refusés avec un message', () => {
  for (const t of ['', '{', 'null', '[]', '{"moules":[]}', '{"format":"moules-pain","version":1,"moules":[{"id":"a"}]}']) assert.throws(() => lireFichier(t), /Ce fichier/)
})
test('reprise des moules laissés par le Calculateur, sans rien y écrire', () => {
  const lire = (x) => lireCalculateur({ getItem: (k) => (k === 'pain-maison-v2' ? x : null) })
  assert.deepEqual(lire(JSON.stringify({ recette: {}, creations: { moules: [cube], reglages: {} } })), { moules: [cube], reglages: {} })
  for (const x of [null, '{', '{}', '{"creations":{"moules":[]}}']) assert.equal(lire(x), null)
})
test('catalogue : chaque création est complète, sourcée et classée', () => {
  const cles = [...VALEURS_COMMUNES]
  for (const [id, c] of Object.entries(CREATIONS)) {
    assert.ok(c.nom && CATEGORIES[c.categorie] && CONFIANCE[c.confiance] && CONFIANCE[c.coef.confiance], id)
    assert.ok(c.sources.length && c.sources.every((s) => SOURCES[s])); assert.ok(Object.keys(c.pesees).every((k) => INGREDIENTS[k]))
    assert.ok(c.coeur.length === 2 && c.poidsCuisson.length === 2 && typeof c.guide === 'function')
    assert.equal(Boolean(c.alerte), estProvisoire(c)); assert.ok(c.valeurs.length)
    cles.push(...c.valeurs)
  }
  for (const x of cles) {
    assert.ok(CONFIANCE[x.confiance] && x.sources.every((s) => SOURCES[s]), x.nom)
    if (!x.sources.length) assert.equal(x.confiance, 'estimation', x.nom)
  }
  assert.ok(estProvisoire(CREATIONS.briocheLevain)); assert.equal(ids.filter((x) => estProvisoire(CREATIONS[x])).length, 1)
})
test('saisie française', () => {
  assert.equal(lireNombre('16,3'), 16.3); assert.equal(lireNombre('1 633'), 1633); assert.equal(lireNombre('a'), null)
})
