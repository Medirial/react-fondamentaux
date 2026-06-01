function TaskItem({ id, title, done = false }) {
  // Un gestionnaire d'evenement est une fonction ordinaire. React l'appellera
  // lui-meme au moment du clic, on ne l'appelle jamais soi-meme.
  function handleToggleClick() {
    console.log('Bascule demandee pour la tache', id, title)
  }

  // React passe systematiquement l'objet evenement en premier argument, et ici il
  // sert vraiment: le li plus bas ecoute lui aussi le clic, donc sans stopPropagation
  // un clic sur Supprimer remonterait jusqu'a lui et declencherait la selection en
  // plus de la suppression. Le bouton Basculer, lui, laisse remonter l'evenement:
  // cliquez dessus et la console affiche bien les deux messages.
  function handleDeleteClick(event) {
    event.stopPropagation()
    window.alert('Suppression demandee: ' + title)
  }

  return (
    // Forme inline avec fonction flechee: pratique quand on a besoin de passer un
    // argument. Attention, on ecrit () => ... et non l'appel direct, sinon la
    // fonction s'executerait pendant le rendu au lieu du clic.
    <li className="task-item" onClick={() => console.log('Tache selectionnee', id)}>
      <span className="task-title">{title}</span>

      <span className={done ? 'badge badge-done' : 'badge badge-todo'}>
        {done ? 'Terminee' : 'A faire'}
      </span>

      {/* onClick recoit la reference de la fonction, pas son resultat.
          Ecrire onClick={handleToggleClick()} appellerait la fonction au rendu
          et passerait undefined a React: le bouton serait mort. */}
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
