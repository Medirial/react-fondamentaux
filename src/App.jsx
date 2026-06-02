import { useState, useEffect } from 'react'
import { NavLink, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import TasksPage from './pages/TasksPage.jsx'
import TaskDetailPage from './pages/TaskDetailPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

const initialTasks = [
  { id: 1, title: 'Preparer la reunion', done: true },
  { id: 2, title: 'Repondre aux mails', done: false },
  { id: 3, title: 'Relire la specification', done: false },
]

const STORAGE_KEY = 'tasks'
const API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=5'

function navLinkClassName({ isActive }) {
  return isActive ? 'nav-link nav-link-active' : 'nav-link'
}

// L'etat remonte de TasksPage vers App, parce que deux pages en dependent desormais.
// C'est la meme regle qu'a l'etape 08, appliquee un cran plus haut.
function App() {
  const appTitle = 'Gestionnaire de taches'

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
    <>
      <header className="app-header">
        <h1>{appTitle}</h1>
        <nav className="nav">
          <NavLink to="/" end className={navLinkClassName}>
            Accueil
          </NavLink>
          <NavLink to="/tasks" className={navLinkClassName}>
            Taches
          </NavLink>
          <NavLink to="/about" className={navLinkClassName}>
            A propos
          </NavLink>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          {/* Ces props traversent App, puis la page, puis TaskList, avant d'atteindre
              le composant qui s'en sert vraiment. On appelle cela du forage de props,
              et c'est exactement ce que le contexte viendra supprimer. */}
          <Route
            path="/tasks"
            element={
              <TasksPage
                tasks={tasks}
                isLoading={isLoading}
                error={error}
                onAddTask={addTask}
                onToggle={toggleTask}
                onDelete={deleteTask}
              />
            }
          />
          {/* La route parametree se place avant "*", sinon le joker attraperait tout.
              L'ordre de declaration compte moins qu'en Router 5, mais rester explicite
              evite les mauvaises surprises. */}
          <Route
            path="/tasks/:id"
            element={<TaskDetailPage tasks={tasks} onToggle={toggleTask} />}
          />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}

export default App
