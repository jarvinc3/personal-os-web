import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ProposalApprovedState } from "./proposal-approved-state.tsx"

function renderState(
  props: Parameters<typeof ProposalApprovedState>[0]
): string {
  return renderToStaticMarkup(createElement(ProposalApprovedState, props))
}

describe("ProposalApprovedState", () => {
  it("avisa que el producto se está aprobando", () => {
    const html = renderState({
      isApproving: true,
      approvalError: null,
      retryId: null,
      onApprove: () => {},
      onBack: () => {},
    })

    assert.match(html, /Aprobando el producto/)
    assert.doesNotMatch(html, /Volver a propuestas/)
  })

  it("muestra el fallo con reintento y la vuelta a propuestas", () => {
    const html = renderState({
      isApproving: false,
      approvalError: "Producto no encontrado",
      retryId: "account-1",
      onApprove: () => {},
      onBack: () => {},
    })

    assert.match(html, /Producto no encontrado/)
    assert.match(html, /Volver a propuestas/)
  })

  it("mantiene el fallo y la vuelta mientras el reintento corre", () => {
    const html = renderState({
      isApproving: true,
      approvalError: "Producto no encontrado",
      retryId: "account-1",
      onApprove: () => {},
      onBack: () => {},
    })

    assert.match(html, /Aprobando el producto/)
    assert.match(html, /Producto no encontrado/)
    assert.match(html, /Volver a propuestas/)
  })
})
