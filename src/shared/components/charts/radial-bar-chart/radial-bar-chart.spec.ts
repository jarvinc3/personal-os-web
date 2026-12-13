import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { TooltipProvider } from "@/src/shared/components/ui/tooltip"

import { RadialBarChart } from "./radial-bar-chart"
import {
  radialBarFraction,
  radialBarTooltip,
  rowOfItem,
} from "./radial-bar-model"

function renderChart(element: ReactElement): string {
  return renderToStaticMarkup(createElement(TooltipProvider, null, element))
}

const CATEGORIES = [
  {
    key: "a",
    label: "Banco A",
    segments: [
      { label: "Activos", value: 80, color: "#111111" },
      { label: "Deuda", value: 20, color: "#111111", opacity: 0.3 },
    ],
  },
  {
    key: "b",
    label: "Banco B",
    segments: [{ label: "Activos", value: 40, color: "#222222" }],
  },
]

describe("RadialBarChart", () => {
  it("selects a row, dims the rest and paints the debt pale", () => {
    const markup = renderChart(
      createElement(RadialBarChart, {
        categories: CATEGORIES,
        legend: [{ label: "Activos", color: "#111111" }],
        max: 100,
        activeKey: "a",
        onSelect: () => undefined,
        animate: false,
        center: "Centro",
      })
    )

    assert.match(markup, /opacity:0.4/)
    assert.match(markup, /stroke-opacity="0.3"/)
    assert.match(markup, />Centro</)
  })

  it("renders without selection controls when there is no callback", () => {
    const markup = renderChart(
      createElement(RadialBarChart, {
        categories: CATEGORIES,
        legend: [],
        max: 100,
      })
    )

    assert.doesNotMatch(markup, /<ul/)
  })

  it("does not dim every row when the selected key is gone", () => {
    const markup = renderChart(
      createElement(RadialBarChart, {
        categories: CATEGORIES,
        legend: [],
        max: 100,
        activeKey: "gone",
        animate: false,
      })
    )

    assert.doesNotMatch(markup, /opacity:0.4/)
  })

  it("hides the row labels when asked", () => {
    const markup = renderChart(
      createElement(RadialBarChart, {
        categories: CATEGORIES,
        legend: [],
        max: 100,
        showLabels: false,
        animate: false,
      })
    )

    assert.doesNotMatch(markup, /text-anchor="end"/)
  })
})

describe("rowOfItem", () => {
  it("maps a row, a segment and no item", () => {
    assert.equal(rowOfItem(null), null)
    assert.equal(rowOfItem(1002), 2)
    assert.equal(rowOfItem(23), 2)
  })
})

describe("radialBarFraction", () => {
  it("keeps the arc inside its track when the scale changes", () => {
    assert.equal(radialBarFraction(80, 100), 0.8)
    assert.equal(radialBarFraction(800, 100), 1)
    assert.equal(radialBarFraction(-10, 100), 0)
    assert.equal(radialBarFraction(Number.NaN, 100), 0)
  })

  it("never divides by a zero or negative scale", () => {
    assert.equal(radialBarFraction(10, 0), 1)
    assert.equal(radialBarFraction(0.5, -20), 0.5)
  })
})

describe("radialBarTooltip", () => {
  const valueFormat = (value: number) => `${value}`

  it("describes one segment", () => {
    const content = radialBarTooltip({
      categories: CATEGORIES,
      itemId: 1,
      valueFormat,
    })

    assert.equal(content?.title, "Banco A, Deuda")
    assert.equal(content?.value, "20")
  })

  it("describes the whole row on its track", () => {
    const content = radialBarTooltip({
      categories: CATEGORIES,
      itemId: 1000,
      valueFormat,
    })

    assert.equal(content?.title, "Banco A")
    assert.equal(content?.rows?.length, 2)
  })

  it("is empty outside the rows it knows", () => {
    assert.equal(
      radialBarTooltip({ categories: CATEGORIES, itemId: 1009, valueFormat }),
      null
    )
    assert.equal(
      radialBarTooltip({ categories: CATEGORIES, itemId: 70, valueFormat }),
      null
    )
  })
})
