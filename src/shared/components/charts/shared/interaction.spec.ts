import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  CHART_HOVER_DIMMED_OPACITY,
  CHART_TOOLTIP_OFFSET_PX,
  chartHoverStyle,
  chartItemHover,
  tooltipFlips,
  tooltipPlacement,
} from "./interaction"

describe("tooltipPlacement", () => {
  it("sits to the right of the pointer on the left half", () => {
    const placement = tooltipPlacement({
      x: 40,
      y: 60,
      left: 100,
      top: 20,
      width: 320,
    })

    assert.equal(placement.left, 40)
    assert.equal(placement.top, 60)
    assert.equal(placement.offsetX, `${CHART_TOOLTIP_OFFSET_PX}px`)
  })

  it("flips to the left of the pointer past the middle", () => {
    const placement = tooltipPlacement({
      x: 200,
      y: 60,
      left: 0,
      top: 0,
      width: 320,
    })

    assert.equal(
      placement.offsetX,
      `calc(-100% - ${CHART_TOOLTIP_OFFSET_PX}px)`
    )
  })

  it("keeps the right side exactly at the middle", () => {
    assert.equal(tooltipFlips(160, 320), false)
    assert.equal(tooltipFlips(161, 320), true)
  })
})

describe("chartItemHover", () => {
  it("leaves every item alone when nothing is active", () => {
    assert.deepEqual(chartItemHover(null, 3), {
      active: false,
      dimmed: false,
    })
  })

  it("marks the pointed item active and the rest dimmed", () => {
    assert.deepEqual(chartItemHover(3, 3), { active: true, dimmed: false })
    assert.deepEqual(chartItemHover(3, 4), { active: false, dimmed: true })
  })
})

describe("chartHoverStyle", () => {
  it("dims the items that are not active", () => {
    const style = chartHoverStyle({
      hover: { active: false, dimmed: true },
    })

    assert.equal(style.opacity, CHART_HOVER_DIMMED_OPACITY)
    assert.equal(style.transform, undefined)
  })

  it("grows the active item around its own center", () => {
    const style = chartHoverStyle({
      hover: { active: true, dimmed: false },
      scale: 1.12,
    })

    assert.equal(style.opacity, 1)
    assert.equal(style.transform, "scale(1.12)")
    assert.equal(style.transformBox, "fill-box")
    assert.equal(style.transformOrigin, "center")
  })

  it("returns to scale(1) with the same origin when the pointer leaves", () => {
    const style = chartHoverStyle({
      hover: { active: false, dimmed: false },
      scale: 1.12,
    })

    assert.equal(style.transform, "scale(1)")
    assert.equal(style.transformBox, "fill-box")
    assert.equal(style.transformOrigin, "center")
  })

  it("does not transform when the chart keeps its size", () => {
    const style = chartHoverStyle({ hover: { active: true, dimmed: false } })

    assert.equal(style.transform, undefined)
    assert.equal(style.transformBox, undefined)
  })
})
