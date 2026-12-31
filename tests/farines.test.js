import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { CREATIONS, HORS_MENU, MENU } from '../src/creations/index.js'
import { FARINES, NON_PRECISEE } from '../src/creations/farines.js'
import { doser } from '../src/lib/dosage.js'
import { SOURCES } from '../src/lib/sources.js'
import { exporterMoules } from '../src/lib/transfert.js'
import { depart, reparer } from '../src/etat.js'

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
after(() => vite.close())
const Creations = (await vite.ssrLoadModule('/src/ecrans/Creations.jsx')).default
const Aide = (await vite.ssrLoadModule('/src/ecrans/Aide.jsx')).default

const cube = { id: 'a', nom: 'Cube', forme: 'cube', longueur: 16.3, largeur: 10, hauteur: 10, diametre: 16, couvercle: true }
const etat = (x) => reparer({ ...depart(), moules: [cube], moule: 'a', ...x })
// Texte lu à l'écran, hors contenus repliés dans <details>.
const rendre = (Ecran, c) => renderToStaticMarkup(createElement(Ecran, { c, maj() {} }))
const texte = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ')
const visible = (html) => texte(html.replace(/<details>.*?<\/details>/gs, ''))
const FARINE = /^(farine|seigle|levain|fecule)/

test('formules : empreinte inchangée des doses, pourcentages, coefficients et cuissons', () => {
  const empreinte = createHash('sha256').update(JSON.stringify(CREATIONS, (_, x) => (typeof x === 'function' ? String(x) : x))).digest('hex')
  assert.equal(empreinte, '1a086cb4987f4e76f687b6b84e4fc3dc0c86fe543a9c4bf1edf18f13d2e6b48d')
})
test('farines : une référence complète pour chaque farine des 20 créations', () => {
  assert.deepEqual(Object.keys(FARINES).sort(), Object.keys(MENU).sort())
  for (const [id, liste] of Object.entries(FARINES)) {
    const cles = Object.keys(MENU[id].pesees)
    const couvertes = new Set(liste.flatMap((f) => f.cles))
    assert.deepEqual(cles.filter((k) => FARINE.test(k) && !couvertes.has(k)), [], id)
    assert.ok([...couvertes].every((k) => cles.includes(k)), id)
    for (const f of liste) {
      for (const k of ['pour', 'nature', 'force', 'limite']) assert.ok(f[k], `${id} ${f.pour} ${k}`)
      assert.ok(f.nom || !f.choix, `${id} : pas de choix sans farine nommée`)
      assert.ok((f.sources ?? []).every((s) => /^https:/.test(SOURCES[s].url)), id)
    }
  }
})
test('écran : 20 créations au menu, aucune mention provisoire, références visibles sans rien déplier', () => {
  for (const id of Object.keys(MENU)) {
    const html = rendre(Creations, etat({ creation: id }))
    assert.equal(html.match(/<option/g).length, 20); assert.doesNotMatch(html, /provisoire/i)
    for (const f of FARINES[id]) assert.ok(visible(html).includes(f.nom ? `Source : ${f.nom}` : NON_PRECISEE), `${id} ${f.pour}`)
  }
  assert.equal(HORS_MENU.length, 9)
})
test('pain de mie complet : Golden Wheat, T150 fine à valider, T110 non recommandée', () => {
  const lu = visible(rendre(Creations, etat({ creation: 'mieComplet' })))
  assert.match(lu, /King Arthur Golden Wheat Flour/); assert.match(lu, /blé blanc dur/); assert.match(lu, /12,2 % de protéines/)
  assert.match(lu, /Essayer une farine complète T150 fine : choix à valider/); assert.match(lu, /Équivalence exacte non établie/); assert.match(lu, /T110 non recommandée/)
  assert.ok(lu.indexOf('Doses') < lu.indexOf('Golden Wheat') && lu.indexOf('Golden Wheat') < lu.indexOf("Guide d'assemblage"))
  assert.match(lu, /« A Smaller 100% Whole Wheat Pain de Mie »/)
})
test('importation et exportation : absentes des Créations, présentes dans Aide et sources', () => {
  for (const c of [etat({}), etat({ moules: [], moule: '' })]) {
    const html = rendre(Creations, c)
    assert.doesNotMatch(html, /Importer|Exporter|type="file"/); assert.match(html, /Ajouter un moule/)
  }
  const html = rendre(Creations, etat({}))
  assert.match(html, />Modifier</); assert.match(html, />Supprimer</)
  const aide = rendre(Aide, etat({}))
  assert.match(aide, /<h2>Sauvegarde et transfert des moules<\/h2>.*Importer des moules.*type="file".*Exporter mes moules/s)
  assert.match(aide, /ne se synchronisent pas/)
})
test('rechargement : moules et coefficients enregistrés conservés, format d’exportation inchangé', () => {
  const reglages = { 'mieLevure|a': { coef: 368, origine: 'essai', hauteur: 14.3, avant: 323 }, 'mieComplet|a': { coef: 390, origine: 'manuel' } }
  const c = etat({ creation: 'mieComplet', reglages })
  const relu = reparer(JSON.parse(JSON.stringify(c)))
  assert.deepEqual(relu, c); assert.deepEqual(relu.moules, [cube]); assert.deepEqual(relu.reglages, reglages)
  assert.equal(doser(relu).reglage.coef, 390)
  assert.deepEqual(JSON.parse(exporterMoules(c)), { format: 'moules-pain', version: 1, moules: [cube], reglages })
})
