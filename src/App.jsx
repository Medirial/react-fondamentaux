import { NavLink, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import TasksPage from './pages/TasksPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

// NavLink attend une fonction pour className et lui passe isActive. C'est la seule
// difference avec Link, et elle evite de comparer l'URL courante a la main.
function navLinkClassName({ isActive }) {
  return isActive ? 'nav-link nav-link-active' : 'nav-link'
}

function App() {
  const appTitle = 'Gestionnaire de taches'

  // App ne contient plus aucune donnee metier: c'est devenu la coquille commune a
  // toutes les pages, celle qui reste a l'ecran quand l'URL change.
  return (
    <>
      <header className="app-header">
        <h1>{appTitle}</h1>
        <nav className="nav">
          {/* end sur la route racine, sinon "/" serait considere actif sur toutes
              les URL puisqu'elles commencent toutes par un slash. */}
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
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}

export default App
