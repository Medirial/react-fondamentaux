import { useState, useEffect } from 'react'
import AddTaskForm from '../components/AddTaskForm.jsx'
import TaskList from '../components/TaskList.jsx'
import TaskStats from '../components/TaskStats.jsx'

const initialTasks = [
  { id: 1, title: 'Preparer la reunion', done: true },
  { id: 2, title: 'Repondre aux mails', done: false },
  { id: 3, title: 'Relire la specification', done: false },
]

const STORAGE_KEY = 'tasks'
const API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=5'

// Tout ce qui vivait dans App a simplement demenage ici, sans changer d'une ligne.
// Attention a un effet de bord du routage: quitter cette page demonte le composant,
// donc l'etat repart du localStorage au retour. C'est acceptable ici, et ce sera
// justement le probleme que le contexte resoudra plus tard.
function TasksPage() {
  const [tasks, setTasks] = useState(initialTasks)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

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

  return (
    <section>
      <h2>Mes taches</h2>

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
  )
}

export default TasksPage
