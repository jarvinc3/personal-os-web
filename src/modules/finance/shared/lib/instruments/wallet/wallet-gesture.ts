export const WALLET_CYCLE_MIN_OFFSET_PX = 70

/** Movement under this many pixels is still a tap on the front card. */
export const WALLET_TAP_SLOP_PX = 8

/** Tope del arrastre de la card mientras acompaña al puntero. */
export const WALLET_DRAG_LIMIT_PX = 180

/** Viaje vertical permitido contra el horizontal para que el gesto sea arrastre. */
export const WALLET_DRAG_MAX_VERTICAL_RATIO = 0.6

/** Swipe left advances the stack; swipe right goes back. */
export type WalletGestureKind = "press" | "next" | "previous"

export type WalletDragAxisDecision = "pending" | "drag" | "reject"

/**
 * El gesto solo se vuelve arrastre cuando sale del umbral en horizontal y no se
 * inclina hacia el scroll vertical; hasta entonces queda pendiente o se rechaza.
 */
export function resolveWalletDragAxis(
  offsetX: number,
  offsetY: number
): WalletDragAxisDecision {
  const horizontalTravel = Math.abs(offsetX)
  const verticalTravel = Math.abs(offsetY)
  if (horizontalTravel <= WALLET_TAP_SLOP_PX) {
    return verticalTravel > WALLET_TAP_SLOP_PX ? "reject" : "pending"
  }
  if (verticalTravel > horizontalTravel * WALLET_DRAG_MAX_VERTICAL_RATIO) {
    return "reject"
  }
  return "drag"
}

/** El arrastre acompaña al puntero sin salirse de los topes de la card. */
export function clampWalletDragOffset(offsetX: number): number {
  return Math.max(
    -WALLET_DRAG_LIMIT_PX,
    Math.min(WALLET_DRAG_LIMIT_PX, offsetX)
  )
}

export function classifyWalletGesture(offsetX: number): WalletGestureKind {
  if (offsetX <= -WALLET_CYCLE_MIN_OFFSET_PX) {
    return "next"
  }
  if (offsetX >= WALLET_CYCLE_MIN_OFFSET_PX) {
    return "previous"
  }
  return "press"
}

/** Steps the stack by the direction of the gesture; a press does not move it. */
export function walletGestureDelta(kind: WalletGestureKind): number {
  if (kind === "next") {
    return 1
  }
  if (kind === "previous") {
    return -1
  }
  return 0
}

/**
 * A drag past the tap slop stays a drag: the click the browser fires when the
 * pointer lifts must be dropped, and the tap after it opens the card again.
 */
export function isWalletDragOnly(offsetX: number): boolean {
  return Math.abs(offsetX) > WALLET_TAP_SLOP_PX
}
