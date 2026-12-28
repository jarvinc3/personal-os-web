import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import type { InstitutionCardModel } from "@/src/modules/finance/products"
import type { FinanceInstitutionType } from "@/src/modules/finance/shared/constants/catalog"
import { InstitutionProductStep } from "./institution-product-step.tsx"

const CARD: InstitutionCardModel = {
  kind: "institution",
  name: "Alcanza",
  monogram: "A",
  logoUrl: null,
  color: "#111111",
  isCash: false,
  productSummary: "",
  counts: null,
  balanceLabel: "Balance",
  balanceAmount: "",
  balanceLines: [],
  irregularities: { drift: false, reconciliation: false },
}

function renderStep(institutionType?: FinanceInstitutionType): string {
  return renderToStaticMarkup(
    createElement(InstitutionProductStep, {
      institutionId: "institution-1",
      name: "Alcanza",
      card: CARD,
      institutionType,
      onSkip: () => {},
    })
  )
}

describe("InstitutionProductStep", () => {
  it("ofrece cuenta, tarjeta y préstamo para un banco", () => {
    const html = renderStep("bank")

    assert.match(html, /Cuenta/)
    assert.match(html, /Tarjeta/)
    assert.match(html, /Préstamo/)
    assert.doesNotMatch(html, /Inversión/)
  })

  it("suma Inversión cuando la institución es un fondo o casa de bolsa", () => {
    const html = renderStep("broker")

    assert.match(html, /Inversión/)
    assert.match(html, /Fondos y valores/)
    assert.match(html, /Cuenta/)
    assert.match(html, /Tarjeta/)
    assert.match(html, /Préstamo/)
  })
})
