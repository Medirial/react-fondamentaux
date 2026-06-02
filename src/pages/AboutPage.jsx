// Page entierement statique: ni etat, ni props, ni effet. On en fait quand meme un
// composant parce que le routeur ne sait afficher que cela, pas du HTML fige.
function AboutPage() {
  return (
    // Le h1 de l'application reste dans App, chaque page commence donc a h2. La
    // hierarchie des titres se lit sur la page rendue, pas fichier par fichier.
    <section>
      <h2>A propos</h2>
      <p>
        Ce projet est construit etape par etape, sans generateur de code, pour rendre
        visible chaque brique de React: JSX, props, etat, effets, routage.
      </p>
      <p>
        Les taches sont enregistrees dans le navigateur et initialisees depuis une API
        publique au premier lancement.
      </p>
    </section>
  )
}

export default AboutPage
