import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { TooltipProvider } from "@/src/shared/components/ui/tooltip"

import { ProgressChart } from "./progress-chart"

const ITEMS = [
  { label: "Ventas", value: 72, color: "#111111" },
  { label: "Soporte", value: 28, color: "#222222" },
]

function renderChart(element: ReactElement): string {
  return renderToStaticMarkup(createElement(TooltipProvider, null, element))
}

describe("ProgressChart", () => {
  it("renders the segmented bar and one row per item", () => {
    const markup = renderChart(
      createElement(ProgressChart, { items: ITEMS, unit: "%" })
    )

    assert.match(markup, /aria-label="Ventas: 72%"/)
    assert.match(markup, /aria-label="Soporte: 28%"/)
    assert.match(markup, />Ventas</)
    assert.match(markup, />Soporte</)
  })

  it("accepts a custom bar height and formatter", () => {
    const markup = renderChart(
      createElement(ProgressChart, {
        items: [{ label: "Gastado", value: 50 }],
        barHeight: 12,
        valueFormat: (value: number) => `${value} h`,
      })
    )

    assert.match(markup, />50 h</)
    assert.match(markup, /height="12"/)
  })

  it("renders only the total bar when rows are hidden", () => {
    const markup = renderChart(
      createElement(ProgressChart, {
        items: [{ label: "Gastado", value: 50 }],
        showRows: false,
        trackColor: "var(--border)",
      })
    )

    assert.match(markup, /viewBox="0 0 320 34"/)
    assert.match(markup, /fill="var\(--border\)"/)
    assert.doesNotMatch(markup, /<text/)
    assert.match(markup, /aria-label="Gastado: 50, 100%"/)
  })
})
