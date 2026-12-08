import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  MAX_SWEEP,
  arcPath,
  ringLayout,
  sweepDegrees,
} from "./ring-geometry.ts"

describe("sweepDegrees", () => {
  it("turns a percentage into degrees of the gauge", () => {
    assert.equal(sweepDegrees(50), 90)
  })

  it("keeps the semicircle a short SVG arc", () => {
    assert.equal(sweepDegrees(100), MAX_SWEEP)
    assert.ok(sweepDegrees(140) < 180)
  })

  it("draws nothing for an empty or invalid percentage", () => {
    assert.equal(sweepDegrees(0), 0)
    assert.equal(sweepDegrees(-4), 0)
    assert.equal(sweepDegrees(Number.NaN), 0)
  })
})

describe("arcPath", () => {
  it("goes clockwise from the start angle by default", () => {
    assert.equal(
      arcPath({ radius: 10, startDegrees: 90, sweep: 90 }),
      "M 0.00 -10.00 A 10 10 0 0 1 10.00 0.00"
    )
  })

  it("mirrors the arc when it goes counterclockwise", () => {
    assert.equal(
      arcPath({
        radius: 10,
        startDegrees: 90,
        sweep: 90,
        direction: "counterclockwise",
      }),
      "M 0.00 -10.00 A 10 10 0 0 0 -10.00 -0.00"
    )
  })

  it("returns an empty path instead of a zero-length arc", () => {
    assert.equal(arcPath({ radius: 10, startDegrees: 90, sweep: 0 }), "")
  })
})

describe("ringLayout", () => {
  it("grows the viewBox with each ring", () => {
    const one = ringLayout({ ringCount: 1, showsBothGroups: false })
    const two = ringLayout({ ringCount: 2, showsBothGroups: false })

    assert.ok(two.outerEdge > one.outerEdge)
    assert.ok(two.chartWidth > one.chartWidth)
  })

  it("reserves the full left radius only when both asset and debt groups exist", () => {
    const single = ringLayout({ ringCount: 1, showsBothGroups: false })
    const both = ringLayout({ ringCount: 1, showsBothGroups: true })

    assert.equal(both.chartLeft, -both.outerEdge)
    assert.ok(Math.abs(single.chartLeft) < Math.abs(both.chartLeft))
  })

  it("centres the label in the hollow of the gauge", () => {
    const layout = ringLayout({ ringCount: 1, showsBothGroups: false })
    const centre = layout.centreLeftPercent + layout.centreWidthPercent / 2

    assert.ok(centre > 50)
    assert.ok(layout.centreWidthPercent > 0)
  })
})
