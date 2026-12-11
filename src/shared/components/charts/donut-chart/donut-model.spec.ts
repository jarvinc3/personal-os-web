import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { donutTooltip } from "./donut-model"

const ITEMS = [
  { label: "Trabajo", value: 45, color: "#111111" },
  { label: "Ocio", value: 45 },
]

describe("donutTooltip", () => {
  it("shows the share of the total when there is no formatter", () => {
    const content = donutTooltip({ items: ITEMS, itemId: 0, targetTotal: 90 })

    assert.equal(content?.title, "Trabajo")
    assert.equal(content?.value, "50%")
    assert.equal(content?.color, "#111111")
  })

  it("prefers the formatter of the chart", () => {
    const content = donutTooltip({
      items: ITEMS,
      itemId: 1,
      targetTotal: 90,
      valueFormat: (value: number) => `${value} h`,
    })

    assert.equal(content?.value, "45 h")
  })

  it("is empty when the item does not exist", () => {
    const content = donutTooltip({ items: ITEMS, itemId: 9, targetTotal: 90 })

    assert.equal(content, null)
  })
})
