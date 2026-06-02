function TaskStats({ tasks }) {
  // Ces trois valeurs sont recalculees a chaque rendu, et c'est tres bien ainsi.
  // Les stocker dans un etat creerait un risque de desynchronisation avec la liste.
  const total = tasks.length
  const doneCount = tasks.filter((task) => task.done).length
  const remaining = total - doneCount

  return (
    <p className="task-count">
      {total} taches, {doneCount} terminees, {remaining} restantes
    </p>
  )
}

export default TaskStats
