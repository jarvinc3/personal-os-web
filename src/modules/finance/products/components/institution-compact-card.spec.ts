import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { InstitutionCompactCard } from "@/src/modules/finance/products/components/institution-compact-card"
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

function render(input: {
  model?: InstitutionCardModel
  href?: string
  selected?: boolean
  disabled?: boolean
  isPending?: boolean
  detail?: "none" | "counts" | "balance"
  meta?: string
}): string {
  return renderToStaticMarkup(
    createElement(InstitutionCompactCard, {
      card: input.model ?? card(),
      href: input.href,
      selected: input.selected ?? false,
      disabled: input.disabled ?? false,
      isPending: input.isPending ?? false,
      detail: input.detail ?? "none",
      meta: input.meta,
      onClick: () => {},
    })
  )
}

describe("InstitutionCompactCard", () => {
  it("sin detalle solo pinta el nombre de la institucion", () => {
    const html = render({})

    assert.match(html, /Banco/)
    assert.doesNotMatch(html, /2 cuentas/)
    assert.doesNotMatch(html, /Patrimonio/)
  })

  it("pinta el dato corto de la entrada del catalogo", () => {
    const html = render({ meta: "Banco · República Dominicana" })

    assert.match(html, /Banco · República Dominicana/)
  })

  it("el detalle de productos y el de patrimonio son excluyentes", () => {
    const counts = render({ detail: "counts" })
    const balance = render({ detail: "balance" })

    assert.match(counts, /2 cuentas/)
    assert.doesNotMatch(counts, /Patrimonio/)
    assert.match(balance, /Patrimonio/)
    assert.match(balance, /1,000/)
  })

  it("una cuenta en efectivo lleva su propio icono", () => {
    const html = render({
      model: card({ kind: "cash", isCash: true, name: "Efectivo" }),
      detail: "balance",
    })

    assert.match(html, /lucide-banknote/)
  })

  it("sin nombre toma el monograma para el logo", () => {
    const html = render({ model: card({ name: "", monogram: "BA" }) })

    assert.match(html, /aria-label="BA"/)
  })

  it("la tarjeta de credito usa el icono de tarjeta", () => {
    assert.match(
      render({ model: card({ kind: "cash" }) }),
      /lucide-credit-card/
    )
  })

  it("marca la seleccion y el estado deshabilitado o en curso", () => {
    assert.match(render({ selected: true }), /lucide-check/)
    assert.match(render({ disabled: true }), /cursor-not-allowed opacity-60/)
    assert.match(render({ isPending: true }), /pointer-events-none/)
  })

  it("en curso tapa la tarjeta y bloquea el boton", () => {
    const html = render({ isPending: true })

    assert.match(html, /aria-busy="true"/)
    assert.match(html, /disabled=""/)
  })

  it("navega con href y cae al boton cuando esta deshabilitada", () => {
    const link = render({ href: "/finance/products/i-1" })
    const blocked = render({ href: "/finance/products/i-1", disabled: true })

    assert.match(link, /<a [^>]*href="\/finance\/products\/i-1"/)
    assert.match(blocked, /<button/)
  })

  it("suma el aviso de descuadre y el de sin conciliar", () => {
    const both = render({
      model: card({ irregularities: { drift: true, reconciliation: true } }),
    })
    const driftOnly = render({
      model: card({ irregularities: { drift: true, reconciliation: false } }),
    })
    const reconciliationOnly = render({
      model: card({ irregularities: { drift: false, reconciliation: true } }),
    })

    assert.match(both, /Descuadre/)
    assert.match(both, /Sin conciliar/)
    assert.match(driftOnly, /Descuadre/)
    assert.doesNotMatch(driftOnly, /Sin conciliar/)
    assert.match(reconciliationOnly, /Sin conciliar/)
    assert.doesNotMatch(reconciliationOnly, /Descuadre/)
  })

  it("con varias monedas resume el saldo en la primera y cuenta las demas", () => {
    const html = render({
      detail: "balance",
      model: card({
        balanceLines: [
          { currency: "DOP", amount: "1,000" },
          { currency: "USD", amount: "10" },
        ],
      }),
    })

    assert.match(html, /DOP/)
    assert.match(html, /\+1/)
  })

  it("sin monedas nativas cae al monto total", () => {
    const html = render({
      detail: "balance",
      model: card({ balanceLines: [], balanceAmount: "DOP $1,000" }),
    })

    assert.match(html, /DOP \$1,000/)
    assert.doesNotMatch(html, /\+1/)
  })
})
