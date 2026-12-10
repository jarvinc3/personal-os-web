import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { TooltipProvider } from "@/src/shared/components/ui/tooltip"

import { AreaChart } from "@/src/shared/components/charts/area-chart/area-chart"
import { LineChart } from "@/src/shared/components/charts/line-chart/line-chart"

function renderChart(element: ReactElement): string {
  return renderToStaticMarkup(createElement(TooltipProvider, null, element))
}

describe("SeriesChart", () => {
  it("draws a Y axis and thins the X labels", () => {
    const markup = renderChart(
      createElement(LineChart, {
        labels: ["Ene", "Feb", "Mar"],
        series: [{ label: "Ventas", values: [10, 20, 30] }],
        showYAxis: true,
        yAxisFormatter: (value) => `${Math.round(value)}`,
        xTickEvery: 2,
      })
    )

    assert.match(markup, />30</)
    assert.match(markup, />Ene</)
    assert.match(markup, />Mar</)
    assert.doesNotMatch(markup, />Feb</)
  })

  it("renders a sparkline without axes, grid or labels", () => {
    const markup = renderChart(
      createElement(AreaChart, {
        labels: ["a", "b", "c"],
        series: [{ label: "Precio", values: [10, 15, 20] }],
        height: 96,
        paddingX: 0,
        showGrid: false,
        showLabels: false,
        showDots: false,
        yDomain: [10, 20],
      })
    )

    assert.match(markup, /viewBox="0 0 320 96"/)
    assert.doesNotMatch(markup, /<text/)
    assert.doesNotMatch(markup, /<line/)
  })
})
