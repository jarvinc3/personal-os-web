import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ToggleGroup, ToggleGroupItem } from "./toggle-group.tsx"

describe("ToggleGroup", () => {
  it("hereda la variante y la talla del grupo en cada control", () => {
    const markup = renderToStaticMarkup(
      createElement(
        ToggleGroup,
        { variant: "outline", size: "sm" },
        createElement(ToggleGroupItem, { value: "day" }, "Día"),
        createElement(ToggleGroupItem, { value: "week" }, "Semana")
      )
    )

    assert.match(markup, /data-variant="outline"/)
    assert.match(markup, /data-size="sm"/)
    assert.equal(markup.match(/data-slot="toggle-group-item"/g)?.length, 2)
  })

  it("usa el control suelto para los datos que el grupo no fija", () => {
    const markup = renderToStaticMarkup(
      createElement(
        ToggleGroup,
        { variant: "outline", size: "sm" },
        createElement(
          ToggleGroupItem,
          { value: "day", variant: "ghost", size: "lg" },
          "Día"
        )
      )
    )

    assert.match(markup, /data-variant="outline"/)
    assert.match(markup, /data-size="sm"/)
  })
})
