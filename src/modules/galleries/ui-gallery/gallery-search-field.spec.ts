import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { GallerySearchEmpty } from "@/src/modules/galleries/ui-gallery/gallery-search-empty"
import { GallerySearchField } from "@/src/modules/galleries/ui-gallery/gallery-search-field"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

describe("GallerySearchEmpty", () => {
  it("dice qué se buscó y ofrece limpiar", () => {
    const html = renderToStaticMarkup(
      createElement(GallerySearchEmpty, { term: "zzz", onClear: () => {} })
    )

    assert.match(html, /Sin resultados/)
    assert.match(html, /zzz/)
    assert.match(html, /Limpiar búsqueda/)
  })
})

describe("GallerySearchField", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>

  before(async () => {
    dom = await installTestDom()
  })

  after(async () => {
    await dom?.cleanup()
  })

  it("avisa del texto que se escribe", async () => {
    const written: string[] = []
    await dom.render(
      createElement(GallerySearchField, {
        value: "",
        onValueChange: (value: string) => written.push(value),
        label: "Buscar componente",
        placeholder: "Buscar",
      })
    )

    const input = dom.container.querySelector("input")
    assert.ok(input)
    assert.equal(input.getAttribute("aria-label"), "Buscar componente")
    assert.equal(input.getAttribute("placeholder"), "Buscar")

    writeIntoInput(input, "botón")

    assert.deepEqual(written, ["botón"])
  })
})

/** React escucha el evento `input`, y su lector de valor necesita el setter nativo. */
function writeIntoInput(input: HTMLInputElement, value: string): void {
  const valueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set

  valueSetter?.call(input, value)
  input.dispatchEvent(new window.Event("input", { bubbles: true }))
}
