import { useEffect } from 'react'

// Le titre de l'onglet est en dehors de l'arbre React: le modifier est un effet de
// bord, donc sa place est dans un useEffect et nulle part ailleurs.
export function useDocumentTitle(title) {
  useEffect(() => {
    const previousTitle = document.title
    document.title = title

    // La fonction de nettoyage restaure l'ancien titre au demontage. Sans elle, quitter
    // une page laisserait son titre affiche sur la suivante si celle-ci n'en pose pas.
    return () => {
      document.title = previousTitle
    }
  }, [title])
}
