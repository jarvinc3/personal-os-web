import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { PlanningTabsList } from "@/src/modules/finance/planning/components/planning-tabs-list"
import { PLANNING_TAB_ITEMS } from "@/src/modules/finance/planning/lib/planning-tabs"
import { Tabs } from "@/src/shared/components/ui/tabs"

function renderTabsList(): string {
  return renderToStaticMarkup(
    createElement(
      Tabs,
      { value: "savings" },
      createElement(PlanningTabsList, { tab: "savings" })
    )
  )
}

function labelClassOf(html: string, label: string): string {
  const span = new RegExp(`<span class="([^"]*)">${label}</span>`).exec(html)

  assert.ok(span, `${label} no aparece como texto de su pestaña`)

  return span[1]
}

describe("PlanningTabsList", () => {
  it("pinta una pestaña por tab", () => {
    const html = renderTabsList()

    const tabCount = html.match(/role="tab"/g)?.length ?? 0

    assert.equal(tabCount, PLANNING_TAB_ITEMS.length)
  })

  it("conserva el nombre de cada pestaña aunque en móvil solo se vea el icono", () => {
    const html = renderTabsList()

    for (const item of PLANNING_TAB_ITEMS) {
      const labelClass = labelClassOf(html, item.label)

      assert.match(
        labelClass,
        /\bsr-only\b/,
        `${item.label} tiene que seguir en el árbol de accesibilidad`
      )
      assert.match(
        labelClass,
        /\bmd:not-sr-only\b/,
        `${item.label} vuelve a verse desde md`
      )
    }
  })
})
