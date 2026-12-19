import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement, useCallback, useRef, useState } from "react"

import type {
  MonthKey,
  YearMonth,
} from "@/src/modules/finance/shared/lib/ledger/timeline/month-window"
import { usePrependScrollAnchor } from "@/src/modules/finance/transactions/hooks/use-timeline-scroll"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  await dom?.cleanup()
})

function monthKey(slot: YearMonth): MonthKey {
  return `${slot.year}-${String(slot.month).padStart(2, "0")}`
}

describe("usePrependScrollAnchor", () => {
  it("compensa el scroll cuando el nuevo rango antepone meses al ancla activa", async () => {
    const followed: MonthKey[] = []
    const tops = new Map<MonthKey, number>()
    let triggerFollow: (() => void) | null = null

    function Harness() {
      const [months, setMonths] = useState<readonly YearMonth[]>([
        { year: 2026, month: 2 },
        { year: 2026, month: 3 },
      ])
      const [activeMonthKey, setActiveMonthKey] = useState<MonthKey>("2026-03")
      const timelineRef = useRef<HTMLDivElement>(null)
      const followScrolledMonth = useCallback((key: MonthKey) => {
        followed.push(key)
        tops.set("2026-02", 615)
        setMonths((current) => [{ year: 2026, month: 1 }, ...current])
        setActiveMonthKey("2026-02")
      }, [])
      const followWithAnchor = usePrependScrollAnchor({
        timelineRef,
        months,
        activeMonthKey,
        followScrolledMonth,
      })
      triggerFollow = () => followWithAnchor("2026-02")

      return createElement(
        "div",
        { ref: timelineRef },
        months.map((slot) =>
          createElement("section", {
            key: monthKey(slot),
            "data-month-key": monthKey(slot),
          })
        )
      )
    }

    await dom.render(createElement(Harness))
    dom.container.style.overflowY = "auto"
    dom.container.scrollTop = 120
    Object.defineProperty(dom.container, "scrollTo", {
      configurable: true,
      value: (options: ScrollToOptions) => {
        dom.container.scrollTop = options.top ?? dom.container.scrollTop
      },
    })

    const february = dom.container.querySelector<HTMLElement>(
      '[data-month-key="2026-02"]'
    )
    assert.ok(february)
    tops.set("2026-02", 15)
    Object.defineProperty(february, "getBoundingClientRect", {
      configurable: true,
      value: () => new DOMRect(0, tops.get("2026-02") ?? 0, 0, 0),
    })

    await act(async () => {
      triggerFollow?.()
    })

    assert.deepEqual(followed, ["2026-02"])
    assert.equal(dom.container.scrollTop, 720)
  })
})
