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

function renderDeck(deployed: boolean): string {
  return renderToStaticMarkup(
    createElement(InstitutionDeck, {
      items: [],
      display: DISPLAY,
      cycleOffset: 0,
      deployed,
      bouncing: false,
      onCycle: () => {},
      onSelect: () => {},
    })
  )
}

function deckClasses(html: string): string[] {
  const wrapper = /<div class="([^"]*)" data-sidebar-swipe-ignore=""/.exec(html)

  assert.ok(wrapper, "el carrusel tiene que pintar su contenedor")

  return wrapper[1].split(" ")
}

describe("InstitutionDeck", () => {
  it("desplegado mide lo mismo que la tarjeta", () => {
    const classes = deckClasses(renderDeck(true))

    assert.ok(
      classes.includes(INSTITUTION_CARD_HEIGHT_CLASS),
      "el alto del carrusel sigue el de la tarjeta"
    )
    assert.ok(
      !classes.includes("h-80"),
      "sin el alto de la pila no queda hueco sobre los puntos"
    )
  })

  it("apilado deja espacio a las tarjetas que se asoman", () => {
    const classes = deckClasses(renderDeck(false))

    assert.ok(
      classes.includes("h-80"),
      "la pila conserva el alto donde se ven las tarjetas de atrás"
    )
    assert.ok(
      !classes.includes(INSTITUTION_CARD_HEIGHT_CLASS),
      "las tarjetas de atrás no se recortan"
    )
  })

  it("con dos instituciones el carrusel se anuncia y acepta teclado", () => {
    const institutions: FinanceInstitution[] = [
      {
        id: "inst-1",
        name: "Banco Uno",
        color: "#1B4332",
        logoUrl: null,
        country: "DO",
        isActive: true,
      },
      {
        id: "inst-2",
        name: "Banco Dos",
        color: "#334155",
        logoUrl: null,
        country: "DO",
        isActive: true,
      },
    ]
    const items = buildInstitutionStackItems({
      institutions,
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
