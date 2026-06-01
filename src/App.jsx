import TaskItem from './TaskItem.jsx'

// Les donnees vivent en dehors du composant tant qu'elles ne changent pas. Les
// remettre dans App les recreerait a chaque rendu pour rien.
const initialTasks = [
  { id: 1, title: 'Preparer la reunion', done: true },
  { id: 2, title: 'Repondre aux mails', done: false },
  { id: 3, title: 'Relire la specification', done: false },
]

function App() {
  const appTitle = 'Gestionnaire de taches'
  const owner = 'Mon espace de travail'
  const today = new Date()

  function formatDate(date) {
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  return (
    <>
      <header className="app-header">
        <h1>{appTitle}</h1>
        <p className="app-subtitle">{owner}</p>
        <p>Nous sommes le {formatDate(today)}</p>
        <p className="app-slug">{appTitle.toUpperCase()}</p>
      </header>

      <section>
        <ul className="task-list">
          {/* map transforme un tableau de donnees en tableau d'elements JSX.
              La key se pose sur l'element retourne par map, jamais a l'interieur
              de TaskItem: c'est ce niveau-la que React compare d'un rendu a l'autre.
              Sans elle, React ne sait pas quelle ligne a bouge, laquelle a disparu. */}
          {/* key et id se ressemblent mais n'ont rien a voir. key est reservee a
              React et n'arrive jamais dans les props du composant. Si TaskItem a
              besoin de l'identifiant, il faut donc le passer une seconde fois. */}
          {initialTasks.map((task) => (
            <TaskItem key={task.id} id={task.id} title={task.title} done={task.done} />
          ))}
        </ul>

        {/* L'operateur && affiche la partie droite seulement si la gauche est vraie.
            On teste length === 0 et non length tout court: avec un tableau vide,
            {initialTasks.length && ...} afficherait le nombre 0 a l'ecran. */}
        {initialTasks.length === 0 && (
          <p className="empty">Aucune tache pour le moment</p>
        )}

        <p className="task-count">{initialTasks.length} taches</p>
      </section>
    </>
  )
}

export default App
