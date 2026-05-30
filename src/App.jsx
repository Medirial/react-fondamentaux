function App() {
  // Tout ce qui est declare ici est du JavaScript ordinaire. Le composant est une
  // fonction, donc ces constantes sont recalculees a chaque rendu.
  const appTitle = 'Gestionnaire de taches'
  const owner = 'Mon espace de travail'
  const today = new Date()

  // Une fonction utilitaire declaree dans le composant. On pourrait la sortir du
  // composant puisqu'elle ne depend de rien de local, et ce serait meme un peu
  // plus efficace. On la garde ici pour montrer que c'est possible.
  function formatDate(date) {
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  return (
    // Un composant doit retourner un seul element. Le fragment <> </> joue ce role
    // sans ajouter de div inutile dans le HTML final.
    <>
      <header className="app-header">
        {/* Voici un commentaire JSX. Ce sont des accolades qui contiennent un
            commentaire JavaScript, pas la syntaxe HTML <!-- --> qui ne marche pas ici. */}
        <h1>{appTitle}</h1>
        <p className="app-subtitle">{owner}</p>
        <p>Nous sommes le {formatDate(today)}</p>
        {/* Entre accolades on met une expression JavaScript, pas une instruction.
            Un appel de methode comme celui-ci passe, un if ou un for ne passeraient pas. */}
        <p className="app-slug">{appTitle.toUpperCase()}</p>
      </header>
    </>
  )
}

export default App
