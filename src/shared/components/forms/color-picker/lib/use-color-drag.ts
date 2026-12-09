"use client"

import { useRef, type PointerEvent as ReactPointerEvent } from "react"

import { clamp } from "./color-conversions"

export type ColorDragHandlers = {
  onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void
  onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void
  onPointerUp: (event: ReactPointerEvent<HTMLElement>) => void
  onPointerCancel: (event: ReactPointerEvent<HTMLElement>) => void
}

type ColorDragInput = {
  /** Posición del puntero dentro del control, de 0 a 1 en cada eje. */
  onDrag: (position: { horizontal: number; vertical: number }) => void
  /** Se llama al soltar: ahí se recuerda el color elegido. */
  onRelease?: () => void
}

/**
 * Arrastre del área y de las barras del selector. El puntero se captura para
 * que el gesto siga aunque salga del control, y se mide contra su caja.
 */
export function useColorDrag({
  onDrag,
  onRelease,
}: ColorDragInput): ColorDragHandlers {
  const dragging = useRef(false)

  function measure(event: ReactPointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    onDrag({
      horizontal: clamp((event.clientX - box.left) / box.width, 0, 1),
      vertical: clamp((event.clientY - box.top) / box.height, 0, 1),
    })
  }

  function release() {
    if (!dragging.current) {
      return
    }
    dragging.current = false
    onRelease?.()
  }

  return {
    onPointerDown: (event) => {
      dragging.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
      measure(event)
    },
    onPointerMove: (event) => {
      if (dragging.current) {
        measure(event)
      }
    },
    onPointerUp: () => release(),
    onPointerCancel: () => release(),
  }
}
