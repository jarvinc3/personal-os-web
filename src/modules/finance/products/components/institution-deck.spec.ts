import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { InstitutionDeck } from "@/src/modules/finance/products/components/institution-deck"
import { INSTITUTION_CARD_HEIGHT_CLASS } from "@/src/modules/finance/products/components/institution-wallet-card"
import { buildInstitutionStackItems } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "en-US",
}

function renderDeck(
  deployed: boolean,
  items: FinanceInstitution[] = []
): string {
  return renderToStaticMarkup(
    createElement(InstitutionDeck, {
      items: buildInstitutionStackItems({
        institutions: items,
        accounts: [],
        cards: [],
        loans: [],
        positions: [],
      }),
      display: DISPLAY,
      cycleOffset: 0,
      deployed,
      bouncing: false,
      onCycle: () => {},
      onSelect: () => {},
    })
  )
}

function deckWrapper(html: string): {
  classes: string[]
  style: string | null
} {
  const wrapper =
    /<div class="([^"]*)"(?: style="([^"]*)")? data-sidebar-swipe-ignore=""/.exec(
      html
    )

  assert.ok(wrapper, "el carrusel tiene que pintar su contenedor")

  return { classes: wrapper[1].split(" "), style: wrapper[2] ?? null }
}

function institutions(count: number): FinanceInstitution[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `inst-${index + 1}`,
    name: `Banco ${index + 1}`,
    color: "#1B4332",
    logoUrl: null,
    country: "DO",
    isActive: true,
  }))
}

describe("InstitutionDeck", () => {
  it("desplegado mide lo mismo que la tarjeta", () => {
    const { classes, style } = deckWrapper(renderDeck(true))

    assert.ok(
      classes.includes(INSTITUTION_CARD_HEIGHT_CLASS),
      "el alto del carrusel sigue el de la tarjeta"
    )
    assert.equal(style, null, "desplegado no lleva alto en línea")
  })

  it("apilado mide solo lo que ocupan las tarjetas que se asoman", () => {
    const { classes, style } = deckWrapper(renderDeck(false, institutions(3)))

    assert.ok(
      !classes.includes("h-80"),
      "sin el alto fijo de la pila no queda hueco sobre los puntos"
    )
    assert.ok(
      !classes.includes(INSTITUTION_CARD_HEIGHT_CLASS),
      "las tarjetas de atrás no se recortan"
    )
    assert.match(style ?? "", /height:284px/)
  })

  it("cambia el alto con una transición para que los controles no salten", () => {
    const { classes } = deckWrapper(renderDeck(false, institutions(2)))

    assert.ok(classes.includes("transition-[height]"))
    assert.ok(classes.includes("motion-reduce:transition-none"))
  })

  it("con dos instituciones el carrusel se anuncia y acepta teclado", () => {
    const items = buildInstitutionStackItems({
      institutions: institutions(2),
      accounts: [],
      cards: [],
      loans: [],
      positions: [],
    })
    const html = renderToStaticMarkup(
      createElement(InstitutionDeck, {
        items,
        display: DISPLAY,
        cycleOffset: 0,
        deployed: false,
        bouncing: false,
        onCycle: () => {},
        onSelect: () => {},
      })
    )

    assert.match(html, /role="group"/)
    assert.match(html, /aria-label="Cartera de instituciones, 1 de 2"/)
    assert.match(html, /tabindex="0"/)
  })
})
