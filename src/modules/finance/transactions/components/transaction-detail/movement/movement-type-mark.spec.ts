import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { MovementTypeMark } from "@/src/modules/finance/transactions/components/transaction-detail/movement/movement-type-mark"
import type { FinanceTransactionType } from "@/src/modules/finance/shared/types/entities.types"

function mark(input: {
  type: FinanceTransactionType
  size?: number
  sign?: "+" | "−" | null
}): string {
  return renderToStaticMarkup(
    createElement(MovementTypeMark, {
      type: input.type,
      isTransfer: input.type === "TRANSFER",
      sign: input.sign ?? null,
      size: input.size,
    })
  )
}

describe("MovementTypeMark", () => {
  it("cada tipo tiene su icono cuando no hay logo ni emoji", () => {
    assert.match(mark({ type: "TRANSFER" }), /lucide-arrow-left-right/)
    assert.match(mark({ type: "DEBIT" }), /lucide-arrow-down-left/)
    assert.match(mark({ type: "CREDIT" }), /lucide-arrow-up-right/)
    assert.match(mark({ type: "ADJUSTMENT", sign: "+" }), /lucide-scale/)
  })

  it("el tamano grande usa el icono grande", () => {
    assert.match(mark({ type: "DEBIT", size: 28 }), /size-5/)
    assert.match(mark({ type: "DEBIT", size: 22 }), /size-4/)
  })

  it("un movimiento sin icono propio no deja hueco", () => {
    const html = renderToStaticMarkup(
      createElement(MovementTypeMark, {
        type: "TRANSFER",
        isTransfer: false,
        sign: null,
        size: 24,
      })
    )

    assert.equal(html, "")
  })

  it("el reajuste se tine segun el signo", () => {
    assert.match(
      mark({ type: "ADJUSTMENT", sign: "−" }),
      /lucide-scale[^>]*text-destructive/
    )
    assert.match(
      mark({ type: "ADJUSTMENT", sign: "+" }),
      /lucide-scale[^>]*text-success/
    )
  })
})
