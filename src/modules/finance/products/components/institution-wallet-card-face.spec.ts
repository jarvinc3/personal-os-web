import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { InstitutionWalletCardFace } from "@/src/modules/finance/products/components/institution-wallet-card-face"
import type { InstitutionCardModel } from "@/src/modules/finance/products/lib/institution-card"

function card(
  overrides: Partial<InstitutionCardModel> = {}
): InstitutionCardModel {
  return {
    kind: "institution",
    name: "Banco",
    monogram: "BA",
    logoUrl: null,
    color: "#1B4332",
    isCash: false,
    productSummary: "2 cuentas",
    counts: { accounts: 2 },
    balanceLabel: "Patrimonio",
    balanceAmount: "DOP $1,000",
    balanceLines: [{ currency: "DOP", amount: "1,000" }],
    irregularities: { drift: false, reconciliation: false },
    ...overrides,
  }
}

function render(model: InstitutionCardModel, isFront: boolean): string {
  return renderToStaticMarkup(
    createElement(InstitutionWalletCardFace, { card: model, isFront })
  )
}

describe("InstitutionWalletCardFace", () => {
  it("la cara frontal marca la banda de puntos de la tarjeta", () => {
    const band = /<div aria-hidden="true" class="absolute inset-x-6/

    assert.match(render(card(), true), band)
    assert.doesNotMatch(render(card(), false), band)
  })

  it("una cuenta en efectivo lleva su propio icono", () => {
    const html = render(card({ isCash: true, kind: "cash" }), false)

    assert.match(html, /lucide-banknote/)
    assert.match(html, /lucide-credit-card/)
  })

  it("sin nombre toma el monograma para el logo", () => {
    assert.match(render(card({ name: "" }), false), /aria-label="BA"/)
  })

  it("sin conteos resume los productos en texto", () => {
    const html = render(card({ counts: null }), false)

    assert.match(html, /2 cuentas/)
    assert.match(html, /Patrimonio/)
  })

  it("sin monedas nativas cae al monto total", () => {
    const html = render(card({ balanceLines: [] }), false)

    assert.match(html, /DOP \$1,000/)
  })

  it("con varias monedas una linea por divisa y tipografia menor", () => {
    const html = render(
      card({
        balanceLines: [
          { currency: "DOP", amount: "1,000" },
          { currency: "USD", amount: "10" },
        ],
      }),
      false
    )

    assert.match(html, /text-lg/)
    assert.match(html, /1,000/)
    assert.match(html, /10/)
  })
})
