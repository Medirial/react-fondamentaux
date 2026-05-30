// Les props arrivent dans un objet unique. On le destructure directement dans la
// signature, ce qui evite d'ecrire props.title et props.done partout dans le corps.
// La valeur par defaut done = false s'applique si le parent oublie la prop.
function TaskItem({ title, done = false }) {
  return (
    <li className="task-item">
      <span className="task-title">{title}</span>
      {/* String(done) est temporaire. React n'affiche rien pour un booleen, donc
          {done} tout seul donnerait une case vide et on croirait a un bug.
          A l'etape suivante on remplacera cela par un vrai badge. */}
      <span className="task-state">{String(done)}</span>
    </li>
  )
}

export default TaskItem
