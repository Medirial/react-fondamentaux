import { useContext } from 'react'
import { TasksContext } from '../context/TasksContext.jsx'
import AddTaskForm from '../components/AddTaskForm.jsx'
import TaskList from '../components/TaskList.jsx'
import TaskStats from '../components/TaskStats.jsx'

function TasksPage() {
  // Le contexte se lit la ou on en a besoin, sans que les composants intermediaires
  // aient a transporter quoi que ce soit. En echange, ce composant n'est plus utilisable
  // hors du fournisseur: c'est le compromis assume du contexte.
  const { tasks, isLoading, error, addTask, toggleTask, deleteTask } =
    useContext(TasksContext)

  return (
    <section>
      <h2>Mes taches</h2>

      <AddTaskForm onAddTask={addTask} />

      {isLoading && <p className="status">Chargement des taches...</p>}

      {error !== null && <p className="status status-error">{error}</p>}

      {!isLoading && error === null && (
        <>
          {/* TaskStats et TaskList restent de purs composants d'affichage. On leur
              passe des props plutot que de leur faire lire le contexte, pour qu'ils
              restent testables et reutilisables ailleurs. */}
          <TaskStats tasks={tasks} />
          <TaskList tasks={tasks} onToggle={toggleTask} onDelete={deleteTask} />
        </>
      )}
    </section>
  )
}

export default TasksPage
