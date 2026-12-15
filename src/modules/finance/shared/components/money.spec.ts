import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { Money } from "./money.tsx"

const DISPLAY: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "en-US",
}

let dom: Awaited<ReturnType<typeof installTestDom>>
const originalRequestAnimationFrame = globalThis.requestAnimationFrame
const originalCancelAnimationFrame = globalThis.cancelAnimationFrame

function text(): string {
  return dom.container.textContent ?? ""
}

function installFrameQueue(): {
  advance: (timestamp: number) => void
  count: () => number
} {
  let nextId = 0
  let scheduled: FrameRequestCallback[] = []
  globalThis.requestAnimationFrame = (step) => {
    nextId += 1
    scheduled.push(step)
    return nextId
  }
  globalThis.cancelAnimationFrame = () => {}
  return {
    advance: (timestamp) => {
      const pending = scheduled
      scheduled = []
      act(() => {
        for (const step of pending) {
          step(timestamp)
        }
      })
    },
    count: () => scheduled.length,
  }
}

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  globalThis.requestAnimationFrame = originalRequestAnimationFrame
  globalThis.cancelAnimationFrame = originalCancelAnimationFrame
  await dom?.cleanup()
})

describe("Money", () => {
  it("en el HTML inicial muestra la cifra final formateada", () => {
    const html = renderToStaticMarkup(
      createElement(Money, { value: "125", display: DISPLAY })
    )

    assert.match(html, /DOP \$125\.00/)
  })

  it("cuenta desde cero al aparecer y anima cuando cambia el monto", async () => {
    const frames = installFrameQueue()
    await dom.render(createElement(Money, { value: "100", display: DISPLAY }))
    assert.equal(text(), "DOP $0.00")

    frames.advance(0)
    frames.advance(320)
    assert.equal(text(), "DOP $87.50")
    frames.advance(640)
    assert.equal(text(), "DOP $100.00")

    await dom.render(createElement(Money, { value: "200", display: DISPLAY }))
    frames.advance(1000)
    frames.advance(1320)
    assert.equal(text(), "DOP $187.50")
    frames.advance(1640)
    assert.equal(text(), "DOP $200.00")
  })

  it("respeta movimiento reducido y no anima", async () => {
    const frames = installFrameQueue()
    const previousMatchMedia = window.matchMedia
    window.matchMedia = ((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia

    await dom.render(createElement(Money, { value: "500", display: DISPLAY }))

    assert.equal(text(), "DOP $500.00")
    assert.equal(frames.count(), 0)
    window.matchMedia = previousMatchMedia
  })
})
