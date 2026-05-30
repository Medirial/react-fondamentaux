import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// createRoot est l'API d'entree de React 18. On lui designe le noeud DOM existant
// dans index.html, et a partir de la c'est React qui pilote tout ce qui se passe
// a l'interieur.
ReactDOM.createRoot(document.getElementById('root')).render(
  // StrictMode n'ajoute rien a l'ecran. En developpement il monte deux fois les
  // composants pour reveler les effets de bord mal nettoyes. Si un jour un compteur
  // s'incremente de deux, c'est souvent lui, et c'est un signal utile.
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
