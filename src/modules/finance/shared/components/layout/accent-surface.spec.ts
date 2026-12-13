import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  ACCENT_SURFACE_CLASS,
  accentSurface,
} from "@/src/modules/finance/shared/components/layout/accent-surface"
import {
  BLACK_TEXT,
  colorPaletteLabel,
  COLOR_PALETTE_PRESETS,
  contrastRatio,
  WHITE_TEXT,
} from "@/src/shared/appearance"

/** El color que pinta `strong` en cada tono. */
const STRONG_TEXT = { dark: WHITE_TEXT, light: BLACK_TEXT } as const

describe("accentSurface", () => {
  it("marca como claro el blanco y los tonos que no dan AA al texto blanco", () => {
    assert.equal(accentSurface("#FFFFFF"), "light")
    assert.equal(accentSurface("#D4D4D4"), "light")
    assert.equal(accentSurface("#84CC16"), "light")
    assert.equal(accentSurface("#F59E0B"), "light")
  })

  it("deja en oscuro los tonos que sí leen con texto blanco", () => {
    assert.equal(accentSurface("#1B4332"), "dark")
    assert.equal(accentSurface("#18181B"), "dark")
  })

  it("cada tono lleva el texto que llega a 4.5:1 sobre el color de la paleta", () => {
    for (const preset of COLOR_PALETTE_PRESETS) {
      const tone = accentSurface(preset.hex)
      const contrast = contrastRatio(preset.hex, STRONG_TEXT[tone])

      assert.ok(
        contrast >= 4.5,
        `${colorPaletteLabel(preset.hex)} (${preset.hex}) queda en ${contrast.toFixed(2)}:1`
      )
    }
  })

  it("el tono claro nunca pide blanco y el oscuro nunca pide negro", () => {
    assert.match(ACCENT_SURFACE_CLASS.light.strong, /text-black/)
    assert.doesNotMatch(ACCENT_SURFACE_CLASS.light.strong, /text-white/)
    assert.match(ACCENT_SURFACE_CLASS.dark.strong, /text-white/)
    assert.doesNotMatch(ACCENT_SURFACE_CLASS.dark.strong, /text-black/)
  })
})
