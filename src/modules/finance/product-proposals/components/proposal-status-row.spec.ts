import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ProposalStatusRow } from "./proposal-status-row.tsx"

function renderRow(props: Parameters<typeof ProposalStatusRow>[0]): string {
  return renderToStaticMarkup(createElement(ProposalStatusRow, props))
}

describe("ProposalStatusRow", () => {
  it("muestra el estado elegido y abre el filtro", () => {
    const html = renderRow({ status: "PENDING", onOpen: () => {} })

    assert.match(html, /Estado/)
    assert.match(html, /Filtra las propuestas/)
    assert.match(html, /Pendientes/)
  })

  it("nombra el estado que está aplicado", () => {
    const html = renderRow({ status: "DISCARDED", onOpen: () => {} })

    assert.match(html, /Descartadas/)
  })
})
