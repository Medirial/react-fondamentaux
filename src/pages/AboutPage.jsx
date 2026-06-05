import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

// Page entierement statique: ni etat, ni props, ni effet ecrit ici. Le seul effet de
// bord de la page est desormais delegue au hook appele juste en dessous.
function AboutPage() {
  // Le titre passe en argument est une constante, la dependance du useEffect interne
  // ne bouge donc jamais et l'effet ne se rejoue pas. Sur la page de detail, ou le
  // titre depend de la tache affichee, ce sera exactement l'inverse.
  useDocumentTitle('A propos')

  return (
    // Le h1 de l'application reste dans App, chaque page commence donc a h2. La
    // hierarchie des titres se lit sur la page rendue, pas fichier par fichier.
    <section>
      <h2>A propos</h2>
      <p>
        Ce projet est construit etape par etape, sans generateur de code, pour rendre
        visible chaque brique de React: JSX, props, etat, effets, routage.
      </p>
      <p>
        Les taches sont enregistrees dans le navigateur et initialisees depuis une API
        publique au premier lancement.
      </p>
    </section>
  )
}

export default AboutPage
