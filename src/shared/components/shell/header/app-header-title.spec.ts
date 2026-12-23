import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { AppHeaderTitle } from "@/src/shared/components/shell/header/app-header-title"

function renderTitle({
  title = "Movimientos",
  subtitle,
  selection = null,
}: {
  title?: string
  subtitle?: string
  selection?: { count: number; detail?: string } | null
}): string {
  return renderToStaticMarkup(
    createElement(AppHeaderTitle, { title, subtitle, selection })
  )
}

describe("AppHeaderTitle", () => {
  it("muestra el título normal cuando no hay selección", () => {
    const markup = renderTitle({ subtitle: "Del mes" })

    assert.match(markup, /Movimientos/)
    assert.match(markup, /Del mes/)
    assert.doesNotMatch(markup, /aria-live/)
  })

  it("reemplaza el título por la cuenta con su icono", () => {
    const markup = renderTitle({ selection: { count: 1 } })

    assert.match(markup, /lucide-square-check-big/)
    assert.match(markup, /aria-live="polite"/)
    assert.match(markup, /1 seleccionado/)
    assert.doesNotMatch(markup, /Movimientos/)
  })

  it("usa el plural y conserva el detalle bajo la cuenta", () => {
    const markup = renderTitle({
      selection: {
        count: 3,
        detail: "Pendiente: RD$ 4,250.00",
      },
    })

    assert.match(markup, /3 seleccionados/)
    assert.match(markup, /Pendiente: RD\$ 4,250\.00/)
    assert.doesNotMatch(markup, /Movimientos/)
  })

  it("muestra Sin selección con el icono si la cuenta queda en cero", () => {
    const markup = renderTitle({ selection: { count: 0 } })

    assert.match(markup, /lucide-square-check-big/)
    assert.match(markup, /Sin selección/)
  })
})
