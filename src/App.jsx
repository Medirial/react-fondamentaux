import TaskItem from './TaskItem.jsx'

function App() {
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
        {/* Voici un commentaire JSX: des accolades qui contiennent un commentaire
            JavaScript. La syntaxe HTML <!-- --> ne fonctionne pas dans du JSX. */}
        <h1>{appTitle}</h1>
        <p className="app-subtitle">{owner}</p>
        <p>Nous sommes le {formatDate(today)}</p>
        <p className="app-slug">{appTitle.toUpperCase()}</p>
      </header>

      <section>
        <ul className="task-list">
          {/* Le meme composant est utilise trois fois avec des props differentes.
              La forme est ecrite une seule fois dans TaskItem, seules les donnees varient. */}
          <TaskItem title="Preparer la reunion" done={true} />
          {/* Ici done n'est pas transmise, donc la valeur par defaut false s'applique. */}
          <TaskItem title="Repondre aux mails" />
          <TaskItem title="Relire la specification" done={false} />
        </ul>
      </section>
    </>
  )
}

export default App
