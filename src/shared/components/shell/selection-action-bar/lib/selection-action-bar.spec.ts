import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { selectionCountLabel } from "./selection-action-bar"

describe("selectionCountLabel", () => {
  it("nombra la selección de un solo elemento en singular", () => {
    assert.equal(selectionCountLabel(1), "1 seleccionado")
  })

  it("cuenta varios elementos en plural", () => {
    assert.equal(selectionCountLabel(3), "3 seleccionados")
    assert.equal(selectionCountLabel(12), "12 seleccionados")
  })

  it("sin elementos no anuncia una selección", () => {
    assert.equal(selectionCountLabel(0), "Sin selección")
    assert.equal(selectionCountLabel(-1), "Sin selección")
  })
})
