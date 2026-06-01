import { useState, useEffect } from 'react'
import TaskItem from './TaskItem.jsx'
import AddTaskForm from './AddTaskForm.jsx'

const initialTasks = [
  { id: 1, title: 'Preparer la reunion', done: true },
  { id: 2, title: 'Repondre aux mails', done: false },
  { id: 3, title: 'Relire la specification', done: false },
]

const STORAGE_KEY = 'tasks'

function App() {
  const appTitle = 'Gestionnaire de taches'
  const owner = 'Mon espace de travail'
  const today = new Date()

  const [tasks, setTasks] = useState(initialTasks)

  // Ce drapeau evite un piege classique. Au tout premier rendu, tasks vaut encore
  // initialTasks: si l'effet d'ecriture partait immediatement, il ecraserait le
  // contenu du navigateur avant meme qu'on ait eu le temps de le lire.
  const [isLoaded, setIsLoaded] = useState(false)

  function formatDate(date) {
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  // Trois formes de dependances existent: sans tableau l'effet rejoue apres chaque
  // rendu, avec [] il ne joue qu'au montage, avec [valeur] il rejoue quand la valeur
  // change. Ici on veut lire le stockage une seule fois, donc [].
  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY)

    if (stored !== null) {
      try {
        setTasks(JSON.parse(stored))
      } catch (error) {
        // Une valeur illisible ne doit pas casser l'application. On garde alors
        // simplement les taches initiales et on passe a la suite.
        console.warn('Taches enregistrees illisibles, on repart des donnees par defaut')
      }
    }

    setIsLoaded(true)
  }, [])

  // Celui-ci depend de [tasks]: chaque ajout, bascule ou suppression produit un
  // nouveau tableau, donc une nouvelle reference, donc un nouvel enregistrement.
  useEffect(() => {
    if (!isLoaded) {
      return
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks, isLoaded])

  function toggleTask(id) {
    setTasks(
      tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    )
  }

  function deleteTask(id) {
    setTasks(tasks.filter((task) => task.id !== id))
  }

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
