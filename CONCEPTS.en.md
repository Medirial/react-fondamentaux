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
