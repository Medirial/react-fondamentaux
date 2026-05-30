// Un composant React n'est rien d'autre qu'une fonction qui retourne du JSX.
// La seule regle non negociable: son nom commence par une majuscule, sinon React
// la traiterait comme une balise HTML ordinaire.
function App() {
  return (
    <div className="app">
      <h1>Gestionnaire de taches</h1>
      <p>
        Ce projet part d'un squelette Vite ecrit a la main. Etape apres etape, il
        deviendra une vraie application de gestion de taches.
      </p>
    </div>
  )
}

// L'export par defaut permet d'ecrire import App from './App.jsx' sans accolades.
export default App
