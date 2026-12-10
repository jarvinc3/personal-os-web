import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { CHART_COLORS, chartColor, resolveChartColor } from "./colors.ts"

describe("chartColor", () => {
  it("walks the theme tokens in order", () => {
    assert.equal(chartColor(0), "var(--chart-1)")
    assert.equal(chartColor(7), "var(--chart-8)")
  })

  it("cycles after the last token", () => {
    assert.equal(chartColor(CHART_COLORS.length), "var(--chart-1)")
    assert.equal(chartColor(-1), "var(--chart-1)")
    assert.equal(chartColor(Number.NaN), "var(--chart-1)")
  })
})

describe("resolveChartColor", () => {
  it("lets the datum color win over the token", () => {
    assert.equal(resolveChartColor("#ff0000", 2), "#ff0000")
    assert.equal(resolveChartColor(undefined, 2), "var(--chart-3)")
  })
})
