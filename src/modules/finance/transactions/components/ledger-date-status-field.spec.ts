import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createElement } from "react"
import { ClockIcon } from "lucide-react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type LedgerDateStatusFieldModule =
  typeof import("@/src/modules/finance/transactions/components/transactions-list/ledger-date-status-field")
type WheelFieldModule =
  typeof import("@/src/shared/components/forms/wheel-field")

let dom: Awaited<ReturnType<typeof installTestDom>>
let field: LedgerDateStatusFieldModule
let wheel: WheelFieldModule

before(async () => {
  dom = await installTestDom()
  field =
    await import("@/src/modules/finance/transactions/components/transactions-list/ledger-date-status-field")
  wheel = await import("@/src/shared/components/forms/wheel-field")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function renderLedgerField(): Promise<void> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(field.LedgerDateStatusField, {
        date: {
          value: "2026-12-15T12:00",
          onChange: () => {},
        },
        status: {
          value: "PENDING",
          label: "Pagado",
          switchId: "ledger-status",
          onChange: () => {},
        },
      })
    )
  )
}

describe("LedgerDateStatusField", () => {
  it("apila el toggle debajo del selector en móvil y mantiene la fila desde sm", async () => {
    await renderLedgerField()

    const label = document.querySelector<HTMLLabelElement>(
      'label[for="ledger-status"]'
    )
    assert.ok(label, "falta la etiqueta del toggle")
    assert.match(label.textContent ?? "", /Pagado/)

    const toggle = label.closest<HTMLElement>('[data-slot="field"]')
    assert.ok(toggle, "falta el campo del toggle")
    assert.match(toggle.className, /w-full/)
    assert.match(toggle.className, /justify-between/)
    assert.match(toggle.className, /sm:w-auto/)

    const asideWrapper = toggle.parentElement
    assert.ok(asideWrapper, "falta el wrapper del aside")
    assert.match(asideWrapper.className, /w-full/)
    assert.match(asideWrapper.className, /sm:w-auto/)
    assert.match(asideWrapper.className, /order-3/)
    assert.match(asideWrapper.className, /sm:order-2/)

    const row = asideWrapper.parentElement
    assert.ok(row, "falta la fila del selector y el toggle")
    assert.match(row.className, /flex-col/)
    assert.match(row.className, /sm:flex-row/)
    assert.match(row.className, /sm:flex-wrap/)

    const trigger = row.querySelector<HTMLButtonElement>(
      '[data-slot="collapsible-trigger"]'
    )
    assert.ok(trigger, "falta el disparador de fecha y hora")
    assert.match(trigger.className, /min-w-0/)
    assert.match(trigger.className, /w-full/)
    assert.match(trigger.className, /sm:flex-1/)
    assert.match(trigger.className, /order-1/)
  })

  it("en móvil el toggle queda debajo del panel abierto y en escritorio conserva la fila", async () => {
    await dom.render(
      createElement(
        wheel.WheelField,
        {
          valueLabel: "9:07 a. m.",
          icon: ClockIcon,
          defaultOpen: true,
          stackAsideOnMobile: true,
          aside: createElement("span", null, "toggle"),
        },
        createElement("span", null, "rueda")
      )
    )

    const aside = Array.from(document.querySelectorAll("span")).find(
      (item) => item.textContent === "toggle"
    )
    assert.ok(aside, "falta el aside")
    const asideWrapper = aside.parentElement
    const row = asideWrapper?.parentElement
    assert.ok(asideWrapper && row, "falta el contenedor del WheelField")
    const content = row.querySelector<HTMLElement>(
      '[data-slot="collapsible-content"]'
    )
    assert.ok(content, "falta el panel abierto de la rueda")
    assert.equal(content.parentElement, row)

    assert.match(row.className, /flex-col/)
    assert.match(row.className, /sm:flex-row/)
    assert.match(asideWrapper.className, /order-3/)
    assert.match(asideWrapper.className, /sm:order-2/)
    assert.match(content.className, /order-2/)
    assert.match(content.className, /sm:order-3/)
    assert.match(content.className, /sm:basis-full/)
  })

  it("mantiene en fila el aside de WheelField cuando no se pide apilar", async () => {
    await dom.render(
      createElement(
        wheel.WheelField,
        {
          valueLabel: "9:07 a. m.",
          icon: ClockIcon,
          aside: createElement("span", null, "extra"),
        },
        createElement("span", null, "contenido")
      )
    )

    const extra = Array.from(document.querySelectorAll("span")).find(
      (item) => item.textContent === "extra"
    )
    assert.ok(extra, "falta el aside")
    const row = extra.parentElement?.parentElement
    assert.ok(row, "falta la fila del WheelField")
    assert.match(row.className, /items-center/)
    assert.doesNotMatch(row.className, /flex-col/)
  })
})
