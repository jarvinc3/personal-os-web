import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { TooltipProvider } from "@/src/shared/components/ui/tooltip"

import { BarChart } from "./bar-chart"

const ITEMS = [
  { label: "Lun", value: 420, extra: 140 },
  { label: "Mar", value: 210, extra: 100 },
]

function renderChart(element: ReactElement): string {
  return renderToStaticMarkup(createElement(TooltipProvider, null, element))
}

describe("BarChart", () => {
  it("announces every datum with both series", () => {
    const markup = renderChart(
      createElement(BarChart, {
        items: ITEMS,
        unit: "h",
        seriesLabels: ["Running", "Swimming"],
      })
    )

    assert.match(markup, /role="group"/)
    assert.match(markup, /aria-label="Lun: 420h, 140h"/)
    assert.match(markup, /aria-label="Mar: 210h, 100h"/)
  })

  it("changes the layout for grouped and horizontal variants", () => {
    const grouped = renderChart(
      createElement(BarChart, { items: ITEMS, variant: "grouped" })
    )
    const horizontal = renderChart(
      createElement(BarChart, { items: ITEMS, variant: "horizontal" })
    )

    assert.match(grouped, /viewBox="0 0 320 220"/)
    assert.match(horizontal, /viewBox="0 0 320 76"/)
    assert.match(horizontal, /aria-label="Lun: 560"/)
  })

  it("paints a single series without a cap", () => {
    const markup = renderChart(
      createElement(BarChart, {
        items: [{ label: "Lun", value: 420 }],
        seriesLabels: ["Ventas", "Extra"],
      })
    )

    assert.match(markup, /aria-label="Lun: 420"/)
    assert.doesNotMatch(markup, /420h, 0h/)
  })

  it("paints grouped bars without a cap", () => {
    const markup = renderChart(
      createElement(BarChart, {
        items: [{ label: "Lun", value: 420 }],
        variant: "grouped",
      })
    )

    assert.match(markup, /aria-label="Lun: 420"/)
  })

  it("accepts series colors", () => {
    const markup = renderChart(
      createElement(BarChart, {
        items: ITEMS,
        seriesColors: ["#abcdef", "#fedcba"],
      })
    )

    assert.match(markup, /fill="#abcdef"/)
    assert.match(markup, /fill="#fedcba"/)
  })

  it("draws a Y axis and thins the X labels", () => {
    const markup = renderChart(
      createElement(BarChart, {
        items: [
          { label: "Lun", value: 420 },
          { label: "Mar", value: 210 },
          { label: "Mié", value: 300 },
        ],
        showYAxis: true,
        yAxisFormatter: (value) => `${value}`,
        xTickEvery: 2,
      })
    )

    assert.match(markup, />420</)
    assert.match(markup, />Lun</)
    assert.match(markup, />Mié</)
    assert.doesNotMatch(markup, />Mar</)
  })

  it("lets each datum override the theme color", () => {
    const markup = renderChart(
      createElement(BarChart, {
        items: [{ label: "Lun", value: 420, color: "#123456" }],
      })
    )

    assert.match(markup, /fill="#123456"/)
  })

  it("shows the always-visible value in the horizontal variant", () => {
    const markup = renderChart(
      createElement(BarChart, {
        items: [{ label: "Lun", value: 420 }],
        variant: "horizontal",
        showValues: true,
      })
    )

    assert.match(markup, />420</)
  })
})
