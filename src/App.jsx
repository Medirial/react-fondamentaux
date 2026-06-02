import { useState, useEffect } from 'react'
import TaskItem from './TaskItem.jsx'
import AddTaskForm from './AddTaskForm.jsx'

const initialTasks = [
  { id: 1, title: 'Preparer la reunion', done: true },
  { id: 2, title: 'Repondre aux mails', done: false },
  { id: 3, title: 'Relire la specification', done: false },
]

const STORAGE_KEY = 'tasks'
const API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=5'

function App() {
  const appTitle = 'Gestionnaire de taches'
  const owner = 'Mon espace de travail'
  const today = new Date()

  const [tasks, setTasks] = useState(initialTasks)
  const [isLoaded, setIsLoaded] = useState(false)

  // Un appel reseau n'est ni instantane ni fiable. Ces deux etats servent a decrire
  // les deux situations que l'on ne peut pas ignorer: l'attente et l'echec.
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  function formatDate(date) {
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY)

    if (stored !== null) {
      try {
        setTasks(JSON.parse(stored))
        setIsLoaded(true)
        return
      } catch (parseError) {
        console.warn('Taches enregistrees illisibles, on interroge le serveur')
      }
    }

    setIsLoading(true)

    fetch(API_URL)
      .then((response) => {
        // fetch ne rejette pas sur un 404 ou un 500, il resout quand meme la promesse.
        // Sans ce test, on essaierait de lire une page d'erreur comme si c'etait
        // la liste attendue.
        if (!response.ok) {
          throw new Error('Reponse invalide du serveur')
        }

        return response.json()
      })
      .then((items) => {
        // Le format du serveur n'est pas le notre. On traduit ici, une seule fois,
        // plutot que de laisser "completed" se promener dans toute l'application.
        setTasks(
          items.map((item) => ({
            id: item.id,
            title: item.title,
            done: item.completed,
          })),
        )
      })
      .catch((fetchError) => {
        setError(fetchError.message)
      })
      .finally(() => {
        setIsLoading(false)
        setIsLoaded(true)
      })
  }, [])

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
        {/* Le formulaire reste affiche en toutes circonstances: meme si le serveur
            est injoignable, rien n'empeche l'utilisateur de saisir ses propres taches. */}
        <AddTaskForm onAddTask={addTask} />

        {isLoading && <p className="status">Chargement des taches...</p>}

        {error !== null && <p className="status status-error">{error}</p>}

        {!isLoading && error === null && (
          <>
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
          </>
        )}
      </section>
    </>
  )
}

export default App
