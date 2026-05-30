# 01 React fondamentaux

Construire un gestionnaire de taches en React 18 et Vite, etape par etape, pour installer
les fondamentaux de la bibliotheque dans l'ordre ou ils deviennent necessaires.

## Prerequis

Node.js 18 ou superieur et npm. Un editeur de texte et un navigateur recent suffisent pour
le reste. Cote langage, il faut etre a l'aise avec JavaScript moderne: fonctions flechees,
destructuration, spread, `map` et `filter`, promesses. Aucune connaissance prealable de React
n'est supposee, aucun generateur de projet n'est utilise, tous les fichiers sont ecrits a la main.

## Installation et lancement

```
npm install
npm run dev
```

Le serveur de developpement affiche une URL locale, generalement `http://localhost:5173`.
`npm run build` produit la version de production dans `dist`, et `npm run preview` sert cette
version pour verification.

Les dependances changent au cours du parcours: React Router est ajoute a l'etape 13. Apres
chaque changement de branche, relancez `npm install` si `package.json` a ete modifie.
`package-lock.json` est versionne des la premiere etape et mis a jour a l'etape 13, ce qui
garantit les memes versions installees d'une machine a l'autre.

## Suivre le cours par les branches

Chaque etape correspond a une branche. Le code de la branche `step-NN-slug` contient l'etat
du projet une fois l'etape terminee, avec les commentaires qui expliquent les choix faits.

```
git checkout step-01-initialisation-vite
git checkout step-02-jsx-et-expressions
```

La progression recommandee consiste a lire la section correspondante de [CONCEPTS.md](CONCEPTS.md),
a basculer sur la branche, a lire le code livre, puis a faire l'exercice de fin de section avant
de passer a la suite. Comparer deux branches consecutives avec `git diff step-05-evenements step-06-usestate`
met en evidence ce que l'etape a reellement apporte.

La liste complete des branches, dans l'ordre, se trouve dans [AVANCEMENT.md](AVANCEMENT.md).

## Documents lies

[AVANCEMENT.md](AVANCEMENT.md) donne la progression sous forme de cases a cocher.
[CONCEPTS.md](CONCEPTS.md) explique le concept de chaque etape, le piege associe et un exercice corrige.
[README.en.md](README.en.md) est la version anglaise de ce document.
