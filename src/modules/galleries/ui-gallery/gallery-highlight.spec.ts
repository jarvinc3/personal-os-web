import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { GalleryHighlight } from "@/src/modules/galleries/ui-gallery/gallery-highlight"

function renderHighlight(text: string, query: string): string {
  return renderToStaticMarkup(createElement(GalleryHighlight, { text, query }))
}

describe("GalleryHighlight", () => {
  it("marca el tramo que coincide con la búsqueda", () => {
    assert.equal(
      renderHighlight("Button", "but"),
      '<mark class="rounded-sm bg-primary/15 px-0.5 text-inherit">But</mark>ton'
    )
  })

  it("deja el texto entero cuando no hay coincidencia", () => {
    assert.equal(renderHighlight("Button", "zzz"), "Button")
    assert.equal(renderHighlight("Button", ""), "Button")
  })
})
