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

describe("PlanningTabsList", () => {
  it("pinta una pestaña por tab", () => {
    const html = renderTabsList()

    const tabCount = html.match(/role="tab"/g)?.length ?? 0

    assert.equal(tabCount, PLANNING_TAB_ITEMS.length)
  })

  it("conserva el nombre de cada pestaña aunque en móvil solo se vea el icono", () => {
    const html = renderTabsList()

    for (const item of PLANNING_TAB_ITEMS) {
      assert.match(
        html,
        new RegExp(
          `<span class="sr-only[^"]*md:not-sr-only[^"]*">${item.label}</span>`
        ),
        `${item.label} tiene que seguir en el árbol de accesibilidad`
      )
    }
  })
})
