import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { TagIcon } from "lucide-react"

import { PlanningProgressCompact } from "./planning-progress-compact.tsx"

const selectionMark = createElement("span", { "data-testid": "mark" }, "*")

const base = {
  title: "Vacaciones",
  tone: "success" as const,
  tinted: false,
  currentHint: "Llevas 400",
  currentLabel: "400",
  targetHint: "Meta",
  targetLabel: "1000",
  barWidth: 40,
  selectionMark,
}

function render(
  overrides: Partial<Parameters<typeof PlanningProgressCompact>[0]> = {}
): string {
  return renderToStaticMarkup(
    createElement(PlanningProgressCompact, { ...base, ...overrides })
  )
}

describe("PlanningProgressCompact", () => {
  it("prefiere el icono propio y el sello que le pasan", () => {
    const markup = render({
      leading: createElement("span", { "data-testid": "leading" }, "L"),
      Icon: TagIcon,
      badge: { label: "+12%", variant: "info" },
    })
    assert.match(markup, /data-testid="leading"/)
    assert.match(markup, /\+12%/)
    assert.match(markup, /data-testid="mark"/)
  })

  it("dibuja el icono del tono y la pista cuando no hay sello", () => {
    const markup = render({
      Icon: TagIcon,
      caption: "Faltan 600",
    })
    assert.match(markup, /lucide-tag/)
    assert.match(markup, /Llevas 400/)
    assert.match(markup, /Faltan 600/)
  })

  it("no reserva el hueco del icono ni pinta la línea de pie cuando no hay nada", () => {
    const markup = render({})
    assert.doesNotMatch(markup, /size-8 shrink-0/)
    assert.match(markup, /Llevas 400/)
  })
})
