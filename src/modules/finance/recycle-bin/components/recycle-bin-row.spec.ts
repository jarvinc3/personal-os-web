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
  it("pinta el icono del tipo como tarjeta compacta", () => {
    const html = renderRow({
      name: "Visa",
      logoUrl: null,
      icon: CreditCardIcon,
      description: "Tarjeta",
      restoreDisabled: false,
      onRestore: noop,
    })

    assert.match(html, /Visa/)
    assert.match(html, /Tarjeta/)
    assert.match(html, /Restaurar/)
    assert.match(html, /rounded-xl/)
    assert.match(html, /lucide-credit-card/)
  })

  it("pinta el logo de la marca cuando no hay icono", () => {
    const html = renderRow({
      name: "Banco BHD",
      logoUrl: null,
      icon: null,
      description: "Cuenta",
      restoreDisabled: false,
      onRestore: noop,
    })

    assert.match(html, /Banco BHD/)
    assert.match(html, /aria-label="Banco BHD"/)
  })

  it("sin acciones disponibles no pinta la tira de deslizar ni un botón suelto", () => {
    const html = renderRow({
      name: "Visa",
      logoUrl: null,
      icon: CreditCardIcon,
      description: "Tarjeta",
      restoreDisabled: true,
      onRestore: noop,
    })

    assert.match(html, /data-slot="context-menu-trigger"/)
    assert.doesNotMatch(html, /data-swipe-actions/)
    assert.doesNotMatch(html, /<button/)
  })
})
