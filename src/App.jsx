import { useState } from 'react'
import { useEtat } from './etat.js'
import Creations from './ecrans/Creations.jsx'
import Aide from './ecrans/Aide.jsx'

const ONGLETS = { creations: 'Créations', aide: 'Aide et sources' }

export default function App() {
  const { etat, maj, sauve } = useEtat()
  const [onglet, setOnglet] = useState('creations')
  const ouvrir = (id) => {
    setOnglet(id)
    window.scrollTo(0, 0)
  }
  return (
    <>
      <header><h1>{onglet === 'aide' ? ONGLETS.aide : 'Créations pain'}</h1></header>
      <main>
        {!sauve && <p className="avis danger" role="alert">Sauvegarde impossible dans ce navigateur : les réglages seront perdus à la fermeture.</p>}
        {onglet === 'aide' ? <Aide c={etat} maj={maj} /> : <Creations c={etat} maj={maj} />}
        <p className="version">Version {__APP_VERSION__}</p>
      </main>
      <nav aria-label="Modules">
        {Object.entries(ONGLETS).map(([id, nom]) => (
          <button key={id} type="button" aria-current={id === onglet ? 'page' : undefined} onClick={() => ouvrir(id)}>{nom}</button>
        ))}
      </nav>
    </>
  )
}
