import { useState, useRef, useEffect } from 'react'
import Button from './Button.jsx'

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
      {/* Le bouton generique accepte type et disabled: sans eux il n'aurait pas pu
          remplacer le bouton natif ici. Un composant reutilisable se dessine par
          petites additions, au fur et a mesure des besoins reels. */}
      <Button type="submit" disabled={title.trim() === ''}>
        Ajouter
      </Button>
    </form>
  )
}

export default AddTaskForm
