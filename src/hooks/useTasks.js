import { useContext } from 'react'
import { TasksContext } from '../context/TasksContext.jsx'

// Un hook personnalise est une fonction ordinaire qui appelle d'autres hooks. La
// seule regle est le nom en "use", qui permet aux outils de verifier que les regles
// des hooks sont respectees.
export function useTasks() {
  const context = useContext(TasksContext)

  // Sans ce garde-fou, un oubli de TasksProvider se manifesterait beaucoup plus loin
  // par un "cannot destructure property of null", bien plus difficile a relier a sa cause.
  if (context === null) {
    throw new Error('useTasks doit etre utilise a l interieur de TasksProvider')
  }

  return context
}
