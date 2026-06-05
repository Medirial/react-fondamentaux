# Concepts

This document follows the same order as the course. Each section matches one step and one
branch of the repository, and covers the problem the step answers, the React idea behind it,
how that idea is applied to the task manager, the mistake that usually comes with it, and a
short exercise followed by its solution.

Read a section before checking out the matching branch, then read the delivered code with the
section in mind. The file names quoted here are the ones actually present in that branch.

## 01 Vite project setup

### The problem

A browser does not know how to run JSX. It only understands HTML, CSS and standard JavaScript.
Something has to translate the component syntax into plain function calls before the code
reaches the page, and something has to serve the files while you work. Project generators do
this setup for you in one command, which is convenient but leaves you with a folder full of
files you never chose and cannot explain.

### The idea

A React application built with Vite needs very few pieces: a `package.json` that declares the
dependencies and the scripts, a Vite configuration that enables the React plugin, an HTML page
with an empty container, and a JavaScript entry point that tells React to take over that
container. Writing those four files by hand takes ten minutes and removes most of the mystery
from every project you will open afterwards.

### In this project

`package.json` declares `react` and `react-dom` in `^18.3.1` as dependencies,
`@vitejs/plugin-react` and `vite` as dev dependencies, and three scripts: `dev`, `build` and
`preview`. The `"type": "module"` field is what allows `import` syntax in the configuration
file.

`vite.config.js` is three lines of real work:

```js
export default defineConfig({
  plugins: [react()],
})
```

Without that plugin, Vite would serve `.jsx` files untouched and the browser would choke on
the first tag.

`index.html` sits at the project root, not in a `public` folder, and contains an empty
`<div id="root"></div>` plus `<script type="module" src="/src/main.jsx"></script>`. The div
stays empty in the source file forever, since React fills it at runtime.

`src/main.jsx` calls `ReactDOM.createRoot(document.getElementById('root')).render(...)`, the
React 18 entry API, and wraps `<App />` in `<React.StrictMode>`. `src/App.jsx` is a function
returning JSX, exported by default. `src/index.css` holds a small reset and a centred content
width.

### Common mistake

Naming a component with a lowercase first letter. JSX treats `<app />` as an unknown HTML tag
and `<App />` as a component reference, so the difference is not cosmetic. The other frequent
surprise is StrictMode mounting components twice in development, which makes counters advance
by two. That is intentional behaviour designed to reveal effects that are not cleaned up
properly.

### Exercise

Add a `preview` check to your workflow: run the production build, serve it, and confirm the
title appears. Then explain in one sentence why `index.html` references `/src/main.jsx`
directly instead of a bundled file.

Solution.

```
npm run build
npm run preview
```

`npm run build` writes the optimised output to `dist`, and `npm run preview` serves that
folder on a local port so you can check the real production artefact. During development Vite
serves the source files as native ES modules and transforms them on demand, so no prebuilt
bundle exists to reference. The build step is the only moment where bundling happens, and the
generated `dist/index.html` points to the hashed files it produced.


## 02 JSX, variables and functions inside a component

### The problem

Static markup gets you a page that never changes. A real interface needs to show a date, a
user name, a computed label. The question is how JavaScript values reach the markup, and what
exactly is allowed between the tags.

### The idea

JSX is JavaScript, not HTML with extra features. Curly braces switch back to JavaScript and
accept any expression, meaning anything that produces a value: a variable, a method call, a
ternary. They do not accept statements, so `if` and `for` cannot appear there. Attribute names
follow the DOM property naming, which is why `class` becomes `className` and `onclick` becomes
`onClick`. A component must return a single element, and the fragment `<> </>` provides that
wrapper without adding a node to the page.

### In this project

`src/App.jsx` declares three constants in the function body, before the return:

```js
const appTitle = 'Gestionnaire de taches'
const owner = 'Mon espace de travail'
const today = new Date()
```

It also declares a local helper, `formatDate(date)`, which calls
`date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })`. The
comment in the file notes that the helper depends on nothing local and could live outside the
component, which would even save a redefinition on every render. It stays inside to show that
both placements work.

The return uses a fragment around a `<header className="app-header">` containing `{appTitle}`,
the subtitle, `Nous sommes le {formatDate(today)}` and `{appTitle.toUpperCase()}`, which
demonstrates an expression computed directly in the markup. A JSX comment, written
`{/* ... */}`, sits in the header. `src/index.css` gains the `.app-header` and `.app-subtitle`
rules.

### Common mistake

Trying to write HTML comments inside JSX. `<!-- ... -->` is not valid there and will fail to
compile. The JSX form is curly braces containing a JavaScript block comment.

The second recurring mistake is expecting statements to work between braces. Writing
`{if (done) ...}` is a syntax error. Conditional display is done with a ternary or with the
`&&` operator, both of which are expressions.

### Exercise

Display the day of the week above the date, in the same French formatting, without adding a
second call to `toLocaleDateString` in the markup.

Solution.

Extend the helper with an optional set of options, or add a second helper next to it:

```js
function formatWeekday(date) {
  return date.toLocaleDateString('fr-FR', { weekday: 'long' })
}
```

Then use it in the header:

```jsx
<p className="app-weekday">{formatWeekday(today)}</p>
```

The call is an expression, so it is valid between braces. Keeping the formatting logic in a
named function rather than inline in the markup means the markup stays readable and the
formatting can be reused or tested on its own later.


## 03 First child component and props

### The problem

The header of step 02 is written once and never repeats. A task list is the opposite: the same
row shape appears many times with different content. Copying the markup for each task means
copying every future change too.

### The idea

A component is a function that returns JSX, and props are its arguments. The parent decides
the data, the child decides the shape. Props arrive as a single object, which is almost always
destructured directly in the signature so the body reads `title` instead of `props.title`.
Destructuring also gives a natural place for default values, applied when the parent omits the
prop entirely.

### In this project

`src/TaskItem.jsx` is the first child component:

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

The `String(done)` is deliberately temporary. React renders nothing at all for a boolean, so
writing `{done}` alone would produce an empty cell that looks like a bug. Step 04 replaces it
with a proper badge.

`src/App.jsx` imports the component and uses it three times inside a
`<ul className="task-list">`, with different props each time: `title="Preparer la reunion"`
with `done={true}`, `title="Repondre aux mails"` with no `done` at all, so the default applies,
and `title="Relire la specification"` with `done={false}`. The header, the constants and
`formatDate` from step 02 are untouched. `src/index.css` gains `.task-list` and `.task-item`.

### Common mistake

Writing `done="true"` instead of `done={true}`. Quotes produce the string `"true"`, and a
non empty string is truthy, so `done="false"` would also read as true. Braces are what pass an
actual JavaScript value. Booleans, numbers, arrays and objects all require braces; only
strings can use the quoted form.

A related mistake is mutating props inside the child. Props are read only from the child point
of view, and the only way to change them is for the parent to render with different values.

### Exercise

Add an optional `owner` prop to `TaskItem` that displays a name next to the title, and defaults
to `Non assignee` when the parent does not pass it.

Solution.

```jsx
function TaskItem({ title, done = false, owner = 'Non assignee' }) {
  return (
    <li className="task-item">
      <span className="task-title">{title}</span>
      <span className="task-owner">{owner}</span>
      <span className="task-state">{String(done)}</span>
    </li>
  )
}
```

In `App.jsx`, pass `owner="Claire"` on one of the three items and leave the other two as they
are. The default in the destructuring only applies when the prop is `undefined`, so passing
`owner={null}` explicitly would display nothing rather than the fallback text.


## 04 List rendering, keys and conditional rendering

### The problem

Three hand written `<TaskItem />` calls do not scale. Real data arrives as an array whose
length is unknown, and the interface has to cope with an empty array as well as with fifty
entries. React also needs a way to tell rows apart between two renders, otherwise it cannot
know whether a row moved, disappeared or is new.

### The idea

`map` turns an array of data into an array of JSX elements, and React renders arrays of
elements natively. The `key` prop identifies each element in the list. It goes on the element
returned by `map`, because that is the level React compares between renders. A stable
identifier from the data is the right key.

For conditional display, JSX offers two expression forms: the `&&` operator to show something
only when a condition holds, and the ternary to choose between two values.

### In this project

`src/App.jsx` declares the data above the component:

```js
const initialTasks = [
  { id: 1, title: 'Preparer la reunion', done: true },
  { id: 2, title: 'Repondre aux mails', done: false },
  { id: 3, title: 'Relire la specification', done: false },
]
```

It sits outside `App` because it does not change; putting it inside would recreate the array
on every render for nothing.

The three manual items become one `map`:

```jsx
{initialTasks.map((task) => (
  <TaskItem key={task.id} title={task.title} done={task.done} />
))}
```

Right after the list, `{initialTasks.length === 0 && <p className="empty">Aucune tache pour le
moment</p>}` handles the empty case, and a summary line renders `{initialTasks.length} taches`.

`src/TaskItem.jsx` replaces the raw boolean with a ternary used twice, once for
the class and once for the label:

```jsx
<span className={done ? 'badge badge-done' : 'badge badge-todo'}>
  {done ? 'Terminee' : 'A faire'}
</span>
```

`src/index.css` gains `.badge`, `.badge-done`, `.badge-todo` and `.empty`.

### Common mistake

Writing `{tasks.length && <p>...</p>}`. When the array is empty, `tasks.length` is `0`, and
React renders the number zero on the page instead of nothing, because `0` is a valid value to
display while `false` is not. Comparing explicitly with `tasks.length === 0` avoids this.

The other classic is using the map index as a key. It looks stable but it is not: deleting the
first item shifts every index, so React reuses the wrong DOM nodes and any local state inside
the rows ends up attached to the wrong data.

### Exercise

Add a line that displays how many tasks are done, without adding a new array to the data.

Solution.

```jsx
<p className="task-count">
  {initialTasks.length} taches, {initialTasks.filter((task) => task.done).length} terminees
</p>
```

`filter` returns a new array without touching the original, and reading its `length` gives the
count. The whole thing is an expression, so it belongs between braces. Recomputing it on each
render is fine here; storing that number in a separate variable that could drift out of sync
with the list would be worse.


## 05 Event handling

### The problem

The list displays correctly but nothing responds to a click. The interface needs to react to
user actions, which means connecting functions to DOM events. In plain JavaScript that would
be `addEventListener` on a node found by query. React needs a different approach, because the
nodes are created and destroyed by the library itself.

### The idea

Event handlers are declared directly in the markup, with camelCase attributes such as
`onClick`, `onChange` or `onSubmit`. The value is a function reference, not a call. React calls
it when the event happens and passes a synthetic event object as the first argument, which
behaves like the native one and exposes `preventDefault` and `stopPropagation`.

When the handler needs an argument, the inline arrow form `onClick={() => doSomething(id)}`
creates a small function on the spot.

### In this project

`src/TaskItem.jsx` adds `id` to the destructured props and declares two handlers
before the return:

```js
function handleToggleClick() {
  console.log('Bascule demandee pour la tache', id, title)
}

function handleDeleteClick(event) {
  event.stopPropagation()
  window.alert('Suppression demandee: ' + title)
}
```

Two buttons carry them: `<button type="button" className="btn" onClick={handleToggleClick}>`
and `<button type="button" className="btn btn-danger" onClick={handleDeleteClick}>`. The `li`
itself uses the inline form, `onClick={() => console.log('Tache selectionnee', id)}`, and
`.task-item` gets `cursor: pointer` in `src/index.css` so the whole row announces that it
reacts to a click.

Both buttons are nested inside an element that already listens, which is what makes
`stopPropagation` meaningful: without it, a click on Supprimer would run the delete and then
the selection, since the event travels up to the `li`. The Basculer button deliberately lets
the event through, so clicking it prints two lines in the console while clicking Supprimer
prints none. The difference can be checked on screen.

`src/App.jsx` now passes `id={task.id}` in the map. The comment there is worth
reading: `key` and `id` look alike but `key` is reserved for React and never arrives in the
props, so the identifier has to be passed a second time.

Nothing changes on screen when you click, and that is deliberate. Step 06 supplies the missing
piece, which is state.

### Common mistake

Writing `onClick={handleToggleClick()}` with parentheses. That calls the function during
render and hands its return value, usually `undefined`, to React. The visible symptom is a
handler that fires once when the page loads and never again on click. The rule is simple:
`onClick` receives a function, not the result of one.

### Exercise

Make a click on the badge log whether the task is currently done, using the inline form,
without declaring a new named function, and without selecting the row on the way.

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

The arrow function is created on each render, which is acceptable for a handler. It receives
the event object like any handler, so `stopPropagation` is available and prevents the click
from reaching the `li` that wraps the badge.


## 06 Local state with useState

### The problem

Clicks are wired up but the screen never changes. Modifying the `initialTasks` array directly
would not help, because React has no reason to render again: it does not watch variables. The
missing notion is a value that belongs to the component, survives across renders, and tells
React to render again when it changes.

### The idea

`useState` returns a pair: the current value and a function that asks React to replace it. The
argument passed to `useState` only matters for the very first render. Calling the setter
schedules a new render with the new value.

React compares by reference, so updates must be immutable. Mutating an existing array or
object and passing it back leaves the reference identical, and React concludes nothing changed.
`map`, `filter` and the spread syntax all produce new values, which is exactly what is needed.

### In this project

`src/App.jsx` imports `useState` and replaces the direct use of the data:

```js
const [tasks, setTasks] = useState(initialTasks)
```

Two functions perform the updates:

```js
function toggleTask(id) {
  setTasks(tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)))
}

function deleteTask(id) {
  setTasks(tasks.filter((task) => task.id !== id))
}
```

`map` produces a new array and `{ ...task, done: ... }` a new task object. Writing
`task.done = !task.done` followed by `setTasks(tasks)` would leave the array reference
unchanged and nothing would appear on screen.

Both functions are passed down as props, `onToggle={toggleTask}` and `onDelete={deleteTask}`.
In `src/TaskItem.jsx`, the console logs and the alert from step 05 become real
calls: `handleToggleClick` calls `onToggle(id)` and `handleDeleteClick` calls `onDelete(id)`
after `stopPropagation`, which still matters since the `li` keeps its selection handler.

The map, the key, the conditional badge and the empty message written earlier suddenly come
alive without a single new line: deleting all three tasks makes the empty message appear, and
the counter now reads `tasks.length`.

### Common mistake

Expecting the state variable to change immediately after calling the setter. Reading `tasks`
on the line after `setTasks(...)` still gives the old value, because the variable belongs to
the render that is currently executing. The new value is only visible in the next render.

When the new value depends on the previous one and several updates may be queued, the
functional form `setTasks((current) => ...)` is the reliable option.

### Exercise

Add a button that marks every task as done, in a single state update.

Solution.

```js
function completeAll() {
  setTasks(tasks.map((task) => ({ ...task, done: true })))
}
```

```jsx
<button type="button" className="btn" onClick={completeAll}>
  Tout terminer
</button>
```

One call to `setTasks` with a brand new array is enough. Looping over the tasks and calling
`toggleTask` for each of them would be wrong twice over: it would toggle already finished
tasks back to pending, and each call would compute its new array from the same stale `tasks`
value, so only the last update would survive.


## 07 Controlled form

### The problem

The list can be toggled and pruned, but nothing can be added. That requires a text input, and
an input is a DOM element that keeps its own value. Two sources of truth for the same text,
the DOM and React, is a recipe for drift.

### The idea

A controlled input has no independent value. Its `value` attribute is read from state, and
every keystroke fires `onChange`, which updates that state, which renders the input again with
the new text. The cycle is: value in state, state displayed in the input, change event putting
the new value back into state.

A form submit needs `event.preventDefault()`, because the browser default is a full page
reload that would restart the whole application.

### In this project

`src/App.jsx` adds a second, completely independent state,
`const [newTitle, setNewTitle] = useState('')`. A component may call `useState` as many times
as needed; React distinguishes the calls by their order, which is why hooks must never be
placed inside a condition.

The form sits above the list:

```jsx
<form className="task-form" onSubmit={handleSubmit}>
  <input
    type="text"
    value={newTitle}
    onChange={(event) => setNewTitle(event.target.value)}
    placeholder="Nouvelle tache"
  />
  <button type="submit" className="btn" disabled={newTitle.trim() === ''}>
    Ajouter
  </button>
</form>
```

`handleSubmit` calls `event.preventDefault()`, returns early when `newTitle.trim()` is empty,
then appends the task with `setTasks([...tasks, { id: Date.now(), title: newTitle.trim(),
done: false }])` and clears the field with `setNewTitle('')`.

The `disabled` attribute is another piece of conditional rendering driven by the same state
value. `src/index.css` gains the `.task-form` rules. Everything built before, including the
toggle, the delete and the empty message, keeps working.

### Common mistake

Setting `value` without `onChange`. The input then displays the state value and never updates
it, so typing appears to do nothing and React logs a warning about a controlled field with no
change handler. The mirror mistake is using `defaultValue` and then trying to read the field
from state, which stays empty because nothing ever writes to it.

### Exercise

Prevent adding a task whose title already exists in the list, and show a short message instead.

Solution.

Add `const [formError, setFormError] = useState(null)` and extend the handler:

```js
const title = newTitle.trim()

if (title === '') {
  return
}

if (tasks.some((task) => task.title.toLowerCase() === title.toLowerCase())) {
  setFormError('Cette tache existe deja')
  return
}

setTasks([...tasks, { id: Date.now(), title, done: false }])
setNewTitle('')
setFormError(null)
```

Render `{formError !== null && <p className="status status-error">{formError}</p>}` under the
form. The check happens at submit time rather than on every keystroke, so a user typing a
prefix of an existing title is not interrupted while typing.


## 08 Lifting state up

### The problem

`App` now holds two very different things: the task list, which several parts of the interface
read, and the text being typed in the input, which concerns nobody but the input itself. Mixing
them makes `App` grow for no reason, and it means every keystroke re-renders the whole list.

### The idea

State should live at the lowest level that still covers every component depending on it. When
a value is used by one component only, it stays local to that component. When several
components need it, it moves up to their closest common ancestor and comes back down as props.

A child that needs to affect its parent does not reach up. The parent passes a function as a
prop, and the child calls it. That callback is the only channel that goes from child to parent.

### In this project

`src/AddTaskForm.jsx` is created with its own local state:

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

The controlled input and the disabled submit button move here unchanged. The form does not
know what the parent does with the title, and that is the point: it simply announces that a
task should be added.

`src/App.jsx` drops the `newTitle` state and the form markup, imports the new
component and adds:

```js
function addTask(title) {
  setTasks([...tasks, { id: Date.now(), title, done: false }])
}
```

then renders `<AddTaskForm onAddTask={addTask} />`. The parent receives a plain string, not a
form event; the whole controlled input mechanism stayed in the child, and `App` no longer has
to know that an input exists anywhere.

Nothing changes for the user. The list, the toggle, the delete and the empty message behave
exactly as before, which is a good sign for a refactoring step.

### Common mistake

Lifting everything to the top by reflex. Putting the input text back in `App` would make every
component under it render on each keystroke, and would couple `App` to a detail it has no
business knowing. The opposite mistake is duplicating the task list into two sibling
components, which guarantees the two copies will diverge.

### Exercise

Let the parent decide the placeholder text of the input without touching `AddTaskForm` twice.

Solution.

```jsx
function AddTaskForm({ onAddTask, placeholder = 'Nouvelle tache' }) {
```

and in the input, `placeholder={placeholder}`. In `App.jsx`, render
`<AddTaskForm onAddTask={addTask} placeholder="Que faut-il faire ?" />`.

The default value keeps every existing call site valid. This is the same reasoning as lifting
state: what varies between uses becomes a prop, what is internal to the component stays inside
it. The typed text is internal, the label is a decision of the caller.


## 09 Side effects with useEffect and localStorage

### The problem

Refreshing the page wipes everything. The task list lives in memory and disappears with the
render tree. Saving it means talking to `localStorage`, which is outside React: writing to it
during render would be a side effect in a place that must stay pure.

### The idea

`useEffect` runs code after the render is committed, the right moment to synchronise with
anything outside React. The second argument, the dependency array, decides when it runs again.
Three forms exist: no array means after every render, `[]` means once on mount, and `[value]`
means whenever `value` changes.

Reading a stored value is a one time job, so `[]`. Writing it back must happen after every
change to the data, so `[tasks]`.

### In this project

`src/App.jsx` declares `const STORAGE_KEY = 'tasks'` and a flag:

```js
const [isLoaded, setIsLoaded] = useState(false)
```

The first effect reads the store once:

```js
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

An unreadable value must not break the application, so the parse is wrapped in `try/catch`.

The second effect writes:

```js
useEffect(() => {
  if (!isLoaded) {
    return
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}, [tasks, isLoaded])
```

The early return is what the `isLoaded` flag exists for. On the very first render `tasks` is
still `initialTasks`, so an unguarded write would overwrite the saved data before it has been
read. Every add, toggle or delete produces a new array, so a new reference, so a new write.

### Common mistake

Omitting the dependency array on an effect that also sets state. The effect runs after every
render, the state update causes another render, which runs the effect again, and the loop never
ends. The other frequent error is listing an object or array that is recreated on every render
as a dependency, which has the same effect for a subtler reason.

### Exercise

Add a button that clears the saved tasks and empties the list, with no stale data left behind.

Solution.

```js
function clearTasks() {
  setTasks([])
}
```

No manual call to `localStorage.removeItem` is needed. Setting the state to an empty array
produces a new reference, the write effect runs because `tasks` changed, and it stores `[]`.
Letting the effect stay the single place that writes to the store is what keeps React state
and the browser store from drifting apart.


## 10 Calling a public API

### The problem

On a fresh browser there is nothing in `localStorage`, and three hard coded tasks are a poor
starting point. Real data comes from a server, and a network call is neither instant nor
reliable. The interface has to describe two situations that cannot be ignored: waiting, and
failing.

### The idea

A `fetch` belongs in an effect, not in the render body, because it is a side effect and because
it must not restart on every render. Alongside the data, two extra pieces of state describe the
request itself: whether it is in flight, and whether it failed. The rendering then becomes a
choice between three cases: loading, error, or data.

`fetch` only rejects on network failure. A 404 or a 500 still resolves, so `response.ok` has to
be checked explicitly.

### In this project

`src/App.jsx` declares `API_URL` pointing at
`https://jsonplaceholder.typicode.com/todos?_limit=5` and two new states, `isLoading` and
`error`. The mount effect from step 09 is extended: if `localStorage` holds tasks they are used
and the effect returns early, otherwise the request starts.

```js
fetch(API_URL)
  .then((response) => {
    if (!response.ok) {
      throw new Error('Reponse invalide du serveur')
    }

    return response.json()
  })
  .then((items) => {
    setTasks(items.map((item) => ({ id: item.id, title: item.title, done: item.completed })))
  })
  .catch((fetchError) => {
    setError(fetchError.message)
  })
  .finally(() => {
    setIsLoading(false)
    setIsLoaded(true)
  })
```

The mapping matters as much as the request. The server sends `completed`, the application uses
`done`. Translating once at the boundary stops the server vocabulary from spreading everywhere.

The markup gains `{isLoading && <p className="status">Chargement des taches...</p>}` and
`{error !== null && <p className="status status-error">{error}</p>}`, with the list rendered
only when neither applies. The add form stays visible in every case: even with an unreachable
server, nothing prevents the user from typing their own tasks.

### Common mistake

Making the effect callback itself `async`. An `async` function returns a promise, and React
expects an effect to return either nothing or a cleanup function, so it would try to treat the
promise as cleanup. The fix is either the `.then` chain used here, or an `async` function
declared inside the effect and called immediately.

Forgetting `setIsLoading(false)` in the failure path is the other classic, and it leaves a
spinner turning forever.

### Exercise

Add a retry button that appears with the error message and starts the request again.

Solution.

Extract the request into a named function inside the component, for example `loadTasks()`,
call it from the mount effect and from the button:

```jsx
{error !== null && (
  <>
    <p className="status status-error">{error}</p>
    <button type="button" className="btn" onClick={loadTasks}>Reessayer</button>
  </>
)}
```

`loadTasks` must start with `setError(null)` and `setIsLoading(true)`, otherwise the previous
error stays on screen and the list never comes back even when the second attempt succeeds.


## 11 DOM references with useRef

### The problem

Two needs do not fit the state model. Putting the cursor in the input after an add is a direct
manipulation of a DOM node, and React owns those nodes, so there is no element to query safely.
Counting how many tasks were added during the session is a value that must survive renders but
must not cause one, since nothing on screen depends on it.

### The idea

`useRef` returns a stable object whose `current` property survives every render and never
triggers one when it changes. Attached to a JSX element through the `ref` attribute, React
fills `current` with the real DOM node. Used alone, it is an ordinary mutable box.

The rule of thumb is simple: if changing the value should update the screen, it is state; if
not, it is a ref.

### In this project

`src/AddTaskForm.jsx` declares both kinds:

```js
const inputRef = useRef(null)
const addedCountRef = useRef(0)
```

`inputRef` is wired to the field with `ref={inputRef}` on the `<input>`. An effect with an
empty dependency array focuses it on mount:

```js
useEffect(() => {
  inputRef.current.focus()
}, [])
```

The focus call belongs in an effect rather than in the component body, because at the time the
body runs the DOM node does not exist yet. `handleSubmit` ends with a second
`inputRef.current.focus()`, so a user adding several tasks in a row never has to click back
into the field.

The counter demonstrates the other side:

```js
addedCountRef.current += 1
console.log('Taches ajoutees depuis l ouverture', addedCountRef.current)
```

The number rises in the console and nothing on screen moves because of it, which is the point
of the demonstration. No other file changes at this step.

### Common mistake

Trying to display a ref value in the markup. Writing `<p>{addedCountRef.current}</p>` compiles
and shows the initial value, then stays frozen, because updating a ref does not schedule a
render. The value on screen only refreshes by accident, when something else triggers a render.

Reading `ref.current` during the first render is the other trap: it is still `null` at that
point, since React only attaches the node after the render is committed.

### Exercise

Clear the input and refocus it when the user presses Escape while the field is focused.

Solution.

```jsx
<input
  type="text"
  ref={inputRef}
  value={title}
  onChange={(event) => setTitle(event.target.value)}
  onKeyDown={(event) => {
    if (event.key === 'Escape') {
      setTitle('')
      inputRef.current.focus()
    }
  }}
  placeholder="Nouvelle tache"
/>
```

The text is state, so clearing it goes through `setTitle`. The focus is a DOM operation, so it
goes through the ref. The two concerns sit side by side in the same handler without competing,
which is exactly the separation this step is about.


## 12 Splitting into reusable components

### The problem

`App` has grown into a single file holding the state, the effects, the business rules, the
list markup, the counter and every button. Two problems follow. Nothing in it can be reused
elsewhere, and reading it requires holding all of it in mind at once.

### The idea

The common split is between components that know and components that show. A container holds
state and rules, presentation components receive props and render them. A presentation
component with no state is trivial to read, to reuse and to test.

The `children` prop is what makes a component truly generic. It contains everything written
between the opening and closing tags, which lets a button component know nothing about its own
label.

### In this project

l'etape 12 creates `src/components/` and moves `TaskItem.jsx` and `AddTaskForm.jsx` into
it, with imports updated. The two files disappear from the root of `src`.

`src/components/TaskList.jsx` receives `tasks`, `onToggle` and `onDelete`, owns the
`<ul className="task-list">`, the `map` with its `key`, and returns the empty message early
when `tasks.length === 0`. It forwards the two callbacks without ever calling them.

`src/components/TaskStats.jsx` receives `tasks` and computes `total`, `doneCount` and
`remaining` on each render. Storing those numbers in state would create a risk of drift with
the list for no benefit.

`src/components/Button.jsx` is the generic one:

```jsx
function Button({ children, onClick, variant = 'default', type = 'button', disabled = false }) {
  return (
    <button type={type} className={'btn btn-' + variant} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}
```

The default `type` is `button` and not `submit` on purpose: in HTML a button inside a form
submits by default, which would cause accidental submissions. `TaskItem` uses `<Button>` for
Basculer and `<Button variant="danger">` for Supprimer, and `AddTaskForm` uses
`<Button type="submit" disabled={...}>`.

`src/App.jsx` keeps only the state, the effects, `addTask`, `toggleTask`, `deleteTask`, the
loading and error branches, and the assembly of `AddTaskForm`, `TaskStats` and `TaskList`. It
no longer contains a single `ul` or `button` tag. Nothing changes for the user.

### Common mistake

Splitting too early or too finely. A component extracted before a second use case exists tends
to grow the wrong props. `Button` is a good illustration of the opposite approach: `type` and
`disabled` were added at the moment `AddTaskForm` actually needed them, not before.

The other mistake is having a presentation component reach for the data itself, which
immediately ties it to one application and cancels the benefit of the split.

### Exercise

Add a `size` prop to `Button` so a caller can render a compact variant, without breaking any
existing call site.

Solution.

```jsx
function Button({ children, onClick, variant = 'default', size = 'medium', type = 'button', disabled = false }) {
  return (
    <button
      type={type}
      className={'btn btn-' + variant + ' btn-' + size}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}
```

The default keeps the existing calls valid, and only `.btn-small` needs a new CSS rule. Every
generic component evolves this way, by small additions driven by real needs.


## 13 Routes and navigation with React Router

### The problem

Everything happens on a single screen. A real application has several sections, each with its
own address, so a user can bookmark a page, share a link or use the back button. Plain anchor
tags would work but reload the whole page and lose the application state.

### The idea

React Router maps URLs to components. A router component provides the current location to the
whole tree, `Routes` picks the first matching `Route`, and `Link` or `NavLink` change the URL
without a page reload. `NavLink` additionally knows whether its target is the active route.

The layout that surrounds the pages, header and navigation, is rendered outside `Routes` and
therefore stays on screen while the content changes.

### In this project

`react-router-dom` in `^6.26.0` is added to `package.json`, so `npm install` has
to be run again after checking out this branch.

`src/main.jsx` wraps the application:

```jsx
<React.StrictMode>
  <BrowserRouter>
    <App />
  </BrowserRouter>
</React.StrictMode>
```

`src/pages/` is created with four files. `HomePage.jsx` keeps the greeting, the owner line and
the formatted date. `AboutPage.jsx` is static text about the project. `NotFoundPage.jsx`
displays a 404 and a `Link` back home. `TasksPage.jsx` receives everything that used to be in
`App`: the four states, both effects, `addTask`, `toggleTask`, `deleteTask` and the rendering
of `AddTaskForm`, `TaskStats` and `TaskList`.

`src/App.jsx` becomes the shell. A helper outside the component computes the class:

```js
function navLinkClassName({ isActive }) {
  return isActive ? 'nav-link nav-link-active' : 'nav-link'
}
```

The header holds three `NavLink` elements, and `<main>` holds the four routes: `/`, `/tasks`,
`/about` and `*`. The catch all route matters: without it a wrong address renders an entirely
blank page, which looks like a crash.

The comment at the top of `TasksPage.jsx` flags a real side effect of routing. Leaving the
page unmounts the component, so its state restarts from `localStorage` on the way back. It is
acceptable here, and it is exactly the problem the context step will solve.

### Common mistake

Forgetting `end` on the root `NavLink`. Without it, `/` is considered active on every URL,
since every path starts with a slash, and the Accueil link stays highlighted everywhere.

Using a plain `<a href="/tasks">` instead of `Link` is the other one. It works, but it reloads
the document, discards the React tree and restarts the application from scratch.

### Exercise

Add a `/stats` route showing the number of tasks, and a matching entry in the navigation.

Solution.

Create `src/pages/StatsPage.jsx` rendering a `TaskStats` fed by its own data source, then
register it in `App.jsx`:

```jsx
<Route path="/stats" element={<StatsPage />} />
```

and add `<NavLink to="/stats" className={navLinkClassName}>Statistiques</NavLink>` next to the
others. Place the route before `path="*"` so the catch all does not shadow it. Writing this
page immediately exposes the limitation described above: the task list currently belongs to
`TasksPage`, so the new page has no way to read it.


## 14 URL parameters and programmatic navigation

### The problem

Four fixed routes are not enough. A detail page exists once per task, and nobody is going to
declare a route per identifier. The address has to carry the identifier itself. And once the
user acts on that page, the application needs to send them back without waiting for a click on
a link.

### The idea

A route path can contain a dynamic segment, written `:id`. `useParams` reads those segments in
the target component. What comes out of the URL is always a string, whatever the data type
behind it.

`useNavigate` returns a function that changes the URL from code, which is what `Link` does on
click. It takes either a path or a number, `navigate(-1)` meaning one step back in history.

### In this project

`src/pages/TaskDetailPage.jsx` reads the parameter and finds the task:

```js
const { id } = useParams()
const navigate = useNavigate()

const task = tasks.find((item) => String(item.id) === id)
```

The `String()` conversion is the reason the comparison works: `item.id` is a number, `id` from
the URL is a string. When no task matches, the page returns early with a message and a `Link`
to `/tasks`. Otherwise it shows the title, the status badge, a Basculer button calling
`onToggle(task.id)` and a Retour button calling `navigate('/tasks')`.

For the detail page to have data, the state moves from `TasksPage` up to `src/App.jsx`, which
now owns `tasks`, both effects and the three action functions. It passes them down explicitly:

```jsx
<Route path="/tasks" element={<TasksPage tasks={tasks} isLoading={isLoading} error={error}
  onAddTask={addTask} onToggle={toggleTask} onDelete={deleteTask} />} />
<Route path="/tasks/:id" element={<TaskDetailPage tasks={tasks} onToggle={toggleTask} />} />
```

The comment in the file names what is happening: these props cross `App`, then the page, then
`TaskList`, before reaching the component that actually uses them. That is prop drilling, and
it is precisely what the next step removes.

`src/components/TaskItem.jsx` gains `<Link to={'/tasks/' + id} className="task-link">Details</Link>`.
`src/index.css` gains `.task-link` and `.task-detail`. The demonstration click of steps 05 and
06 gives way to that link: the `li` no longer listens, `.task-item` loses its `cursor: pointer`,
and `handleDeleteClick` drops its `event` parameter along with its `stopPropagation`, since no
handler above it is left to stop.

### Common mistake

Comparing the URL parameter directly with a numeric identifier. `task.id === id` is always
false when `id` is `"3"` and `task.id` is `3`, and the page shows the not found message for
every task. Convert one side explicitly, either with `String()` or with `Number()`.

The second one is putting the wildcard route before the parameterised one. Order matters less
in Router 6 than in Router 5, but declaring the specific routes first stays the safe habit.

### Exercise

Make the Retour button go back to the previous page in history instead of always to `/tasks`,
and explain when that is a bad idea.

Solution.

```jsx
<button type="button" className="btn btn-default" onClick={() => navigate(-1)}>
  Retour
</button>
```

`navigate(-1)` replays the browser history. It feels natural when the user arrived by clicking
Details in the list. It breaks when they arrived from a bookmark or a shared link, since the
previous entry belongs to another site or does not exist. That is why the delivered code uses
an explicit destination.


## 15 Shared context with useContext

### The problem

After step 14, `App` holds the task state and hands it to the routes, which hand it to the
pages, which hand it to `TaskList`, which hands it to `TaskItem`. Most of these components do
not use the values at all, they only carry them. Adding one field to the state means editing
four files that do not care about it.

### The idea

A context is a value published at one point in the tree and readable at any depth below,
without passing through the components in between. `createContext` creates the channel, a
provider component supplies the value, and `useContext` reads it.

The price is coupling: a component that reads a context can no longer be rendered outside its
provider. That is why context suits application wide concerns, such as the current user, a
theme or, here, the task list, rather than every prop that happens to travel two levels.

### In this project

`src/context/TasksContext.jsx` is created and becomes the owner of everything
that used to live in `App`: the four states, the mount effect that reads `localStorage` then
falls back to the API, the write effect, and `addTask`, `toggleTask`, `deleteTask`.

```js
export const TasksContext = createContext(null)
```

The default value `null` is a deliberate choice. A component reading the context outside the
provider gets `null`, and the failure is immediate rather than silent.

The provider exposes a precise shape:

```jsx
<TasksContext.Provider value={{ tasks, isLoading, error, addTask, toggleTask, deleteTask }}>
  {children}
</TasksContext.Provider>
```

`isLoaded` is deliberately not exposed. It is an internal detail of the persistence logic and
no page needs to know about it.

`src/main.jsx` nests the providers: `BrowserRouter` outside, `TasksProvider` inside, because
the task provider might one day need the URL while the router never needs the tasks.

`src/App.jsx` drops all state and all route props, so the elements go back to `<TasksPage />`
and `<TaskDetailPage />`. `TasksPage.jsx` and `TaskDetailPage.jsx` read what they need with
`useContext(TasksContext)`. `TaskList`, `TaskItem`, `TaskStats`, `AddTaskForm` and `Button`
stay presentation components fed by props from the pages, which keeps them reusable.

### Common mistake

Putting everything into a single context because it is convenient. Every consumer re-renders
whenever any part of the value changes, so an unrelated field added to the same context makes
half the tree render for nothing.

Forgetting the provider is the other one, and it is why the `null` default matters: the error
appears at the destructuring line rather than as a mysterious `undefined` further away.

### Exercise

Add a `taskCount` field to the context value and display it in the navigation bar.

Solution.

In the provider, add `tasks.length` to the exposed object:

```jsx
value={{ tasks, taskCount: tasks.length, isLoading, error, addTask, toggleTask, deleteTask }}
```

then in `App.jsx`, read it with `const { taskCount } = useContext(TasksContext)` and render
`<span className="nav-count">{taskCount}</span>` next to the Taches link. `App` is inside the
provider, since `main.jsx` wraps it, so the read is legal. This is the concrete gain of the
step: the header gets the number without a single new prop anywhere.


## 16 Structured state with useReducer

### The problem

Three of the provider's four state variables describe the same thing: loading started,
loading succeeded, loading failed. Each transition means calling two or three setters in the
right order, and nothing in the code says which combinations are legal. An error with a
spinner still turning is one forgotten call away.

### The idea

`useReducer` replaces scattered setters with one function that receives the current state and
an action, and returns the next state. The component no longer describes how the state changes,
it dispatches an action describing what happened.

The reducer must be pure: same arguments, same result, no side effects. No `fetch`, no
`localStorage`, no randomness. That purity is what makes the transitions readable and
replayable, and it is what allows testing the whole state logic without rendering anything.

### In this project

`src/context/tasksReducer.js` is created:

```js
export const initialTasksState = { tasks: [], isLoading: false, error: null }
```

`tasksReducer(state, action)` handles six cases. `load/start` sets `isLoading` true and clears
the error, `load/success` stores `action.payload` in `tasks` and stops the loading,
`load/error` stores the message and stops the loading. `task/add` appends
`{ id: Date.now(), title: action.payload, done: false }`, `task/toggle` flips `done` for the
matching id, `task/delete` filters it out. The `default` case returns the state unchanged
rather than throwing, because an unknown action must not break the user interface.

The file notes an honest compromise: `Date.now()` is not strictly pure. In a production
application the identifier would be created by the caller and passed in `action.payload`.

`src/context/TasksContext.jsx` replaces three of the four `useState` calls:

```js
const [state, dispatch] = useReducer(tasksReducer, initialTasksState)
const [isLoaded, setIsLoaded] = useState(false)
```

`isLoaded` stays a `useState` on purpose. It describes the persistence lifecycle, not the data
being displayed, and folding it into the reducer would blur the reducer's role.

The effects now dispatch: `{ type: 'load/start' }` before the request, `load/success` with the
mapped items, `load/error` with the message. The three action functions become one line each.
The context value keeps exactly the same shape as at step 15, so no page and no presentation
component needs a change.

### Common mistake

Mutating the state inside the reducer. Writing `state.tasks.push(...)` and returning `state`
returns the same reference, so React sees no change and nothing renders. Every case here
returns `{ ...state, ... }` with new arrays produced by `map`, `filter` or spread.

Putting a `fetch` inside the reducer is the other temptation. The reducer would then produce a
different result for the same input, and would run twice under StrictMode.

### Exercise

Add an action that clears every finished task, and expose it through the context.

Solution.

In the reducer:

```js
case 'task/clearDone':
  return { ...state, tasks: state.tasks.filter((task) => !task.done) }
```

In the provider, `function clearDone() { dispatch({ type: 'task/clearDone' }) }`, added to the
value object. No payload is needed, because the action carries no information beyond its own
name. The whole rule lives in the reducer, so it can be tested by calling
`tasksReducer(someState, { type: 'task/clearDone' })` with no React involved.


## 17 Memoization with useMemo and useCallback

### The problem

Adding a status filter and a search field means recomputing a filtered list on every render,
including renders triggered by something unrelated. At the same time, every render of the
provider creates brand new `addTask`, `toggleTask` and `deleteTask` functions and a brand new
context object, so every consumer re-renders even when the data is identical.

### The idea

`useMemo` caches the result of a computation and recomputes it only when its dependencies
change. `useCallback` does the same for a function reference. `React.memo` wraps a component so
it skips rendering when its props are unchanged by reference. The three work together, since
`React.memo` on a row is useless if the callbacks passed to it are recreated every time.

### In this project

`src/pages/TasksPage.jsx` adds two local states, `filter` and `search`, driven by
three buttons and a controlled input inside a `<div className="filters">`.

```js
const visibleTasks = useMemo(() => {
  const needle = search.trim().toLowerCase()

  return tasks.filter((task) => {
    if (filter === 'todo' && task.done) return false
    if (filter === 'done' && !task.done) return false
    return task.title.toLowerCase().includes(needle)
  })
}, [tasks, filter, search])
```

A second memo builds the stats object, `{ total, done }`, with `[tasks]` as its dependency, and
`TaskStats` stops computing anything and simply derives `remaining` from what it receives.

`src/context/TasksContext.jsx` wraps the three actions in `useCallback` with empty dependency
arrays, which is possible because `dispatch` is guaranteed stable by React. The value object is
memoised too:

```js
const value = useMemo(
  () => ({ tasks: state.tasks, isLoading: state.isLoading, error: state.error, addTask, toggleTask, deleteTask }),
  [state, addTask, toggleTask, deleteTask],
)
```

Without it, the provider would hand a new object to every consumer on each render.

`src/components/TaskItem.jsx` is exported as `React.memo(TaskItem)`, which makes the stable
callbacks pay off. `src/index.css` gains `.filters`, `.filters input` and `.filter-active`.

### Common mistake

Memoizing everything by reflex. Each `useMemo` adds a dependency array to keep correct and
keeps a value alive in memory. On a list of three items the comparison costs more than the
computation it avoids, and the code says so: the memos are here because the list will grow.

The opposite mistake is `React.memo` on a component receiving an inline arrow function or a
freshly built object as a prop: the reference differs every render, so the comparison always
fails and the wrapper only adds overhead.

### Exercise

Add a sort order, most recent first or alphabetical, without recomputing the sort on every
keystroke in the search field.

Solution.

Extend the existing memo rather than adding a second one:

```js
const visibleTasks = useMemo(() => {
  const needle = search.trim().toLowerCase()
  const filtered = tasks.filter(/* same predicate */)

  return sort === 'alpha'
    ? [...filtered].sort((a, b) => a.title.localeCompare(b.title))
    : filtered
}, [tasks, filter, search, sort])
```

The copy before `sort` is essential, since `sort` mutates the array in place. The memo still
recomputes when the search text changes, which is unavoidable since the result depends on it,
but it no longer recomputes when an unrelated render occurs.


## 18 Custom hooks

### The problem

Every page that needs tasks repeats the same two lines: import the context and call
`useContext`, hoping the provider is somewhere above. Nothing checks that hope, and the day the
data source changes every page has to be edited.

### The idea

A custom hook is an ordinary function that calls other hooks. The only requirement is a name
starting with `use`, which lets tooling check the rules of hooks inside it. Two uses appear
here: wrapping a context access to add a guard, and encapsulating an effect and its cleanup.

### In this project

`src/hooks/useTasks.js` reads the context and refuses to return null.

```js
export function useTasks() {
  const context = useContext(TasksContext)
  if (context === null) {
    throw new Error('useTasks doit etre utilise a l interieur de TasksProvider')
  }
  return context
}
```

Without that guard, a missing provider would surface much later as a cryptic message about
destructuring a property of null. `src/hooks/useDocumentTitle.js` is the second:

```js
export function useDocumentTitle(title) {
  useEffect(() => {
    const previousTitle = document.title
    document.title = title
    return () => {
      document.title = previousTitle
    }
  }, [title])
}
```

React runs the returned function before the next effect and on unmount, so leaving a page
restores the title it found. `TasksPage.jsx` and `TaskDetailPage.jsx` swap `useContext` for
`useTasks()`, and all five pages call `useDocumentTitle`, the detail page passing the task title
or `'Tache introuvable'`. That call sits before the early return, since a hook never sits behind
a condition. `NotFoundPage` needs it as much as the others: without it the tab would keep the
title of the page left behind, and a mistyped address would show no sign of being wrong.

The finished application runs with `npm run dev`, builds with `npm run build`, persists tasks in
`localStorage`, seeds itself from the API on first launch, and declares five routes.

### Common mistake

Calling a custom hook outside a component, in an event handler for instance. A hook is only
valid at the top level of a component or of another hook, and `use` is a naming convention, not
a mechanism, so the call compiles and fails at runtime.

### Exercise

Write a `useLocalStorage(key, initialValue)` hook returning a state pair that persists itself.

Solution.

```js
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = window.localStorage.getItem(key)
    try {
      return stored === null ? initialValue : JSON.parse(stored)
    } catch (error) {
      return initialValue
    }
  })

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue]
}
```

The lazy initialiser reads the store once before the first render, removing the need for the
`isLoaded` flag used since step 09, and the signature mirrors `useState` exactly.
