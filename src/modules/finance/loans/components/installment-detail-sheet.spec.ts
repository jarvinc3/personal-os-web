import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type InstallmentSheetModule =
  typeof import("@/src/modules/finance/loans/components/installment-detail-sheet")

let sheet: InstallmentSheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

const DISPLAY = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

const INSTALLMENT = {
  id: "inst-1",
  loanId: "loan-1",
  installmentNo: 1,
  dueDate: "2026-12-20",
  amount: "1000.00",
  principal: "900.00",
  interest: "100.00",
  insurance: "0.00",
  fees: "0.00",
  lateFee: "0.00",
  paidAmount: "0.00",
  status: "PENDING" as const,
  paidAt: null,
  transactionId: "tx-1",
}

before(async () => {
  dom = await installTestDom()
  sheet =
    await import("@/src/modules/finance/loans/components/installment-detail-sheet")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function menuItem(label: string): HTMLElement | null {
  return (
    Array.from(
      document.querySelectorAll<HTMLElement>('[role="menuitem"]')
    ).find((item) => (item.textContent ?? "").includes(label)) ?? null
  )
}

async function openMenu(): Promise<void> {
  const trigger = document.querySelector<HTMLButtonElement>(
    `button[aria-label="Opciones de la cuota"]`
  )
  assert.ok(trigger, "falta el menú de tres puntos")
  await act(async () => {
    trigger.click()
  })
}

describe("InstallmentDetailSheet", () => {
  it("deja Pagar cuota en el pie y Ver movimiento en el menú de tres puntos", async () => {
    const paid: number[] = []
    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(sheet.InstallmentDetailSheet, {
          open: true,
          onOpenChange: () => {},
          installment: INSTALLMENT,
          display: DISPLAY,
          canPay: true,
          onPay: () => paid.push(1),
        })
      )
    )

    const footer = document.querySelector<HTMLElement>(
      "[data-slot='drawer-footer']"
    )
    assert.ok(footer, "falta el pie de la hoja")
    const payFooter = Array.from(footer.querySelectorAll("button")).find(
      (button) => (button.textContent ?? "").includes("Pagar cuota")
    )
    assert.ok(payFooter, "falta Pagar cuota en el pie")
    assert.ok(
      document.querySelector(
        'button[aria-label="Ver los conceptos de esta hoja"]'
      ),
      "falta la ayuda del encabezado"
    )

    await openMenu()
    await dom.waitForScreen(() => {
      assert.ok(menuItem("Ver movimiento"), "falta Ver movimiento en el menú")
    })
    assert.equal(menuItem("Pagar cuota"), null)

    const link = menuItem("Ver movimiento")
    assert.ok(link)
    assert.equal(link.tagName, "A")
    assert.equal(
      link.getAttribute("href"),
      APP_ROUTES.app.financeTransaction("tx-1")
    )

    await act(async () => {
      payFooter.click()
    })
    assert.deepEqual(paid, [1])
  })

  it("pinta el detalle vacío con Pagar cuota en el pie y sin menú", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(sheet.InstallmentDetailSheet, {
          open: true,
          onOpenChange: () => {},
          installment: null,
          display: DISPLAY,
          canPay: true,
          onPay: () => {},
        })
      )
    )

    const footer = document.querySelector<HTMLElement>(
      "[data-slot='drawer-footer']"
    )
    assert.ok(
      footer && (footer.textContent ?? "").includes("Pagar cuota"),
      "falta Pagar cuota en el pie"
    )
    assert.equal(
      document.querySelector('button[aria-label="Opciones de la cuota"]'),
      null
    )
  })

  it("oculta el pie y el menú cuando la cuota no tiene acciones", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(sheet.InstallmentDetailSheet, {
          open: true,
          onOpenChange: () => {},
          installment: { ...INSTALLMENT, transactionId: null },
          display: DISPLAY,
        })
      )
    )

    assert.equal(document.querySelector("[data-slot='drawer-footer']"), null)
    assert.equal(
      document.querySelector('button[aria-label="Opciones de la cuota"]'),
      null
    )
  })
})
