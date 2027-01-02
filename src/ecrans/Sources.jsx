import { CONFIANCE, SOURCES } from '../lib/sources.js'

export const Liens = ({ ids }) => ids.map((s, i) => <span key={s}>{i > 0 && ' ; '}<a className="source" href={SOURCES[s].url} target="_blank" rel="noreferrer">{SOURCES[s].nom}</a></span>)

export function Valeurs({ liste }) {
  return (
    <details>
      <summary>Valeurs, sources et confiance</summary>
      <ul className="valeurs">
        {liste.map((v) => (
          <li key={v.nom}>
            <p><b>{v.nom}</b> <span className={`confiance ${v.confiance}`}>{CONFIANCE[v.confiance]}</span></p>
            <p>{v.valeur}</p>
            {v.note && <p className="aide">{v.note}</p>}
            <p className="aide">{v.sources.length ? <Liens ids={v.sources} /> : 'Sans source vérifiée.'}</p>
          </li>
        ))}
      </ul>
    </details>
  )
}
