import test from 'node:test'
import assert from 'node:assert/strict'
import { CATEGORIES, CREATIONS, estProvisoire, HORS_MENU, MENU, nomIngredient, parVolume } from '../src/creations/index.js'
import { adapterDuree, calibrer, hauteurMoule, NOUVEAU_MOULE, peser, pourcentages as pct, repartir, totaux, volumeMoule } from '../src/lib/calculs.js'
import { cleReglage, doser, MODES } from '../src/lib/dosage.js'
import { construireGuide as guide } from '../src/lib/guide.js'
import { lireNombre } from '../src/lib/format.js'
import { CONFIANCE, SOURCES, VALEURS_COMMUNES } from '../src/lib/sources.js'
import { exporterMoules, fusionnerMoules, lireCalculateur, lireFichier } from '../src/lib/transfert.js'
import { depart, reparer } from '../src/etat.js'

const pourcentages = (id) => pct(CREATIONS[id].pesees, CREATIONS[id].levain?.hydratation)
const construireGuide = (id, d, t) => guide(CREATIONS[id], d, t)
const proche = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) < tol, `${a} ≠ ${b}`)
const somme = (o) => Object.values(o).reduce((a, b) => a + b, 0)
const ids = Object.keys(CREATIONS)
const exact = (d, poids) => proche(somme(d.pesees), poids, 1e-6)
const volumiques = ids.filter((id) => parVolume(CREATIONS[id]))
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
  for (const creation of volumiques) {
    const d = doser(etat({ creation, reglages: { [cleReglage(creation, 'a')]: { coef: 377, origine: 'manuel' } } }))
    assert.equal(d.poids, 1633); exact(d, 1633)
    assert.ok(Object.values(d.pesees).every((g) => g > 0))
  }
})
test('dosage direct : tous les poids tombent juste et suivent la formule', () => {
  for (const creation of ids) for (const poids of [100, 333, 900, 10000]) {
    const d = doser(etat({ creation, mode: CREATIONS[creation].tourage ? 'detrempe' : 'poids', poids }))
    exact(d, poids)
    const { source } = d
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
  for (const { coef } of Object.values(CREATIONS)) if (coef?.min) assert.ok(coef.defaut >= coef.min && coef.defaut <= coef.max)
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
  for (const creation of ids) for (const moule of ['a', 'b', 'c', '']) for (const mode of CREATIONS[creation].modes.filter((m) => m !== 'moule')) for (const t of [16, 32]) {
    const e = construireGuide(creation, doser(etat({ creation, moule, mode })), t)
    const cles = e.map((x) => x.id)
    assert.equal(new Set(cles).size, cles.length); assert.ok(cles.includes('cuisson') && cles.length >= 5, creation)
    assert.ok(!e.some((x) => /undefined|NaN|null|[{}]/.test(`${x.titre}${x.texte}${x.duree ?? ''}`)), creation)
    if (!CREATIONS[creation].guide) assert.match(e.find((x) => x.id === 'cuisson').texte, /Repère donné pour/)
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
  for (const id of ['mieLevain', 'mieLevure', 'mieComplet']) {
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
test('catalogue : 29 créations complètes, sourcées et classées, 20 A et 9 B', () => {
  assert.equal(ids.length, 29); assert.equal(ids.filter((x) => CREATIONS[x].niveau === 'A').length, 20)
  assert.deepEqual(Object.keys(CATEGORIES).map((k) => ids.filter((x) => CREATIONS[x].categorie === k).length), [7, 6, 6, 6, 4])
  assert.equal(new Set(ids.map((x) => CREATIONS[x].nom)).size, 29)
  const valeurs = [...VALEURS_COMMUNES]
  for (const [id, c] of Object.entries(CREATIONS)) {
    for (const k of ['nom', 'agent', 'conditions', 'confiance']) assert.ok(c[k], `${id} ${k}`)
    assert.ok(['A', 'B'].includes(c.niveau) && Array.isArray(c.limites) && c.modes.every((m) => MODES[m]), id)
    assert.ok(c.sources.length && c.sources.every((s) => /^https:/.test(SOURCES[s].url)), id)
    assert.ok(Object.keys(c.pesees).every((k) => nomIngredient(c, k)), id)
    assert.ok(typeof c.guide === 'function' ? c.coeur.length === 2 : c.cuisson.texte && c.cuisson.reference && c.etapes.length, id)
    assert.ok(!c.modes.includes('pieces') || c.pieces.formats.length); assert.ok(!c.modes.includes('plaque') || c.plaque.coef)
    valeurs.push(...(c.valeurs ?? []))
  }
  for (const x of valeurs) {
    assert.ok(CONFIANCE[x.confiance] && x.sources.every((s) => SOURCES[s]), x.nom)
    if (!x.sources.length) assert.equal(x.confiance, 'estimation', x.nom)
  }
})
test('provisoire : les 9 créations de niveau B, chacune avec ses limites', () => {
  assert.deepEqual(ids.filter((x) => estProvisoire(CREATIONS[x])).sort(), ['briocheLevain', 'campagneMoule', 'focacciaLevain', 'kouglof', 'multicereales', 'naan', 'painRaisins', 'shokupan', 'westphalien'])
  for (const x of ids) if (estProvisoire(CREATIONS[x])) assert.ok(CREATIONS[x].limites.length, x)
  for (const x of ['painChocolat', 'painRaisins']) assert.ok(CREATIONS[x].cuisson.provisoire && SOURCES[CREATIONS[x].cuisson.source])
})
test('menu : exactement 20 créations, aucune provisoire, les 9 retirées gardées hors menu', () => {
  const menu = Object.keys(MENU)
  assert.equal(menu.length, 20); assert.ok(menu.every((id) => !estProvisoire(MENU[id])))
  assert.deepEqual([...HORS_MENU].sort(), ids.filter((id) => estProvisoire(CREATIONS[id])).sort())
  assert.ok(HORS_MENU.every((id) => !(id in MENU) && CREATIONS[id].sources.length && Object.keys(CREATIONS[id].pesees).length))
  assert.deepEqual(Object.keys(CATEGORIES).map((k) => menu.filter((x) => MENU[x].categorie === k).length), [3, 6, 4, 4, 3])
})
test('création retirée encore enregistrée : bascule sur le pain de mie au levain, données gardées', () => {
  for (const id of HORS_MENU) {
    const reglages = { [cleReglage(id, 'a')]: { coef: 333, origine: 'manuel' }, 'mieLevain|a': { coef: 377, origine: 'manuel' } }
    const r = reparer({ ...etat({ creation: id, mode: CREATIONS[id].modes[0], reglages, etapes: { [id]: ['e1'] } }) })
    assert.equal(r.creation, 'mieLevain'); assert.equal(doser(r).poids, 1633)
    assert.deepEqual(r.reglages, reglages); assert.deepEqual(r.moules, [cube, long, rond]); assert.deepEqual(r.etapes, { [id]: ['e1'] })
  }
})
test('créations à ne pas ajouter encore : absentes', () => {
  const noms = ids.map((x) => CREATIONS[x].nom).join(' | ')
  assert.doesNotMatch(noms, /pain au lait|olive|hot.?dog|praline|genix|cinnamon|cannelle|panettone|suisse|chinois|babka|g[ée]no|liban|piadin|chausson|palmier/i)
})
test('pourcentages : ceux du catalogue, levain décomposé', () => {
  const attendu = {
    mieLevain: { levain: 17.8, lait: 21.9, beurre: 11.9, miel: 6.9, sel: 1.8 }, mieComplet: { lait: 42.8, eau: 38.3, beurre: 14.4, fecule: 11.6 },
    multicereales: { farine: 73.8, eau: 69.8, beurre: 13.2 }, westphalien: { seigle: 79, eau: 126.4 }, shokupan: { beurre: 18.2, sucre: 15.9, sel: 1.9 },
    campagneMoule: { levain: 9.2 }, campagne: { farine: 81.8, seigle: 9.1, sel: 1.8 }, completT150: { sel: 1.4 }, cereales: { graines: 16.4 }, seigleNoix: { seigleMoyen: 33, farine: 34, sel: 1.8, noix: 25 },
    burger: { eau: 47.1, levureInstantanee: 2.1 }, ciabatta: { farineBiga: 50, sel: 2 }, briocheNature: { oeufs: 60, sucre: 12, levure: 3.6 }, briocheLevain: { levain: 36.7, oeufsLait: 35.9, beurre: 32.7, cassonade: 18, sel: 1.3 },
    briocheLevure: { beurre: 64.8, oeufs: 60, sucre: 13.7 }, briocheTressee: { beurre: 50 }, briochettesChocolat: { beurre: 60, lait: 5 }, kouglof: { raisins: 40, oeufs: 33.3, levure: 5.6 },
    pizzaRomaine: { eau: 80, sel: 2.5 }, focaccia: { eau: 78.9 }, focacciaLevain: { levain: 54.9 }, pita: { eau: 66.9 }, naan: { yaourt: 29, eau: 19 },
    croissant: { eau: 28, lait: 20, beurre: 25 }, painChocolat: { lait: 48, sucre: 12 }, painRaisins: { lait: 45, levainOuPate: 10 }, briocheFeuilletee: { farine: 62.5, lait: 36.6 },
  }
  for (const [id, x] of Object.entries(attendu)) for (const [k, p] of Object.entries(x)) proche(pourcentages(id)[k], p, 0.1)
  for (const [id, eau] of Object.entries({ mieLevain: 48.2, campagneMoule: 73.8, campagne: 70.9, completT150: 69.7, cereales: 63.6, seigleNoix: 80, ciabatta: 75.2, focacciaLevain: 68.8 })) {
    const t = totaux(CREATIONS[id].pesees, CREATIONS[id].levain?.hydratation)
    proche((t.eau / t.farine) * 100, eau, 0.1)
  }
  const t = totaux(CREATIONS.completT150.pesees, 50)
  proche(t.farine, 12666.67); proche(t.farineLevain, 2666.67)
})
test('poids de pâte vers farine totale', () => {
  const d = doser(etat({ creation: 'campagne', mode: 'poids', poids: 1904 }))
  proche(d.totaux.farine, 1100, 1); proche(d.facteur, 2)
})
test('coefficients g/L et g/cm² recalculés depuis les sources', () => {
  const pullman = 9 * 4 * 4 * 0.016387064
  assert.equal(Math.round(800 / pullman), CREATIONS.mieLevain.coef.source); assert.equal(CREATIONS.mieLevain.coef.defaut, 360)
  assert.equal(Math.round(902 / pullman), CREATIONS.mieComplet.coef.source)
  assert.equal(Math.round(1130 / pullman), CREATIONS.campagneMoule.coef.source)
  assert.equal(Math.round(659 / 2.31), CREATIONS.briocheLevure.coef.source)
  const plaque = (creation) => doser(etat({ creation, mode: 'plaque' }))
  proche(CREATIONS.pizzaRomaine.plaque.coef, 0.559, 0.001); assert.equal(plaque('pizzaRomaine').surface, 2400); assert.equal(plaque('pizzaRomaine').poids, 1342)
  proche(CREATIONS.focaccia.plaque.coef, 1.299, 0.001); proche(CREATIONS.focacciaLevain.plaque.coef, 1.399, 0.001)
  assert.equal(plaque('focaccia').poids, 679); assert.equal(plaque('focacciaLevain').poids, 731)
})
test('moule : bloqué sans coefficient, débloqué par un essai personnel, absent si inadapté', () => {
  const bloques = volumiques.filter((id) => !CREATIONS[id].coef)
  assert.deepEqual(volumiques.filter((id) => CREATIONS[id].coef).sort(), ['briocheLevain', 'briocheLevure', 'campagneMoule', 'mieComplet', 'mieLevain', 'mieLevure'])
  for (const creation of bloques) {
    const d = doser(etat({ creation, mode: 'moule' }))
    assert.equal(d.blocage, 'coefficient'); assert.equal(d.pesees, null)
    const essai = doser(etat({ creation, mode: 'moule', reglages: { [cleReglage(creation, 'a')]: { coef: 300, origine: 'essai', hauteur: 16.3, avant: 300 } } }))
    assert.equal(essai.poids, 1299)
  }
  for (const id of ids.filter((x) => ['pizza', 'viennoiserie'].includes(CREATIONS[x].categorie))) {
    assert.ok(!parVolume(CREATIONS[id]) && !CREATIONS[id].coef); assert.notEqual(doser(etat({ creation: id, mode: 'moule' })).mode, 'moule')
  }
  assert.equal(CREATIONS.briocheNature.coef, undefined); assert.ok(CREATIONS.briocheLevain.coef.provisoire)
})
test('viennoiseries : détrempe et beurre de tourage séparés, par poids ou par pièces', () => {
  for (const [creation, detrempe, tourage] of [['croissant', 1920, 500], ['painChocolat', 947, 250], ['painRaisins', 1897, 500], ['briocheFeuilletee', 2920, 900]]) {
    const d = doser(etat({ creation, mode: 'detrempe', poids: detrempe }))
    assert.deepEqual([d.poids, d.tourage], [detrempe, tourage]); assert.equal(d.pesees.beurre, CREATIONS[creation].pesees.beurre)
    const p = doser(etat({ creation, mode: 'pieces' }))
    proche(p.poids + p.tourage, p.pate, 1); proche(p.tourage / p.poids, tourage / detrempe, 0.001); assert.ok(CREATIONS[creation].geometrie)
  }
})
test('pièces : nombre × poids de pâton', () => {
  const p = (creation, x) => doser(etat({ creation, mode: 'pieces', pieces: { [creation]: x } }))
  assert.equal(p('burger', { nombre: 6, poids: 128 }).poids, 768); assert.equal(p('pizzaNapolitaine', { nombre: 5, poids: 280 }).poids, 1400); assert.equal(p('pita').poids, 648)
  exact(p('burger', { nombre: 6, poids: 128 }), 768)
})
test('petites doses : levure au dixième de gramme, somme toujours exacte', () => {
  const p = peser(500, CREATIONS.campagne.pesees)
  assert.equal(p.levure, 1.1); proche(somme(p), 500, 1e-6)
  for (const id of ids) for (let x = 100; x < 1000; x += 37) { const q = peser(x, CREATIONS[id].pesees); proche(somme(q), x, 1e-6); assert.ok(Object.values(q).every((g) => g > 0)) }
})
test('fourchettes de la source : réglage borné et conservé', () => {
  const r = reparer({ ...depart(), creation: 'pizzaNapolitaine', mode: 'pieces', ajustements: { pizzaNapolitaine: { farine: 9999, sel: 45, x: 1 }, inconnue: { a: 1 } }, pieces: { pita: { nombre: 0, poids: 'a' } }, plaques: { focaccia: { longueur: 30, largeur: 999 } } })
  assert.deepEqual(r.ajustements, { pizzaNapolitaine: { farine: 1800, sel: 45 } }); assert.deepEqual(r.pieces, { pita: { nombre: 1 } }); assert.deepEqual(r.plaques, { focaccia: { longueur: 30, largeur: 120 } })
  assert.equal(doser(r).source.farine, 1800)
})
test('mise à jour : une sauvegarde de la version 1 garde moules et coefficients personnels', () => {
  const v1 = { creation: 'briocheLevure', mode: 'moule', moule: 'a', poids: 900, temperature: 24, moules: [cube], etapes: { briocheLevure: ['melange'] },
    reglages: { 'mieLevain|a': { coef: 377, origine: 'manuel' }, 'briocheLevure|a': { coef: 300, origine: 'essai', hauteur: 15, avant: 285 } } }
  const r = reparer(v1)
  assert.deepEqual(r.moules, v1.moules); assert.deepEqual(r.reglages, v1.reglages); assert.deepEqual(r.etapes, v1.etapes)
  assert.equal(doser(r).reglage.coef, 300); assert.equal(doser({ ...r, creation: 'mieLevain' }).reglage.coef, 377)
})
test('saisie française', () => {
  assert.equal(lireNombre('16,3'), 16.3); assert.equal(lireNombre('1 633'), 1633); assert.equal(lireNombre('a'), null)
})
