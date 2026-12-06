"use client"

import { useEffect } from "react"

/** Cierra un panel abierto con Escape; `onDismiss` debe ser estable. */
export function useDismissOnEscape(
  active: boolean,
  onDismiss: () => void
): void {
  useEffect(() => {
    if (!active) {
      return
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onDismiss()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [active, onDismiss])
}
