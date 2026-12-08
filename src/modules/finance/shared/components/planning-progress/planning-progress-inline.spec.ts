import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { TagIcon } from "lucide-react"

import { PlanningProgressInline } from "./planning-progress-inline.tsx"

const selectionMark = createElement("span", { "data-testid": "mark" }, "*")

describe("PlanningProgressInline", () => {
  it("prefiere el icono que le pasa la pantalla", () => {
    const markup = renderToStaticMarkup(
      createElement(PlanningProgressInline, {
        title: "Meta",
        leading: createElement("span", { "data-testid": "leading" }, "L"),
        Icon: TagIcon,
        badge: { label: "+12%" },
        selectionMark,
      })
    )
    assert.match(markup, /data-testid="leading"/)
    assert.match(markup, /\+12%/)
    assert.match(markup, /data-testid="mark"/)
  })

  it("dibuja el icono cuando no hay contenido propio", () => {
    const markup = renderToStaticMarkup(
      createElement(PlanningProgressInline, {
        title: "Meta",
        Icon: TagIcon,
        selectionMark,
      })
    )
    assert.match(markup, /lucide-tag/)
  })

  it("no reserva el hueco del icono cuando no hay ninguno", () => {
    const markup = renderToStaticMarkup(
      createElement(PlanningProgressInline, { title: "Meta", selectionMark })
    )
    assert.doesNotMatch(markup, /size-5 shrink-0/)
  })
})
