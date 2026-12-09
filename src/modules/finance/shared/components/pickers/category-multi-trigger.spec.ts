import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement } from "react"

import type { FinanceCategory } from "@/src/modules/finance/shared/types/entities.types"
import type { CategoryMultiTrigger as CategoryMultiTriggerComponent } from "@/src/modules/finance/shared/components/pickers/category-multi-trigger"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

const CATEGORIES: FinanceCategory[] = [
  {
    id: "category-food",
    name: "Comida",
    icon: "utensils",
    color: "#22C55E",
    parentId: null,
    isSystem: false,
    type: "EXPENSE",
    createdAt: "2026-12-01T12:00:00.000Z",
  },
  {
    id: "category-home",
    name: "Casa",
    icon: "house",
    color: null,
    parentId: null,
    isSystem: true,
    type: "EXPENSE",
    createdAt: "2026-12-01T12:00:00.000Z",
  },
]

let dom: Awaited<ReturnType<typeof installTestDom>>
let CategoryMultiTrigger: typeof CategoryMultiTriggerComponent

before(async () => {
  dom = await installTestDom()
  // Base UI decide al cargar si hay navegador: el módulo entra tras el DOM.
  ;({ CategoryMultiTrigger } =
    await import("@/src/modules/finance/shared/components/pickers/category-multi-trigger"))
})

after(async () => {
  await dom?.cleanup()
})

async function mountTrigger(onRemove: (categoryId: string) => void) {
  await dom.render(
    createElement(CategoryMultiTrigger, {
      categories: CATEGORIES,
      onClick: () => {},
      onRemove,
    })
  )
}

function removeButton(categoryName: string): HTMLButtonElement {
  const button = dom.container.querySelector<HTMLButtonElement>(
    `[aria-label="Quitar ${categoryName}"]`
  )

  assert.ok(button, `no encontré el botón de quitar ${categoryName}`)
  return button
}

describe("CategoryMultiTrigger", () => {
  it("quita una categoría con el Button de shadcn y conserva su nombre", async () => {
    const removed: string[] = []
    await mountTrigger((categoryId) => removed.push(categoryId))

    const button = removeButton("Comida")

    assert.equal(button.dataset.slot, "button")
    assert.equal(dom.container.querySelector("button button"), null)

    await act(async () => {
      button.click()
    })

    assert.deepEqual(removed, ["category-food"])
  })
})
