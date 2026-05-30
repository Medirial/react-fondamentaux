import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Sans ce plugin, Vite servirait les fichiers .jsx tels quels et le navigateur
// ne saurait pas quoi faire de la syntaxe JSX. C'est lui qui la traduit en appels
// de fonction JavaScript avant l'envoi au navigateur.
export default defineConfig({
  plugins: [react()],
})
