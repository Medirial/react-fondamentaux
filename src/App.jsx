import { useState } from 'react'
import TaskItem from './TaskItem.jsx'

const initialTasks = [
  { id: 1, title: 'Preparer la reunion', done: true },
  { id: 2, title: 'Repondre aux mails', done: false },
  { id: 3, title: 'Relire la specification', done: false },
]

function App() {
  const appTitle = 'Gestionnaire de taches'
  const owner = 'Mon espace de travail'
  const today = new Date()

  // useState retourne toujours la meme paire: la valeur courante et la fonction
  // qui demande a React de la remplacer. initialTasks ne sert que pour le tout
  // premier rendu, ensuite React ignore cet argument.
  const [tasks, setTasks] = useState(initialTasks)

  function formatDate(date) {
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  // map produit un nouveau tableau et {...task, done: ...} une nouvelle tache.
  // On aurait pu ecrire task.done = !task.done et appeler setTasks(tasks), mais
  // alors la reference du tableau serait inchangee et React conclurait qu'il n'y
  // a rien de neuf a afficher.
  function toggleTask(id) {
    setTasks(
      tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    )
  }

  // filter ne touche pas non plus au tableau d'origine, il en retourne un autre
  // sans la tache visee. Meme logique d'immutabilite que ci-dessus.
  function deleteTask(id) {
    setTasks(tasks.filter((task) => task.id !== id))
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
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              id={task.id}
              title={task.title}
              done={task.done}
              onToggle={toggleTask}
              onDelete={deleteTask}
            />
          ))}
        </ul>

        {/* Ce message etait mort a l'etape 04 puisque le tableau ne bougeait pas.
            Maintenant que tasks est un etat, supprimer les trois taches le fait
            apparaitre sans une ligne de code en plus. */}
        {tasks.length === 0 && <p className="empty">Aucune tache pour le moment</p>}

        <p className="task-count">{tasks.length} taches</p>
      </section>
    </>
  )
}

export default App
