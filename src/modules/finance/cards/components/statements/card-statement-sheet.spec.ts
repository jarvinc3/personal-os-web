import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import { FINANCE_CARD_STATEMENTS_QUERY_KEY } from "@/src/modules/finance/shared/types/api.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type CardStatementSheetModule =
  typeof import("@/src/modules/finance/cards/components/statements/card-statement-sheet")

let sheet: CardStatementSheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

const DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const CARD_ID = "card-1"
const STATEMENT_ID = "statement-1"

const DETAIL = {
  statement: {
    id: STATEMENT_ID,
    currency: "DOP",
    cycleStart: "2026-11-01",
    cycleEnd: "2026-11-30",
    dueDate: "2026-12-15",
    closingBalance: "1000.00",
    minimumPayment: "100.00",
    minimumSource: "MANUAL" as const,
    paidAmount: "0.00",
    remaining: "1000.00",
    status: "OPEN" as const,
  },
  movements: [],
  payments: [],
}

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/finance/cards/components/statements/card-statement-sheet")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function renderSheet(): Promise<void> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  queryClient.setQueryData(
    [...FINANCE_CARD_STATEMENTS_QUERY_KEY, CARD_ID, "detail", STATEMENT_ID],
    DETAIL
  )
  return dom.render(
    createElement(
      TestNextRouter,
      null,
      createElement(
        QueryClientProvider,
        { client: queryClient },
        createElement(sheet.CardStatementSheet, {
          open: true,
          onOpenChange: () => {},
          cardId: CARD_ID,
          statementId: STATEMENT_ID,
          display: DISPLAY,
        })
      )
    )
  )
}

function footerButton(label: string): HTMLButtonElement | null {
  return (
    Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        "[data-slot='drawer-footer'] button"
      )
    ).find((button) => (button.textContent ?? "").includes(label)) ?? null
  )
}

describe("CardStatementSheet", () => {
  it("lleva Registrar corte al pie y abre la edición del corte", async () => {
    await renderSheet()
    await dom.waitForScreen(() => {
      assert.ok(
        footerButton("Registrar corte"),
        "falta Registrar corte en el pie"
      )
    })
    assert.equal(
      document.querySelector(
        'button[aria-label="Opciones del estado de cuenta"]'
      ),
      null
    )

    const register = footerButton("Registrar corte")
    assert.ok(register)
    await act(async () => {
      register.click()
    })

    await dom.waitForScreen(() => {
      assert.ok(
        document.querySelector("#statement-minimum"),
        "falta el formulario de edición del corte"
      )
    })
    assert.equal(footerButton("Registrar corte"), null)
  })
})
