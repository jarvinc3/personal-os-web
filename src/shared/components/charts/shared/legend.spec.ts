import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ChartLegend } from "./legend"

describe("ChartLegend", () => {
  it("renders nothing without items", () => {
    assert.equal(
      renderToStaticMarkup(createElement(ChartLegend, { items: [] })),
      ""
    )
  })

  it("prints the label, the swatch and an optional value", () => {
    const markup = renderToStaticMarkup(
      createElement(ChartLegend, {
        items: [
          { label: "Web", color: "#111111", value: "45%" },
          { label: "App", color: "#222222" },
        ],
      })
    )

    assert.match(markup, />Web</)
    assert.match(markup, />45%</)
    assert.match(markup, /background-color:#111111/)
    assert.match(markup, />App</)
  })
})
