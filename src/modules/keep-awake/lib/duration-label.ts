/** Rótulo corto de una duración en minutos: «45 min», «2 h», «2 h 15 min». */
export function durationMinutesLabel(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const leftover = minutes % 60
  if (hours === 0) {
    return `${leftover} min`
  }
  if (leftover === 0) {
    return `${hours} h`
  }
  return `${hours} h ${leftover} min`
}
