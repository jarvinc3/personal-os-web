import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { progressTotals } from "./progress-model"

const ITEMS = [
  { label: "Ventas", value: 30 },
  { label: "Soporte", value: 20 },
]

describe("progressTotals", () => {
  it("adds the values when the chart has no fixed total", () => {
    const totals = progressTotals(ITEMS, [30, 20], undefined)

    assert.equal(totals.total, 50)
    assert.equal(totals.targetTotal, 50)
    assert.deepEqual(totals.starts, [0, 30])
  })

  it("falls back to one so an empty chart never divides by zero", () => {
    const totals = progressTotals(
      [
        { label: "Ventas", value: 0 },
        { label: "Soporte", value: 0 },
      ],
      [0, 0],
      undefined
    )

    assert.equal(totals.total, 1)
    assert.equal(totals.targetTotal, 1)
  })

  it("uses the fixed total for the bar and the rows", () => {
    const totals = progressTotals(ITEMS, [30, 20], 100)

    assert.equal(totals.total, 100)
    assert.equal(totals.targetTotal, 100)
    assert.equal(totals.maxValue, 30)
  })
})
