import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { TasksProvider } from './context/TasksContext.jsx'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* L'ordre compte: le fournisseur est a l'interieur du routeur car il pourrait
        un jour avoir besoin de l'URL, alors que le routeur n'a jamais besoin des taches. */}
    <BrowserRouter>
      <TasksProvider>
        <App />
      </TasksProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
