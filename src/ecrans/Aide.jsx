import { CATEGORIES, CREATIONS, estProvisoire, INGREDIENTS } from '../creations/index.js'
import { calibrer, pourcentages } from '../lib/calculs.js'
import { CONFIANCE, SOURCES, VALEURS_COMMUNES } from '../lib/sources.js'
import { fmtN, fmtPct } from '../lib/format.js'

export default function Aide() {
  return (
    <>
      <section>
        <h2>Comment lire les chiffres</h2>
        <p>Les doses sont des calculs exacts, au gramme près. Le remplissage, les temps et la cuisson sont des repères.</p>
        <dl className="definitions">
          <dt>Confirmé</dt><dd>Lu dans au moins une source citée, sans contradiction relevée.</dd>
          <dt>Varie selon les sources</dt><dd>Les sources donnent des chiffres différents.</dd>
          <dt>Provisoire</dt><dd>Pas de source vérifiée : valeur estimée ou adaptée, à ajuster par l'expérience.</dd>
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

      {Object.entries(CATEGORIES).map(([cat, nom]) => (
        <section key={cat} className="rubrique">
          <h2>{nom}</h2>
          {Object.entries(CREATIONS).filter(([, c]) => c.categorie === cat).map(([id, c]) => (
            <div key={id} className="contenu">
              <h3>{c.nom} <span className={`confiance ${c.confiance}`}>{CONFIANCE[c.confiance]}</span></h3>
              {estProvisoire(c) && <p>{c.alerte}</p>}
              <p>{Object.entries(pourcentages(c.pesees)).map(([k, p]) => `${INGREDIENTS[k].toLowerCase()} ${fmtPct(Math.round(p * 10) / 10)} %`).join(', ')}.</p>
              <p className="aide">Source : <Liens ids={c.sources} /></p>
              <Valeurs liste={c.valeurs} />
            </div>
          ))}
          <p className="aide">Pourcentages sur la farine totale, levain compris.</p>
        </section>
      ))}

      <section>
        <h2>Mes données</h2>
        <p>Les moules, les coefficients et les étapes cochées restent dans ce navigateur, sans compte. Exporter les moules pour les copier sur un autre appareil ou en garder une sauvegarde.</p>
      </section>
    </>
  )
}

const Liens = ({ ids }) => ids.map((s, i) => <span key={s}>{i > 0 && ' ; '}<a href={SOURCES[s].url} target="_blank" rel="noreferrer">{SOURCES[s].nom}</a></span>)

function Valeurs({ liste }) {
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
