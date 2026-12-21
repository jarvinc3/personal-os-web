import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type HookModule =
  typeof import("@/src/modules/finance/cards/hooks/use-card-detail-sheets")

let dom: Awaited<ReturnType<typeof installTestDom>>
let useCardDetailSheets: HookModule["useCardDetailSheets"]

before(async () => {
  dom = await installTestDom()
  const hookModule =
    await import("@/src/modules/finance/cards/hooks/use-card-detail-sheets")
  useCardDetailSheets = hookModule.useCardDetailSheets
})

after(async () => {
  await dom?.cleanup()
})

beforeEach(async () => {
  await dom.render(null)
})

function Probe() {
  const sheets = useCardDetailSheets()
  return createElement(
    "output",
    null,
    JSON.stringify({
      open: sheets.reconciliation.open,
      currency: sheets.reconciliationCurrency,
    })
  )
}

function snapshot(): { open: boolean; currency: string | null } {
  const output = dom.container.querySelector("output")
  assert.ok(output?.textContent, "falta el estado de la hoja")
  return JSON.parse(output.textContent) as {
    open: boolean
    currency: string | null
  }
}

describe("useCardDetailSheets", () => {
  it("reads the pending currency while the reconciliation sheet is open", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        {
          initialPath:
            "/finance/institutions/inst-1/cards/card-1?sheet=card-reconciliation-sheet&currency=DOP",
        },
        createElement(Probe)
      )
    )

    assert.deepEqual(snapshot(), { open: true, currency: "DOP" })
  })

  it("ignores the currency query while the sheet is closed", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        {
          initialPath: "/finance/institutions/inst-1/cards/card-1?currency=DOP",
        },
        createElement(Probe)
      )
    )

    assert.deepEqual(snapshot(), { open: false, currency: null })
  })
})
