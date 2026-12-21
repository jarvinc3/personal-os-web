import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { PickerCancelFooter } from "@/src/modules/finance/shared/components/pickers/picker-cancel-footer"

describe("PickerCancelFooter", () => {
  it("muestra solo Cancelar cuando no hay paso anterior", () => {
    const markup = renderToStaticMarkup(
      createElement(PickerCancelFooter, { onCancel: () => {} })
    )

    assert.match(markup, /Cancelar/)
    assert.doesNotMatch(markup, /Atrás/)
  })

  it("agrega Atrás en el pie cuando el picker está dentro de una institución", () => {
    const markup = renderToStaticMarkup(
      createElement(PickerCancelFooter, {
        onCancel: () => {},
        onBack: () => {},
      })
    )

    assert.match(markup, /Atrás/)
    assert.match(markup, /Cancelar/)
  })
})
