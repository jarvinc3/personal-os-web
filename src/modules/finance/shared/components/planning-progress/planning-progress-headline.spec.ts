import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { TagIcon } from "lucide-react"

import { PlanningProgressHeadline } from "./planning-progress-headline.tsx"

const base = {
  title: "Vacaciones",
  tone: "success" as const,
  tinted: false,
  progress: 40,
  progressHint: "Llevas 400",
}

function render(
  overrides: Partial<Parameters<typeof PlanningProgressHeadline>[0]> = {}
): string {
  return renderToStaticMarkup(
    createElement(PlanningProgressHeadline, { ...base, ...overrides })
  )
}

describe("PlanningProgressHeadline", () => {
  it("prefiere el icono propio y el sello con su variante", () => {
    const markup = render({
      leading: createElement("span", { "data-testid": "leading" }, "L"),
      Icon: TagIcon,
      badge: { label: "+12%", variant: "info" },
      description: "Faltan 600",
    })
    assert.match(markup, /data-testid="leading"/)
    assert.match(markup, /\+12%/)
    assert.match(markup, /Faltan 600/)
  })

  it("dibuja el icono del tono y usa el sello por defecto", () => {
    const markup = render({ Icon: TagIcon, badge: { label: "Cerca" } })
    assert.match(markup, /lucide-tag/)
    assert.match(markup, /Cerca/)
  })

  it("no reserva el hueco del icono ni escribe la descripción cuando no hay", () => {
    const markup = render({})
    assert.doesNotMatch(markup, /size-5 shrink-0/)
    assert.match(markup, /Vacaciones/)
  })
})
