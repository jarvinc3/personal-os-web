import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type DialogModule =
  typeof import("@/src/modules/intelligence/components/gmail/gmail-connect-google-dialog")

let dom: Awaited<ReturnType<typeof installTestDom>>
let dialog: DialogModule

/**
 * El diálogo resuelve su portal al montar: el módulo se carga después del DOM
 * para que lo encuentre.
 */
before(async () => {
  dom = await installTestDom()
  dialog =
    await import("@/src/modules/intelligence/components/gmail/gmail-connect-google-dialog")
})

after(async () => {
  await dom?.cleanup()
})

type RenderOptions = {
  onOpenChange?: (open: boolean) => void
  onContinue?: () => void
}

function renderDialog({
  onOpenChange = () => {},
  onContinue = () => {},
}: RenderOptions = {}) {
  return dom.render(
    createElement(dialog.GmailConnectGoogleDialog, {
      open: true,
      onOpenChange,
      onContinue,
    })
  )
}

function button(slot: "action" | "cancel"): HTMLButtonElement {
  const element = document.querySelector<HTMLButtonElement>(
    `[data-slot="alert-dialog-${slot}"]`
  )
  assert.ok(element, `falta el botón ${slot}`)
  return element
}

function press(element: HTMLButtonElement): Promise<void> {
  return act(async () => {
    element.dispatchEvent(new window.MouseEvent("click", { bubbles: true }))
  })
}

describe("GmailConnectGoogleDialog", () => {
  it("explica el aviso de Google y cómo seguir", async () => {
    await renderDialog()

    const text = document.body.textContent ?? ""
    assert.match(text, /Google no verificó esta app/)
    assert.match(text, /Configuración avanzada/)
    assert.match(text, /Ir a Personal OS/)
    assert.match(button("cancel").textContent ?? "", /Cancelar/)
    assert.match(button("action").textContent ?? "", /Continuar con Google/)
  })

  it("solo continúa a Google cuando se confirma", async () => {
    let continued = 0
    const changes: boolean[] = []
    await renderDialog({
      onOpenChange: (open) => changes.push(open),
      onContinue: () => {
        continued += 1
      },
    })

    await press(button("cancel"))
    assert.equal(continued, 0)
    assert.deepEqual(changes, [false])

    await press(button("action"))
    assert.equal(continued, 1)
  })
})
