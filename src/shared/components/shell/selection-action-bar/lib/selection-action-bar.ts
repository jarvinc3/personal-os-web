/** Cuántos elementos hay en la selección, como se anuncia y se lee. */
export function selectionCountLabel(count: number): string {
  if (count <= 0) {
    return "Sin selección"
  }
  return count === 1 ? "1 seleccionado" : `${count} seleccionados`
}
