import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement, useState } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { InstitutionDeck } from "@/src/modules/finance/products/components/institution-deck"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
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

type DeckDom = Awaited<ReturnType<typeof installTestDom>>

describe("InstitutionDeck drag", () => {
  let dom: DeckDom

  before(async () => {
    dom = await installTestDom()
    Object.defineProperty(globalThis, "ResizeObserver", {
      configurable: true,
      writable: true,
      value: window.ResizeObserver,
    })
    Object.defineProperty(window.HTMLElement.prototype, "clientWidth", {
      configurable: true,
      get: () => 360,
    })
  })

  beforeEach(async () => {
    await dom.render(null)
  })

  after(async () => {
    await dom?.cleanup()
  })

  function pointerEvent(type: string, clientX: number, clientY: number) {
    return new window.PointerEvent(type, {
      bubbles: true,
      clientX,
      clientY,
      pointerId: 1,
      button: 0,
    })
  }

  function DragDeck({
    deployed,
    onSelect,
  }: {
    deployed: boolean
    onSelect: (item: unknown) => void
  }) {
    const items = buildInstitutionStackItems({
      institutions: institutions(2),
      accounts: [],
      cards: [],
      loans: [],
      positions: [],
    })
    const [cycleOffset, setCycleOffset] = useState(0)
    return createElement(InstitutionDeck, {
      items,
      display: DISPLAY,
      cycleOffset,
      deployed,
      bouncing: false,
      onCycle: (delta: number) => setCycleOffset((value) => value + delta),
      onSelect: (item) => onSelect(item),
    })
  }

  it("mueve todas las cards juntas y suprime el click que dispara el swipe", async () => {
    const opened: unknown[] = []
    await dom.render(
      createElement(DragDeck, {
        deployed: true,
        onSelect: (item) => opened.push(item),
      })
    )
    const cards = dom.container.querySelectorAll<HTMLButtonElement>(
      'button[aria-label^="Abrir"]'
    )
    assert.equal(cards.length, 2, "el carrusel pinta las dos cards")
    const first = cards[0]
    const second = cards[1]
    assert.ok(first && second, "faltan las cards del carrusel")

    await act(async () => {
      first.dispatchEvent(pointerEvent("pointerdown", 260, 120))
      window.dispatchEvent(pointerEvent("pointermove", 120, 122))
    })
    await act(async () => {
      await new Promise((resolve) => requestAnimationFrame(resolve))
    })
    const dragLayers = Array.from(
      dom.container.querySelectorAll<HTMLElement>(
        "[data-institution-card-drag]"
      )
    )
    assert.equal(dragLayers.length, 2, "cada card tiene su capa de arrastre")
    const transforms = dragLayers.map((layer) => layer.style.transform)
    assert.equal(
      transforms[0],
      transforms[1],
      "desplegadas, todas las cards se desplazan juntas"
    )
    assert.match(transforms[0] ?? "", /translateX\(-140px\)/)

    await act(async () => {
      window.dispatchEvent(pointerEvent("pointerup", 120, 122))
    })
    assert.match(
      dom.container
        .querySelector('[role="group"]')
        ?.getAttribute("aria-label") ?? "",
      /2 de 2/
    )
    await act(async () => {
      second.click()
    })
    assert.deepEqual(opened, [], "el click que sigue al swipe no abre la card")

    await act(async () => {
      second.dispatchEvent(pointerEvent("pointerdown", 200, 100))
      window.dispatchEvent(pointerEvent("pointerup", 200, 100))
      second.click()
    })
    assert.equal(opened.length, 1, "el toque siguiente vuelve a abrir la card")
  })

  it("apilado mueve solo la card del frente y al soltar cambia la institución", async () => {
    await dom.render(
      createElement(DragDeck, { deployed: false, onSelect: () => {} })
    )
    const cards = dom.container.querySelectorAll<HTMLButtonElement>(
      'button[aria-label^="Abrir"]'
    )
    assert.equal(cards.length, 2, "la pila pinta las dos cards")
    const first = cards[0]
    const second = cards[1]
    assert.ok(first && second, "faltan las cards de la pila")
    const dragLayersBefore = Array.from(
      dom.container.querySelectorAll<HTMLElement>(
        "[data-institution-card-drag]"
      )
    )
    const rearTransformBefore = dragLayersBefore[1]?.style.transform

    await act(async () => {
      first.dispatchEvent(pointerEvent("pointerdown", 260, 120))
      window.dispatchEvent(pointerEvent("pointermove", 120, 122))
    })
    await act(async () => {
      await new Promise((resolve) => requestAnimationFrame(resolve))
    })
    const dragLayers = Array.from(
      dom.container.querySelectorAll<HTMLElement>(
        "[data-institution-card-drag]"
      )
    )
    assert.equal(dragLayers.length, 2, "cada card tiene su capa de arrastre")
    const transforms = dragLayers.map((layer) => layer.style.transform)
    assert.match(
      transforms[0] ?? "",
      /translateX\(-140px\)/,
      "la card del frente sigue el gesto"
    )
    assert.equal(
      transforms[1],
      rearTransformBefore,
      "las cards de atrás quedan quietas mientras se arrastra"
    )

    await act(async () => {
      window.dispatchEvent(pointerEvent("pointerup", 120, 122))
    })
    assert.match(
      dom.container
        .querySelector('[role="group"]')
        ?.getAttribute("aria-label") ?? "",
      /2 de 2/
    )
  })
})
