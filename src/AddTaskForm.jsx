import { useState, useRef, useEffect } from 'react'

function AddTaskForm({ onAddTask }) {
  const [title, setTitle] = useState('')

  // useRef renvoie un objet stable dont la propriete current survit aux rendus.
  // Ici il sert de poignee vers le vrai noeud DOM, que React remplira lui-meme
  // grace a l'attribut ref pose plus bas.
  const inputRef = useRef(null)

  // Second usage, tres different: une valeur mutable ordinaire. La modifier ne
  // declenche aucun rendu, donc l'affichage ne peut pas en parler et la console
  // reste le seul endroit ou l'on peut la constater.
  const addedCountRef = useRef(0)

  // Le focus est une manipulation directe du DOM, pas un rendu. Il n'a donc pas
  // sa place dans le corps du composant, mais bien dans un effet.
  useEffect(() => {
    inputRef.current.focus()
  }, [])

  function handleSubmit(event) {
    event.preventDefault()

    if (title.trim() === '') {
      return
    }

    onAddTask(title.trim())
    setTitle('')

    addedCountRef.current += 1
    console.log('Taches ajoutees depuis l ouverture', addedCountRef.current)

    // Apres un ajout, l'utilisateur veut souvent en saisir un autre. On lui rend
    // le champ sans qu'il ait a recliquer dedans.
    inputRef.current.focus()
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        ref={inputRef}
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
