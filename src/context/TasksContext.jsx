import { createContext, useState, useEffect } from 'react'

const initialTasks = [
  { id: 1, title: 'Preparer la reunion', done: true },
  { id: 2, title: 'Repondre aux mails', done: false },
  { id: 3, title: 'Relire la specification', done: false },
]

const STORAGE_KEY = 'tasks'
const API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=5'

// La valeur par defaut null n'est pas anodine: si un composant lit ce contexte sans
// etre enveloppe par le fournisseur, il obtiendra null et l'erreur sera immediate
// plutot que silencieuse.
export const TasksContext = createContext(null)

export function TasksProvider({ children }) {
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

  // On expose volontairement isLoaded nulle part: c'est un detail interne de la
  // persistance, aucune page n'a besoin de le connaitre.
  return (
    <TasksContext.Provider
      value={{ tasks, isLoading, error, addTask, toggleTask, deleteTask }}
    >
      {children}
    </TasksContext.Provider>
  )
}
