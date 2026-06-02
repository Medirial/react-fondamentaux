// Le fichier a change de dossier, mais l'import reste relatif au fichier courant:
// Button et TaskItem sont maintenant voisins dans src/components, d'ou le './'.
import Button from './Button.jsx'

function TaskItem({ id, title, done = false, onToggle, onDelete }) {
  function handleToggleClick() {
    onToggle(id)
  }

  function handleDeleteClick(event) {
    event.stopPropagation()
    onDelete(id)
  }

  return (
    <li className="task-item" onClick={() => console.log('Tache selectionnee', id)}>
      <span className="task-title">{title}</span>

      <span className={done ? 'badge badge-done' : 'badge badge-todo'}>
        {done ? 'Terminee' : 'A faire'}
      </span>

      {/* Le libelle passe maintenant par children. Le jour ou l'on change l'allure
          des boutons, un seul fichier est a modifier au lieu de tous les appelants. */}
      <Button onClick={handleToggleClick}>Basculer</Button>
      <Button variant="danger" onClick={handleDeleteClick}>
        Supprimer
      </Button>
    </li>
  )
}

export default TaskItem
