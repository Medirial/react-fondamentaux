import { createContext, useState, useEffect, useReducer, useCallback, useMemo } from 'react'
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

  // dispatch est garanti stable par React, donc ces fonctions n'ont aucune dependance
  // et gardent la meme reference pour toute la duree de vie de l'application. C'est
  // ce qui donne un effet reel au React.memo pose sur TaskItem.
  const addTask = useCallback((title) => {
    dispatch({ type: 'task/add', payload: title })
  }, [])

  const toggleTask = useCallback((id) => {
    dispatch({ type: 'task/toggle', payload: id })
  }, [])

  const deleteTask = useCallback((id) => {
    dispatch({ type: 'task/delete', payload: id })
  }, [])

  // Sans ce useMemo, l'objet passe au Provider serait recree a chaque rendu et tous
  // les consommateurs du contexte se re-rendraient, y compris quand rien n'a bouge.
  const value = useMemo(
    () => ({
      tasks: state.tasks,
      isLoading: state.isLoading,
      error: state.error,
      addTask,
      toggleTask,
      deleteTask,
    }),
    [state, addTask, toggleTask, deleteTask],
  )

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
}
