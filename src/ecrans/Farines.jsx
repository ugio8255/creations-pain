import { FARINES, NON_PRECISEE } from '../creations/farines.js'
import { Liens } from './Sources.jsx'

const LIGNES = [['nature', 'Nature'], ['force', 'Protéines et force'], ['choix', 'Choix en France'], ['limite', 'Limite'], ['vigilance', 'À surveiller']]

/** Les farines nommées par la source, toujours visibles à côté des doses. */
export default function Farines({ id, sources }) {
  const liste = FARINES[id]
  if (!liste) return null
  return (
    <section>
      <h2>Référence {liste.length > 1 ? 'des farines' : 'de la farine'}</h2>
      <ul className="valeurs farines">
        {liste.map((f) => (
          <li key={f.pour}>
            <p><b>{f.pour}</b></p>
            <p>{f.nom ? <>Source : {f.nom}</> : <span className="confiance varie">{NON_PRECISEE}</span>}</p>
            {LIGNES.map(([k, titre]) => f[k] && <p key={k} className="aide"><b>{titre} :</b> {f[k]}</p>)}
            <p className="aide"><Liens ids={[...new Set([...sources, ...(f.sources ?? [])])]} /></p>
          </li>
        ))}
      </ul>
    </section>
  )
}
