import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

// Une page n'a rien de special: c'est un composant comme les autres. C'est le fait
// d'etre citee dans une Route qui lui donne son statut de page, pas son code.
function HomePage() {
  // Vu d'ici, rien ne distingue useDocumentTitle d'un hook natif: meme place en haut
  // du composant, meme interdiction de l'appeler dans une condition. Le useEffect
  // qu'il contient reste cache dans le hook, la page n'a pas a le connaitre.
  useDocumentTitle('Accueil')

  const owner = 'Mon espace de travail'
  const today = new Date()

  // Cette date est recalculee a chaque rendu de la page. C'est sans consequence ici,
  // mais retenez le reflexe: tout ce qui est ecrit dans le corps du composant est
  // rejoue integralement a chaque rendu.
  function formatDate(date) {
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  return (
    <section>
      <h2>Bienvenue</h2>
      <p className="app-subtitle">{owner}</p>
      <p>Nous sommes le {formatDate(today)}</p>
      <p>
        Cette application sert de fil rouge a la decouverte de React. Rendez-vous sur
        l onglet Taches pour manipuler la liste.
      </p>
    </section>
  )
}

export default HomePage
