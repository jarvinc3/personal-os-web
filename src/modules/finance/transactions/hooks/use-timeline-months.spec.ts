import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement } from "react"

import { useTimelineMonths } from "@/src/modules/finance/transactions/hooks/use-timeline-months"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  await dom?.cleanup()
})

type TimelineMonthsModel = ReturnType<typeof useTimelineMonths>

function Harness({
  onReady,
}: {
  onReady: (model: TimelineMonthsModel) => void
}) {
  const model = useTimelineMonths()
  onReady(model)
  return null
}

describe("useTimelineMonths", () => {
  it("selectMonth actualiza el mes activo y pide scroll al banner sin día", async () => {
    let model: TimelineMonthsModel | null = null
    await dom.render(
      createElement(Harness, {
        onReady: (next) => {
          model = next
        },
      })
    )
    assert.ok(model)

    const target = new Date(2025, 2, 14)
    await act(async () => {
      model.selectMonth(target)
    })

    assert.equal(model.activeMonthKey, "2025-03")
    assert.equal(model.scrollRequest?.monthKey, "2025-03")
    assert.equal(model.scrollRequest?.dateKey, null)
    assert.equal(model.pickerDate.getTime(), target.getTime())
  })

  it("goToCurrentMonth vuelve al mes actual y pide scroll al banner sin día", async () => {
    let model: TimelineMonthsModel | null = null
    await dom.render(
      createElement(Harness, {
        onReady: (next) => {
          model = next
        },
      })
    )
    assert.ok(model)

    await act(async () => {
      model.selectMonth(new Date(2025, 2, 14))
    })
    await act(async () => {
      model.goToCurrentMonth()
    })

    assert.equal(model.activeMonthKey, model.currentMonthKey)
    assert.equal(model.scrollRequest?.monthKey, model.currentMonthKey)
    assert.equal(model.scrollRequest?.dateKey, null)
  })
})
