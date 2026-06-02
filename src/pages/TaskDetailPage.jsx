import { useParams, useNavigate, Link } from 'react-router-dom'

function TaskDetailPage({ tasks, onToggle }) {
  // useParams lit les segments dynamiques declares dans le chemin de la route.
  // Ce que l'on recupere vient de l'URL, donc c'est toujours une chaine de caracteres,
  // d'ou le String() sur l'identifiant de la tache avant comparaison.
  const { id } = useParams()
  const navigate = useNavigate()

  const task = tasks.find((item) => String(item.id) === id)

  if (task === undefined) {
    return (
      <section className="task-detail">
        <h2>Tache introuvable</h2>
        <p>Aucune tache ne correspond a l identifiant {id}.</p>
        <Link to="/tasks">Retour a la liste</Link>
      </section>
    )
  }

  return (
    <section className="task-detail">
      <h2>{task.title}</h2>

      <p>
        <span className={task.done ? 'badge badge-done' : 'badge badge-todo'}>
          {task.done ? 'Terminee' : 'A faire'}
        </span>
      </p>

      <button type="button" className="btn btn-default" onClick={() => onToggle(task.id)}>
        Basculer
      </button>

      {/* navigate declenche un changement d'URL depuis du code, la ou Link attend un
          clic. On aurait pu ecrire navigate(-1) pour revenir en arriere dans l historique,
          mais l utilisateur peut etre arrive ici par un lien direct. */}
      <button type="button" className="btn btn-default" onClick={() => navigate('/tasks')}>
        Retour
      </button>
    </section>
  )
}

export default TaskDetailPage
