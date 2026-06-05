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


## 02 JSX et interpolation d'expressions JavaScript

### Le probleme

Une interface affiche rarement du texte fige. Un titre, un nom d'espace de travail, une date du
jour formatee: ces valeurs viennent du code, pas du gabarit. Il faut donc un moyen d'injecter du
JavaScript au milieu du balisage, et savoir ce que ce moyen accepte exactement.

### Le principe

Le JSX ressemble a du HTML mais reste du JavaScript. Les accolades y ouvrent une zone ou l'on
place une expression, c'est-a-dire quelque chose qui produit une valeur: une variable, un appel
de fonction, un calcul, un ternaire. Une instruction comme `if` ou `for` n'y a pas sa place.

Deux differences de surface reviennent en permanence. L'attribut `class` s'ecrit `className` car
`class` est un mot reserve du langage, et les autres attributs passent en camelCase
(`onClick`, `tabIndex`). Un composant doit retourner un seul element racine, role que joue le
fragment `<> </>` sans ajouter de balise dans le HTML produit.

### Dans le projet

`src/App.jsx` declare avant le `return` les constantes `appTitle`, `owner` et
`today`, puis une fonction locale `formatDate`:

```jsx
function formatDate(date) {
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
```

Le rendu utilise un fragment autour d'un `header` de classe `app-header`, avec `{appTitle}`,
`{owner}`, `Nous sommes le {formatDate(today)}` et un `{appTitle.toUpperCase()}` qui montre qu'un
calcul peut tenir directement dans le JSX. Un commentaire JSX y figure sous la forme
`{/* ... */}`. Les classes `.app-header` et `.app-subtitle` sont ajoutees a `src/index.css`.

Le corps de la fonction etant reexecute a chaque rendu, ces constantes sont recalculees a chaque
fois. `formatDate` ne depend d'aucune valeur locale et pourrait donc etre sortie du composant.

### Piege courant

La syntaxe de commentaire HTML `<!-- -->` ne fonctionne pas dans du JSX, elle serait rendue comme
du texte. Il faut passer par des accolades contenant un commentaire JavaScript.

Second piege: React n'affiche rien pour `null`, `undefined` et les booleens. Une expression qui
retourne `false` ne produit pas d'erreur, elle produit un vide silencieux, ce qui rend le
diagnostic penible.

### Exercice

Afficher le nombre de caracteres du titre a cote de celui-ci, sans introduire de nouvelle
constante avant le `return`.

Solution.

```jsx
<h1>
  {appTitle} ({appTitle.length} caracteres)
</h1>
```

`appTitle.length` est une expression, elle est donc acceptee entre accolades. Le texte fixe et
les accolades peuvent alterner librement a l'interieur d'un meme element.


## 03 Composants enfants et passage de props

### Le probleme

Trois lignes de taches ecrites a la main dans `App` signifient trois fois la meme structure de
balises. Toute correction de forme doit alors etre repetee autant de fois qu'il y a de lignes, et
le composant principal grossit avec du balisage qui ne le concerne pas.

### Le principe

Un composant est une unite reutilisable: on decrit la forme une fois, on la reutilise avec des
donnees differentes. Ces donnees arrivent par les props, regroupees dans un objet unique passe en
premier argument. La destructuration dans la signature evite d'ecrire `props.` partout et permet
de declarer des valeurs par defaut.

Le sens de circulation est toujours le meme: un parent donne des props a un enfant. L'enfant lit
ce qu'il recoit et ne le modifie pas.

### Dans le projet

`src/TaskItem.jsx` cree le premier composant enfant du projet:

```jsx
function TaskItem({ title, done = false }) {
  return (
    <li className="task-item">
      <span className="task-title">{title}</span>
      <span className="task-state">{String(done)}</span>
    </li>
  )
}
```

`String(done)` est explicitement temporaire. Ecrire `{done}` n'afficherait rien, puisque React
ignore les booleens, et laisserait croire a une erreur. L'etape 04 remplacera cet affichage par
un badge.

`src/App.jsx` importe le composant et l'utilise trois fois avec des props
differentes, dont une sans `done` pour montrer la valeur par defaut:

```jsx
<TaskItem title="Preparer la reunion" done={true} />
<TaskItem title="Repondre aux mails" />
<TaskItem title="Relire la specification" done={false} />
```

Le header et `formatDate` de l'etape 02 restent en place. `src/index.css` gagne `.task-list`
(liste sans puces) et `.task-item` (bordure basse et espacement).

### Piege courant

`done={true}` et `done="true"` ne sont pas equivalents. Le premier transmet un booleen, le second
une chaine de caracteres, et toute chaine non vide est vraie dans un test. La regle est simple:
les accolades transmettent une valeur JavaScript, les guillemets transmettent du texte.

Un enfant qui modifierait une prop recue romprait le sens de circulation des donnees. React ne
l'interdit pas explicitement en JavaScript, mais le rendu ne s'en trouverait pas mis a jour.

### Exercice

Ajouter a `TaskItem` une prop `priority` valant `'normale'` par defaut, et l'afficher entre
parentheses apres le titre.

Solution.

```jsx
function TaskItem({ title, done = false, priority = 'normale' }) {
  return (
    <li className="task-item">
      <span className="task-title">
        {title} ({priority})
      </span>
      <span className="task-state">{String(done)}</span>
    </li>
  )
}
```

Aucun appelant n'a besoin d'etre modifie: les trois `TaskItem` existants recevront la valeur par
defaut. C'est l'interet d'une valeur par defaut declaree dans la destructuration.


## 04 Rendu de listes, cles et rendu conditionnel

### Le probleme

Une liste de taches n'a pas une longueur connue a l'avance. Ecrire un `TaskItem` par tache est
impossible des que les donnees viennent d'un tableau, d'un formulaire ou d'un serveur. Il faut
produire du JSX a partir de donnees, et decider quoi afficher quand ce tableau est vide.

### Le principe

`map` transforme un tableau de donnees en tableau d'elements JSX, et React sait afficher un
tableau d'elements. Chaque element produit par `map` doit porter une prop `key` stable et unique
parmi ses freres. Cette cle permet a React d'associer un element d'un rendu a l'element
correspondant du rendu suivant, et donc de savoir ce qui a bouge, disparu ou ete insere.

Pour le conditionnel, deux formes suffisent. L'operateur `&&` affiche la partie droite quand la
gauche est vraie. Le ternaire choisit entre deux valeurs, ce qui convient aussi bien a du texte
qu'a un nom de classe.

### Dans le projet

`src/App.jsx` declare `initialTasks` au-dessus du composant, car ces donnees ne
changent pas et n'ont donc pas a etre recreees a chaque rendu. Le rendu devient:

```jsx
{initialTasks.map((task) => (
  <TaskItem key={task.id} title={task.title} done={task.done} />
))}
```

La `key` est posee sur l'element retourne par `map`, pas a l'interieur de `TaskItem`. C'est ce
niveau que React compare d'un rendu a l'autre.

Le message de liste vide utilise `&&`, et `src/TaskItem.jsx` remplace l'affichage
brut du booleen par deux ternaires, l'un pour la classe, l'autre pour le libelle:

```jsx
<span className={done ? 'badge badge-done' : 'badge badge-todo'}>
  {done ? 'Terminee' : 'A faire'}
</span>
```

`src/index.css` recoit `.badge`, `.badge-done`, `.badge-todo` et `.empty`.

### Piege courant

Ecrire `{tasks.length && <p>...</p>}` au lieu de `{tasks.length === 0 && ...}` affiche le
nombre `0` a l'ecran quand le tableau est vide, car `0` n'est pas un booleen mais une valeur
faussee que React sait afficher. Il faut tester explicitement une condition booleenne.

Utiliser l'index de la boucle comme cle (`key={index}`) fonctionne tant que la liste ne bouge
pas. Des qu'un element est insere ou supprime au milieu, les cles se decalent et React associe
les mauvais elements entre eux, ce qui produit des etats internes melanges.

### Exercice

Afficher, sous la liste, le nombre de taches restant a faire, sans ajouter d'etat.

Solution.

```jsx
<p className="task-count">
  {initialTasks.filter((task) => !task.done).length} taches restantes
</p>
```

Cette valeur se deduit entierement de `initialTasks`. La stocker dans une variable separee
creerait un risque de desynchronisation avec la liste, alors que la recalculer a chaque rendu est
sans consequence a cette echelle.


## 05 Gestion des evenements

### Le probleme

L'interface affiche correctement les taches mais ne repond a rien. Pour qu'un clic sur un bouton
declenche une action, il faut relier un element du JSX a une fonction, et savoir ce que React
transmet a cette fonction au moment ou elle est appelee.

### Le principe

Les gestionnaires d'evenements React s'ecrivent en camelCase et recoivent une reference de
fonction, pas son resultat. React appelle lui-meme la fonction au bon moment, en lui passant un
objet evenement synthetique qui uniformise le comportement entre navigateurs et expose les
methodes habituelles, dont `preventDefault` et `stopPropagation`.

Quand un argument doit etre transmis, on enveloppe l'appel dans une fonction flechee. La fonction
flechee est alors la reference passee a React, et l'appel n'a lieu qu'au declenchement.

### Dans le projet

`src/TaskItem.jsx` declare deux gestionnaires avant le `return`:

```jsx
function handleToggleClick() {
  console.log('Bascule demandee pour la tache', id, title)
}

function handleDeleteClick(event) {
  event.stopPropagation()
  window.alert('Suppression demandee: ' + title)
}
```

Deux boutons les branchent via `onClick={handleToggleClick}` et `onClick={handleDeleteClick}`.
Le `li` lui-meme porte la forme inline avec argument: `onClick={() => console.log('Tache
selectionnee', id)}`, et `.task-item` recoit `cursor: pointer` dans `src/index.css` pour annoncer
que la ligne entiere reagit au clic.

Les deux boutons sont donc imbriques dans un element qui ecoute deja le clic, et c'est ce qui rend
`stopPropagation` utile: sans lui, un clic sur Supprimer declencherait la suppression puis la
selection, l'evenement remontant du bouton vers le `li`. Le bouton Basculer laisse volontairement
remonter l'evenement, si bien que la console affiche deux messages quand on clique dessus et aucun
quand on clique sur Supprimer. La difference se verifie a l'ecran.

`src/App.jsx` transmet desormais `id={task.id}` en plus de la `key`. Les deux se
ressemblent mais n'ont rien a voir: `key` est reservee a React et n'arrive jamais dans les props
du composant, donc l'identifiant doit etre passe une seconde fois.

Aucun de ces gestionnaires ne modifie encore les donnees affichees, et c'est volontaire: l'etape 06
les branchera sur un veritable etat.

### Piege courant

`onClick={handleToggleClick()}` appelle la fonction pendant le rendu et transmet sa valeur de
retour, souvent `undefined`, a React. Le bouton parait alors inerte, et l'action se declenche au
chargement de la page. La parenthese fait toute la difference.

### Exercice

Faire en sorte qu'un clic sur le badge journalise l'etat de la tache, avec la forme inline et sans
declarer de fonction nommee, sans que la selection de la ligne se declenche au passage.

Solution.

```jsx
<span
  className={done ? 'badge badge-done' : 'badge badge-todo'}
  onClick={(event) => {
    event.stopPropagation()
    console.log('Etat de la tache', id, done)
  }}
>
  {done ? 'Terminee' : 'A faire'}
</span>
```

La fonction flechee sert d'enveloppe: c'est elle qui est transmise a React, et l'appel a
`console.log` n'a lieu qu'au clic. Elle recoit l'objet evenement comme n'importe quel
gestionnaire, donc `stopPropagation` est disponible et empeche le clic d'atteindre le `li` qui
contient le badge.


## 06 Etat local avec useState

### Le probleme

Les clics de l'etape 05 ecrivent dans la console mais ne changent rien a l'ecran. Modifier
directement le tableau `initialTasks` ne suffirait pas: React n'a aucune raison de reexecuter la
fonction du composant, et l'affichage resterait fige sur ce qu'il montrait deja.

### Le principe

`useState` declare une valeur que React conserve entre deux rendus et surveille. Il retourne
toujours la meme paire: la valeur courante et une fonction qui demande son remplacement. Appeler
cette fonction planifie un nouveau rendu du composant, donc un nouvel affichage.

La valeur passee a `useState` ne sert qu'au tout premier rendu, ensuite React l'ignore. La
comparaison entre l'ancienne et la nouvelle valeur se fait par reference: pour un tableau ou un
objet, il faut donc en produire un nouveau plutot que de modifier l'existant.

### Dans le projet

`src/App.jsx` remplace l'usage direct du tableau par un etat et deux fonctions de
mise a jour immuables:

```jsx
const [tasks, setTasks] = useState(initialTasks)

function toggleTask(id) {
  setTasks(
    tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
  )
}

function deleteTask(id) {
  setTasks(tasks.filter((task) => task.id !== id))
}
```

`map` produit un nouveau tableau et `{ ...task, done: ... }` une nouvelle tache. Ecrire
`task.done = !task.done` puis `setTasks(tasks)` laisserait la reference inchangee et React
conclurait qu'il n'y a rien de neuf a afficher. `filter` respecte la meme regle.

Ces fonctions descendent en props vers `src/TaskItem.jsx`, ou `handleToggleClick`
appelle `onToggle(id)` et `handleDeleteClick` appelle `onDelete(id)`. Le composant enfant ne
decide plus rien tout seul, il previent son parent. Le `li` conserve son gestionnaire de
selection, donc `handleDeleteClick` conserve aussi son `stopPropagation`.

Le message de liste vide, mort a l'etape 04, devient vivant sans une ligne de code
supplementaire, et le compteur utilise `tasks.length`.

### Piege courant

`setTasks` ne modifie pas la variable `tasks` immediatement. Lire `tasks` juste apres l'appel
donne encore l'ancienne valeur, car le rendu suivant n'a pas eu lieu. Pour enchainer deux mises a
jour dependant l'une de l'autre, il faut la forme fonctionnelle `setTasks((current) => ...)`.

### Exercice

Ajouter une fonction `clearDone` qui supprime toutes les taches terminees, et la brancher sur un
bouton place sous la liste.

Solution.

```jsx
function clearDone() {
  setTasks(tasks.filter((task) => !task.done))
}
```

```jsx
<button type="button" className="btn" onClick={clearDone}>
  Vider les terminees
</button>
```

`filter` retourne un nouveau tableau sans toucher au precedent, ce qui satisfait la regle
d'immutabilite et garantit le nouveau rendu.


## 07 Formulaire controle

### Le probleme

La liste ne peut etre alimentee qu'en modifiant le code source. Ajouter une tache depuis
l'interface suppose un champ de saisie, donc une valeur qui evolue a chaque frappe, et une
soumission de formulaire qui ne recharge pas la page.

### Le principe

Un champ controle est un champ dont la valeur affichee vient de l'etat React. Le cycle est un
aller-retour permanent: l'etat alimente l'attribut `value`, chaque frappe declenche `onChange`,
qui remet l'etat a jour, ce qui reaffiche le champ. React devient ainsi la source unique de
verite, et l'on peut deriver n'importe quoi de cette valeur, par exemple l'activation du bouton.

Un formulaire HTML recharge la page par defaut lors de sa soumission. Dans une application
monopage, ce rechargement ferait repartir tout l'etat de zero, d'ou l'appel systematique a
`event.preventDefault()`.

### Dans le projet

`src/App.jsx` ajoute un second etat, totalement independant du premier:

```jsx
const [newTitle, setNewTitle] = useState('')
```

Le formulaire lie ce state a l'input et desactive le bouton quand la saisie est vide:

```jsx
<input
  type="text"
  value={newTitle}
  onChange={(event) => setNewTitle(event.target.value)}
  placeholder="Nouvelle tache"
/>
<button type="submit" className="btn" disabled={newTitle.trim() === ''}>
  Ajouter
</button>
```

`handleSubmit` appelle `event.preventDefault()`, sort immediatement si `newTitle.trim()` est
vide, puis ajoute la tache et vide le champ:

```jsx
setTasks([...tasks, { id: Date.now(), title: newTitle.trim(), done: false }])
setNewTitle('')
```

Un composant peut appeler `useState` autant de fois qu'il le faut. C'est l'ordre des appels, et
lui seul, qui permet a React de retrouver chaque etat d'un rendu a l'autre.

### Piege courant

Poser `value` sans `onChange` produit un champ apparemment casse: taper dedans ne change rien,
car React reaffiche a chaque frappe la valeur de l'etat, qui n'a pas bouge. Le message
d'avertissement de React sur ce point est facile a manquer dans la console.

Autre erreur frequente, `disabled={newTitle === ''}` laisse passer une saisie composee uniquement
d'espaces. Le `trim()` fait partie de la condition, pas seulement du traitement.

### Exercice

Empecher l'ajout d'une tache dont le titre existe deja, sans desactiver le bouton.

Solution.

```jsx
function handleSubmit(event) {
  event.preventDefault()
  const title = newTitle.trim()

  if (title === '' || tasks.some((task) => task.title === title)) {
    return
  }

  setTasks([...tasks, { id: Date.now(), title, done: false }])
  setNewTitle('')
}
```

Le controle vit dans le gestionnaire de soumission, ce qui laisse le bouton actif et evite de
recalculer `some` a chaque frappe pendant le rendu.


## 08 Levee d'etat vers le parent

### Le probleme

`App` contient maintenant deux etats de natures tres differentes. La liste des taches interesse
plusieurs parties de l'interface. La saisie en cours n'interesse que le champ de texte, et
pourtant elle occupe le meme niveau, ce qui melange une preoccupation d'affichage locale avec la
donnee metier du projet.

### Le principe

Un etat doit vivre au niveau le plus bas qui contient tous ses utilisateurs. Si un seul composant
s'en sert, il reste local. Si plusieurs composants en dependent, il remonte jusqu'a leur ancetre
commun, qui le redistribue en props. C'est ce qu'on appelle lever l'etat.

Un enfant ne peut pas modifier l'etat de son parent directement. Le parent lui passe une fonction
en prop, l'enfant l'appelle avec les informations utiles, et le parent decide de ce qu'il en
fait. C'est le seul canal de communication remontant.

### Dans le projet

`src/AddTaskForm.jsx` recoit la prop `onAddTask` et garde son propre etat local:

```jsx
function AddTaskForm({ onAddTask }) {
  const [title, setTitle] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    if (title.trim() === '') {
      return
    }

    onAddTask(title.trim())
    setTitle('')
  }
```

Le formulaire ne sait pas ce que le parent fera du titre, et c'est voulu. Il annonce simplement
qu'une tache est a ajouter.

`src/App.jsx` perd l'etat `newTitle` et le JSX du formulaire, garde `tasks` et
expose une fonction plus abstraite:

```jsx
function addTask(title) {
  setTasks([...tasks, { id: Date.now(), title, done: false }])
}
```

Le rendu se reduit a `<AddTaskForm onAddTask={addTask} />`. `App` ne sait plus qu'un champ de
saisie existe quelque part, il recoit un titre, pas un evenement de formulaire. Rien ne change
pour l'utilisateur, ce qui est le signe d'un remaniement reussi.

### Piege courant

La tentation inverse existe aussi: tout remonter au niveau le plus haut par precaution. Un etat
place trop haut fait re-rendre des branches entieres de l'arbre a chaque frappe, et transforme
les composants intermediaires en simples transporteurs de props.

Attention egalement a la convention de nommage. La prop s'appelle `onAddTask` cote enfant et la
fonction `addTask` cote parent: le prefixe `on` decrit un evenement recu, le verbe seul decrit
une action effectuee.

### Exercice

Permettre au parent de refuser un ajout, en faisant retourner un booleen a `onAddTask`, le champ
n'etant vide que si l'ajout a reussi.

Solution.

```jsx
const accepted = onAddTask(title.trim())

if (accepted) {
  setTitle('')
}
```

Cote parent, `addTask` retourne `false` quand le titre est deja present, `true` sinon. La
decision reste chez le detenteur de l'etat, l'enfant se contente d'en tirer les consequences sur
son propre affichage.


## 09 Effets de bord avec useEffect et localStorage

### Le probleme

Rafraichir la page efface tout. L'etat React vit en memoire et disparait avec la page. Le
navigateur offre bien `localStorage`, mais lire et ecrire dedans ne sont pas des operations de
rendu: les placer dans le corps du composant les executerait a chaque calcul d'affichage, y
compris pendant les rendus que React abandonne.

### Le principe

`useEffect` execute du code apres le rendu, une fois que le DOM est a jour. C'est l'endroit prevu
pour tout ce qui sort de React: stockage local, reseau, minuteurs, abonnements.

Le second argument decide de la frequence. Sans tableau, l'effet rejoue apres chaque rendu. Avec
`[]`, il ne joue qu'au montage. Avec `[valeur]`, il rejoue quand la valeur change. Un meme
composant peut declarer plusieurs effets, chacun avec son propre rythme, ce qui vaut toujours
mieux qu'un effet unique qui fait plusieurs choses.

### Dans le projet

`src/App.jsx` declare deux effets. Le premier lit le stockage une seule fois, donc
avec `[]`, et protege le parsing:

```jsx
useEffect(() => {
  const stored = window.localStorage.getItem(STORAGE_KEY)

  if (stored !== null) {
    try {
      setTasks(JSON.parse(stored))
    } catch (error) {
      console.warn('Taches enregistrees illisibles, on repart des donnees par defaut')
    }
  }

  setIsLoaded(true)
}, [])
```

Le second depend de `[tasks, isLoaded]` et enregistre a chaque modification, puisque chaque
ajout, bascule ou suppression produit une nouvelle reference de tableau.

L'etat `isLoaded` resout un piege precis. Au tout premier rendu, `tasks` vaut encore
`initialTasks`: sans ce garde-fou, l'effet d'ecriture partirait immediatement et ecraserait les
donnees du navigateur avant meme qu'elles aient ete lues.

### Piege courant

Oublier une valeur dans le tableau de dependances produit un effet qui travaille sur une version
perimee des donnees, sans erreur visible. La regle est de lister tout ce que l'effet lit et qui
peut changer entre deux rendus.

Symetriquement, appeler un setter dans un effet sans dependances declarees, ou avec une
dependance que l'effet modifie lui-meme, cree une boucle infinie de rendus.

### Exercice

Enregistrer aussi la date du dernier enregistrement sous la cle `tasks-updated-at`, sans creer de
troisieme effet.

Solution.

```jsx
useEffect(() => {
  if (!isLoaded) {
    return
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  window.localStorage.setItem('tasks-updated-at', new Date().toISOString())
}, [tasks, isLoaded])
```

Les deux ecritures repondent au meme declencheur et partagent donc le meme effet. Un effet separe
n'aurait de sens que si sa liste de dependances differait.


## 10 Appel a une API publique

### Le probleme

Un premier lancement sur un navigateur vierge affiche trois taches ecrites en dur dans le code.
Les vraies donnees viennent d'un serveur, et un appel reseau n'est ni instantane ni fiable:
l'interface doit dire qu'elle attend, et dire ce qui s'est passe en cas d'echec.

### Le principe

Un appel reseau est un effet de bord, il trouve donc sa place dans un `useEffect`. Autour de lui,
deux etats decrivent les situations que l'on ne peut pas ignorer: l'attente et l'erreur. Le rendu
se lit alors comme une machine a trois cas, chargement, erreur, donnees.

Le format d'un serveur n'est presque jamais le format interne de l'application. Traduire les
donnees des leur arrivee, en un seul endroit, evite de laisser un vocabulaire etranger se
propager dans tous les composants.

### Dans le projet

`src/App.jsx` ajoute `isLoading` et `error`, puis complete le premier effet: si le
stockage local contient des taches, on les utilise et on s'arrete la, sinon on interroge l'API.

```jsx
fetch(API_URL)
  .then((response) => {
    if (!response.ok) {
      throw new Error('Reponse invalide du serveur')
    }

    return response.json()
  })
  .then((items) => {
    setTasks(
      items.map((item) => ({ id: item.id, title: item.title, done: item.completed })),
    )
  })
  .catch((fetchError) => setError(fetchError.message))
  .finally(() => {
    setIsLoading(false)
    setIsLoaded(true)
  })
```

La traduction `completed` vers `done` a lieu une seule fois, ici. Le rendu affiche
`<p className="status">Chargement des taches...</p>` pendant l'attente, un paragraphe
`status-error` en cas d'echec, et la liste sinon. Le formulaire d'ajout reste visible en toutes
circonstances: meme serveur injoignable, l'utilisateur peut saisir ses propres taches.

L'effet d'ecriture de l'etape 09 continue de fonctionner et enregistre les taches recuperees.

### Piege courant

`fetch` ne rejette pas sa promesse sur un code 404 ou 500, il la resout normalement. Sans le test
`response.ok`, on tenterait de lire une page d'erreur comme si c'etait la liste attendue, et
l'echec se manifesterait bien plus loin sous une forme incomprehensible.

Un effet asynchrone peut aussi se terminer apres le demontage du composant. Sur un simple
chargement initial le risque reste theorique, mais des qu'un effet se relance sur changement de
dependance, il faut annuler la requete precedente avec `AbortController`.

### Exercice

Afficher un bouton Reessayer sous le message d'erreur, qui relance le chargement depuis l'API.

Solution.

Extraire le corps du `fetch` dans une fonction `loadTasks` declaree dans le composant, appelee
par l'effet au montage et par le bouton:

```jsx
{error !== null && (
  <>
    <p className="status status-error">{error}</p>
    <button type="button" className="btn" onClick={loadTasks}>
      Reessayer
    </button>
  </>
)}
```

`loadTasks` commence par `setError(null)` et `setIsLoading(true)`, faute de quoi l'ancien message
resterait affiche pendant la nouvelle tentative.


## 11 References DOM avec useRef

### Le probleme

Apres avoir ajoute une tache, l'utilisateur doit recliquer dans le champ pour en saisir une
autre. Donner le focus est une action sur un noeud DOM reel, pas une description d'affichage:
aucune prop ne l'exprime. Par ailleurs, compter les ajouts avec `useState` provoquerait un rendu
a chaque incrementation, pour une valeur que personne n'affiche.

### Le principe

`useRef` retourne un objet stable dont la propriete `current` survit aux rendus. Deux usages en
decoulent. Branche sur l'attribut `ref` d'un element, il recoit le noeud DOM que React a cree, ce
qui donne acces aux methodes imperatives comme `focus` ou `scrollIntoView`. Utilise seul, il sert
de case memoire mutable.

La difference avec `useState` tient en une phrase: modifier une ref ne declenche aucun rendu. Une
valeur affichee a l'ecran doit donc rester dans un etat, jamais dans une ref.

### Dans le projet

`src/AddTaskForm.jsx` illustre les deux usages cote a cote:

```jsx
const inputRef = useRef(null)
const addedCountRef = useRef(0)

useEffect(() => {
  inputRef.current.focus()
}, [])
```

L'attribut `ref={inputRef}` est pose sur l'input. Le focus est une manipulation directe du DOM,
il n'a donc pas sa place dans le corps du composant mais bien dans un effet, execute une fois au
montage.

`handleSubmit` rend le focus au champ apres chaque ajout et incremente le compteur:

```jsx
addedCountRef.current += 1
console.log('Taches ajoutees depuis l ouverture', addedCountRef.current)
inputRef.current.focus()
```

Le compteur n'apparait que dans la console, ce qui est precisement la demonstration: sa valeur
augmente sans qu'aucun rendu ne soit declenche. Aucun autre fichier n'est modifie a cette etape.

### Piege courant

`inputRef.current` vaut `null` pendant le premier rendu, puisque React n'a pas encore cree le
noeud. Y acceder dans le corps du composant leve une erreur. La regle est de ne lire une ref DOM
que dans un effet ou dans un gestionnaire d'evenement.

Second piege, plus insidieux: se servir d'une ref pour stocker une donnee qui finit par etre
affichee. Le rendu suivant montrera la valeur, mais seulement si autre chose l'a declenche, ce
qui produit un affichage en retard d'un temps.

### Exercice

Vider le champ et lui rendre le focus lorsque l'utilisateur appuie sur la touche Echap.

Solution.

```jsx
function handleKeyDown(event) {
  if (event.key === 'Escape') {
    setTitle('')
    inputRef.current.focus()
  }
}
```

Le gestionnaire se pose sur l'input avec `onKeyDown={handleKeyDown}`. La lecture de
`inputRef.current` y est sure, puisqu'un evenement clavier suppose que le noeud existe deja.


## 12 Decoupage en composants reutilisables

### Le probleme

`App` fait tout: il detient l'etat, declenche les effets, applique les regles metier, et contient
en plus chaque balise `ul`, chaque bouton et chaque compteur. Le fichier devient long, et une
modification d'apparence oblige a naviguer au milieu de la logique.

### Le principe

Un decoupage courant separe les composants qui savent et les composants qui montrent. Les
premiers detiennent l'etat et les regles, les seconds recoivent des props et se contentent
d'afficher. Ces derniers sont faciles a relire, a tester et a reutiliser ailleurs.

La prop `children` complete le tableau. Elle contient tout ce qui est ecrit entre la balise
ouvrante et la balise fermante d'un composant, ce qui permet a un composant generique d'ignorer
totalement son contenu.

### Dans le projet

l'etape 12 cree `src/components/` et y deplace `TaskItem.jsx` et `AddTaskForm.jsx`, comme le
les deux fichiers disparaissent de la racine de `src`. Trois composants apparaissent.

`TaskList.jsx` porte le `ul`, le `map`, la `key` et le cas de liste vide, traite par un retour
anticipe plutot que par un `&&`. Il transmet `onToggle` et `onDelete` sans jamais les appeler
lui-meme.

`TaskStats.jsx` calcule le total, le nombre de taches terminees et le nombre restant a chaque
rendu. Stocker ces valeurs dans un etat creerait un risque de desynchronisation avec la liste.

`Button.jsx` montre `children` a l'oeuvre:

```jsx
function Button({ children, onClick, variant = 'default', type = 'button', disabled = false }) {
  return (
    <button type={type} className={'btn btn-' + variant} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}
```

`TaskItem` l'utilise avec `variant="danger"` pour Supprimer, `AddTaskForm` avec `type="submit"`.
Les props `type` et `disabled` ont ete ajoutees parce que le remplacement du bouton natif les
exigeait: un composant reutilisable se dessine par petites additions guidees par des besoins
reels, pas par anticipation.

`App.jsx` ne contient plus une seule balise `ul` ni un seul bouton, seulement l'etat, les effets,
`addTask`, `toggleTask`, `deleteTask` et l'assemblage des trois composants.

### Piege courant

Le `type` par defaut de `Button` vaut `'button'` et non `'submit'`. En HTML, un bouton place dans
un formulaire soumet par defaut, ce qui provoquerait des envois involontaires des qu'un bouton
generique se retrouve dans un `form`.

Autre exces frequent: decouper trop tot. Un composant extrait avant d'avoir un second usage ajoute
un fichier et une indirection sans rien simplifier.

### Exercice

Ajouter a `Button` une variante `ghost` sans modifier les appelants existants.

Solution.

Aucune modification de `Button.jsx` n'est necessaire, la classe etant construite par concatenation.
Il suffit d'ajouter la regle CSS et d'utiliser la variante:

```css
.btn-ghost {
  background: transparent;
  border: 1px solid currentColor;
}
```

```jsx
<Button variant="ghost" onClick={handleToggleClick}>Basculer</Button>
```

Cette extensibilite vient du choix de passer la variante en donnee plutot que de multiplier les
props booleennes comme `isDanger` ou `isGhost`.


## 13 Routes et navigation avec React Router

### Le probleme

L'application tient sur un seul ecran. Ajouter une page de presentation ou une page a propos
supposerait un etat maison decrivant l'ecran courant, et l'URL resterait la meme partout: aucun
lien partageable, aucun bouton de retour du navigateur fonctionnel, aucun favori utile.

### Le principe

Un routeur associe des motifs d'URL a des composants. React Router 6 fonctionne avec trois
briques. `BrowserRouter` rend l'URL courante disponible dans l'arbre. `Routes` et `Route`
declarent la correspondance entre un chemin et un element. `Link` et `NavLink` produisent de
vraies balises `a` mais interceptent le clic pour changer d'URL sans recharger la page.

`NavLink` se distingue de `Link` sur un point: il accepte une fonction pour `className` et lui
passe `isActive`, ce qui evite de comparer l'URL courante a la main.

### Dans le projet

La dependance `react-router-dom` en `^6.26.0` est ajoutee au `package.json` de
l'etape 13, ce qui impose un nouveau `npm install`.

`src/main.jsx` enveloppe l'application, a l'interieur de `React.StrictMode`:

```jsx
<BrowserRouter>
  <App />
</BrowserRouter>
```

`src/pages/` recoit `HomePage.jsx`, `TasksPage.jsx`, `AboutPage.jsx` et `NotFoundPage.jsx`. Tout
le contenu metier de `App` demenage dans `TasksPage` sans changer d'une ligne: etat, deux effets,
`addTask`, `toggleTask`, `deleteTask` et l'assemblage des composants.

`App.jsx` devient la coquille commune, celle qui reste a l'ecran quand l'URL change:

```jsx
function navLinkClassName({ isActive }) {
  return isActive ? 'nav-link nav-link-active' : 'nav-link'
}
```

Quatre `Route` sont declarees, dont `path="*"` pour `NotFoundPage`. Sans cette derniere, une
adresse erronee afficherait une page entierement vide, ce qui ressemble a un bug.

Le routage introduit un effet de bord assume: quitter la page Taches demonte `TasksPage`, donc
l'etat repart du stockage local au retour. C'est precisement le probleme que le contexte
resoudra a l'etape 15.

### Piege courant

Sans l'attribut `end` sur le `NavLink` de la racine, `/` est considere actif sur toutes les URL,
puisqu'elles commencent toutes par un slash. Les trois onglets apparaissent alors actifs en
permanence.

Le rechargement direct d'une URL profonde comme `/about` echoue sur un serveur statique non
configure, car aucun fichier ne correspond a ce chemin. En developpement Vite gere ce cas, en
production le serveur doit renvoyer `index.html` pour toutes les routes.

### Exercice

Empecher l'affichage de la page 404 pour une URL comme `/Tasks` ecrite avec une majuscule.

Solution.

React Router 6 compare les chemins sans tenir compte de la casse, ce cas fonctionne donc deja.
Pour un chemin reellement different, par exemple un ancien `/todos`, une redirection explicite
suffit:

```jsx
<Route path="/todos" element={<Navigate to="/tasks" replace />} />
```

L'option `replace` remplace l'entree dans l'historique au lieu d'en ajouter une, sans quoi le
bouton de retour du navigateur renverrait sur l'ancienne adresse en boucle.


## 14 Parametres d'URL et navigation programmee

### Le probleme

Chaque tache merite sa propre adresse, partageable et rechargeable. Il faut donc une route dont
une partie du chemin varie, un moyen de lire cette partie variable dans le composant, et un moyen
de changer d'URL depuis du code plutot que depuis un clic sur un lien.

### Le principe

Un segment dynamique se declare avec deux-points dans le chemin, par exemple `/tasks/:id`. Le
hook `useParams` retourne un objet contenant ces segments. Leur valeur vient de l'URL, c'est donc
toujours une chaine de caracteres, meme quand elle represente un nombre.

`useNavigate` retourne une fonction qui declenche un changement d'URL depuis du code. Elle accepte
un chemin, ou un entier relatif comme `-1` pour revenir en arriere dans l'historique.

### Dans le projet

`src/pages/TaskDetailPage.jsx` combine les deux hooks:

```jsx
const { id } = useParams()
const navigate = useNavigate()

const task = tasks.find((item) => String(item.id) === id)
```

Le `String()` est indispensable: `task.id` est un nombre, `id` une chaine, et une comparaison
stricte entre les deux echouerait toujours. Quand aucune tache ne correspond, la page affiche un
message et un `Link` vers `/tasks` plutot qu'un ecran vide.

Le bouton Retour utilise `navigate('/tasks')` plutot que `navigate(-1)`, car l'utilisateur peut
etre arrive par un lien direct et n'avoir aucune page precedente pertinente.

Pour que la page detail dispose des donnees, l'etat remonte de `TasksPage` vers
`src/App.jsx`, qui le transmet aux deux elements de route. C'est la regle de
l'etape 08 appliquee un cran plus haut. `TasksPage` ne detient plus rien et se contente de
redistribuer ses props vers `AddTaskForm`, `TaskStats` et `TaskList`.

Le commentaire du code nomme ce phenomene: ces props traversent `App`, puis la page, puis
`TaskList`, avant d'atteindre le composant qui s'en sert vraiment. C'est du forage de props, et
c'est exactement ce que l'etape 15 supprimera.

`src/components/TaskItem.jsx` ajoute le lien vers le detail:

```jsx
<Link to={'/tasks/' + id} className="task-link">Details</Link>
```

Le clic de demonstration des etapes 05 et 06 disparait au profit de ce lien: le `li` n'ecoute plus
rien, `cursor: pointer` quitte `.task-item`, et `src/index.css` recoit `.task-link` et
`.task-detail`. `handleDeleteClick` perd du meme coup son parametre `event` et son
`stopPropagation`, puisqu'il n'y a plus aucun gestionnaire au-dessus a arreter.

### Piege courant

Comparer `task.id === id` sans conversion donne une liste toujours vide de resultats, sans
message d'erreur. Le symptome, une page Tache introuvable systematique, ne designe pas sa cause.

Placer la route `*` avant `/tasks/:id` fait attraper toutes les URL par le joker. React Router 6
classe les routes par specificite et tolere cet ordre, mais rester explicite evite les mauvaises
surprises lors d'une reorganisation.

### Exercice

Ajouter un bouton Supprimer sur la page de detail qui efface la tache et revient a la liste.

Solution.

```jsx
function handleDelete() {
  onDelete(task.id)
  navigate('/tasks')
}
```

L'ordre compte. Naviguer d'abord puis supprimer fonctionnerait aussi, mais supprimer sans naviguer
laisserait la page affichee sur une tache qui n'existe plus, et le prochain rendu basculerait sur
le message Tache introuvable.


## 15 Contexte partage avec useContext

### Le probleme

L'etat des taches vit dans `App`, mais il est utilise par `TasksPage`, par `TaskDetailPage`, et
plus bas encore par `TaskList` et `TaskItem`. Chaque niveau intermediaire doit declarer, recevoir
et retransmettre des props qui ne le concernent pas. Ajouter une donnee oblige a modifier tous
ces niveaux, ce qui est du travail sans valeur.

### Le principe

Un contexte cree un canal direct entre un fournisseur place haut dans l'arbre et n'importe quel
composant situe en dessous. `createContext` declare le canal, un composant `Provider` y depose
une valeur, `useContext` la lit sans intermediaire.

Le contexte convient aux donnees vraiment transversales, celles dont beaucoup de composants
eloignes ont besoin. Il n'est pas un remplacement general des props: un composant qui lit un
contexte devient inutilisable en dehors de son fournisseur, ce qui reduit sa reutilisabilite.

### Dans le projet

`src/context/TasksContext.jsx` rassemble tout ce qui etait dans `App`: les quatre
etats, les deux effets et les trois fonctions de modification.

```jsx
export const TasksContext = createContext(null)

export function TasksProvider({ children }) {
  ...
  return (
    <TasksContext.Provider
      value={{ tasks, isLoading, error, addTask, toggleTask, deleteTask }}
    >
      {children}
    </TasksContext.Provider>
  )
}
```

La valeur par defaut `null` n'est pas anodine: un composant qui lirait ce contexte hors du
fournisseur obtiendrait `null`, et l'erreur serait immediate plutot que silencieuse. On remarque
aussi que `isLoaded` n'est pas expose, car c'est un detail interne de la persistance.

`src/main.jsx` place `TasksProvider` a l'interieur de `BrowserRouter`: le fournisseur pourrait un
jour avoir besoin de l'URL, alors que le routeur n'a jamais besoin des taches.

`src/App.jsx` redevient une coquille de navigation, ses elements de route n'ont plus aucune prop.
`TasksPage` et `TaskDetailPage` lisent directement ce dont elles ont besoin:

```jsx
const { tasks, isLoading, error, addTask, toggleTask, deleteTask } = useContext(TasksContext)
```

`TaskList`, `TaskItem`, `TaskStats`, `AddTaskForm` et `Button` restent volontairement des
composants de presentation alimentes par props, ce qui les garde testables et reutilisables.

### Piege courant

Tout mettre en contexte est le reflexe suivant, et c'est une erreur. Chaque changement de valeur
du fournisseur fait re-rendre tous ses consommateurs. Un contexte qui contiendrait aussi la
saisie en cours du formulaire declencherait un rendu general a chaque frappe.

Oublier d'envelopper l'application par le fournisseur produit un `null` puis une erreur de
destructuration, dont le message ne mentionne ni le contexte ni le fournisseur.

### Exercice

Exposer dans le contexte le nombre de taches restantes, sans le recalculer dans chaque page.

Solution.

```jsx
const remaining = tasks.filter((task) => !task.done).length

return (
  <TasksContext.Provider
    value={{ tasks, remaining, isLoading, error, addTask, toggleTask, deleteTask }}
  >
```

La valeur est derivee de `tasks`, elle ne doit surtout pas devenir un etat supplementaire. Un
`useState` en parallele exigerait une synchronisation manuelle a chaque modification.


## 16 Etat structure avec useReducer

### Le probleme

Le fournisseur declare trois `useState` etroitement lies. Un chargement reussi doit poser les
taches et remettre `isLoading` a faux, un echec doit poser l'erreur et faire la meme chose. La
logique se disperse en appels de setters dont l'ordre et l'exhaustivite reposent sur la vigilance
de celui qui ecrit le code.

### Le principe

`useReducer` remplace plusieurs etats lies par un objet unique et un point d'entree unique. On ne
decrit plus comment modifier l'etat, on decrit ce qui vient de se passer sous forme d'action, et
une fonction reducer decide de l'etat qui en decoule.

Le reducer est une fonction pure: memes arguments, meme resultat, aucun effet de bord. Pas de
`fetch`, pas de `localStorage`. Cette purete rend les transitions lisibles, testables sans React
et rejouables a l'identique.

### Dans le projet

`src/context/tasksReducer.js` exporte l'etat initial et le reducer. Six cas sont
traites, avec une convention de nommage par domaine et intention:

```js
case 'load/success':
  return { ...state, tasks: action.payload, isLoading: false }

case 'task/toggle':
  return {
    ...state,
    tasks: state.tasks.map((task) =>
      task.id === action.payload ? { ...task, done: !task.done } : task,
    ),
  }
```

Le cas `default` retourne l'etat inchange plutot que de lever une erreur: une action inconnue ne
doit pas casser l'interface de l'utilisateur. Le commentaire du fichier note honnetement que
`Date.now()` dans `task/add` n'est pas pur, et que dans une vraie application l'identifiant
serait fabrique par l'appelant et transmis dans `action.payload`.

`src/context/TasksContext.jsx` remplace ces trois etats par un seul appel:

```jsx
const [state, dispatch] = useReducer(tasksReducer, initialTasksState)
```

Les effets emettent des actions au lieu d'appeler des setters, et `addTask`, `toggleTask` et
`deleteTask` ne calculent plus rien, elles annoncent une intention. `isLoaded` reste en
`useState` car il decrit le cycle de vie de la persistance, pas les donnees affichees.

La forme de la valeur exposee est identique a l'etape 15, ce qui permet de ne modifier ni les
pages ni les composants d'affichage.

### Piege courant

Muter l'etat dans un reducer annule tout le benefice de l'exercice. Ecrire
`state.tasks.push(...)` puis retourner `state` conserve la meme reference, et React n'affiche
rien de nouveau. Chaque cas doit produire un nouvel objet, d'ou les `...state` systematiques.

Faire un appel reseau dans le reducer est l'autre tentation. La fonction serait alors appelee
deux fois en mode strict avec des consequences visibles, et deviendrait impossible a tester
isolement.

### Exercice

Ajouter une action `task/rename` qui change le titre d'une tache.

Solution.

```js
case 'task/rename':
  return {
    ...state,
    tasks: state.tasks.map((task) =>
      task.id === action.payload.id ? { ...task, title: action.payload.title } : task,
    ),
  }
```

Deux informations sont necessaires, le payload devient donc un objet. C'est la convention
habituelle des que l'action porte plus d'une valeur.


## 17 Memoisation avec useMemo et useCallback

### Le probleme

La page des taches gagne un filtre par statut et une recherche textuelle. Le filtrage est
recalcule a chaque rendu, y compris ceux declenches par autre chose que les taches. Par ailleurs,
chaque rendu du fournisseur recree les fonctions `addTask`, `toggleTask` et `deleteTask` ainsi que
l'objet de valeur du contexte, ce qui fait re-rendre tous les consommateurs sans raison.

### Le principe

`useMemo` conserve le resultat d'un calcul tant que ses dependances ne changent pas.
`useCallback` fait la meme chose pour une reference de fonction. Dans les deux cas le gain n'est
pas dans l'evitement du calcul seul: il est aussi dans la stabilite de la reference retournee,
qui permet a `React.memo` d'eviter le rendu d'un enfant.

Ces trois outils ne fonctionnent qu'ensemble. Un `React.memo` sur un composant qui recoit une
fonction recreee a chaque rendu ne sert a rien, puisque la prop change a chaque fois.

### Dans le projet

`src/pages/TasksPage.jsx` ajoute deux etats locaux, `filter` et `search`, puis
memoise le resultat combine:

```jsx
const visibleTasks = useMemo(() => {
  const needle = search.trim().toLowerCase()

  return tasks.filter((task) => {
    if (filter === 'todo' && task.done) return false
    if (filter === 'done' && !task.done) return false
    return task.title.toLowerCase().includes(needle)
  })
}, [tasks, filter, search])
```

L'objet `stats` est memoise sur `[tasks]`, ce qui lui donne une reference stable et evite un
rendu inutile de `TaskStats`, devenu purement descriptif puisqu'il ne calcule plus rien.

`src/context/TasksContext.jsx` enveloppe les trois emetteurs d'actions dans
`useCallback` avec un tableau vide, `dispatch` etant garanti stable par React, puis memoise
l'objet `value` du fournisseur. Sans ce dernier `useMemo`, l'objet serait recree a chaque rendu et
tous les consommateurs se re-rendraient meme sans changement.

`src/components/TaskItem.jsx` est exporte via `export default React.memo(TaskItem)`,
ce qui donne enfin un effet reel a la stabilite des callbacks. `src/index.css` recoit `.filters`,
`.filters input` et `.filter-active`, ce dernier signalant le filtre en cours pour eviter de faire
croire a une liste incomplete.

Le commentaire du code le rappelle: sur trois taches, cette memoisation ne sert a rien. Elle est
posee ici parce que le raisonnement est identique a toutes les tailles de liste.

### Piege courant

Memoiser par defaut est contre-productif. Chaque `useMemo` occupe de la memoire, ajoute une liste
de dependances a maintenir et rend le code moins direct, pour un gain nul sur un calcul trivial.

Une dependance oubliee produit une valeur perimee et silencieuse. Retirer `search` du tableau
ci-dessus figerait la liste sur la premiere recherche saisie, sans aucune erreur.

### Exercice

Trier les taches visibles en placant celles a faire en premier, sans ajouter de second `useMemo`.

Solution.

```jsx
return tasks
  .filter((task) => { ... })
  .sort((a, b) => Number(a.done) - Number(b.done))
```

Le tri s'ajoute a l'interieur du `useMemo` existant, dont les dependances couvrent deja tous les
cas. Il s'applique au tableau produit par `filter`, jamais a `tasks`, car `sort` modifie le
tableau sur lequel il opere.


## 18 Hooks personnalises

### Le probleme

Deux pages repetent la meme paire de lignes: importer `TasksContext`, appeler `useContext`. Si la
source des donnees change, chaque page est a reecrire, et aucune ne verifie que le fournisseur est
present. Le titre de l'onglet reste identique partout, et le corriger demanderait le meme
`useEffect` recopie dans les cinq pages.

### Le principe

Un hook personnalise est une fonction ordinaire qui appelle d'autres hooks. Son nom doit commencer
par `use`, ce qui permet aux outils de verifier les regles des hooks. Ce que l'on extrait n'est
pas de l'affichage mais un comportement.

### Dans le projet

`src/hooks/useTasks.js` encapsule l'acces au contexte et ajoute un garde-fou:

```js
export function useTasks() {
  const context = useContext(TasksContext)

  if (context === null) {
    throw new Error('useTasks doit etre utilise a l interieur de TasksProvider')
  }
  return context
}
```

Sans ce controle, un oubli de `TasksProvider` se manifesterait plus loin par une erreur sur `null`.

`src/hooks/useDocumentTitle.js` extrait un effet de bord sur le document:

```js
useEffect(() => {
  const previousTitle = document.title
  document.title = title

  return () => {
    document.title = previousTitle
  }
}, [title])
```

La fonction de nettoyage restaure l'ancien titre au demontage. `TasksPage` et `TaskDetailPage`
remplacent leur `useContext` par `useTasks()`, et les cinq pages appellent `useDocumentTitle`, la
page de detail passant le titre de la tache courante ou `'Tache introuvable'`. `NotFoundPage` en a
particulierement besoin: sans cet appel, l'onglet garderait le titre de la page precedente et
l'utilisateur arrive sur une adresse erronee croirait n'avoir jamais quitte l'endroit ou il etait.

### Piege courant

Dans `TaskDetailPage`, l'appel a `useDocumentTitle` precede le retour anticipe du cas Tache
introuvable. Un hook place derriere une condition changerait l'ordre des appels d'un rendu a
l'autre, ce que React interdit: il identifie chaque hook par sa position.

Un hook personnalise ne partage par ailleurs aucun etat entre ses appelants: deux composants qui
l'appellent obtiennent deux etats independants. Pour partager, il faut un contexte, ce que
`useTasks` fait ici en s'appuyant sur `TasksProvider`.

### Exercice

Ecrire un hook `useLocalStorage(key, initialValue)` exposant une valeur persistante et son setter,
avec la meme interface que `useState`.

Solution.

```js
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = window.localStorage.getItem(key)
    return stored === null ? initialValue : JSON.parse(stored)
  })

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue]
}
```

La fonction d'initialisation paresseuse n'est executee qu'au premier rendu, ce qui evite un acces
a `localStorage` a chaque rendu et rend inutile le drapeau `isLoaded` des etapes precedentes.
