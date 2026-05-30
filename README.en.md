# 01 React fundamentals

Build a task manager with React 18 and Vite, one step at a time, so that each fundamental
of the library is introduced at the moment it becomes necessary.

## Prerequisites

Node.js 18 or later and npm. A text editor and a recent browser are enough for the rest.
On the language side, you should be comfortable with modern JavaScript: arrow functions,
destructuring, spread, `map` and `filter`, promises. No prior React knowledge is assumed,
no project generator is used, and every file is written by hand.

## Install and run

```
npm install
npm run dev
```

The development server prints a local URL, usually `http://localhost:5173`.
`npm run build` produces the production output in `dist`, and `npm run preview` serves that
build for a final check.

Dependencies change during the course: React Router is added at step 13. After switching
branches, run `npm install` again if `package.json` has changed. `package-lock.json` is
committed from the first step and refreshed at step 13, so every machine installs the same
versions.

## Following the course through the branches

Each step is a branch. The code on branch `step-NN-slug` is the state of the project once
that step is finished, including the comments that explain the choices made.

```
git checkout step-01-initialisation-vite
git checkout step-02-jsx-et-expressions
```

Branch names stay in French because they are the actual branch names in the repository, and the
comments inside the code are in French as well.

The recommended rhythm is to read the matching section of [CONCEPTS.en.md](CONCEPTS.en.md),
switch to the branch, read the delivered code, then do the exercise at the end of the section
before moving on. Comparing two consecutive branches with
`git diff step-05-evenements step-06-usestate` shows exactly what the step added.

The full ordered list of branches is in [AVANCEMENT.en.md](AVANCEMENT.en.md).

## Related documents

[AVANCEMENT.en.md](AVANCEMENT.en.md) tracks progress as a checklist.
[CONCEPTS.en.md](CONCEPTS.en.md) explains the concept behind each step, the trap that comes
with it, and a solved exercise.
[README.md](README.md) is the French version of this document.
