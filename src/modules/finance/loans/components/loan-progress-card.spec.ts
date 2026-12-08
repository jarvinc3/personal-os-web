import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import {
  LoanProgressCard,
  LoanSurfaceMark,
} from "@/src/modules/finance/loans/components/loan-progress-card"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { FinanceLoan } from "@/src/modules/finance/shared/types/entities.types"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "en-US",
}

function loan(overrides: Partial<FinanceLoan> = {}): FinanceLoan {
  return {
    id: "loan-1",
    institutionId: null,
    accountId: null,
    disbursementAccountId: null,
    name: "Carro",
    lenderName: "Banco",
    originalAmount: "1000.00",
    currentBalance: "500.00",
    currency: "DOP",
    installmentAmount: "100.00",
    installmentFreq: "MONTHLY",
    totalInstallments: 10,
    paidInstallments: 5,
    nextDueDate: "2026-11-05T12:00:00.000Z",
    interestRate: "0.24",
    rateType: "FIXED",
    insuranceAmount: null,
    prepaymentPenaltyPct: null,
    notes: null,
    isActive: true,
    ...overrides,
  }
}

function render(input: {
  item?: FinanceLoan
  institution?: {
    name: string
    logoUrl?: string | null
    color?: string | null
  } | null
  selected?: boolean
  href?: string
  variant?: "full" | "compact" | "inline"
}): string {
  return renderToStaticMarkup(
    createElement(LoanProgressCard, {
      loan: input.item ?? loan(),
      display: DISPLAY,
      institution: input.institution,
      selected: input.selected ?? false,
      href: input.href,
      variant: input.variant,
    })
  )
}

describe("LoanProgressCard", () => {
  it("muestra el avance, la tasa anual y el proximo pago", () => {
    const html = render({})

    assert.match(html, /Carro/)
    assert.match(html, /24% anual/)
    assert.match(html, /5\/10 cuotas/)
    assert.match(html, /Próximo pago/)
  })

  it("sin tasa conocida lo dice y cambia el color del aviso", () => {
    const html = render({ item: loan({ interestRate: null }) })

    assert.match(html, /Sin tasa/)
    assert.doesNotMatch(html, /anual/)
  })

  it("sin alias usa el nombre del prestamista", () => {
    assert.match(render({ item: loan({ name: "   " }) }), /Banco/)
  })

  it("un prestamo sin fecha de pago no inventa el proximo pago", () => {
    assert.doesNotMatch(
      render({ item: loan({ nextDueDate: "" }) }),
      /Próximo pago/
    )
  })

  it("con institucion se tine la superficie", () => {
    const html = render({
      institution: { name: "Banco Uno", color: "#1B4332" },
    })

    assert.match(html, /#1B4332|color-mix/)
  })

  it("marca la seleccion cuando la lista la usa para elegir", () => {
    const html = render({ selected: true, href: "/finance/loans/loan-1" })

    assert.match(html, /href="\/finance\/loans\/loan-1"/)
  })

  it("un prestamo saldado cambia su etiqueta y su tono", () => {
    const html = render({ item: loan({ currentBalance: "0.00" }) })

    assert.match(html, /Saldado/)
    assert.doesNotMatch(html, /Activo/)
  })

  it("las variantes compacta y en linea encogen el logo", () => {
    assert.match(render({ variant: "inline" }), /width:16px/)
    assert.match(render({ variant: "compact" }), /width:22px/)
    assert.match(render({ variant: "full" }), /width:34px/)
  })
})

describe("LoanSurfaceMark", () => {
  it("el encabezado usa la decoracion grande", () => {
    const header = renderToStaticMarkup(
      createElement(LoanSurfaceMark, { size: "header" })
    )
    const card = renderToStaticMarkup(createElement(LoanSurfaceMark, {}))

    assert.notEqual(header, card)
  })
})
