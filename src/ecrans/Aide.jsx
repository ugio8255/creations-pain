import { CATEGORIES, MENU, estProvisoire, nomIngredient } from '../creations/index.js'
import { calibrer, pourcentages, totaux } from '../lib/calculs.js'
import { VALEURS_COMMUNES } from '../lib/sources.js'
import { fmtN, fmtPct } from '../lib/format.js'
import { Liens, Valeurs } from './Sources.jsx'
import GuideGestes from './GuideGestes.jsx'
import Transfert from './Transfert.jsx'

export default function Aide({ c: etat, maj }) {
  return (
    <>
      <section>
        <h2>Comment lire les chiffres</h2>
        <p>Les doses sont des calculs exacts, au gramme près. Le remplissage, les temps et la cuisson sont des repères.</p>
        <dl className="definitions">
          <dt>Confirmé</dt><dd>Lu dans au moins une source citée, sans contradiction relevée.</dd>
          <dt>Varie selon les sources</dt><dd>Les sources donnent des chiffres différents.</dd>
          <dt>Estimation</dt><dd>Pas de source vérifiée : valeur estimée ou adaptée, à ajuster par l'expérience.</dd>
        </dl>
      </section>

      <section className="rubrique">
        <h2>Moule et remplissage</h2>
        <p>Le volume intérieur du moule, multiplié par le coefficient de remplissage, donne le poids de pâte. Ce poids est ensuite réparti selon la formule.</p>
        <p className="exemple">Un moule de 25 × 10 × 10 cm contient 2,5 litres. À 370 g/L : 2,5 × 370 = 925 g de pâte.</p>
        <p>Trop bas, le pain ne monte pas jusqu'au bord. Trop haut, il déborde ou reste serré. Les sources divergent, car le gonflement dépend de la farine, de la fermentation, du couvercle et de la mie voulue.</p>
        <p>Après un essai, la hauteur obtenue permet de corriger : coefficient × hauteur du moule ÷ hauteur obtenue. Cela suppose un pain qui gonfle dans la même proportion la fois suivante.</p>
        <p className="exemple">Moule de 10 cm rempli à 300 g/L, pain de 9 cm : 300 × 10 ÷ 9 = {fmtN(calibrer(300, 10, 9))} g/L.</p>
        <Valeurs liste={VALEURS_COMMUNES} />
      </section>

      <section>
        <h2>Façons de doser</h2>
        <dl className="definitions">
          <dt>Moule</dt><dd>Volume × coefficient en g/L. Bloqué si aucune source ne donne ce coefficient, jusqu'à un essai pesé dans le moule.</dd>
          <dt>Pièces</dt><dd>Nombre × poids d'un pâton.</dd>
          <dt>Plaque</dt><dd>Surface × coefficient en g/cm².</dd>
          <dt>Détrempe</dt><dd>Pour les viennoiseries : le beurre de tourage est compté à part. Le volume d'un moule n'a pas de sens ici.</dd>
          <dt>Poids de pâte</dt><dd>Le poids voulu est réparti selon la formule, hors ingrédients donnés en cuillères.</dd>
        </dl>
      </section>

      <GuideGestes />

      {Object.entries(CATEGORIES).map(([cat, nom]) => (
        <section key={cat} className="rubrique">
          <h2>{nom}</h2>
          {Object.entries(MENU).filter(([, c]) => c.categorie === cat).map(([id, c]) => (
            <details key={id}>
              <summary>{c.nom}{estProvisoire(c) && <> <span className="confiance estimation">Provisoire</span></>}</summary>
              <div className="contenu">
                <p>{Object.entries(pourcentages(c.pesees, c.levain?.hydratation)).map(([k, p]) => `${nomIngredient(c, k)} ${fmtPct(Math.round(p * 10) / 10)} %`).join(', ')}{c.tourage && `, ${c.tourage.nom} (tourage) ${fmtPct(Math.round((c.tourage.g / totaux(c.pesees).farine) * 1000) / 10)} %`}.</p>
                {c.baseFarine && <p className="aide">Pourcentages sur {c.baseFarine}.</p>}
                <p className="aide">Confiance : {c.confiance}</p>
                <p className="aide">Source : <Liens ids={c.sources} /></p>
              </div>
            </details>
          ))}
          <p className="aide">Pourcentages sur la farine totale, levain compris. Les limites de chaque création sont dans sa fiche.</p>
        </section>
      ))}

      <section>
        <h2>Sauvegarde et transfert des moules</h2>
        <p>Les moules et leurs coefficients sont enregistrés seulement dans ce navigateur, sur cet appareil, et ne se synchronisent pas : l'exportation sert à les sauvegarder ou à les copier vers un autre appareil ou navigateur.</p>
        <Transfert c={etat} maj={maj} />
      </section>
    </>
  )
}
