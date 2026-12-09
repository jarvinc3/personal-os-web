"use client"

import { useSyncExternalStore } from "react"

type EyeDropperInstance = {
  open: () => Promise<{ sRGBHex: string }>
}
type EyeDropperConstructor = new () => EyeDropperInstance

function eyeDropperConstructor(): EyeDropperConstructor | null {
  if (typeof window === "undefined") {
    return null
  }
  const candidate = (window as Window & { EyeDropper?: EyeDropperConstructor })
    .EyeDropper

  return candidate ?? null
}

function subscribeToCapability(): () => void {
  return () => {}
}

/**
 * Cuentagotas del navegador. El servidor no lo conoce: se lee al montar y, sin
 * la API, el botón no se muestra.
 */
export function useEyeDropper(): {
  supported: boolean
  pickColor: () => Promise<string | null>
} {
  const supported = useSyncExternalStore(
    subscribeToCapability,
    () => eyeDropperConstructor() !== null,
    () => false
  )

  async function pickColor(): Promise<string | null> {
    const Constructor = eyeDropperConstructor()
    if (!Constructor) {
      return null
    }

    try {
      const { sRGBHex } = await new Constructor().open()

      return sRGBHex
    } catch (error) {
      // Cancelar el cuentagotas rechaza con AbortError; no es un fallo.
      if (error instanceof DOMException) {
        return null
      }
      throw error
    }
  }

  return { supported, pickColor }
}
