import { useState, useEffect } from 'react'
import AddTaskForm from './components/AddTaskForm.jsx'
import TaskList from './components/TaskList.jsx'
import TaskStats from './components/TaskStats.jsx'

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
        if (!response.ok) {
          throw new Error('Reponse invalide du serveur')
        }

        return response.json()
      })
      .then((items) => {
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

  // App ne contient plus une seule balise ul ni un seul bouton. Il garde l'etat et
  // les regles metier, et delegue tout l'affichage. C'est le decoupage le plus
  // courant: des composants qui savent, des composants qui montrent.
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

        {isLoading && <p className="status">Chargement des taches...</p>}

        {error !== null && <p className="status status-error">{error}</p>}

        {!isLoading && error === null && (
          <>
            <TaskStats tasks={tasks} />
            <TaskList tasks={tasks} onToggle={toggleTask} onDelete={deleteTask} />
          </>
        )}
      </section>
    </>
  )
}

export default App
