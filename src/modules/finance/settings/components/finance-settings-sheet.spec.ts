import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type FinanceSettingsSheetModule =
  typeof import("@/src/modules/finance/settings/components/finance-settings-sheet")

let sheet: FinanceSettingsSheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/finance/settings/components/finance-settings-sheet")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

describe("FinanceSettingsSheet", () => {
  it("no lleva pie y muestra su contenido", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(
          sheet.FinanceSettingsSheet,
          {
            id: "display",
            open: true,
            onOpenChange: () => {},
          },
          createElement("p", null, "Contenido de ajustes")
        )
      )
    )

    assert.equal(document.querySelector("[data-slot='drawer-footer']"), null)
    assert.match(document.body.textContent ?? "", /Visualización y panel/)
    assert.match(document.body.textContent ?? "", /Contenido de ajustes/)
  })
})
