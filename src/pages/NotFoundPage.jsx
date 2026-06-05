import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

// La route "*" attrape toutes les URL qu'aucune autre route ne reconnait. Sans elle,
// une adresse erronee afficherait une page entierement vide, ce qui ressemble a un bug.
function NotFoundPage() {
  // Cette page aussi doit poser son titre. Si on l'oubliait, l'onglet garderait celui
  // de la page precedente et l'utilisateur perdu croirait etre reste ou il etait.
  useDocumentTitle('Page introuvable')

  return (
    <section>
      <h2>404</h2>
      <p>Cette page n existe pas.</p>
      <Link to="/">Retour a l accueil</Link>
    </section>
  )
}

export default NotFoundPage
