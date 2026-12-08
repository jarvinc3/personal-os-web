import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ProgressRing } from "@/src/shared/components/data-display/progress-ring"

function renderRing(props: Partial<Parameters<typeof ProgressRing>[0]>) {
  return renderToStaticMarkup(
    createElement(ProgressRing, { value: 40, size: 80, thickness: 8, ...props })
  )
}

describe("ProgressRing", () => {
  it("dibuja el arco con la clase del tema", () => {
    const html = renderRing({ arcClassName: "stroke-primary" })

    assert.match(html, /stroke-primary/)
    assert.doesNotMatch(html, /style="stroke:/)
  })

  it("deja el color de la entidad por encima de la clase", () => {
    const html = renderRing({
      arcClassName: "stroke-primary",
      color: "tomato",
    })

    assert.match(html, /stroke:tomato/)
    assert.doesNotMatch(html, /stroke-primary/)
  })

  it("recorta el valor fuera del rango para no pasarse del círculo", () => {
    const full = renderRing({ value: 480 })
    const empty = renderRing({ value: -30 })

    assert.match(full, /stroke-dasharray="([\d.]+) \1"/)
    assert.match(empty, /stroke-dasharray="0 /)
  })

  it("solo pinta el contenido central cuando lo recibe", () => {
    assert.match(renderRing({ children: "40%" }), /40%/)
    assert.doesNotMatch(renderRing({}), /absolute inset-0 flex/)
  })
})
