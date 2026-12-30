import { useId, useState } from 'react'
import { CATEGORIES, CREATIONS, estProvisoire, nomIngredient, parVolume } from '../creations/index.js'
import { calibrer, COEF, COTE, FORMES_MOULE, hauteurMoule, NOUVEAU_MOULE, pourcentages, somme, totaux, volumeMoule } from '../lib/calculs.js'
import { cleReglage, COTE_PLAQUE, doser, formule, MODES, NOMBRE, POIDS_CREATION, POIDS_PIECE, reglagePieces, reglagePlaque, TEMP } from '../lib/dosage.js'
import { construireGuide } from '../lib/guide.js'
import { exporterMoules, fusionnerMoules, lireCalculateur, lireFichier } from '../lib/transfert.js'
import { fmtN, fmtPct, fmtPlage, fmtSurface } from '../lib/format.js'
import { Avis, Choix, Nombre } from '../champs.jsx'
import Fiche from './Fiche.jsx'

const formes = Object.entries(FORMES_MOULE).map(([id, f]) => ({ id, nom: f.nom }))
const Provisoire = () => <span className="confiance estimation">Provisoire</span>

const dimensions = (m) => ({
  cube: `cube de ${fmtPct(m.longueur)} cm`,
  cylindrique: `Ø ${fmtPct(m.diametre)} × ${fmtPct(m.hauteur)} cm`,
  rectangulaire: `${fmtPct(m.longueur)} × ${fmtPct(m.largeur)} × ${fmtPct(m.hauteur)} cm`,
}[m.forme])

function telecharger(texte) {
  const url = URL.createObjectURL(new Blob([texte], { type: 'application/json' }))
  Object.assign(document.createElement('a'), { href: url, download: 'moules-pain.json' }).click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

export default function Creations({ c, maj }) {
  const [edition, setEdition] = useState(null) // moule en cours de saisie
  const creation = CREATIONS[c.creation]
  const d = doser(c)

  const enregistrer = (m) => {
    const ancien = c.moules.find((x) => x.id === m.id)
    const moules = ancien ? c.moules.map((x) => (x.id === m.id ? m : x)) : [...c.moules, m]
    // Un coefficient mesuré ne vaut que pour les dimensions de l'essai.
    const garder = !ancien || dimensions(ancien) === dimensions(m)
    maj({ moules, moule: m.id, mode: 'moule', reglages: garder ? c.reglages : sansMoule(m.id) })
    setEdition(null)
  }
  const sansMoule = (id) => Object.fromEntries(Object.entries(c.reglages).filter(([k]) => !k.endsWith(`|${id}`)))
  const supprimer = (m) => {
    if (!window.confirm(`Supprimer le moule « ${m.nom} » et ses coefficients enregistrés ?`)) return
    const moules = c.moules.filter((x) => x.id !== m.id)
    maj({ moules, moule: c.moule === m.id ? moules[0]?.id ?? '' : c.moule, reglages: sansMoule(m.id) })
  }

  return (
    <>
      <section>
        <h2>Création</h2>
        <MenuCreations valeur={c.creation} onChange={(creation) => maj({ creation })} />
        <Choix legende="Doser pour" options={creation.modes.map((id) => ({ id, nom: MODES[id] }))} valeur={d.mode}
          onChange={(mode) => maj({ mode, ...(['poids', 'detrempe'].includes(mode) && d.poids ? { poids: Math.min(POIDS_CREATION.max, Math.max(POIDS_CREATION.min, d.poids)) } : {}) })} />
        {(d.mode === 'poids' || d.mode === 'detrempe') && (
          <Nombre label={d.mode === 'poids' ? 'Poids de pâte' : 'Poids de détrempe'} aide={d.mode === 'detrempe' ? 'Sans le beurre de tourage, compté à part.' : undefined} unite="g" valeur={c.poids} min={POIDS_CREATION.min} max={POIDS_CREATION.max} pas={50} onChange={(poids) => maj({ poids: Math.round(poids) })} />
        )}
        {d.mode === 'pieces' && <Pieces c={c} creation={creation} maj={maj} />}
        {d.mode === 'plaque' && <Plaque c={c} creation={creation} maj={maj} />}
        <Reglables c={c} creation={creation} maj={maj} />
      </section>

      {estProvisoire(creation) && <Avis niveau="attention" titre="Création provisoire">
        {creation.alerte && <p>{creation.alerte}</p>}
        <ul className="liste">{creation.limites.map((l) => <li key={l}>{l}</li>)}</ul>
      </Avis>}

      {!parVolume(creation) || !['moule', 'poids'].includes(d.mode) ? null : edition
        ? <FormMoule key={edition.id} moule={edition} mesure={Object.keys(c.reglages).some((k) => k.endsWith(`|${edition.id}`))} enregistrer={enregistrer} annuler={() => setEdition(null)} />
        : (
          <section>
            <h2>Mes moules</h2>
            {c.moules.length === 0 && <p>Aucun moule enregistré. Mesurer l'intérieur du moule, puis l'ajouter ici.</p>}
            <ul className="moules">
              {c.moules.map((m) => (
                <li key={m.id}>
                  <label>
                    <input type="radio" name="moule" checked={m.id === c.moule} onChange={() => maj({ moule: m.id })} />
                    <span><b>{m.nom}</b><small>{dimensions(m)}, {m.couvercle ? 'avec' : 'sans'} couvercle, {fmtPct(volumeMoule(m))} litres</small></span>
                  </label>
                  <div className="actions">
                    <button type="button" className="lien" onClick={() => setEdition(m)} aria-label={`Modifier ${m.nom}`}>Modifier</button>
                    <button type="button" className="lien" onClick={() => supprimer(m)} aria-label={`Supprimer ${m.nom}`}>Supprimer</button>
                  </div>
                </li>
              ))}
            </ul>
            <button type="button" className="bouton" onClick={() => setEdition({ ...NOUVEAU_MOULE, id: `m${Date.now()}` })}>Ajouter un moule</button>
            <Transfert c={c} maj={maj} />
          </section>
        )}

      {d.blocage === 'coefficient' && (
        <Avis niveau="attention" titre="Coefficient non établi — essai de calibration requis">
          <p>Aucune source ne donne le remplissage d'un moule pour cette pâte. Doser d'abord pour un poids de pâte, puis enregistrer la hauteur obtenue : le dosage par moule sera débloqué pour ce moule.</p>
          <button type="button" className="bouton" onClick={() => maj({ mode: 'poids' })}>Doser pour un poids de pâte</button>
        </Avis>
      )}
      {!d.pesees
        ? d.blocage === 'moule' && <Avis titre="Choisir un moule">Les doses s'afficheront dès qu'un moule sera enregistré et sélectionné. Autre possibilité : doser pour un poids de pâte.</Avis>
        : <Doses c={c} d={d} creation={creation} />}

      {d.moule && d.coefReel && <Coefficient key={cleReglage(c.creation, d.moule.id)} c={c} d={d} creation={creation} maj={maj} />}
      {d.pesees && <Guide c={c} d={d} maj={maj} />}
      <Fiche creation={creation} />
    </>
  )
}

/** Toutes les créations du catalogue, rangées par catégorie. */
function MenuCreations({ valeur, onChange }) {
  const id = useId()
  return (
    <div className="champ">
      <label htmlFor={id}>Que préparer ?</label>
      <select id={id} value={valeur} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(CATEGORIES).map(([cat, nom]) => (
          <optgroup key={cat} label={nom}>
            {Object.entries(CREATIONS).filter(([, x]) => x.categorie === cat).map(([k, x]) => (
              <option key={k} value={k}>{x.nom}{estProvisoire(x) ? ' (provisoire)' : ''}</option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  )
}

function Transfert({ c, maj }) {
  const [message, setMessage] = useState(null)
  const id = useId()
  const pluriel = (n) => (n > 1 ? 's' : '')
  const reprendre = (lu) => {
    const { ajoutes, ignores, ...suite } = fusionnerMoules(c, lu)
    maj(suite)
    setMessage({ titre: `${ajoutes} moule${pluriel(ajoutes)} ajouté${pluriel(ajoutes)}`, texte: ignores ? `${ignores} déjà présent${pluriel(ignores)}, laissé${pluriel(ignores)} tel${pluriel(ignores)} quel${pluriel(ignores)}.` : 'Les coefficients enregistrés ont été repris.' })
  }
  const importer = async (e) => {
    const champ = e.target
    const fichier = champ.files[0]
    if (!fichier) return
    try {
      reprendre(lireFichier(await fichier.text()))
    } catch (err) {
      setMessage({ niveau: 'attention', titre: 'Importation impossible', texte: err.message })
    }
    champ.value = '' // permet de choisir à nouveau le même fichier
  }
  const ancien = lireCalculateur()
  const aReprendre = ancien ? fusionnerMoules(c, ancien).ajoutes : 0
  return (
    <>
      {aReprendre > 0 && (
        <Avis titre="Moules trouvés dans le Calculateur">
          <span>{aReprendre} moule{pluriel(aReprendre)} enregistré{pluriel(aReprendre)} dans ce navigateur par le Calculateur pain. L'original y reste.</span>
          <button type="button" className="bouton" onClick={() => reprendre(ancien)}>Reprendre ici</button>
        </Avis>
      )}
      {message && <div role="status"><Avis niveau={message.niveau} titre={message.titre}>{message.texte}</Avis></div>}
      <div className="actions">
        <label className="fichier" htmlFor={id}>Importer des moules</label>
        <input id={id} className="sr" type="file" accept=".json,application/json" onChange={importer} />
        {c.moules.length > 0 && <button type="button" className="lien" onClick={() => telecharger(exporterMoules(c))}>Exporter mes moules</button>}
      </div>
    </>
  )
}

function Pieces({ c, creation, maj }) {
  const { pieces } = creation
  const r = reglagePieces(c)
  const regler = (v) => maj({ pieces: { ...c.pieces, [c.creation]: { ...r, ...v } } })
  return (
    <>
      {pieces.formats.length > 1 && (
        <Choix legende="Format" options={pieces.formats.map((f) => ({ id: f.poids, nom: f.nom, detail: `${fmtPct(f.poids)} g` }))} valeur={r.poids} onChange={(poids) => regler({ poids })} />
      )}
      <div className="grille">
        <Nombre label={`Nombre de ${pieces.nom}`} valeur={r.nombre} min={NOMBRE.min} max={NOMBRE.max} onChange={(n) => regler({ nombre: Math.round(n) })} />
        <Nombre label="Poids par pièce" unite="g" valeur={r.poids} min={POIDS_PIECE.min} max={POIDS_PIECE.max} pas={5} onChange={(poids) => regler({ poids })} />
      </div>
      <p className="aide">
        {`Source : ${pieces.formats.map((f) => `${fmtPct(f.poids)} g (${f.nom.toLowerCase()})`).join(', ')}.`}
        {creation.tourage && ' Pâte tourée, beurre de tourage compris, avant chutes et garniture.'} {pieces.aide}
      </p>
    </>
  )
}

function Plaque({ c, creation, maj }) {
  const r = reglagePlaque(c)
  const regler = (v) => maj({ plaques: { ...c.plaques, [c.creation]: { ...r, ...v } } })
  return (
    <>
      <div className="grille">
        <Nombre label="Longueur intérieure" unite="cm" valeur={r.longueur} min={COTE_PLAQUE.min} max={COTE_PLAQUE.max} onChange={(longueur) => regler({ longueur })} />
        <Nombre label="Largeur intérieure" unite="cm" valeur={r.largeur} min={COTE_PLAQUE.min} max={COTE_PLAQUE.max} onChange={(largeur) => regler({ largeur })} />
      </div>
      <p className="aide">Coefficient de la source : {fmtSurface(creation.plaque.coef)} g/cm². {creation.plaque.note}</p>
    </>
  )
}

/** Ingrédients que la source donne en fourchette : le choix reste dans ses bornes. */
function Reglables({ c, creation, maj }) {
  if (!creation.reglables) return null
  const valeurs = formule(c.creation, c.ajustements)
  return Object.entries(creation.reglables).map(([k, r]) => (
    <Nombre key={`${c.creation}-${k}`} label={r.label} unite="g" valeur={valeurs[k]} min={r.min} max={r.max} pas={r.pas} aide={r.aide}
      onChange={(x) => maj({ ajustements: { ...c.ajustements, [c.creation]: { ...c.ajustements[c.creation], [k]: x } } })} />
  ))
}

const quantite = (x, facteur) => {
  if (x.texte) return x.texte
  if (x.plage) return `${fmtPct(x.plage[0] * facteur)} à ${fmtPct(x.plage[1] * facteur)} ${x.unite}`
  if (x.g) return `${fmtPct(Math.round(x.g * facteur))} g`
  return `${fmtPct(Math.round(x.quantite * facteur * 100) / 100)}${x.unite ? ` ${x.unite}` : ''}`
}

function Doses({ c, d, creation }) {
  const { levain, tourage } = creation
  const pct = pourcentages(d.source, levain?.hydratation)
  return (
    <section>
      <h2>Doses</h2>
      {d.mode === 'moule' && <p>{fmtPct(d.volume)} litres × {fmtN(d.reglage.coef)} g/L = <b>{fmtN(d.poids)} g de pâte</b></p>}
      {d.mode === 'plaque' && <p>{fmtPct(d.surface)} cm² × {fmtSurface(creation.plaque.coef)} g/cm² = <b>{fmtN(d.poids)} g de pâte</b></p>}
      {d.mode === 'pieces' && <p>{fmtN(reglagePieces(c).nombre)} × {fmtPct(reglagePieces(c).poids)} g = <b>{fmtN(d.pate)} g de pâte{tourage && ' tourée'}</b></p>}
      <table>
        <thead><tr><th scope="col">Ingrédient</th><th scope="col">Poids</th><th scope="col">%</th></tr></thead>
        <tbody>
          {Object.entries(d.pesees).map(([k, g]) => (
            <tr key={k}><th scope="row">{nomIngredient(creation, k)}</th><td>{fmtPct(g)} g</td><td>{fmtPct(pct[k])}</td></tr>
          ))}
        </tbody>
        <tfoot><tr><th scope="row">{tourage ? 'Détrempe' : 'Pâte'}</th><td>{fmtN(d.poids)} g</td><td>{fmtPct(somme(pct))}</td></tr></tfoot>
      </table>
      {tourage && (
        <table>
          <caption>Beurre de tourage, à part</caption>
          <tbody>
            <tr><th scope="row">{tourage.nom}</th><td>{fmtN(d.tourage)} g</td><td>{fmtPct((tourage.g / totaux(d.source, levain?.hydratation).farine) * 100)}</td></tr>
            <tr><th scope="row">Pâte tourée</th><td>{fmtN(d.poids + d.tourage)} g</td><td /></tr>
          </tbody>
        </table>
      )}
      {creation.hors && <Annexe titre="À ajouter, hors du poids de pâte" liste={creation.hors} facteur={d.facteur} />}
      {creation.finition && <Annexe titre="Finition et garniture, hors pâte" liste={creation.finition} facteur={d.facteur} />}
      <p className="aide">
        {levain
          ? `Farine totale : ${fmtPct(d.totaux.farine)} g, dont ${fmtPct(d.totaux.farineLevain)} g dans le levain. Eau totale : ${fmtPct(d.totaux.eau)} g, dont ${fmtPct(d.totaux.eauLevain)} g dans le levain. `
          : creation.baseFarine ? '' : `Farine totale : ${fmtPct(d.totaux.farine)} g. `}
        Pourcentages sur {creation.baseFarine ?? 'la farine totale'}.{d.pesees.oeufs ? ' Un œuf sans coquille pèse environ 50 g.' : ''}
      </p>
      {levain?.hypothese && <p className="aide"><Provisoire /> Calcul fait pour un levain à {fmtN(levain.hydratation)} % d'hydratation : c'est une hypothèse, la source ne le précise pas. Utiliser un levain à {fmtN(levain.hydratation)} %.</p>}
    </section>
  )
}

function Annexe({ titre, liste, facteur }) {
  return (
    <table>
      <caption>{titre}</caption>
      <tbody>{liste.map((x) => <tr key={x.nom}><th scope="row">{x.nom}</th><td>{quantite(x, facteur)}</td></tr>)}</tbody>
    </table>
  )
}

function Coefficient({ c, d, creation, maj }) {
  const { moule, reglage, coefReel } = d
  const k = creation.coef
  const personnel = reglage && reglage.origine !== 'repere' ? reglage : null
  const h = hauteurMoule(moule)
  const [obtenue, setObtenue] = useState(h)
  const cle = cleReglage(c.creation, moule.id)
  const regler = (r) => maj({ reglages: { ...c.reglages, [cle]: r } })
  const propose = Math.round(calibrer(coefReel, h, obtenue))
  // Sans coefficient établi, un essai qui remplit juste le moule vaut aussi une mesure.
  const utile = Math.abs(obtenue - h) >= 0.05 || !reglage
  return (
    <section>
      <h2>Coefficient de remplissage</h2>
      <table>
        <tbody>
          <tr><th scope="row">Source</th><td>{k?.source ? `${fmtN(k.source)} g/L` : 'non établi'}</td></tr>
          <tr><th scope="row">Départ de l'application</th><td>{k ? <>{k.provisoire && <Provisoire />} {fmtN(k.defaut)} g/L</> : 'aucun'}</td></tr>
          <tr><th scope="row">Personnel, pour ce moule</th><td>{personnel ? `${fmtN(personnel.coef)} g/L` : 'aucun'}</td></tr>
        </tbody>
      </table>
      {reglage && (
        <Nombre label="Pâte par litre de moule" unite="g/L" valeur={reglage.coef} min={COEF.min} max={COEF.max} pas={5}
          onChange={(coef) => regler({ coef, origine: 'manuel' })} />
      )}
      <p>
        {!personnel && (reglage ? 'Coefficient utilisé : le départ de l’application.' : 'Coefficient non établi — essai de calibration requis.')}
        {personnel?.origine === 'essai' && <>Issu d'un <b>essai réel</b> : hauteur obtenue de {fmtPct(personnel.hauteur)} cm avec {fmtN(personnel.avant)} g/L.</>}
        {personnel?.origine === 'manuel' && 'Réglé à la main pour ce moule.'}
      </p>
      {k && <p className="aide">{k.note}{k.min && ` Selon les sources relues : ${fmtPlage([k.min, k.max])} g/L.`} C'est un point de départ, à corriger par un essai.</p>}
      {personnel && (
        <button type="button" className="lien" onClick={() => {
          const { [cle]: _, ...reste } = c.reglages
          maj({ reglages: reste })
        }}>{k ? `Revenir au départ de ${fmtN(k.defaut)} g/L` : 'Effacer ce coefficient'}</button>
      )}
      <details>
        <summary>{reglage ? 'Corriger après un essai' : 'Enregistrer un essai'}</summary>
        <div className="contenu">
          <Nombre label="Hauteur obtenue dans le moule" unite="cm" valeur={obtenue} min={1} max={COTE.max * 2} pas={0.5} onChange={setObtenue}
            aide={`Hauteur intérieure du moule : ${fmtPct(h)} cm`} />
          {utile ? (
            <>
              <p>{fmtN(coefReel)} × {fmtPct(h)} ÷ {fmtPct(obtenue)} = <b>{fmtN(propose)} g/L proposés</b></p>
              {propose >= COEF.min && propose <= COEF.max ? (
                <div className="actions">
                  <button type="button" className="bouton" onClick={() => {
                    regler({ coef: propose, origine: 'essai', hauteur: obtenue, avant: coefReel })
                    setObtenue(h)
                  }}>Accepter</button>
                  <button type="button" className="lien" onClick={() => setObtenue(h)}>Refuser</button>
                </div>
              ) : <p className="aide">Valeur hors limites : vérifier la hauteur saisie.</p>}
            </>
          ) : <p className="aide">Hauteur égale à celle du moule : rien à corriger.</p>}
          <p className="aide">Calcul fait pour une fournée à {fmtN(coefReel)} g/L, réellement cuite dans ce moule. Rien ne change sans accord.</p>
        </div>
      </details>
    </section>
  )
}

function Guide({ c, d, maj }) {
  const etapes = construireGuide(CREATIONS[c.creation], d, c.temperature)
  const faits = c.etapes[c.creation] ?? []
  const noter = (liste) => maj({ etapes: { ...c.etapes, [c.creation]: liste } })
  const nb = etapes.filter((e) => faits.includes(e.id)).length
  return (
    <section>
      <h2>Guide d'assemblage</h2>
      {CREATIONS[c.creation].guide && <Nombre label="Température de pousse" unite="°C" valeur={c.temperature} min={TEMP.min} max={TEMP.max} onChange={(temperature) => maj({ temperature })}
        aide="Les fourchettes de temps suivent cette température. L'état de la pâte prime." />}
      <p className="phrase">{nb} étape{nb > 1 ? 's' : ''} sur {etapes.length} cochée{nb > 1 ? 's' : ''}</p>
      <ol className="jours">
        {etapes.map((e, i) => {
          const fait = faits.includes(e.id)
          return (
            <li key={e.id} className={fait ? 'fait' : undefined}>
              <label>
                <input type="checkbox" checked={fait} onChange={() => noter(fait ? faits.filter((x) => x !== e.id) : [...faits, e.id])} />
                <span><b>{i + 1}. {e.titre}</b>{e.duree && <small>{e.duree}</small>}</span>
              </label>
              <p>{e.texte}</p>
              {(e.provisoire || e.note) && <p className="aide">{e.provisoire && <Provisoire />} {e.note}</p>}
            </li>
          )
        })}
      </ol>
      {nb > 0 && <button type="button" className="lien" onClick={() => window.confirm('Décocher toutes les étapes de cette création ?') && noter([])}>Recommencer le guide</button>}
    </section>
  )
}

function FormMoule({ moule, mesure, enregistrer, annuler }) {
  const [m, setM] = useState(moule)
  const maj = (v) => setM((x) => ({ ...x, ...v }))
  const champ = (cle, label) => <Nombre key={cle} label={label} unite="cm" valeur={m[cle]} min={COTE.min} max={COTE.max} pas={0.5} onChange={(x) => maj({ [cle]: x })} />
  const noms = { longueur: m.forme === 'cube' ? 'Côté' : 'Longueur', largeur: 'Largeur', hauteur: 'Hauteur', diametre: 'Diamètre' }
  const nom = m.nom.trim()
  return (
    <section>
      <h2>{moule.nom ? `Modifier « ${moule.nom} »` : 'Nouveau moule'}</h2>
      <div className="champ">
        <label htmlFor="nom-moule">Nom</label>
        <input id="nom-moule" type="text" maxLength={60} autoComplete="off" value={m.nom} onChange={(e) => maj({ nom: e.target.value })} />
      </div>
      <Choix legende="Forme" options={formes} valeur={m.forme} onChange={(forme) => maj({ forme })} />
      <p className="aide">Dimensions intérieures, mesurées sans l'épaisseur du moule.</p>
      <div className="grille">{FORMES_MOULE[m.forme].champs.map((k) => champ(k, noms[k]))}</div>
      <Choix legende="Couvercle" options={[{ id: 'oui', nom: 'Oui' }, { id: 'non', nom: 'Non' }]} valeur={m.couvercle ? 'oui' : 'non'} onChange={(x) => maj({ couvercle: x === 'oui' })} />
      <p className="phrase">Volume intérieur : <b>{fmtPct(volumeMoule(m))} litres</b></p>
      {mesure && <p className="aide">Changer les dimensions effacera les coefficients enregistrés pour ce moule.</p>}
      <div className="actions">
        <button type="button" className="bouton" disabled={!nom} onClick={() => enregistrer({ ...m, nom })}>Enregistrer</button>
        <button type="button" className="lien" onClick={annuler}>Annuler</button>
      </div>
      {!nom && <p className="aide">Donner un nom pour enregistrer.</p>}
    </section>
  )
}
