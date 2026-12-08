import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { activeRowStyle, FIELD_CHOICE_CLASS_NAME } from "./field.tsx"

describe("activeRowStyle", () => {
  it("tiñe la fila activa con el acento", () => {
    assert.deepEqual(activeRowStyle("#AA0000", true), {
      backgroundColor: "#AA00001a",
    })
  })

  it("deja la fila sin fondo propio cuando no está activa", () => {
    assert.equal(activeRowStyle("#AA0000", false), undefined)
  })
})

describe("FIELD_CHOICE_CLASS_NAME", () => {
  it("describe una fila pulsable de una sola línea", () => {
    assert.match(FIELD_CHOICE_CLASS_NAME, /cursor-pointer/)
    assert.match(FIELD_CHOICE_CLASS_NAME, /rounded-xl/)
  })
})
