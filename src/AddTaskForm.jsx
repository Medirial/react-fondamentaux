import { useState } from 'react'

// La saisie en cours n'interesse personne d'autre que ce formulaire. Elle reste
// donc ici, en etat local. La liste des taches, elle, sert a plusieurs composants:
// c'est le critere qui decide ou un etat doit vivre.
function AddTaskForm({ onAddTask }) {
  const [title, setTitle] = useState('')

  // Le formulaire ne sait pas ce que le parent fera du titre, et c'est voulu.
  // Il annonce simplement "voici une tache a ajouter" en appelant la prop recue.
  function handleSubmit(event) {
    event.preventDefault()

    if (title.trim() === '') {
      return
    }

    onAddTask(title.trim())
    setTitle('')
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Nouvelle tache"
      />
      <button type="submit" className="btn" disabled={title.trim() === ''}>
        Ajouter
      </button>
    </form>
  )
}

export default AddTaskForm
