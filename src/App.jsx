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

  const [tasks, setTasks] = useState(initialTasks)

  // Deuxieme etat, totalement independant du premier. Un composant peut appeler
  // useState autant de fois qu'il le faut, l'ordre des appels est ce qui permet a
  // React de s'y retrouver entre deux rendus.
  const [newTitle, setNewTitle] = useState('')

  function formatDate(date) {
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  // On ne modifie jamais le tableau existant, on en construit un nouveau. Sans
  // cela React verrait la meme reference et ne re-afficherait rien.
  function toggleTask(id) {
    setTasks(
      tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    )
  }

  function deleteTask(id) {
    setTasks(tasks.filter((task) => task.id !== id))
  }

  // preventDefault est indispensable: par defaut un formulaire HTML recharge la
  // page, ce qui ferait repartir toute l'application de zero.
  function handleSubmit(event) {
    event.preventDefault()

    if (newTitle.trim() === '') {
      return
    }

    setTasks([...tasks, { id: Date.now(), title: newTitle.trim(), done: false }])
    setNewTitle('')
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
        <form className="task-form" onSubmit={handleSubmit}>
          {/* Champ controle: sa valeur affichee vient de l'etat, et chaque frappe
              passe par onChange qui met l'etat a jour. Si on oubliait onChange, le
              champ resterait bloque sur sa valeur initiale, meme en tapant dessus. */}
          <input
            type="text"
            value={newTitle}
            onChange={(event) => setNewTitle(event.target.value)}
            placeholder="Nouvelle tache"
          />
          <button type="submit" className="btn" disabled={newTitle.trim() === ''}>
            Ajouter
          </button>
        </form>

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
