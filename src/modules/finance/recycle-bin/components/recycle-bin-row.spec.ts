import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { CreditCardIcon } from "lucide-react"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { RecycleBinRow } from "./recycle-bin-row.tsx"

const noop = () => {}

function renderRow(props: Parameters<typeof RecycleBinRow>[0]): string {
  return renderToStaticMarkup(createElement(RecycleBinRow, props))
}

describe("RecycleBinRow", () => {
  it("pinta el icono del tipo y cierra la lista con la última fila", () => {
    const html = renderRow({
      name: "Visa",
      logoUrl: null,
      icon: CreditCardIcon,
      description: "Tarjeta",
      isLast: true,
      restoreDisabled: false,
      onRestore: noop,
    })

    assert.match(html, /Visa/)
    assert.match(html, /Tarjeta/)
    assert.match(html, /Restaurar/)
    assert.doesNotMatch(html, /border-border\/60/)
  })

  it("pinta el logo de la marca cuando no hay icono y separa las filas", () => {
    const html = renderRow({
      name: "Banco BHD",
      logoUrl: null,
      icon: null,
      description: "Cuenta",
      isLast: false,
      restoreDisabled: false,
      onRestore: noop,
    })

    assert.match(html, /Banco BHD/)
    assert.match(html, /border-border\/60/)
  })

  it("deshabilita restaurar mientras hay trabajo en curso", () => {
    const html = renderRow({
      name: "Visa",
      logoUrl: null,
      icon: CreditCardIcon,
      description: "Tarjeta",
      isLast: true,
      restoreDisabled: true,
      onRestore: noop,
    })

    assert.match(html, /\sdisabled=""/)
  })
})
