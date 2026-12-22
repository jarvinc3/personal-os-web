import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type JumpButtonModule =
  typeof import("@/src/modules/finance/transactions/components/transactions-list/current-month-jump-button")

let dom: Awaited<ReturnType<typeof installTestDom>>
let jumpButton: JumpButtonModule

before(async () => {
  dom = await installTestDom()
  jumpButton =
    await import("@/src/modules/finance/transactions/components/transactions-list/current-month-jump-button")
})

after(async () => {
  await dom?.cleanup()
})

function createChrome(bottom = 210): HTMLDivElement {
  const chrome = document.createElement("div")
  chrome.getBoundingClientRect = () =>
    ({
      bottom,
      top: 0,
      left: 0,
      right: 0,
      width: 0,
      height: bottom,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect
  return chrome
}

function renderJumpButton({
  activeMonthKey,
  currentMonthKey,
  chrome,
  onJump = () => {},
}: {
  activeMonthKey: string
  currentMonthKey: string
  chrome: HTMLDivElement
  onJump?: () => void
}): Promise<void> {
  return dom.render(
    createElement(jumpButton.CurrentMonthJumpButton, {
      activeMonthKey,
      currentMonthKey,
      chromeRef: { current: chrome },
      onJump,
    })
  )
}

describe("CurrentMonthJumpButton", () => {
  it("flota arriba debajo del chrome sticky con fondo blur e icono primario grueso", async () => {
    const chrome = createChrome(210)
    let jumped = 0
    await renderJumpButton({
      activeMonthKey: "2027-02",
      currentMonthKey: "2026-12",
      chrome,
      onJump: () => {
        jumped += 1
      },
    })

    const button = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Ir al mes actual"]'
    )
    assert.ok(button, "falta el botón para volver al mes actual")
    assert.equal(button.style.top, "222px")
    assert.match(button.className, /backdrop-blur-md/)
    assert.match(button.className, /bg-background\/70/)
    assert.match(button.className, /text-primary/)
    assert.doesNotMatch(button.className, /bottom-\[/)

    const icon = button.querySelector("svg")
    assert.ok(icon, "falta el chevron")
    assert.match(icon.getAttribute("class") ?? "", /text-primary/)
    assert.equal(icon.getAttribute("stroke-width"), "3")
    assert.match(icon.getAttribute("class") ?? "", /lucide-chevron-up/)

    await act(async () => {
      button.click()
    })
    assert.equal(jumped, 1)
  })

  it("flota abajo con chevron hacia abajo y deja aire para sugerencias y tab bar", async () => {
    const chrome = createChrome()
    await renderJumpButton({
      activeMonthKey: "2026-10",
      currentMonthKey: "2026-12",
      chrome,
    })

    const button = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Ir al mes actual"]'
    )
    assert.ok(button, "falta el botón para volver al mes actual")
    assert.equal(button.style.top, "")
    assert.match(
      button.className,
      /bottom-\[calc\(5\.5rem\+var\(--view-suggestions-offset,0px\)\+env\(safe-area-inset-bottom\)\)\]/
    )
    assert.match(
      button.className,
      /md:bottom-\[calc\(1\.5rem\+var\(--view-suggestions-offset,0px\)\)\]/
    )
    assert.match(button.className, /backdrop-blur-md/)
    assert.match(button.className, /text-primary/)
    const icon = button.querySelector("svg")
    assert.ok(icon, "falta el chevron")
    assert.match(icon.getAttribute("class") ?? "", /lucide-chevron-down/)
    assert.equal(icon.getAttribute("stroke-width"), "3")
  })

  it("se oculta en el mes actual", async () => {
    const chrome = createChrome()
    await renderJumpButton({
      activeMonthKey: "2026-12",
      currentMonthKey: "2026-12",
      chrome,
    })

    assert.equal(
      document.querySelector('button[aria-label="Ir al mes actual"]'),
      null
    )
  })
})
