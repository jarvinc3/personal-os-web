import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { GlossaryTermPopover } from "@/src/modules/help/components/glossary-term-popover"

function renderTermPopover(slug: string, text: string): string {
  return renderToStaticMarkup(
    createElement(GlossaryTermPopover, { slug }, text)
  )
}

describe("GlossaryTermPopover", () => {
  it("pinta el término como botón que abre su definición", () => {
    const html = renderTermPopover("saldo", "saldo")

    assert.match(html, /<button[^>]*data-slot="glossary-term"/)
    assert.match(html, /aria-label="Qué significa Saldo"/)
    assert.match(html, />saldo</)
  })

  it("deja el texto tal cual cuando el slug no existe", () => {
    const html = renderTermPopover("no-existe", "texto suelto")

    assert.doesNotMatch(html, /<button/)
    assert.match(html, /texto suelto/)
  })
})
