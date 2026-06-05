import { useParams, useNavigate, Link } from 'react-router-dom'
import { useTasks } from '../hooks/useTasks.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

// La signature est vide et ce n'est pas un oubli: c'est le routeur qui instancie
// cette page, il n'a aucun moyen de lui passer des props. Elle va donc chercher
// elle-meme les taches la ou elles sont rangees.
function TaskDetailPage() {
  const { tasks, toggleTask } = useTasks()

  // useParams lit les segments dynamiques declares dans le chemin de la route.
  // Ce que l'on recupere vient de l'URL, donc c'est toujours une chaine de caracteres,
  // d'ou le String() sur l'identifiant de la tache avant comparaison.
  const { id } = useParams()
  const navigate = useNavigate()

  const task = tasks.find((item) => String(item.id) === id)

  // Le hook est appele avant le return anticipe: un hook ne doit jamais se retrouver
  // derriere une condition, sinon l'ordre des appels change d'un rendu a l'autre.
  useDocumentTitle(task === undefined ? 'Tache introuvable' : task.title)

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

      {/* toggleTask agit sur l'etat unique partage avec la liste, donc basculer ici
          se voit immediatement sur la page des taches au retour. */}
      <button type="button" className="btn btn-default" onClick={() => toggleTask(task.id)}>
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
