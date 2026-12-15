import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement } from "react"

import { ViewSuggestionsRow } from "@/src/modules/intelligence/components/suggestions/view-suggestions-row"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

const SUGGESTIONS: ViewSuggestion[] = [
  {
    id: "suggestion-1",
    label: "¿Cómo voy con Alimentación?",
    prompt: "Ver el detalle",
  },
  {
    id: "suggestion-2",
    label: "Tope del mes",
    prompt: "Ver el detalle",
    badge: {
      kind: "budget_limit",
      limit: "6500.00",
      currency: "DOP",
    },
  },
]

let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  await dom?.cleanup()
})

function renderRow(props: Partial<Parameters<typeof ViewSuggestionsRow>[0]>) {
  return dom.render(
    createElement(ViewSuggestionsRow, {
      suggestions: SUGGESTIONS,
      variant: "bar",
      locale: "es-DO",
      onSelect: () => {},
      ...props,
    })
  )
}

function row() {
  return dom.container.querySelector('[role="group"]')
}

function buttons(): HTMLButtonElement[] {
  return Array.from(dom.container.querySelectorAll("button"))
}

/** Observador que guarda su aviso para dispararlo cuando la fila ya no está. */
function captureResizeObserver(): {
  observed: () => number
  notify: () => Promise<void>
  restore: () => void
} {
  const installed = globalThis.ResizeObserver
  const callbacks: Array<() => void> = []
  let observedElements = 0

  globalThis.ResizeObserver = class {
    constructor(callback: () => void) {
      callbacks.push(callback)
    }
    observe() {
      observedElements += 1
    }
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver

  return {
    observed: () => observedElements,
    notify: async () => {
      await act(async () => {
        callbacks[0]?.()
      })
    },
    restore: () => {
      globalThis.ResizeObserver = installed
    },
  }
}

describe("ViewSuggestionsRow", () => {
  it("no pinta nada cuando no hay sugerencias", async () => {
    await renderRow({ suggestions: [] })

    assert.equal(row(), null)
  })

  it("pinta cada sugerencia como un botón con su etiqueta", async () => {
    await renderRow({})

    const buttons = dom.container.querySelectorAll("button")
    assert.equal(buttons.length, SUGGESTIONS.length)
    assert.match(buttons[0]?.textContent ?? "", /Alimentación/)
    assert.doesNotMatch(dom.container.innerHTML, /Tope del mes/)
    await dom.waitForScreen(() => {
      assert.match(dom.container.innerHTML, /Tope RD\$ 6,500|\$6,500/)
    })
  })

  it("marca la sugerencia elegida y avisa al elegir", async () => {
    const chosen: string[] = []
    await renderRow({
      selectedId: "suggestion-2",
      onSelect: (suggestion) => chosen.push(suggestion.id),
    })

    assert.match(dom.container.innerHTML, /ring-2 ring-success\/40/)
    dom.container.querySelector<HTMLButtonElement>("button")?.click()

    assert.deepEqual(chosen, ["suggestion-1"])
  })

  it("ofrece descartar cada sugerencia cuando hay manejador", async () => {
    const dismissed: string[] = []
    await renderRow({
      onRequestDismiss: (suggestion) => dismissed.push(suggestion.id),
    })

    const dismissButtons = dom.container.querySelectorAll(
      '[aria-label^="Descartar"]'
    )
    assert.equal(dismissButtons.length, SUGGESTIONS.length)
    ;(dismissButtons[0] as HTMLButtonElement).click()

    assert.deepEqual(dismissed, ["suggestion-1"])
  })

  it("difumina solo el borde por el que sigue habiendo contenido", async () => {
    await renderRow({})
    const wrapper = dom.container.querySelector<HTMLElement>(
      '[role="group"] > div'
    )
    const scroller = wrapper?.firstElementChild as HTMLElement | null
    assert.ok(wrapper)
    assert.ok(scroller)
    assert.equal(scroller.getAttribute("style"), null)

    const edgeClasses = () =>
      Array.from(wrapper.children)
        .filter((child) => child.tagName === "SPAN")
        .map((child) => child.className)
        .join(" ")

    const scrollTo = async (position: {
      scrollLeft: number
      clientWidth: number
      scrollWidth: number
    }) => {
      for (const [name, value] of Object.entries(position)) {
        Object.defineProperty(scroller, name, { configurable: true, value })
      }
      await act(async () => {
        scroller.dispatchEvent(new Event("scroll"))
      })
      return edgeClasses()
    }

    const bothEdges = await scrollTo({
      scrollLeft: 50,
      clientWidth: 100,
      scrollWidth: 300,
    })
    assert.match(bothEdges, /bg-gradient-to-r/)
    assert.match(bothEdges, /bg-gradient-to-l/)

    const rightEdge = await scrollTo({
      scrollLeft: 0,
      clientWidth: 100,
      scrollWidth: 300,
    })
    assert.match(rightEdge, /bg-gradient-to-l/)
    assert.doesNotMatch(rightEdge, /bg-gradient-to-r/)

    const leftEdge = await scrollTo({
      scrollLeft: 250,
      clientWidth: 100,
      scrollWidth: 300,
    })
    assert.match(leftEdge, /bg-gradient-to-r/)
    assert.doesNotMatch(leftEdge, /bg-gradient-to-l/)
  })

  it("pinta la variante de superposición con su relleno lateral", async () => {
    await renderRow({ variant: "overlay" })

    assert.match(dom.container.innerHTML, /overflow-x-auto/)
    assert.match(dom.container.innerHTML, /px-1/)
  })

  it("pinta la fila aunque el navegador no traiga observador de tamaño", async () => {
    await renderRow({})

    assert.equal(buttons().length, SUGGESTIONS.length)
  })

  it("escucha el tamaño de la fila e ignora el aviso cuando ya se fue", async () => {
    const observer = captureResizeObserver()

    try {
      await renderRow({ suggestions: [] })
      await renderRow({})
      assert.equal(observer.observed(), 1)

      await renderRow({ suggestions: [] })
      await observer.notify()
    } finally {
      observer.restore()
    }

    assert.equal(row(), null)
  })
})
