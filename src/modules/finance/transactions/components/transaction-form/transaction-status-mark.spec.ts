import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { TransactionStatusMark } from "@/src/modules/finance/transactions/components/transaction-form/transaction-status-mark"

describe("TransactionStatusMark", () => {
  it("anuncia el nombre del estado como imagen", () => {
    const markup = renderToStaticMarkup(
      createElement(TransactionStatusMark, { status: "CONFIRMED" })
    )

    assert.match(markup, /role="img"/)
    assert.match(markup, /aria-label="Completado"/)
  })

  it("traduce cada estado del movimiento", () => {
    const markup = renderToStaticMarkup(
      createElement("div", null, [
        createElement(TransactionStatusMark, { key: "p", status: "PENDING" }),
        createElement(TransactionStatusMark, { key: "d", status: "DECLINED" }),
        createElement(TransactionStatusMark, { key: "c", status: "CANCELLED" }),
        createElement(TransactionStatusMark, { key: "r", status: "REVERSED" }),
      ])
    )

    for (const label of ["Pendiente", "Rechazado", "Cancelado", "Revertido"]) {
      assert.match(markup, new RegExp(`aria-label="${label}"`))
    }
  })
})
