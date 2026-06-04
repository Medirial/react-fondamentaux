import { NavLink, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import TasksPage from './pages/TasksPage.jsx'
import TaskDetailPage from './pages/TaskDetailPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

function navLinkClassName({ isActive }) {
  return isActive ? 'nav-link nav-link-active' : 'nav-link'
}

// App redevient une simple coquille de navigation. Les elements de route n'ont plus
// aucune prop: chaque page ira chercher elle-meme ce dont elle a besoin dans le contexte.
function App() {
  const appTitle = 'Gestionnaire de taches'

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
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/tasks/:id" element={<TaskDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}

export default App
