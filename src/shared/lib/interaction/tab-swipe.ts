const TAB_SWIPE_THRESHOLD_PX = 56

/** Marca la raíz de unas pestañas cuyo swipe horizontal tiene prioridad. */
export const TAB_SWIPE_ATTRIBUTE = "data-tab-swipe"
export const TAB_SWIPE_SELECTOR = `[${TAB_SWIPE_ATTRIBUTE}]`

type TabSwipeMovement = {
  deltaX: number
  deltaY: number
}

export function getTabSwipeDirection({
  deltaX,
  deltaY,
}: TabSwipeMovement): -1 | 1 | null {
  if (
    Math.abs(deltaX) < TAB_SWIPE_THRESHOLD_PX ||
    Math.abs(deltaX) < Math.abs(deltaY)
  ) {
    return null
  }
  return deltaX < 0 ? 1 : -1
}
