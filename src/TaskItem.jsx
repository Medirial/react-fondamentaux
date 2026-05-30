// L'affichage brut du booleen de l'etape precedente disparait. Un utilisateur ne
// lit pas "true", il lit "Terminee": la donnee reste un booleen, seule sa
// representation change ici.
function TaskItem({ title, done = false }) {
  return (
    <li className="task-item">
      <span className="task-title">{title}</span>
      {/* Le ternaire est utilise deux fois: une fois pour choisir la classe CSS,
          une fois pour choisir le texte. On ne peut pas ecrire un if ici, car
          les accolades du JSX attendent une expression qui produit une valeur. */}
      <span className={done ? 'badge badge-done' : 'badge badge-todo'}>
        {done ? 'Terminee' : 'A faire'}
      </span>
    </li>
  )
}

export default TaskItem
