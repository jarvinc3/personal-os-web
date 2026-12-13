import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import {
  SecondaryHeader,
  type SecondaryHeaderSurface,
} from "@/src/shared/components/shell/header/secondary-header"

function renderHeader(surface?: SecondaryHeaderSurface): string {
  return renderToStaticMarkup(
    createElement(SecondaryHeader, {
      title: "Detalles de la cuenta",
      onBack: () => {},
      surface,
      actions: createElement("button", { type: "button" }, "Opciones"),
    })
  )
}

describe("SecondaryHeader", () => {
  it("sin acento no fuerza el color del texto ni el de los controles", () => {
    const markup = renderHeader()

    assert.match(markup, /Detalles de la cuenta/)
    assert.doesNotMatch(markup, /text-white/)
    assert.doesNotMatch(markup, /text-black/)
  })

  it("sobre un acento oscuro pinta el texto y los controles en blanco", () => {
    const markup = renderHeader("dark")

    assert.match(markup, /text-white/)
    assert.match(markup, /border-white\/40/)
    assert.doesNotMatch(markup, /text-black/)
    assert.doesNotMatch(markup, /border-black\/30/)
  })

  it("sobre un acento claro pinta el texto y los controles en negro", () => {
    const markup = renderHeader("light")

    assert.match(markup, /text-black/)
    assert.match(markup, /border-black\/30/)
    assert.doesNotMatch(markup, /text-white/)
    assert.doesNotMatch(markup, /border-white\/40/)
  })
})
