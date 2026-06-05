import { useState, useMemo } from 'react'
import { useTasks } from '../hooks/useTasks.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import AddTaskForm from '../components/AddTaskForm.jsx'
import TaskList from '../components/TaskList.jsx'
import TaskStats from '../components/TaskStats.jsx'

function TasksPage() {
  // L'appel au contexte a disparu du composant. Le jour ou la source des donnees
  // change, seul useTasks est a reecrire, pas les pages qui s'en servent.
  const { tasks, isLoading, error, addTask, toggleTask, deleteTask } = useTasks()

  useDocumentTitle('Mes taches')

  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  // Sans useMemo, ce filtrage serait refait a chaque frappe dans le champ de recherche
  // mais aussi a chaque rendu declenche par autre chose. Ici il ne se relance que si
  // les taches, le filtre ou la recherche changent vraiment.
  const visibleTasks = useMemo(() => {
    const needle = search.trim().toLowerCase()

    return tasks.filter((task) => {
      if (filter === 'todo' && task.done) {
        return false
      }

      if (filter === 'done' && !task.done) {
        return false
      }

      return task.title.toLowerCase().includes(needle)
    })
  }, [tasks, filter, search])

  // Memoiser ce petit objet a un autre interet: il garde la meme reference tant que
  // tasks ne bouge pas, donc TaskStats ne re-rend pas pour rien.
  const stats = useMemo(
    () => ({ total: tasks.length, done: tasks.filter((task) => task.done).length }),
    [tasks],
  )

  function filterClassName(value) {
    return filter === value ? 'btn btn-default filter-active' : 'btn btn-default'
  }

  return (
    <section>
      <h2>Mes taches</h2>

      <AddTaskForm onAddTask={addTask} />

      {/* La memoisation a un cout en memoire et en lisibilite. Sur trois taches elle
          ne sert a rien, on la met en place ici parce que la liste est destinee a
          grandir et que le raisonnement est le meme a toutes les tailles. */}
      <div className="filters">
        <button type="button" className={filterClassName('all')} onClick={() => setFilter('all')}>
          Toutes
        </button>
        <button type="button" className={filterClassName('todo')} onClick={() => setFilter('todo')}>
          A faire
        </button>
        <button type="button" className={filterClassName('done')} onClick={() => setFilter('done')}>
          Terminees
        </button>
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Rechercher"
        />
      </div>

      {isLoading && <p className="status">Chargement des taches...</p>}

      {error !== null && <p className="status status-error">{error}</p>}

      {!isLoading && error === null && (
        <>
          <TaskStats stats={stats} />
          <TaskList tasks={visibleTasks} onToggle={toggleTask} onDelete={deleteTask} />
        </>
      )}
    </section>
  )
}

export default TasksPage
