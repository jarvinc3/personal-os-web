import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type ProposalFiltersSheetModule =
  typeof import("@/src/modules/finance/product-proposals/components/proposal-filters-sheet")

let sheet: ProposalFiltersSheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/finance/product-proposals/components/proposal-filters-sheet")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

describe("ProposalFiltersSheet", () => {
  it("no lleva pie y aplica el estado al elegirlo", async () => {
    const changes: string[] = []
    await dom.render(
      createElement(sheet.ProposalFiltersSheet, {
        open: true,
        onOpenChange: () => {},
        status: "PENDING",
        onChange: (status: string) => changes.push(status),
      })
    )

    assert.equal(document.querySelector("[data-slot='drawer-footer']"), null)
    assert.equal(document.body.textContent?.includes("Cerrar"), false)

    const option = Array.from(document.querySelectorAll("button")).find(
      (button) => (button.textContent ?? "").includes("Aprobadas")
    )
    assert.ok(option, "falta la opción Aprobadas")
    await act(async () => {
      option.click()
    })

    assert.deepEqual(changes, ["APPROVED"])
  })
})
