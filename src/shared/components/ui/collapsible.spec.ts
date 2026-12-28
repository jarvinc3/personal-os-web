import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import {
  COLLAPSIBLE_CHEVRON_MOTION_CLASS,
  COLLAPSIBLE_PANEL_MOTION_CLASS,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./collapsible"

function renderCollapsible({
  defaultOpen = false,
  contentClassName,
}: {
  defaultOpen?: boolean
  contentClassName?: string
} = {}): string {
  return renderToStaticMarkup(
    createElement(
      Collapsible,
      { defaultOpen },
      createElement(CollapsibleTrigger, null, "Detalle del cálculo"),
      createElement(
        CollapsibleContent,
        contentClassName ? { className: contentClassName } : null,
        createElement("p", null, "Contenido")
      )
    )
  )
}

describe("Collapsible", () => {
  it("anima el panel con una transición de altura y la apaga con movimiento reducido", () => {
    const html = renderCollapsible({ defaultOpen: true })

    assert.match(html, /data-slot="collapsible-content"/)
    assert.match(html, /h-\(--collapsible-panel-height\)/)
    assert.match(html, /transition-\[height\]/)
    assert.match(html, /duration-200/)
    assert.match(html, /ease-out/)
    assert.match(html, /data-starting-style:h-0/)
    assert.match(html, /data-ending-style:h-0/)
    assert.match(html, /motion-reduce:transition-none/)
    assert.match(html, /motion-reduce:duration-0/)
  })

  it("conserva las clases propias del panel", () => {
    const html = renderCollapsible({
      defaultOpen: true,
      contentClassName: "pt-2",
    })

    assert.match(html, /pt-2/)
  })

  it("mantiene el estado accesible del disparador y no pinta el panel cerrado", () => {
    const closed = renderCollapsible()

    assert.match(closed, /aria-expanded="false"/)
    assert.doesNotMatch(closed, /data-slot="collapsible-content"/)

    const open = renderCollapsible({ defaultOpen: true })

    assert.match(open, /aria-expanded="true"/)
    assert.match(open, /Contenido/)
  })

  it("comparte el mismo tiempo y la misma pausa en el chevron y en el panel", () => {
    assert.match(COLLAPSIBLE_CHEVRON_MOTION_CLASS, /duration-200/)
    assert.match(COLLAPSIBLE_CHEVRON_MOTION_CLASS, /ease-out/)
    assert.match(
      COLLAPSIBLE_CHEVRON_MOTION_CLASS,
      /motion-reduce:transition-none/
    )
    assert.match(COLLAPSIBLE_PANEL_MOTION_CLASS, /duration-200/)
    assert.match(COLLAPSIBLE_PANEL_MOTION_CLASS, /ease-out/)
  })
})
