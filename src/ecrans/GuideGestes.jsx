import { Liens } from './Sources.jsx'

const Source = ({ ids }) => <p className="aide">Source : <Liens ids={ids} /></p>

/** Guide général des rabats et du façonnage. Le guide de chaque création passe avant ces repères. */
export default function GuideGestes() {
  return (
    <>
      <section className="rubrique">
        <h2>Les rabats</h2>
        <p>Repères généraux, sources relues le 02/01/2027. Si la fiche d'une création donne un nombre ou un geste, c'est elle qui compte.</p>
        <h3>Pourquoi</h3>
        <p>Un rabat consiste à étirer la pâte et à la replier sur elle-même pendant le pointage. Il lui donne de la force, pour qu'elle retienne le gaz et garde sa forme. Il égalise aussi sa température.</p>
        <p>L'INBP cite l'oubli du rabat parmi les causes d'une pâte qui manque de force, et un rabat inutile parmi celles d'une pâte qui en a trop.</p>
        <Source ids={['loafRabats', 'inbpDefauts']} />
        <h3>Comment</h3>
        <ol className="liste">
          <li>Se mouiller les mains.</li>
          <li>Saisir un bord de la pâte, l'étirer vers le haut et le replier par-dessus.</li>
          <li>Tourner le bac d'un demi-tour et recommencer.</li>
          <li>Tourner d'un quart de tour, replier, puis d'un demi-tour et replier : 4 plis font une série.</li>
          <li>Couvrir et laisser la pâte se relâcher avant la série suivante.</li>
        </ol>
        <h3>Combien</h3>
        <p>The Perfect Loaf part de 3 séries espacées d'environ 30 min pour ses pains au levain. Une pâte très molle ou peu pétrie peut demander des séries toutes les 10 à 15 min. Une pâte ferme et élastique, ou pétrie à fond comme une brioche, peut s'en passer.</p>
        <p>Arrêter quand la pâte reste rassemblée, avec des bords nets, et résiste à l'étirement. Si elle résiste encore au moment d'une série, la laisser reposer.</p>
        <Source ids={['loafRabats', 'loafPointage']} />
      </section>

      <section className="rubrique">
        <h2>Le façonnage</h2>
        <h3>Préfaçonnage et détente</h3>
        <p>Former d'abord une boule lâche et régulière, puis la laisser se détendre. Sans ce repos, la pâte trop tendue se déchire au façonnage. L'étape est facultative si la pâte est déjà bien tenue. Pour un pain au levain courant, compter environ 30 à 40 min : l'état de la pâte prime.</p>
        <Source ids={['loafPreforme']} />
        <h3>Boule</h3>
        <ol className="liste">
          <li>Retourner la pâte sur un plan légèrement fariné.</li>
          <li>Replier les bords vers le milieu, comme une enveloppe.</li>
          <li>Retourner, soudure en dessous.</li>
          <li>Tirer la boule vers soi avec les deux mains, la tourner et recommencer, jusqu'à une surface lisse et tendue, sans déchirure.</li>
        </ol>
        <Source ids={['loafBoule']} />
        <h3>Bâtard</h3>
        <ol className="liste">
          <li>Aplatir délicatement la pâte avec la paume.</li>
          <li>Replier d'un tiers et presser avec les doigts.</li>
          <li>Tourner d'un demi-tour, replier d'un peu plus d'un tiers et presser.</li>
          <li>Plier en deux dans la longueur et souder avec la base de la main.</li>
          <li>Rouler en une forme ovale et allongée.</li>
        </ol>
        <Source ids={['kayserCampagne']} />
        <h3>Pain en moule</h3>
        <ol className="liste">
          <li>Étaler la pâte en rectangle, de la longueur du moule.</li>
          <li>Replier le tiers du haut vers le centre et appuyer.</li>
          <li>Rabattre un peu les petits côtés.</li>
          <li>Rouler vers soi en boudin régulier, puis pincer la soudure.</li>
          <li>Poser dans le moule graissé, soudure en dessous.</li>
        </ol>
        <Source ids={['kaMie', 'loafMoule']} />
        <h3>Où placer la soudure</h3>
        <dl className="definitions">
          <dt>Boule ou bâtard levé en panier</dt><dd>Soudure au-dessus pendant l'apprêt. Le pain est ensuite retourné : elle passe en dessous. <Liens ids={['loafFormes', 'loafBatard']} /></dd>
          <dt>Bâtard levé sur un torchon fariné</dt><dd>Soudure au-dessus, puis en dessous sur la plaque de cuisson. <Liens ids={['kayserCampagne']} /></dd>
          <dt>Pain en moule</dt><dd>Soudure en dessous, de l'apprêt à la cuisson. <Liens ids={['loafFormes', 'philippe']} /></dd>
          <dt>Boules de brioche</dt><dd>Soudure, ou clé, toujours en dessous. <Liens ids={['nanterre']} /></dd>
        </dl>
        <p>Trop serrer donne une pâte qui a trop de force ; pas assez, une pâte qui en manque.</p>
        <Source ids={['inbpDefauts']} />
      </section>

      <section className="rubrique">
        <h2>Reconnaître une pâte prête</h2>
        <dl className="definitions">
          <dt>Fin du pointage</dt><dd>Pâte lisse, élastique et gonflée, bord bombé, bulles visibles. Elle tremble quand on secoue doucement le bac. <Liens ids={['loafPointage']} /></dd>
          <dt>Prête à façonner</dt><dd>La boule s'est relâchée et étalée un peu, sans devenir plate. <Liens ids={['loafPreforme']} /></dd>
          <dt>Fin d'apprêt, test du doigt</dt>
          <dd>
            Appuyer doucement avec un doigt.
            <ul className="liste">
              <li>La marque revient vite : pas assez levée, attendre.</li>
              <li>Elle revient lentement, sans disparaître tout à fait : prête à cuire.</li>
              <li>Elle ne revient pas : trop levée, cuire sans attendre.</li>
            </ul>
            <Liens ids={['loafAppret', 'kaCiabatta']} />
          </dd>
          <dt>En moule</dt><dd>Se fier à la hauteur de la pâte par rapport au bord, donnée dans le guide de la création.</dd>
        </dl>
        <h3>Ressuage</h3>
        <p>Sauf indication contraire du guide, laisser refroidir sur une grille avant de trancher. L'INBP et Maison Kayser le demandent pour leurs pains.</p>
        <Source ids={['inbp', 'kayserCampagne']} />
      </section>
    </>
  )
}
