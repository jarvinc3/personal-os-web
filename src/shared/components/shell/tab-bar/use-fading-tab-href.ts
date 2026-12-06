"use client"

import { useEffect, useState } from "react"

let persistedActiveHref: string | null = null

/** Mantiene el resaltado en la pestaña anterior hasta que la nueva se pinta. */
export function useFadingTabHref(
  activeHref: string | undefined
): string | undefined {
  const [visualHref, setVisualHref] = useState(() =>
    persistedActiveHref && persistedActiveHref !== activeHref
      ? persistedActiveHref
      : activeHref
  )

  useEffect(() => {
    if (!activeHref) {
      return
    }
    if (visualHref === activeHref) {
      persistedActiveHref = activeHref
      return
    }

    const frame = requestAnimationFrame(() => {
      persistedActiveHref = activeHref
      setVisualHref(activeHref)
    })
    return () => cancelAnimationFrame(frame)
  }, [activeHref, visualHref])

  return visualHref
}
