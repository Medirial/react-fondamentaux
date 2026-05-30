# Concepts

Ce document rassemble les notions abordees par le projet. Chaque section correspond a une etape
du parcours et porte le meme numero que la branche associee, de 01 a 18. Les sections sont ajoutees
au fil de la progression et supposent connues celles qui les precedent.

Chaque section suit la meme trame: le probleme concret rencontre, le principe React qui y repond,
son application dans le code livre a cette etape, un piege frequent, puis un exercice suivi de sa solution.

## 01 Structure minimale d'une application React 18 avec Vite

### Le probleme

Un navigateur ne sait executer que du HTML, du CSS et du JavaScript. Il ne comprend ni la syntaxe
JSX ni les imports de composants. Entre le code que l'on ecrit et la page affichee, il faut donc
un outil qui traduise et qui serve les fichiers. Les generateurs automatiques posent cette
plomberie en une commande, mais laissent une arborescence dont on ne sait pas expliquer une ligne.

### Le principe

Une application React repose sur trois pieces. Une page HTML qui contient un conteneur vide.
Un point d'entree JavaScript qui demande a React de prendre le controle de ce conteneur. Un
composant racine qui decrit ce qui doit apparaitre. Vite assure la traduction du JSX via le
plugin `@vitejs/plugin-react` et sert les modules en developpement sans etape de compilation
prealable visible.

Un composant React est une fonction qui retourne du JSX. Son nom commence par une majuscule,
sans quoi React l'interpreterait comme une balise HTML ordinaire.

### Dans le projet

l'etape 01 contient les sept fichiers ecrits a la main. `package.json` declare les scripts
`dev`, `build` et `preview`, les dependances `react` et `react-dom` en 18.3.1, et les outils de
developpement `vite` et `@vitejs/plugin-react`. `vite.config.js` se limite a
`export default defineConfig({ plugins: [react()] })`.

`index.html` porte la div vide et le script de type module:

```html
<div id="root"></div>
<script type="module" src="/src/main.jsx"></script>
```

`src/main.jsx` fait le lien entre les deux mondes:

```jsx
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

`src/App.jsx` retourne un titre et un paragraphe dans une div de classe `app`. `src/index.css`
pose un reset `box-sizing`, la police `system-ui` et une largeur maximale centree.

### Piege courant

`React.StrictMode` monte deux fois chaque composant en developpement. Un compteur qui avance de
deux, ou un appel reseau qui part en double, font croire a un bug alors que ce comportement est
volontaire et revele des effets de bord mal nettoyes. Il ne se produit pas en production.

Autre confusion frequente: la div `root` reste vide dans le fichier source. Chercher le HTML de
l'application dans `index.html` ne donne rien, il est produit a l'execution.

### Exercice

Ajouter un script `start` qui lance le serveur sur le port 3000, sans modifier le script `dev`
existant, puis verifier que `npm run start` ouvre bien l'application sur ce port.

Solution.

```json
"scripts": {
  "dev": "vite",
  "start": "vite --port 3000",
  "build": "vite build",
  "preview": "vite preview"
}
```

L'option de ligne de commande `--port` surcharge la valeur par defaut de Vite. La meme chose
pourrait s'ecrire dans `vite.config.js` avec `server: { port: 3000 }`, mais elle s'appliquerait
alors aux deux scripts.
