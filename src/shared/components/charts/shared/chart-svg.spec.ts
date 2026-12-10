import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ChartSvg } from "./chart-svg"

describe("ChartSvg", () => {
  it("is a group when it has focusable data", () => {
    const markup = renderToStaticMarkup(
      createElement(
        ChartSvg,
        { viewBox: "0 0 10 10", label: "Gráfica" },
        createElement("circle")
      )
    )

    assert.match(markup, /role="group"/)
    assert.match(markup, /aria-label="Gráfica"/)
  })

  it("is an image when it has no interaction", () => {
    const markup = renderToStaticMarkup(
      createElement(
        ChartSvg,
        { viewBox: "0 0 10 10", label: "Nivel", interactive: false },
        createElement("circle")
      )
    )

    assert.match(markup, /role="img"/)
    assert.match(markup, /aria-label="Nivel"/)
  })
})
