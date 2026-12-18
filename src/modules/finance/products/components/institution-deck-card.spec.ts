import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { motionValue } from "framer-motion"
import { PencilIcon } from "lucide-react"

import { InstitutionDeckCard } from "@/src/modules/finance/products/components/institution-deck-card"
import { buildInstitutionStackItems } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { RowContextAction } from "@/src/shared/components/lists/row-context-menu"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

function renderCard(rowActions?: readonly RowContextAction[]): string {
  const [item] = buildInstitutionStackItems({
    institutions: [
      {
        id: "institution-1",
        name: "Banco",
        type: "bank",
        color: "#111111",
        logoUrl: null,
        country: "DO",
        isActive: true,
      },
    ],
    accounts: [],
    cards: [],
    loans: [],
    positions: [],
  })
  assert.ok(item, "la institución tiene que armar su card")

  return renderToStaticMarkup(
    createElement(InstitutionDeckCard, {
      item,
      display: DISPLAY,
      index: 0,
      frontIndex: 0,
      total: 1,
      trackWidth: 360,
      deployed: false,
      bouncing: false,
      prefersReducedMotion: true,
      isTransitionPending: false,
      isDragging: false,
      dragOffset: motionValue(0),
      rowActions,
    })
  )
}

describe("InstitutionDeckCard", () => {
  it("envuelve la card de institución con su menú contextual cuando hay acciones", () => {
    const html = renderCard([
      {
        id: "edit",
        label: "Editar institución",
        icon: PencilIcon,
        onSelect: () => {},
      },
    ])

    assert.match(html, /data-slot="context-menu-trigger"/)
    assert.match(html, /rounded-3xl/)
  })

  it("sin acciones no agrega menú contextual a la card", () => {
    const html = renderCard()

    assert.doesNotMatch(html, /data-slot="context-menu-trigger"/)
  })
})
