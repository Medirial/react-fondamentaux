export const initialTasksState = {
  tasks: [],
  isLoading: false,
  error: null,
}

// Un reducer est une fonction pure: memes arguments, meme resultat, aucun effet de
// bord. Pas de fetch ici, pas de localStorage, pas de Math.random. C'est cette purete
// qui rend les transitions d'etat lisibles et rejouables.
export function tasksReducer(state, action) {
  switch (action.type) {
    case 'load/start':
      return { ...state, isLoading: true, error: null }

    case 'load/success':
      return { ...state, tasks: action.payload, isLoading: false }

    case 'load/error':
      return { ...state, error: action.payload, isLoading: false }

    // Date.now() n'est pas pur, a proprement parler. On l'accepte ici pour rester
    // simple, mais dans une vraie application l'identifiant serait fabrique par
    // l'appelant et transmis dans action.payload.
    case 'task/add':
      return {
        ...state,
        tasks: [...state.tasks, { id: Date.now(), title: action.payload, done: false }],
      }

    case 'task/toggle':
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload ? { ...task, done: !task.done } : task,
        ),
      }

    case 'task/delete':
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
      }

    // Le cas par defaut retourne l'etat inchange plutot que de lever une erreur:
    // une action inconnue ne doit pas casser l'interface de l'utilisateur.
    default:
      return state
  }
}
