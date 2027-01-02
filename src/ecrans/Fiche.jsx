import { Fragment } from 'react'
import { CATEGORIES, estProvisoire, parVolume } from '../creations/index.js'
import { ETATS } from '../creations/gestes.js'
import { SOURCES } from '../lib/sources.js'
import { fmtN, fmtPct, fmtSurface } from '../lib/format.js'
import { Liens, Valeurs } from './Sources.jsx'

/** Tout ce que la source dit de la création, et ses limites. */
export default function Fiche({ creation: c, gestes }) {
  const { cuisson, coef } = c
  return (
    <section>
      <h2>Fiche et source</h2>
      <dl className="definitions">
        <dt>Création</dt>
        <dd>{c.nom} — {CATEGORIES[c.categorie]} {estProvisoire(c) && <span className="confiance estimation">Provisoire</span>}</dd>
        <dt>Agent levant</dt><dd>{c.agent}.</dd>
        <dt>Source</dt><dd><Liens ids={c.sources} /></dd>
        <dt>Conditions de la source</dt><dd>{c.conditions}</dd>
        {c.geometrie && <><dt>Dimensions</dt><dd>{c.geometrie}</dd></>}
        {c.pieces && <><dt>Poids par pièce</dt><dd>{c.pieces.formats.map((f) => `${f.nom} : ${fmtPct(f.poids)} g`).join(' ; ')}.</dd></>}
        <dt>Remplissage d'un moule</dt>
        <dd>{!parVolume(c) ? 'Dosage par volume non adapté.' : !coef ? 'Coefficient non établi — essai de calibration requis.'
          : coef.source ? `${fmtN(coef.source)} g/L selon la source, ${fmtN(coef.defaut)} g/L au départ dans l'application.` : `${fmtN(coef.defaut)} g/L au départ dans l'application, non établi par la source. ${coef.note}`}</dd>
        {c.plaque && <><dt>Coefficient de plaque</dt><dd>{fmtSurface(c.plaque.coef)} g/cm². {c.plaque.note}</dd></>}
        {gestes && [['Rabats', gestes.rabats], ['Façonnage', gestes.faconnage]].map(([nom, x]) => (
          <Fragment key={nom}>
            <dt>{nom} <span className={`confiance ${x.etat === 'precise' ? '' : 'varie'}`}>{ETATS[x.etat]}</span></dt>
            <dd>{x.texte} <Liens ids={x.sources} /></dd>
          </Fragment>
        ))}
        {cuisson && (
          <>
            <dt>Cuisson {cuisson.provisoire && <span className="confiance estimation">Estimation</span>}</dt>
            <dd>{cuisson.texte} Référence : {cuisson.reference}.{cuisson.coeur && ` À cœur : ${cuisson.coeur}.`}{cuisson.source && <> Repère : <a className="source" href={SOURCES[cuisson.source].url} target="_blank" rel="noreferrer">{SOURCES[cuisson.source].nom}</a>.</>}</dd>
          </>
        )}
        <dt>Confiance</dt><dd>{c.confiance}</dd>
        {c.limites.length > 0 && <><dt>Limites</dt><dd><ul className="liste">{c.limites.map((l) => <li key={l}>{l}</li>)}</ul></dd></>}
      </dl>
      {c.valeurs && <Valeurs liste={c.valeurs} />}
    </section>
  )
}
