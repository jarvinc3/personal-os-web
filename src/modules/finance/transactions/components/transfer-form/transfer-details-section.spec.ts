import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"
import { useForm, type FieldErrors } from "react-hook-form"

import type { TransferFormValues } from "@/src/modules/finance/transactions/lib/transfer/transfer-form"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type SectionModule =
  typeof import("@/src/modules/finance/transactions/components/transfer-form/transfer-details-section")

let dom: Awaited<ReturnType<typeof installTestDom>>
let section: SectionModule

before(async () => {
  dom = await installTestDom()
  section =
    await import("@/src/modules/finance/transactions/components/transfer-form/transfer-details-section")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function Probe({ errors }: { errors: FieldErrors<TransferFormValues> }) {
  const { control } = useForm<TransferFormValues>({
    defaultValues: {
      amount: "100",
      currency: "DOP",
      transactionDate: "2026-12-21T10:00",
      fromTarget: "account:a1",
      toTarget: "account:a2",
      status: "CONFIRMED",
      destinationPending: false,
      rail: "",
      feeAmount: "",
      exchangeRate: "",
      receivedAmount: "",
      description: "",
      notes: "",
    },
  })
  return createElement(section.TransferDetailsSection, {
    control,
    errors,
    destinationPendingId: "destination-pending",
  })
}

async function expandDetails(): Promise<void> {
  const trigger = Array.from(
    document.querySelectorAll<HTMLButtonElement>("button")
  ).find((button) => (button.textContent ?? "").includes("Detalles opcionales"))
  assert.ok(trigger, "falta el disparador de Detalles opcionales")
  await act(async () => {
    trigger.click()
  })
}

describe("TransferDetailsSection", () => {
  it("muestra la ayuda breve de la comisión debajo del campo", async () => {
    await dom.render(createElement(Probe, { errors: {} }))
    await expandDetails()

    assert.match(
      document.body.textContent ?? "",
      /Lo que cobra tu banco por hacer la transferencia\. Déjalo vacío si no hubo comisión\./
    )
    const description = document.querySelector(
      '[data-slot="field-description"]'
    )
    assert.ok(description, "falta la descripción del campo Comisión")
    assert.match(description.className, /text-xs/)
  })

  it("deja el error de validación debajo de la ayuda", async () => {
    await dom.render(
      createElement(Probe, {
        errors: { feeAmount: { message: "Monto de comisión inválido" } },
      })
    )
    await expandDetails()

    const description = document.querySelector(
      '[data-slot="field-description"]'
    )
    const error = document.querySelector('[data-slot="field-error"]')
    assert.ok(description)
    assert.ok(error)
    const content = document.body.innerHTML
    assert.ok(
      content.indexOf("Lo que cobra tu banco") <
        content.indexOf("Monto de comisión inválido")
    )
  })
})
