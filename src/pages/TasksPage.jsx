import AddTaskForm from '../components/AddTaskForm.jsx'
import TaskList from '../components/TaskList.jsx'
import TaskStats from '../components/TaskStats.jsx'

// La page ne detient plus rien: elle recoit tout de App et redistribue vers les
// composants d'affichage. Ces props ne servent souvent qu'a etre transmises un cran
// plus bas, ce qui commence a etre penible et annonce l'etape sur le contexte.
function TasksPage({ tasks, isLoading, error, onAddTask, onToggle, onDelete }) {
  return (
    <section>
      <h2>Mes taches</h2>

      <AddTaskForm onAddTask={onAddTask} />

      {isLoading && <p className="status">Chargement des taches...</p>}

      {error !== null && <p className="status status-error">{error}</p>}

      {!isLoading && error === null && (
        <>
          <TaskStats tasks={tasks} />
          <TaskList tasks={tasks} onToggle={onToggle} onDelete={onDelete} />
        </>
      )}
    </section>
  )
}

export default TasksPage
