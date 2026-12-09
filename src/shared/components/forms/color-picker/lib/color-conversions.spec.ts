import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  COLOR_FORMAT,
  clamp,
  formatColor,
  hexToRgb,
  hsvToRgb,
  parseColor,
  rgbToHex,
  rgbToHsv,
} from "./color-conversions"

describe("conversiones de color", () => {
  it("lee un hex de tres o seis dígitos", () => {
    assert.deepEqual(hexToRgb("#abc"), { r: 170, g: 187, b: 204 })
    assert.deepEqual(hexToRgb("#3b82f6"), { r: 59, g: 130, b: 246 })
    assert.equal(hexToRgb("azul"), null)
  })

  it("vuelve al mismo hex al pasar por HSV", () => {
    for (const hex of ["#3B82F6", "#000000", "#FFFFFF", "#EAB308", "#7D5A79"]) {
      const rgb = hexToRgb(hex)
      assert.ok(rgb, `no leí ${hex}`)
      assert.equal(rgbToHex(hsvToRgb(rgbToHsv(rgb))), hex)
    }
  })

  it("acepta rgb y hsl escritos a mano", () => {
    assert.deepEqual(parseColor("rgb(59, 130, 246)"), {
      r: 59,
      g: 130,
      b: 246,
    })
    assert.deepEqual(parseColor("hsl(0, 100%, 50%)"), { r: 255, g: 0, b: 0 })
    assert.equal(parseColor("no es un color"), null)
  })

  it("formatea el color en el formato elegido", () => {
    const rgb = { r: 59, g: 130, b: 246 }
    const hsv = rgbToHsv(rgb)

    assert.equal(formatColor({ rgb, hsv, format: COLOR_FORMAT.HEX }), "#3B82F6")
    assert.equal(
      formatColor({ rgb, hsv, format: COLOR_FORMAT.RGB }),
      "rgb(59, 130, 246)"
    )
    assert.equal(
      formatColor({ rgb, hsv, format: COLOR_FORMAT.HSL }),
      "hsl(217, 91%, 60%)"
    )
  })

  it("acota los valores que salen de un control", () => {
    assert.equal(clamp(120, 0, 100), 100)
    assert.equal(clamp(-5, 0, 100), 0)
  })
})
