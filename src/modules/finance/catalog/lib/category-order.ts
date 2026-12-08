/** Puts the freshly moved ids first and keeps the rest of the local order. */
export function mergeMovedIds(
  previous: readonly string[],
  nextMoved: readonly string[],
  moving: ReadonlySet<string>
): string[] {
  const rest = previous.filter(
    (id) => !moving.has(id) && !nextMoved.includes(id)
  )
  return [...nextMoved, ...rest]
}
