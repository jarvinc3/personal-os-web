import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type { ChartSeries } from "./types.ts"
import { buildSeriesLayout, columnWidth } from "./series-geometry.ts"

const SERIES: ChartSeries[] = [
  { label: "A", values: [10, 20, 30] },
  { label: "B", values: [5, 10, 15] },
]

describe("buildSeriesLayout", () => {
  it("places the first and last point at the padding edges", () => {
    const layout = buildSeriesLayout({
      labels: ["a", "b", "c"],
      series: SERIES,
      stacked: false,
      width: 320,
      height: 210,
    })

    assert.equal(layout.xAt(0), 14)
    assert.equal(layout.xAt(2), 306)
    assert.equal(layout.xAt(1), 160)
  })

  it("puts the maximum at the top of the plot", () => {
    const layout = buildSeriesLayout({
      labels: ["a", "b", "c"],
      series: SERIES,
      stacked: false,
      width: 320,
      height: 210,
      top: 10,
      bottom: 190,
    })

    assert.equal(layout.yAt(layout.maxValue), 10)
    assert.equal(layout.yAt(0), 190)
  })

  it("accumulates the base and top when stacked", () => {
    const layout = buildSeriesLayout({
      labels: ["a", "b"],
      series: [
        { label: "A", values: [10, 20] },
        { label: "B", values: [5, 10] },
      ],
      stacked: true,
      width: 320,
      height: 210,
    })

    assert.deepEqual(layout.bases[0], [0, 0])
    assert.deepEqual(layout.bases[1], [10, 20])
    assert.deepEqual(layout.tops[0], [10, 20])
    assert.deepEqual(layout.tops[1], [15, 30])
  })

  it("keeps a single point centered", () => {
    const layout = buildSeriesLayout({
      labels: ["a"],
      series: [{ label: "A", values: [4] }],
      stacked: false,
      width: 320,
      height: 210,
    })

    assert.equal(layout.xAt(0), 160)
    assert.equal(columnWidth(layout, 1), 292)
  })
})

describe("columnWidth", () => {
  it("spreads the columns across the plot", () => {
    const layout = buildSeriesLayout({
      labels: ["a", "b", "c"],
      series: SERIES,
      stacked: false,
      width: 320,
      height: 210,
    })

    assert.equal(columnWidth(layout, 3), 146)
  })
})
