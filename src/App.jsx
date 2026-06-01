import { useState } from 'react'
import TaskItem from './TaskItem.jsx'
import AddTaskForm from './AddTaskForm.jsx'

const initialTasks = [
  { id: 1, title: 'Preparer la reunion', done: true },
  { id: 2, title: 'Repondre aux mails', done: false },
  { id: 3, title: 'Relire la specification', done: false },
]

function App() {
  const appTitle = 'Gestionnaire de taches'
  const owner = 'Mon espace de travail'
  const today = new Date()

  // L'etat newTitle a disparu d'ici: il ne servait qu'a l'affichage du champ de
  // saisie. La liste des taches reste en revanche a ce niveau, parce que la liste,
  // le compteur et le formulaire d'ajout en dependent tous les trois.
  const [tasks, setTasks] = useState(initialTasks)

  function formatDate(date) {
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  function toggleTask(id) {
    setTasks(
      tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    )
  }

  function deleteTask(id) {
    setTasks(tasks.filter((task) => task.id !== id))
  }

  // Le parent recoit un simple titre, pas un evenement de formulaire. Toute la
  // mecanique du champ controle est restee dans l'enfant, et App n'a plus a savoir
  // qu'un input existe quelque part.
  function addTask(title) {
    setTasks([...tasks, { id: Date.now(), title, done: false }])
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
        {/* On passe une fonction en prop, exactement comme onToggle et onDelete.
            C'est le seul canal par lequel un enfant peut agir sur son parent. */}
        <AddTaskForm onAddTask={addTask} />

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

        {tasks.length === 0 && <p className="empty">Aucune tache pour le moment</p>}

        <p className="task-count">{tasks.length} taches</p>
      </section>
    </>
  )
}

export default App
