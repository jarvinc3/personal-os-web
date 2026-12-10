import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import type { EmailUsageSummary } from "@/src/modules/intelligence"

import { UsageCaps } from "./usage-caps.tsx"

const CAPS: EmailUsageSummary["caps"] = {
  perMinute: 30,
  initial: { limit: 100, remaining: 60 },
  daily: { limitTokens: 10_000, usedTokens: 4_000 },
  globalCost: {
    limitUsd: 5,
    usedUsd: 1,
    alertRatio: 0.8,
    status: "OK",
  },
}

function render(caps: EmailUsageSummary["caps"]): string {
  return renderToStaticMarkup(
    createElement(UsageCaps, {
      caps,
      now: new Date("2026-01-15T12:00:00Z"),
      locale: "es-DO",
    })
  )
}

describe("UsageCaps", () => {
  it("pinta los topes sin aviso de costo mientras el gasto está en orden", () => {
    const html = render(CAPS)

    assert.match(html, /4[.\s,]?000/)
    assert.doesNotMatch(html, /Pausado|Alerta/)
  })

  it("avisa cuando la clasificación está pausada", () => {
    const html = render({
      ...CAPS,
      globalCost: { ...CAPS.globalCost, usedUsd: 5, status: "PAUSED" },
    })

    assert.match(html, /pausada/)
  })

  it("avisa cuando el gasto se pasa del umbral", () => {
    const html = render({
      ...CAPS,
      globalCost: { ...CAPS.globalCost, usedUsd: 4.5, status: "ALERT" },
    })

    assert.match(html, /Alerta/)
  })
})
