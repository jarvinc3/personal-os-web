import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { TooltipProvider } from "@/src/shared/components/ui/tooltip"

import { DonutChart } from "./donut-chart"

const ITEMS = [
  { label: "Trabajo", value: 45, color: "#111111" },
  { label: "Ocio", value: 25, color: "#222222" },
]

function renderChart(element: ReactElement): string {
  return renderToStaticMarkup(createElement(TooltipProvider, null, element))
}

describe("DonutChart", () => {
  it("paints every segment with its legend and center total", () => {
    const markup = renderChart(createElement(DonutChart, { items: ITEMS }))

    assert.match(markup, /aria-label="Trabajo: 64%"/)
    assert.match(markup, /aria-label="Ocio: 36%"/)
    assert.match(markup, /<ul/)
    assert.match(markup, />70</)
  })

  it("becomes a ring with max, no legend and free center content", () => {
    const markup = renderChart(
      createElement(DonutChart, {
        items: [{ label: "Completado", value: 68 }],
        max: 100,
        center: "68%",
        showLegend: false,
        trackColor: "var(--border)",
      })
    )

    assert.match(markup, /68%/)
    assert.doesNotMatch(markup, /<ul/)
    assert.match(markup, /stroke="var\(--border\)"/)
    assert.match(markup, /aria-label="Completado: 68%"/)
  })

  it("keeps the center when the legend is visible", () => {
    const markup = renderChart(
      createElement(DonutChart, {
        items: [{ label: "Trabajo", value: 45 }],
        center: "45",
      })
    )

    assert.match(markup, />45</)
    assert.match(markup, /<ul/)
  })

  it("hides the center when it is not requested", () => {
    const markup = renderChart(
      createElement(DonutChart, {
        items: [{ label: "Trabajo", value: 45 }],
        showLegend: false,
      })
    )

    assert.doesNotMatch(markup, /text-\[22px\]/)
  })

  it("can live inline without a legend", () => {
    const markup = renderChart(
      createElement(DonutChart, {
        items: [{ label: "Ciclo", value: 40 }],
        max: 100,
        size: 40,
        thickness: 3,
        inline: true,
        animate: false,
      })
    )

    assert.match(markup, /^<span/)
    assert.doesNotMatch(markup, /<ul/)
    assert.match(markup, /viewBox="0 0 40 40"/)
  })

  it("is a static image when it is not interactive", () => {
    const markup = renderChart(
      createElement(DonutChart, {
        items: [{ label: "Trabajo", value: 45 }],
        interactive: false,
        animate: false,
        max: 100,
      })
    )

    assert.match(markup, /role="img"/)
    assert.doesNotMatch(markup, /tabindex/)
    assert.doesNotMatch(markup, /stroke-dasharray="0 /)
  })

  it("does not offer selection when it is not interactive", () => {
    const markup = renderChart(
      createElement(DonutChart, {
        items: ITEMS,
        interactive: false,
        onSelect: () => {},
        animate: false,
        max: 100,
      })
    )

    assert.doesNotMatch(markup, /aria-pressed/)
    assert.doesNotMatch(markup, /role="button"/)
  })

  it("formats tooltip and legend values when a formatter is provided", () => {
    const markup = renderChart(
      createElement(DonutChart, {
        items: [{ label: "Trabajo", value: 45 }],
        valueFormat: (value: number) => `${value} h`,
      })
    )

    assert.match(markup, />45 h</)
  })

  it("highlights the selected segment and lets each one be selected", () => {
    const markup = renderChart(
      createElement(DonutChart, {
        items: ITEMS,
        selectedIndex: 1,
        onSelect: () => {},
        animate: false,
      })
    )

    assert.match(markup, /aria-pressed="true"/)
    assert.match(markup, /aria-pressed="false"/)
    assert.match(markup, /role="button"/)
    assert.match(markup, /stroke-width="20"/)
  })
})
