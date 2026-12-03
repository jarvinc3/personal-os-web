export const PULL_CLOSE_DISTANCE = 72
export const PULL_HINT_DISTANCE = 8

/**
 * El tirón solo existe al final de una lista que de verdad se desplaza. En un
 * chat corto no hay nada que tirar, así que no se ofrece y no se cierra por
 * accidente.
 */
export function shouldOfferPullToClose(scrollable: {
  start: boolean
  end: boolean
}): boolean {
  return scrollable.start && !scrollable.end
}

export function shouldCloseOnPullRelease(distance: number): boolean {
  return distance >= PULL_CLOSE_DISTANCE
}

export function pullHintText(distance: number): string | null {
  if (distance < PULL_HINT_DISTANCE) {
    return null
  }
  return shouldCloseOnPullRelease(distance)
    ? "Suelta para cerrar"
    : "Tira para cerrar"
}
