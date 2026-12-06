"use client"

import {
  hasMovedBeyondLongPressSlop,
  LONG_PRESS_MS,
} from "@/src/shared/lib/interaction/press-gesture"
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react"

export type HoldProgressHandlers = {
  onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void
  onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void
  onPointerUp: () => void
  onPointerLeave: () => void
  onPointerCancel: () => void
  onContextMenu: (event: ReactMouseEvent<HTMLElement>) => void
}

type HoldRing = {
  progress: number
  start: (onComplete: () => void) => void
  reset: () => void
}

/** Anillo que se llena durante la pulsación y avanza hasta 100 % al disparar. */
function useHoldRing(): HoldRing {
  const [progress, setProgress] = useState(0)
  const timerRef = useRef<number | null>(null)
  const frameRef = useRef<number | null>(null)
  const startedAtRef = useRef<number | null>(null)

  const cancel = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
  }, [])

  const start = useCallback(
    (onComplete: () => void) => {
      cancel()
      startedAtRef.current = performance.now()
      const step = () => {
        const startedAt = startedAtRef.current
        if (startedAt === null) {
          return
        }
        const next = Math.min(
          100,
          Math.round(((performance.now() - startedAt) / LONG_PRESS_MS) * 100)
        )
        setProgress(next)
        if (next < 100) {
          frameRef.current = requestAnimationFrame(step)
        }
      }
      frameRef.current = requestAnimationFrame(step)
      timerRef.current = window.setTimeout(() => {
        cancel()
        setProgress(100)
        onComplete()
      }, LONG_PRESS_MS)
    },
    [cancel]
  )

  const reset = useCallback(() => {
    cancel()
    startedAtRef.current = null
    setProgress(0)
  }, [cancel])

  useEffect(() => cancel, [cancel])

  return { progress, start, reset }
}

/**
 * Pulsación larga con anillo de progreso. Un clic normal sigue su curso; el
 * clic que el navegador emite después de una pulsación larga se descarta.
 */
export function useHoldProgress({
  onLongPress,
  disabled = false,
}: {
  onLongPress: () => void
  disabled?: boolean
}): {
  handlers: HoldProgressHandlers
  progress: number
  consumeSuppressedClick: () => boolean
} {
  const { progress, start: startRing, reset: resetRing } = useHoldRing()
  const startRef = useRef<{ x: number; y: number } | null>(null)
  const firedRef = useRef(false)
  const suppressClickRef = useRef(false)

  const reset = useCallback(() => {
    resetRing()
    startRef.current = null
  }, [resetRing])

  const fire = useCallback(() => {
    firedRef.current = true
    onLongPress()
  }, [onLongPress])

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (disabled || event.button !== 0) {
        return
      }
      reset()
      firedRef.current = false
      suppressClickRef.current = false
      startRef.current = { x: event.clientX, y: event.clientY }
      startRing(fire)
    },
    [disabled, fire, reset, startRing]
  )

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const start = startRef.current
      if (!start || firedRef.current) {
        return
      }
      if (
        hasMovedBeyondLongPressSlop(start, {
          x: event.clientX,
          y: event.clientY,
        })
      ) {
        reset()
      }
    },
    [reset]
  )

  const onPointerUp = useCallback(() => {
    if (firedRef.current) {
      suppressClickRef.current = true
    }
    reset()
  }, [reset])

  const onContextMenu = useCallback(
    (event: ReactMouseEvent<HTMLElement>) => {
      if (disabled) {
        return
      }
      event.preventDefault()
      reset()
      fire()
      suppressClickRef.current = true
    },
    [disabled, fire, reset]
  )

  const consumeSuppressedClick = useCallback(() => {
    const suppressed = suppressClickRef.current
    suppressClickRef.current = false
    return suppressed
  }, [])

  return {
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerLeave: reset,
      onPointerCancel: reset,
      onContextMenu,
    },
    progress,
    consumeSuppressedClick,
  }
}
