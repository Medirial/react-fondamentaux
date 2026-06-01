function TaskItem({ id, title, done = false, onToggle, onDelete }) {
  // Le composant ne decide plus rien tout seul, il previent son parent. C'est le
  // parent qui detient l'etat, donc lui seul peut le modifier.
  function handleToggleClick() {
    onToggle(id)
  }

  // stopPropagation reste utile: la ligne entiere ecoute le clic, on ne veut pas
  // qu'une suppression declenche au passage la selection de la tache.
  function handleDeleteClick(event) {
    event.stopPropagation()
    onDelete(id)
  }

  return (
    <li className="task-item" onClick={() => console.log('Tache selectionnee', id)}>
      <span className="task-title">{title}</span>

      {/* Rien n'a change dans ce badge depuis l'etape 04, et pourtant il devient
          vivant: il suffit que la prop done change pour que React le re-rende. */}
      <span className={done ? 'badge badge-done' : 'badge badge-todo'}>
        {done ? 'Terminee' : 'A faire'}
      </span>

      <button type="button" className="btn" onClick={handleToggleClick}>
        Basculer
      </button>
      <button type="button" className="btn btn-danger" onClick={handleDeleteClick}>
        Supprimer
      </button>
    </li>
  )
}

export default TaskItem
