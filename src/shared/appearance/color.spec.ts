import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  BLACK_TEXT,
  contrastRatio,
  getPrimaryColorTokens,
  needsWhiteTextShadow,
  normalizeHexColor,
  readableTextColor,
  relativeLuminance,
  WHITE_TEXT,
} from "@/src/shared/appearance/color.ts"
import {
  COLOR_PALETTE_RECENTS,
  paletteColorsWithText,
} from "@/src/shared/appearance/color-palette.ts"

describe("normalizeHexColor", () => {
  it("expands three digits and returns uppercase", () => {
    assert.equal(normalizeHexColor("#abc"), "#AABBCC")
    assert.equal(normalizeHexColor(" #a1b2c3 "), "#A1B2C3")
  })

  it("rejects values that are not a six or three digit hex", () => {
    assert.equal(normalizeHexColor("red"), null)
    assert.equal(normalizeHexColor("#12345"), null)
    assert.equal(normalizeHexColor("#1234567"), null)
    assert.equal(normalizeHexColor(null), null)
  })
})

describe("readableTextColor", () => {
  it("picks white text on a dark color", () => {
    assert.equal(readableTextColor("#3F6A9A"), WHITE_TEXT)
  })

  it("picks black text on a light color", () => {
    assert.equal(readableTextColor("#D6C5B3"), BLACK_TEXT)
  })

  it("keeps AA contrast for every palette color Apariencia shows", () => {
    const shown = paletteColorsWithText(COLOR_PALETTE_RECENTS)

    assert.ok(shown.length > 0)
    for (const option of shown) {
      const contrast = contrastRatio(option.hex, readableTextColor(option.hex))

      assert.ok(
        contrast >= 4.5,
        `${option.label} quedó con contraste ${contrast.toFixed(2)}`
      )
    }
  })

  it("shows the whole palette while every color carries text", () => {
    assert.deepEqual(
      paletteColorsWithText(COLOR_PALETTE_RECENTS).map((color) => color.hex),
      COLOR_PALETTE_RECENTS.map((color) => color.hex)
    )
  })

  it("keeps AA contrast for a custom color too", () => {
    const trickyColors = [
      "#777777",
      "#808080",
      "#767676",
      "#000000",
      "#FFFFFF",
      "#FF0000",
      "#00FF00",
      "#3F6A9A",
      "#D6C5B3",
    ]

    for (const color of trickyColors) {
      const contrast = contrastRatio(color, readableTextColor(color))

      assert.ok(
        contrast >= 4.5,
        `${color} quedó con contraste ${contrast.toFixed(2)}`
      )
    }
  })

  it("measures the maximum contrast between black and white", () => {
    assert.equal(contrastRatio(BLACK_TEXT, WHITE_TEXT).toFixed(2), "21.00")
  })
})

describe("needsWhiteTextShadow", () => {
  it("asks for a shadow on the light tints white text cannot carry", () => {
    assert.equal(needsWhiteTextShadow("#22C55E"), true)
    assert.equal(needsWhiteTextShadow("#0F9D58"), true)
  })

  it("leaves dark tints without a shadow", () => {
    assert.equal(needsWhiteTextShadow("#1B3A8C"), false)
    assert.equal(needsWhiteTextShadow("#B71C1C"), false)
  })

  it("does not ask for a shadow when the color is not a hex", () => {
    assert.equal(needsWhiteTextShadow(""), false)
    assert.equal(needsWhiteTextShadow("green"), false)
  })
})

describe("getPrimaryColorTokens", () => {
  it("normalizes the color and pairs it with a readable foreground", () => {
    assert.deepEqual(getPrimaryColorTokens("#d6c5b3"), {
      primary: "#D6C5B3",
      primaryForeground: BLACK_TEXT,
      ring: "#D6C5B3",
    })
  })

  it("fails fast on an invalid color", () => {
    assert.throws(() => getPrimaryColorTokens("nope"))
    assert.throws(
      () => relativeLuminance("nope"),
      /Color hexadecimal inválido: nope/
    )
  })
})
