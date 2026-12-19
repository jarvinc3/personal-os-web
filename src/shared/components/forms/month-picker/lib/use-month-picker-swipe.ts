import {
  useRef,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react"

const SWIPE_THRESHOLD = 48
const SWIPE_SLOP = 8

type SwipeState = {
  id: number
  startX: number
  startY: number
  offsetX: number
  axis: "x" | "y" | null
}

export type MonthPickerSwipeHandlers = {
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void
  onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void
  onPointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void
  onClickCapture: (event: ReactMouseEvent<HTMLDivElement>) => void
}

export type MonthPickerSwipeController = {
  bodyRef: RefObject<HTMLDivElement | null>
  swipeProps: MonthPickerSwipeHandlers
}

type UseMonthPickerSwipeInput = {
  canSwipe: (direction: -1 | 1) => boolean
  onSwipe: (direction: -1 | 1) => void
}

/** Swipe horizontal sobre las casillas: mueve el cuerpo y cambia de periodo. */
export function useMonthPickerSwipe({
  canSwipe,
  onSwipe,
}: UseMonthPickerSwipeInput): MonthPickerSwipeController {
  const bodyRef = useRef<HTMLDivElement>(null)
  const swipeRef = useRef<SwipeState | null>(null)
  const suppressClickUntil = useRef(0)

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return
    }
    swipeRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: 0,
      axis: null,
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const swipe = swipeRef.current
    if (!swipe || swipe.id !== event.pointerId) {
      return
    }

    const dx = event.clientX - swipe.startX
    const dy = event.clientY - swipe.startY
    if (swipe.axis === null) {
      if (Math.abs(dx) < SWIPE_SLOP && Math.abs(dy) < SWIPE_SLOP) {
        return
      }
      swipe.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y"
    }
    if (swipe.axis !== "x") {
      return
    }

    swipe.offsetX = dx
    const element = bodyRef.current
    if (!element) {
      return
    }
    const direction: -1 | 1 = dx < 0 ? 1 : -1
    const factor = canSwipe(direction) ? 0.6 : 0.2
    element.style.transition = "none"
    element.style.transform = `translateX(${dx * factor}px)`
  }

  function endSwipe(event: ReactPointerEvent<HTMLDivElement>) {
    const swipe = swipeRef.current
    swipeRef.current = null
    if (!swipe || swipe.id !== event.pointerId || swipe.axis !== "x") {
      return
    }

    // Evita que el click que sigue al swipe active una casilla.
    suppressClickUntil.current = performance.now() + 350

    const element = bodyRef.current
    const direction: -1 | 1 = swipe.offsetX < 0 ? 1 : -1
    const shouldSwipe =
      Math.abs(swipe.offsetX) >= SWIPE_THRESHOLD && canSwipe(direction)

    if (element) {
      element.style.transition = ""
      element.style.transform = ""
    }
    if (shouldSwipe) {
      onSwipe(direction)
    }
  }

  function onClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    if (performance.now() < suppressClickUntil.current) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  return {
    bodyRef,
    swipeProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endSwipe,
      onPointerCancel: endSwipe,
      onClickCapture,
    },
  }
}
