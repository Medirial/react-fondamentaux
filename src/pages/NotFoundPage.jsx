import { Link } from 'react-router-dom'

// La route "*" attrape toutes les URL qu'aucune autre route ne reconnait. Sans elle,
// une adresse erronee afficherait une page entierement vide, ce qui ressemble a un bug.
function NotFoundPage() {
  return (
    <section>
      <h2>404</h2>
      <p>Cette page n existe pas.</p>
      <Link to="/">Retour a l accueil</Link>
    </section>
  )
}

export default NotFoundPage
