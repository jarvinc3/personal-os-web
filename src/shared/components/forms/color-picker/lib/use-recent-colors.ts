"use client"

import { useEffect, useSyncExternalStore } from "react"

import {
  handleRecentColorsStorageChange,
  recentColorsServerSnapshot,
  recentColorsSnapshot,
  subscribeToRecentColors,
} from "@/src/shared/appearance"

/** Otra pestaña cambió la lista: se descarta la copia antes de volver a leer. */
function listenToRecentColorsStorage(): () => void {
  function listener(event: StorageEvent) {
    handleRecentColorsStorageChange(event)
  }

  window.addEventListener("storage", listener)

  return () => {
    window.removeEventListener("storage", listener)
  }
}

/**
 * Recientes compartidos por todas las instancias y por todas las pestañas: el
 * almacenamiento es la fuente, no un estado de cada selector.
 */
export function useRecentColors(): readonly string[] {
  const colors = useSyncExternalStore(
    subscribeToRecentColors,
    recentColorsSnapshot,
    recentColorsServerSnapshot
  )

  useEffect(listenToRecentColorsStorage, [])

  return colors
}
