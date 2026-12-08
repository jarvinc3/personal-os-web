import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import {
  MerchantCard,
  type MerchantCardCategory,
  type MerchantCardSource,
} from "@/src/modules/finance/merchants/components/merchant-card"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "en-US",
}

const CATEGORY: MerchantCardCategory = {
  name: "Comida",
  icon: "comida",
  color: "#AA0000",
}

function merchant(
  overrides: Partial<MerchantCardSource> = {}
): MerchantCardSource {
  return {
    name: "Colmado",
    logoUrl: null,
    ...overrides,
  }
}

function render(input: {
  source?: MerchantCardSource
  category?: MerchantCardCategory | null
  variant?: "full" | "compact" | "inline"
  size?: "list" | "header"
  duplicate?: boolean
  suggested?: boolean
  selected?: boolean
  disabled?: boolean
  href?: string
  onPress?: () => void
  footer?: string
}): string {
  return renderToStaticMarkup(
    createElement(MerchantCard, {
      merchant: input.source ?? merchant(),
      category: input.category ?? null,
      display: DISPLAY,
      variant: input.variant,
      size: input.size,
      duplicate: input.duplicate,
      suggested: input.suggested,
      selected: input.selected,
      disabled: input.disabled,
      href: input.href,
      onPress: input.onPress,
      footer: input.footer,
    })
  )
}

describe("MerchantCard completa", () => {
  it("sin categoria se pinta en chip de reserva y sin gasto", () => {
    const html = render({})

    assert.match(html, /Sin categoría/)
    assert.doesNotMatch(html, /Gasto del mes/)
    assert.doesNotMatch(html, /mov\. este mes/)
  })

  it("con categoria se tine del color y muestra el gasto del mes", () => {
    const html = render({
      category: CATEGORY,
      source: merchant({ monthSpend: "1200.00", monthMovements: 3 }),
    })

    assert.match(html, /color-mix\(in srgb, #AA0000 10%, var\(--card\)\)/)
    assert.match(html, /Gasto del mes/)
    assert.match(html, /1,200\.00/)
    assert.match(html, /3 mov\. este mes/)
  })

  it("un comercio sin movimientos lo dice", () => {
    assert.match(
      render({ source: merchant({ monthMovements: 0 }) }),
      /Sin movimientos este mes/
    )
  })

  it("el encabezado suma los alias y el aviso de sugerida", () => {
    const html = render({
      size: "header",
      suggested: true,
      source: merchant({ aliases: ["Colmadito", "La esquina"] }),
    })

    assert.match(html, /También: Colmadito, La esquina/)
    assert.match(html, /Sugerida/)
  })

  it("la lista no repite los alias", () => {
    const html = render({ source: merchant({ aliases: ["Colmadito"] }) })

    assert.doesNotMatch(html, /También/)
  })

  it("avisa del posible duplicado", () => {
    assert.match(render({ duplicate: true }), /Duplicado/)
  })

  it("marca la seleccion y el estado deshabilitado", () => {
    const selected = render({ selected: true })
    const disabled = render({ disabled: true })

    assert.match(selected, /ring-2 ring-primary/)
    assert.match(disabled, /cursor-not-allowed opacity-50/)
  })

  it("navega con href y deja de ser enlace cuando esta deshabilitada", () => {
    const link = render({ href: "/finance/merchants/m-1" })
    const blocked = render({
      href: "/finance/merchants/m-1",
      disabled: true,
      onPress: () => {},
    })
    const plain = render({ disabled: true })

    assert.match(link, /<a [^>]*href="\/finance\/merchants\/m-1"/)
    assert.match(blocked, /<button/)
    assert.match(blocked, /disabled=""/)
    assert.doesNotMatch(plain, /<a |<button/)
  })

  it("sin destino se puede pulsar y sin accion queda un contenedor", () => {
    assert.match(render({ onPress: () => {} }), /<button/)
    assert.match(render({}), /^<div/)
  })
})

describe("MerchantCard compacta", () => {
  it("el pie de contexto envuelve la fila en una card", () => {
    const html = render({ variant: "compact", footer: "Vence hoy" })

    assert.match(html, /Vence hoy/)
    assert.match(html, /border-t border-border\/60/)
  })

  it("con categoria el pie de contexto no pinta el borde de la card", () => {
    const html = render({
      variant: "compact",
      footer: "Vence hoy",
      category: CATEGORY,
    })

    assert.match(html, /border-transparent/)
  })

  it("muestra el icono de la categoria y la marca de seleccion", () => {
    const html = render({
      variant: "compact",
      category: CATEGORY,
      selected: true,
      duplicate: true,
    })

    assert.match(html, /comida/)
    assert.match(html, /lucide-check/)
    assert.match(html, /Duplicado/)
  })

  it("navega, se pulsa o se queda como contenedor", () => {
    assert.match(
      render({ variant: "compact", href: "/finance/merchants/m-1" }),
      /<a /
    )
    assert.match(render({ variant: "compact", onPress: () => {} }), /<button/)
    assert.match(render({ variant: "compact", disabled: true }), /^<div/)
  })
})

describe("MerchantCard en linea", () => {
  it("menciona el comercio con su categoria", () => {
    const html = render({ variant: "inline", category: CATEGORY })

    assert.match(html, /Colmado/)
    assert.match(html, /comida/)
  })

  it("sin categoria no deja hueco de icono", () => {
    assert.doesNotMatch(render({ variant: "inline" }), /aria-hidden/)
  })

  it("navega, se pulsa o se apaga sin destino", () => {
    assert.match(
      render({ variant: "inline", href: "/finance/merchants/m-1" }),
      /<a /
    )
    assert.match(render({ variant: "inline", onPress: () => {} }), /<button/)
    assert.match(render({ variant: "inline", disabled: true }), /opacity-50/)
  })
})
