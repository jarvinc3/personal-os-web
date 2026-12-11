import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { seriesTooltip } from "./series-tooltip"

const LABELS = ["Lun", "Mar"]
const SERIES = [
  { label: "Pasos", values: [40, 55] },
  { label: "Gasto", color: "#111111", values: [12, 8] },
]

describe("seriesTooltip", () => {
  it("lists one row per series with the formatted value", () => {
    const content = seriesTooltip({
      labels: LABELS,
      series: SERIES,
      unit: " km",
      valueFormat: (value) => `${value}`,
      itemId: 1,
    })

    assert.equal(content?.title, "Mar")
    assert.deepEqual(
      content?.rows?.map((row) => `${row.label} ${row.value}`),
      ["Pasos 55 km", "Gasto 8 km"]
    )
  })

  it("uses the theme color when the series does not set one", () => {
    const content = seriesTooltip({
      labels: LABELS,
      series: SERIES,
      unit: "",
      valueFormat: (value) => `${value}`,
      itemId: 0,
    })

    assert.notEqual(content?.rows?.[0]?.color, content?.rows?.[1]?.color)
  })

  it("falls back to zero when a series is shorter than the labels", () => {
    const content = seriesTooltip({
      labels: LABELS,
      series: [{ label: "Pasos", values: [40] }],
      unit: "",
      valueFormat: (value) => `${value}`,
      itemId: 1,
    })

    assert.equal(content?.rows?.[0]?.value, "0")
  })

  it("is empty when the label does not exist", () => {
    const content = seriesTooltip({
      labels: LABELS,
      series: SERIES,
      unit: "",
      valueFormat: (value) => `${value}`,
      itemId: 4,
    })

    assert.equal(content, null)
  })
})
