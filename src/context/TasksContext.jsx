import { createContext, useState, useEffect, useReducer } from 'react'
import { tasksReducer, initialTasksState } from './tasksReducer.js'

const STORAGE_KEY = 'tasks'
const API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=5'

export const TasksContext = createContext(null)

export function TasksProvider({ children }) {
  // Trois useState lies entre eux deviennent un seul etat et un seul point d'entree.
  // On ne se demande plus dans quel ordre appeler les setters: une action decrit ce
  // qui s'est passe, le reducer decide de l'etat qui en decoule.
  const [state, dispatch] = useReducer(tasksReducer, initialTasksState)

  // isLoaded reste en useState: il ne decrit pas les donnees affichees mais le
  // cycle de vie de la persistance. Le melanger au reducer brouillerait son role.
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY)

    if (stored !== null) {
      try {
        dispatch({ type: 'load/success', payload: JSON.parse(stored) })
        setIsLoaded(true)
        return
      } catch (parseError) {
        console.warn('Taches enregistrees illisibles, on interroge le serveur')
      }
    }

    dispatch({ type: 'load/start' })

    fetch(API_URL)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Reponse invalide du serveur')
        }

        return response.json()
      })
      .then((items) => {
        dispatch({
          type: 'load/success',
          payload: items.map((item) => ({
            id: item.id,
            title: item.title,
            done: item.completed,
          })),
        })
      })
      .catch((fetchError) => {
        dispatch({ type: 'load/error', payload: fetchError.message })
      })
      .finally(() => {
        setIsLoaded(true)
      })
  }, [])

  useEffect(() => {
    if (!isLoaded) {
      return
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks))
  }, [state.tasks, isLoaded])

  // Ces trois fonctions ne calculent plus rien, elles annoncent une intention.
  // Toute la logique de transformation a migre dans le reducer.
  function addTask(title) {
    dispatch({ type: 'task/add', payload: title })
  }

  function toggleTask(id) {
    dispatch({ type: 'task/toggle', payload: id })
  }

  function deleteTask(id) {
    dispatch({ type: 'task/delete', payload: id })
  }

  // La forme de la valeur exposee est identique a l'etape precedente. C'est voulu:
  // aucune page, aucun composant d'affichage n'a besoin d'etre modifie.
  return (
    <TasksContext.Provider
      value={{
        tasks: state.tasks,
        isLoading: state.isLoading,
        error: state.error,
        addTask,
        toggleTask,
        deleteTask,
      }}
    >
      {children}
    </TasksContext.Provider>
  )
}
