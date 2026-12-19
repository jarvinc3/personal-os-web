import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { CreditCardIcon } from "lucide-react"
import { createElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ImportReviewSheetFooter } from "@/src/modules/finance/imports-review/components/import-review-sheet-footer"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

function renderFooter(input: {
  primary?: {
    label: string
    disabled?: boolean
    onClick?: () => void
  } | null
  proposalsHref?: string | null
  isPending?: boolean
}): string {
  const noop = () => {}
  const primary =
    input.primary === null
      ? null
      : {
          label: input.primary?.label ?? "Confirmar pago",
          icon: CreditCardIcon,
          disabled: input.primary?.disabled ?? false,
          onClick: input.primary?.onClick ?? noop,
        }
  const footer: ReactNode = createElement(ImportReviewSheetFooter, {
    primary,
    proposalsHref: input.proposalsHref ?? null,
    isPending: input.isPending ?? false,
    onDiscard: noop,
  })
  return renderToStaticMarkup(createElement(TestNextRouter, null, footer))
}

describe("ImportReviewSheetFooter", () => {
  it("muestra la acción principal y descartar", () => {
    const html = renderFooter({ primary: { label: "Confirmar pago" } })

    assert.match(html, /Confirmar pago/)
    assert.match(html, /Descartar/)
    assert.doesNotMatch(html, /Propuestas/)
  })

  it("agrega el enlace a Propuestas y deshabilita todo mientras guarda", () => {
    const html = renderFooter({
      primary: { label: "Asignar destino", disabled: true },
      proposalsHref: "/finance/products/email-proposals",
      isPending: true,
    })

    assert.match(html, /Propuestas/)
    assert.match(html, /href="\/finance\/products\/email-proposals"/)
    assert.match(html, /Guardando…/)
    assert.match(html, /disabled=""/)
  })

  it("sin acción principal deja solo Propuestas y Descartar", () => {
    const html = renderFooter({
      primary: null,
      proposalsHref: "/finance/products/email-proposals",
    })

    assert.match(html, /Propuestas/)
    assert.match(html, /Descartar/)
    assert.doesNotMatch(html, /Guardando…/)
  })
})
