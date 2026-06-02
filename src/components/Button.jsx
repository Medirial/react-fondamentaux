// La prop children contient tout ce qui est ecrit entre la balise ouvrante et la
// balise fermante du composant. C'est ce qui permet a un bouton generique de ne
// rien savoir de son libelle.
function Button({ children, onClick, variant = 'default', type = 'button', disabled = false }) {
  // type par defaut a 'button' et non 'submit': en HTML un bouton place dans un
  // formulaire soumet par defaut, ce qui provoquerait des envois involontaires.
  return (
    <button
      type={type}
      className={'btn btn-' + variant}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

export default Button
