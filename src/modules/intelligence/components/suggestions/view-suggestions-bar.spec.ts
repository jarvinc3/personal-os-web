import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { AnimatePresence } from "framer-motion"
import { act, createElement } from "react"

import type { ViewSuggestionScope } from "@/src/modules/intelligence/lib/suggestions/view-suggestions"
import type { ViewSuggestion } from "@/src/modules/intelligence/types/view-suggestions.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { useAppStore } from "@/src/shared/store/app-store"

type ViewSuggestionsBarComponent =
  (typeof import("@/src/modules/intelligence/components/suggestions/view-suggestions-bar"))["ViewSuggestionsBar"]

type FetchStub = (
  input: RequestInfo | URL,
  init?: RequestInit
) => Response | Promise<Response>

/**
 * Doble del API de la vista: guarda lo descartado y lo que se le pidió, y deja
 * retener el descarte para ver el aviso de espera.
 */
type SuggestionsApi = {
  serve: FetchStub
  requested: string[]
  holdDismiss: () => void
  releaseDismiss: () => void
}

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
    badge: { kind: "budget_limit", limit: "6500.00", currency: "DOP" },
  },
]

const OFFSET_PROPERTY = "--view-suggestions-offset"
const DISMISS_PATH = "/intelligence/view-suggestions/"

let dom: Awaited<ReturnType<typeof installTestDom>>
let ViewSuggestionsBar: ViewSuggestionsBarComponent
let queryClient: QueryClient
let viewSuggestionsKey: readonly unknown[]
let supabase: ReturnType<
  (typeof import("@/src/config/supabase/client"))["getSupabaseBrowserClient"]
>
let originalFetch: typeof fetch

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
}

function createSuggestionsApi({
  alreadyDismissed = [],
}: {
  alreadyDismissed?: readonly string[]
} = {}): SuggestionsApi {
  const requested: string[] = []
  const dismissed = new Set(alreadyDismissed)
  let dismissGate: Promise<void> | null = null
  let openGate: () => void = () => {}

  const pending = () =>
    SUGGESTIONS.filter((suggestion) => !dismissed.has(suggestion.id))

  const serve: FetchStub = async (input) => {
    const url = String(input)
    requested.push(url)
    if (!url.includes(DISMISS_PATH)) {
      return jsonResponse({ data: { suggestions: pending() } })
    }

    const gate = dismissGate
    if (gate) {
      await gate
    }
    dismissed.add(url.slice(url.indexOf(DISMISS_PATH) + DISMISS_PATH.length))
    return jsonResponse({ data: { dismissed: true } })
  }

  return {
    serve,
    requested,
    holdDismiss: () => {
      dismissGate = new Promise((resolve) => {
        openGate = resolve
      })
    },
    releaseDismiss: () => {
      openGate()
      dismissGate = null
    },
  }
}

before(async () => {
  dom = await installTestDom()
  originalFetch = globalThis.fetch
  useAppStore.setState({
    session: { token: "token-1", userId: "user-1", expiresAt: 0 },
  })
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  // El cliente de Supabase abre su canal al resolver el acceso: la prueba lo
  // crea aquí para poder cerrarlo al terminar.
  const { getSupabaseBrowserClient } =
    await import("@/src/config/supabase/client")
  supabase = getSupabaseBrowserClient()
  // Base UI decide al cargar si hay navegador: el módulo entra tras el DOM.
  const suggestionsHooks =
    await import("@/src/modules/intelligence/hooks/use-view-suggestions")
  viewSuggestionsKey = suggestionsHooks.VIEW_SUGGESTIONS_QUERY_KEY
  ;({ ViewSuggestionsBar } =
    await import("@/src/modules/intelligence/components/suggestions/view-suggestions-bar"))
})

after(async () => {
  // El cliente de Supabase abre un canal entre pestañas y un refresco de token
  // que mantienen vivo el proceso de la prueba: `dispose` los cierra.
  await supabase.auth.dispose()
  await dom?.cleanup()
  queryClient.clear()
  globalThis.fetch = originalFetch
  useAppStore.setState({ session: null })
})

/** Monta la barra contra ese doble del API, que pasa a ser la red de la prueba. */
function renderBar({
  scope,
  api,
  aboveTabBar,
}: {
  scope: ViewSuggestionScope
  api: SuggestionsApi
  aboveTabBar?: boolean
}) {
  globalThis.fetch = api.serve as typeof fetch
  queryClient.removeQueries()

  return dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(ViewSuggestionsBar, {
        scope,
        aboveTabBar,
        onSelect: () => {},
      })
    )
  )
}

/** Monta la barra bajo AnimatePresence para probar su salida animada. */
function renderBarInPresence({
  visible,
  scope,
  api,
}: {
  visible: boolean
  scope: ViewSuggestionScope
  api: SuggestionsApi
}) {
  globalThis.fetch = api.serve as typeof fetch
  queryClient.removeQueries()

  return dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(
        AnimatePresence,
        null,
        visible
          ? createElement(ViewSuggestionsBar, {
              key: "suggestions",
              scope,
              onSelect: () => {},
            })
          : null
      )
    )
  )
}

function barContainer(): HTMLElement | null {
  return dom.container.querySelector<HTMLElement>(
    '[data-slot="view-suggestions-bar"]'
  )
}

function waitForSuggestionsQuery(scope: ViewSuggestionScope) {
  return dom.waitForScreen(() => {
    assert.notEqual(
      queryClient.getQueryState([...viewSuggestionsKey, scope])?.status,
      "pending"
    )
  })
}

function offsetProperty(): string {
  return document.documentElement.style.getPropertyValue(OFFSET_PROPERTY)
}

function dismissButtons(): HTMLButtonElement[] {
  return Array.from(
    dom.container.querySelectorAll<HTMLButtonElement>(
      '[aria-label^="Descartar"]'
    )
  )
}

function dialogButton(label: string): HTMLButtonElement | null {
  const buttons = Array.from(
    window.document.querySelectorAll<HTMLButtonElement>("button")
  )
  return buttons.find((button) => button.textContent?.trim() === label) ?? null
}

/** Observador que cuenta lo que se le pide observar y cuándo lo sueltan. */
function installResizeObserverRecorder(): {
  observed: () => number
  released: () => number
  restore: () => void
} {
  const installed = globalThis.ResizeObserver
  let observedElements = 0
  let releases = 0

  globalThis.ResizeObserver = class {
    observe() {
      observedElements += 1
    }
    unobserve() {}
    disconnect() {
      releases += 1
    }
  } as unknown as typeof ResizeObserver

  return {
    observed: () => observedElements,
    released: () => releases,
    restore: () => {
      globalThis.ResizeObserver = installed
    },
  }
}

async function click(element: HTMLElement | null) {
  await act(async () => {
    element?.click()
  })
}

function discardCopy(): string {
  return window.document.body.textContent ?? ""
}

async function openDiscardDialog() {
  await click(dismissButtons()[0] ?? null)
  await dom.waitForScreen(() => {
    assert.match(discardCopy(), /No volverá a aparecer en Movimientos/)
  })
}

describe("ViewSuggestionsBar", () => {
  it("pinta las sugerencias y reserva su alto en la página", async () => {
    const api = createSuggestionsApi()

    await renderBar({
      scope: { route: "/finance/planning", view: "planning" },
      api,
    })
    await dom.waitForScreen(() => {
      assert.equal(dismissButtons().length, SUGGESTIONS.length)
    })

    assert.equal(offsetProperty(), "8px")
    assert.ok(
      api.requested.some((url) =>
        url.includes("/intelligence/view-suggestions?")
      )
    )
  })

  it("flota sobre el tab bar en móvil y pasa a un pie del shell en escritorio", async () => {
    await renderBar({
      scope: { route: "/finance/transactions" },
      api: createSuggestionsApi(),
      aboveTabBar: true,
    })
    await dom.waitForScreen(() => {
      assert.equal(dismissButtons().length, SUGGESTIONS.length)
    })

    assert.equal(barContainer()?.dataset.placement, "above-tab-bar")
    assert.match(
      barContainer()?.className ?? "",
      /bottom-\[calc\(3\.5rem\+max\(0\.75rem,env\(safe-area-inset-bottom\)\)\)\]/
    )
    assert.match(barContainer()?.className ?? "", /md:static/)
  })

  it("en una vista sin tab bar queda al borde inferior en móvil", async () => {
    await renderBar({
      scope: { route: "/home" },
      api: createSuggestionsApi(),
    })
    await dom.waitForScreen(() => {
      assert.equal(dismissButtons().length, SUGGESTIONS.length)
    })

    assert.equal(barContainer()?.dataset.placement, "bottom")
    assert.match(
      barContainer()?.className ?? "",
      /bottom-\[max\(0\.75rem,env\(safe-area-inset-bottom\)\)\]/
    )
    assert.match(barContainer()?.className ?? "", /md:static/)
  })

  it("no deja hueco reservado cuando la vista no trae sugerencias", async () => {
    const scope = { route: "/finance/planning" }
    document.documentElement.style.setProperty(OFFSET_PROPERTY, "40px")

    await renderBar({
      scope,
      api: createSuggestionsApi({
        alreadyDismissed: SUGGESTIONS.map((suggestion) => suggestion.id),
      }),
    })
    await waitForSuggestionsQuery(scope)

    assert.equal(dom.container.querySelector('[role="group"]'), null)
    assert.equal(offsetProperty(), "")
  })

  it("escucha el alto de la fila y suelta el aviso cuando desaparece", async () => {
    const scope = { route: "/finance/transactions" }
    const everyDismissed = SUGGESTIONS.map((suggestion) => suggestion.id)
    const observer = installResizeObserverRecorder()

    try {
      await renderBar({
        scope,
        api: createSuggestionsApi({ alreadyDismissed: everyDismissed }),
      })
      await renderBar({ scope, api: createSuggestionsApi() })
      await dom.waitForScreen(() => {
        assert.equal(dismissButtons().length, SUGGESTIONS.length)
      })
      assert.ok(observer.observed() >= 1, "la fila no se observa")

      await renderBar({
        scope,
        api: createSuggestionsApi({ alreadyDismissed: everyDismissed }),
      })
    } finally {
      observer.restore()
    }

    assert.equal(
      observer.released(),
      observer.observed(),
      "cada aviso que se abre se suelta"
    )
    assert.equal(offsetProperty(), "")
  })

  it("al ocultarse limpia el hueco reservado de inmediato aunque anime la salida", async () => {
    const scope = { route: "/finance/transactions" }
    const api = createSuggestionsApi()

    await renderBarInPresence({ visible: true, scope, api })
    await dom.waitForScreen(() => {
      assert.equal(dismissButtons().length, SUGGESTIONS.length)
    })
    assert.equal(offsetProperty(), "8px")

    await renderBarInPresence({ visible: false, scope, api })
    assert.equal(offsetProperty(), "")
    await dom.waitForScreen(() => {
      assert.equal(barContainer(), null)
    })
  })

  it("cierra la confirmación sin descartar cuando se cancela", async () => {
    const api = createSuggestionsApi()

    await renderBar({
      scope: {
        route: "/finance/transactions",
        sheet: "transaction-options-sheet",
      },
      api,
    })
    await dom.waitForScreen(() => {
      assert.equal(dismissButtons().length, SUGGESTIONS.length)
    })
    await openDiscardDialog()

    await click(dialogButton("Cancelar"))

    await dom.waitForScreen(() => {
      assert.equal(dialogButton("Cancelar"), null)
    })
    assert.equal(dismissButtons().length, SUGGESTIONS.length)
    assert.deepEqual(
      api.requested.filter((url) => url.includes(DISMISS_PATH)),
      []
    )
  })

  it("avisa mientras descarta y retira la sugerencia al terminar", async () => {
    const api = createSuggestionsApi()

    await renderBar({
      scope: {
        route: "/finance/transactions",
        sheet: "transaction-options-sheet",
      },
      api,
    })
    await dom.waitForScreen(() => {
      assert.equal(dismissButtons().length, SUGGESTIONS.length)
    })
    await openDiscardDialog()

    api.holdDismiss()

    try {
      await click(dialogButton("Descartar"))
      await dom.waitForScreen(() => {
        assert.match(discardCopy(), /Descartando/)
      })
    } finally {
      api.releaseDismiss()
    }

    await dom.waitForScreen(() => {
      assert.equal(dismissButtons().length, SUGGESTIONS.length - 1)
    })
    assert.equal(dialogButton("Descartar"), null)
  })

  it("confirma el descarte con el nombre de la vista y lo envía", async () => {
    const api = createSuggestionsApi()

    await renderBar({
      scope: {
        route: "/finance/transactions",
        sheet: "transaction-options-sheet",
      },
      api,
    })
    await dom.waitForScreen(() => {
      assert.equal(dismissButtons().length, SUGGESTIONS.length)
    })
    await openDiscardDialog()

    await click(dialogButton("Descartar"))

    await dom.waitForScreen(() => {
      assert.equal(dismissButtons().length, SUGGESTIONS.length - 1)
    })
    assert.equal(
      api.requested.filter((url) => url.endsWith(`${DISMISS_PATH}suggestion-1`))
        .length,
      1
    )
    assert.equal(dialogButton("Descartar"), null)
  })
})
