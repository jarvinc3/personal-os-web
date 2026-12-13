/** Ancho de cada acción rápida que se revela al deslizar. */
export const SWIPE_ROW_ACTION_WIDTH_PX = 96

/** Viaje que decide si el gesto es horizontal o pertenece al scroll de la página. */
export const SWIPE_ROW_DECISION_PX = 10

/** Viaje vertical permitido contra el horizontal: unos 30° desde la horizontal. */
export const SWIPE_ROW_MAX_VERTICAL_RATIO = 0.58

/** Fracción del ancho de las acciones que hay que pasar para que la fila quede abierta. */
export const SWIPE_ROW_OPEN_RATIO = 0.4

/** Un gesto rápido hacia la izquierda abre la fila aunque no llegue al umbral. */
export const SWIPE_ROW_FLING_VELOCITY_PX_PER_MS = 0.5

export type SwipeRowDecision = "pending" | "swipe" | "reject"

/** El ancho que ocupan las acciones reveladas, una por acción. */
export function swipeRowActionsWidth(actionCount: number): number {
  if (actionCount < 1 || actionCount > 2) {
    throw new Error(
      `Una fila deslizable muestra una o dos acciones, no ${actionCount}.`
    )
  }
  return actionCount * SWIPE_ROW_ACTION_WIDTH_PX
}

/**
 * El gesto se decide cuando el dedo sale del umbral: horizontal y hacia la
 * izquierda es un deslizamiento; todo lo demás se deja al scroll de la página.
 */
export function resolveSwipeRowDecision(
  offsetX: number,
  offsetY: number
): SwipeRowDecision {
  const horizontalTravel = Math.abs(offsetX)
  if (horizontalTravel < SWIPE_ROW_DECISION_PX) {
    const verticalTravel = Math.abs(offsetY)
    return verticalTravel < SWIPE_ROW_DECISION_PX ? "pending" : "reject"
  }
  if (offsetX >= 0) {
    return "reject"
  }
  if (Math.abs(offsetY) > horizontalTravel * SWIPE_ROW_MAX_VERTICAL_RATIO) {
    return "reject"
  }
  return "swipe"
}

/** Hasta dónde se puede llevar la fila: solo hacia la izquierda y sin pasar de las acciones. */
export function clampSwipeRowOffset(
  offsetX: number,
  actionCount: number
): number {
  const width = swipeRowActionsWidth(actionCount)
  return Math.min(0, Math.max(offsetX, -width))
}

/**
 * Si al soltar la fila queda abierta. Un tirón rápido hacia la izquierda la
 * abre aunque no llegue al umbral; uno hacia la derecha la cierra.
 */
export function shouldOpenSwipeRow({
  offsetX,
  velocityX,
  actionCount,
}: {
  offsetX: number
  velocityX: number
  actionCount: number
}): boolean {
  if (velocityX <= -SWIPE_ROW_FLING_VELOCITY_PX_PER_MS) {
    return true
  }
  if (velocityX >= SWIPE_ROW_FLING_VELOCITY_PX_PER_MS) {
    return false
  }
  const width = swipeRowActionsWidth(actionCount)
  return (
    Math.abs(clampSwipeRowOffset(offsetX, actionCount)) >=
    width * SWIPE_ROW_OPEN_RATIO
  )
}
