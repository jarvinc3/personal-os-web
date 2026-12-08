import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { PlanningProgressRing } from "./planning-progress-ring.tsx"

describe("PlanningProgressRing", () => {
  it("escribe el porcentaje redondeado", () => {
    const markup = renderToStaticMarkup(
      createElement(PlanningProgressRing, {
        value: 42.4,
        tone: "success",
        tinted: false,
        hint: "Meta",
      })
    )
    assert.match(markup, /42%/)
    assert.match(markup, /Meta/)
  })

  it("deja la raya cuando no hay avance que medir", () => {
    const markup = renderToStaticMarkup(
      createElement(PlanningProgressRing, {
        value: null,
        tone: "info",
        tinted: true,
        hint: undefined,
      })
    )
    assert.match(markup, /—/)
  })
})
