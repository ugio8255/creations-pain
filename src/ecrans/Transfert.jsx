import { useId, useState } from 'react'
import { exporterMoules, fusionnerMoules, lireCalculateur, lireFichier } from '../lib/transfert.js'
import { Avis } from '../champs.jsx'

const pluriel = (n) => (n > 1 ? 's' : '')

function telecharger(texte) {
  const url = URL.createObjectURL(new Blob([texte], { type: 'application/json' }))
  Object.assign(document.createElement('a'), { href: url, download: 'moules-pain.json' }).click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

/** Ajoute des moules lus à ceux de l'état, et garde le message à afficher. */
function useReprise(c, maj) {
  const [message, setMessage] = useState(null)
  const reprendre = (lu) => {
    const { ajoutes, ignores, ...suite } = fusionnerMoules(c, lu)
    maj(suite)
    setMessage({ titre: `${ajoutes} moule${pluriel(ajoutes)} ajouté${pluriel(ajoutes)}`, texte: ignores ? `${ignores} déjà présent${pluriel(ignores)}, laissé${pluriel(ignores)} tel${pluriel(ignores)} quel${pluriel(ignores)}.` : 'Les coefficients enregistrés ont été repris.' })
  }
  return { message, setMessage, reprendre }
}

const Message = ({ message }) => message && <div role="status"><Avis niveau={message.niveau} titre={message.titre}>{message.texte}</Avis></div>

/** Écran principal : proposé seulement si le Calculateur a laissé des moules absents d'ici. */
export function Reprise({ c, maj }) {
  const { message, reprendre } = useReprise(c, maj)
  const ancien = lireCalculateur()
  const n = ancien ? fusionnerMoules(c, ancien).ajoutes : 0
  return (
    <>
      {n > 0 && (
        <Avis titre="Moules trouvés dans le Calculateur">
          <span>{n} moule{pluriel(n)} enregistré{pluriel(n)} dans ce navigateur par le Calculateur pain. L'original y reste.</span>
          <button type="button" className="bouton" onClick={() => reprendre(ancien)}>Reprendre ici</button>
        </Avis>
      )}
      <Message message={message} />
    </>
  )
}

/** Aide et sources : importation et exportation par fichier. */
export default function Transfert({ c, maj }) {
  const { message, setMessage, reprendre } = useReprise(c, maj)
  const id = useId()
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
  return (
    <>
      <Message message={message} />
      <div className="actions">
        <label className="fichier" htmlFor={id}>Importer des moules</label>
        <input id={id} className="sr" type="file" accept=".json,application/json" onChange={importer} />
        {c.moules.length > 0 && <button type="button" className="lien" onClick={() => telecharger(exporterMoules(c))}>Exporter mes moules</button>}
      </div>
    </>
  )
}
