"use client"

import { useState } from "react"

import { normalizeHexColor } from "@/src/shared/appearance"
import {
  COLOR_FORMAT,
  formatColor,
  hexToRgb,
  hsvToRgb,
  hueColor,
  hsvFromHex,
  parseColor,
  rgbToHex,
  rgbToHsv,
  type ColorFormat,
  type Hsv,
  type Rgb,
} from "./color-conversions"

export type ColorDraft = {
  hsv: Hsv
  rgb: Rgb
  /** Hex de seis dígitos que recibe el formulario. */
  hex: string
  hueCss: string
  format: ColorFormat
  /** El color en el formato elegido, para el campo de texto. */
  formatted: string
  setFormat: (format: ColorFormat) => void
  setSaturationValue: (position: {
    horizontal: number
    vertical: number
  }) => void
  setHue: (hue: number) => void
  applyHex: (hex: string) => void
  commitText: (text: string) => boolean
}

const FALLBACK_HEX = "#858585"

/**
 * Borrador del selector: el color que se está eligiendo, en HSV para no perder
 * el matiz, y su hex para el formulario. Un color que llega de fuera reemplaza
 * el borrador solo si no es el que ya se está mostrando.
 */
export function useColorDraft({
  value,
  onChange,
}: {
  value: string
  onChange: (hex: string) => void
}): ColorDraft {
  const externalHex = normalizeHexColor(value) ?? FALLBACK_HEX
  const [hsv, setHsv] = useState<Hsv>(() => hsvFromHex(externalHex))
  const [syncedHex, setSyncedHex] = useState(externalHex)
  const [format, setFormat] = useState<ColorFormat>(COLOR_FORMAT.HEX)

  const rgb = hsvToRgb(hsv)
  const hex = rgbToHex(rgb)

  // Ajuste durante el render, no en un efecto: la vista ya muestra el color nuevo.
  if (externalHex !== syncedHex) {
    setSyncedHex(externalHex)
    if (externalHex !== hex) {
      setHsv(hsvFromHex(externalHex))
    }
  }

  function emit(next: Hsv) {
    setHsv(next)
    const nextHex = rgbToHex(hsvToRgb(next))
    if (nextHex !== hex) {
      onChange(nextHex)
    }
  }

  return {
    hsv,
    rgb,
    hex,
    hueCss: rgbToHex(hueColor(hsv.h)),
    format,
    formatted: formatColor({ rgb, hsv, format }),
    setFormat,
    setSaturationValue: ({ horizontal, vertical }) => {
      emit({ ...hsv, s: horizontal * 100, v: (1 - vertical) * 100 })
    },
    setHue: (hue) => {
      emit({ ...hsv, h: Math.min(360, Math.max(0, hue)) })
    },
    applyHex: (next) => {
      const parsed = hexToRgb(next)
      if (!parsed) {
        return
      }
      emit({ ...hsv, ...rgbToHsv(parsed) })
    },
    commitText: (text) => {
      const parsed = parseColor(text)
      if (!parsed) {
        return false
      }
      emit({ ...hsv, ...rgbToHsv(parsed) })
      return true
    },
  }
}
