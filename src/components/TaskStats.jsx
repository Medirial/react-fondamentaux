// Le composant ne calcule plus rien: il recoit un objet stats deja memoise par la
// page. Il redevient purement descriptif, ce qui le rend trivial a tester.
function TaskStats({ stats }) {
  const remaining = stats.total - stats.done

  return (
    <p className="task-count">
      {stats.total} taches, {stats.done} terminees, {remaining} restantes
    </p>
  )
}

export default TaskStats
