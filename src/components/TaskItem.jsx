import React from 'react'
import { Link } from 'react-router-dom'
import Button from './Button.jsx'

function TaskItem({ id, title, done = false, onToggle, onDelete }) {
  function handleToggleClick() {
    onToggle(id)
  }

  // La ligne n'ecoute plus le clic depuis que le lien Details fait le travail, donc
  // plus aucun gestionnaire ne se trouve au-dessus de ce bouton: stopPropagation
  // n'aurait rien a arreter et l'evenement lui-meme ne sert plus a rien ici.
  function handleDeleteClick() {
    onDelete(id)
  }

  return (
    <li className="task-item">
      <span className="task-title">{title}</span>

      <span className={done ? 'badge badge-done' : 'badge badge-todo'}>
        {done ? 'Terminee' : 'A faire'}
      </span>

      {/* Link produit une vraie balise a, donc clic milieu et ouverture dans un
          nouvel onglet fonctionnent, mais il intercepte le clic normal pour eviter
          un rechargement complet de la page. */}
      <Link to={'/tasks/' + id} className="task-link">
        Details
      </Link>

      {/* Le libelle passe par children. Le jour ou l'on change l'allure des boutons,
          un seul fichier est a modifier au lieu de tous les appelants. */}
      <Button onClick={handleToggleClick}>Basculer</Button>
      <Button variant="danger" onClick={handleDeleteClick}>
        Supprimer
      </Button>
    </li>
  )
}

// React.memo evite de re-rendre une ligne dont les props n'ont pas change. Cela ne
// fonctionne que si onToggle et onDelete gardent la meme reference d'un rendu a
// l'autre, d'ou les useCallback poses dans le fournisseur de contexte.
export default React.memo(TaskItem)
