import TaskItem from './TaskItem.jsx'

// Composant de presentation: il ne detient aucun etat et se contente d'afficher
// ce qu'on lui donne. Il transmet onToggle et onDelete sans jamais les appeler
// lui-meme, c'est TaskItem qui decidera quand le faire.
function TaskList({ tasks, onToggle, onDelete }) {
  if (tasks.length === 0) {
    return <p className="empty">Aucune tache pour le moment</p>
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          id={task.id}
          title={task.title}
          done={task.done}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}

export default TaskList
