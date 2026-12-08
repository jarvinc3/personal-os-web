import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { NotificationsBlockedState } from "@/src/modules/notifications/components/notifications-blocked-state"

function renderBlockedState(
  overrides: Partial<Parameters<typeof NotificationsBlockedState>[0]> = {}
): string {
  return renderToStaticMarkup(
    createElement(NotificationsBlockedState, {
      state: "disabled",
      preferencesSheet: createElement("div", null, "Hoja de preferencias"),
      onOpenPreferences: () => {},
      onRetry: () => {},
      isRetrying: false,
      ...overrides,
    })
  )
}

describe("NotificationsBlockedState", () => {
  it("explica que los avisos están apagados y lleva a preferencias", () => {
    const html = renderBlockedState()

    assert.match(html, /desactivadas en tus preferencias/)
    assert.match(html, /Configurar notificaciones/)
    assert.match(html, /Hoja de preferencias/)
    assert.doesNotMatch(html, /No se pudieron cargar/)
  })

  it("pinta la carga con huecos mientras llega la lista", () => {
    const html = renderBlockedState({ state: "loading" })

    assert.match(html, /aria-hidden/)
    assert.doesNotMatch(html, /desactivadas en tus preferencias/)
  })

  it("deja reintentar cuando la lista no cargó", () => {
    const html = renderBlockedState({ state: "error", isRetrying: true })

    assert.match(html, /Reintentar/)
    assert.match(html, /Hoja de preferencias/)
  })
})
