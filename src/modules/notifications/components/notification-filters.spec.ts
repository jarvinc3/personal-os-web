import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { NotificationFilters } from "@/src/modules/notifications/components/notification-filters"

const MODULES = ["finance", "agenda"] as const

function renderFilters(
  overrides: Partial<Parameters<typeof NotificationFilters>[0]> = {}
): string {
  return renderToStaticMarkup(
    createElement(NotificationFilters, {
      readFilter: "all",
      unreadCount: 3,
      moduleOptions: [...MODULES],
      moduleFilter: null,
      onReadFilterChange: () => {},
      onModuleFilterChange: () => {},
      ...overrides,
    })
  )
}

describe("NotificationFilters", () => {
  it("cuenta las no leídas con el total del servidor", () => {
    const html = renderFilters()

    assert.match(html, /Todas/)
    assert.match(html, /No leídas \(3\)/)
  })

  it("no inventa un total de leídas: solo nombra la pestaña", () => {
    const html = renderFilters()

    assert.match(html, /Leídas/)
    assert.doesNotMatch(html, /Leídas \(/)
  })

  it("no repite el contador cuando no hay avisos", () => {
    const html = renderFilters({
      readFilter: "unread",
      unreadCount: 0,
      moduleFilter: "finance",
    })

    assert.match(html, /No leídas/)
    assert.match(html, /Leídas/)
    assert.doesNotMatch(html, /No leídas \(/)
    assert.match(html, /Finanzas/)
    assert.match(html, /aria-pressed="true"/)
  })

  it("no pinta módulos cuando no hay filtros de módulo", () => {
    const html = renderFilters({ moduleOptions: [] })

    assert.doesNotMatch(html, /Finanzas/)
    assert.doesNotMatch(html, /Filtro por app/)
  })
})
