import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, createElement } from "react"

import { useGmailConnectForm } from "@/src/modules/intelligence/components/gmail/use-gmail-connect-form"
import type { EmailConnectBody } from "@/src/modules/intelligence/lib/gmail/email-connect"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

let dom: Awaited<ReturnType<typeof installTestDom>>
let queryClient: QueryClient

before(async () => {
  dom = await installTestDom()
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
})

after(async () => {
  await dom?.cleanup()
  queryClient.clear()
})

type ProbeProps = {
  onConnect: (body: EmailConnectBody) => void
}

/**
 * El período arranca vacío, así que el sondeo elige uno válido antes de enviar
 * y expone el estado del aviso como texto.
 */
function ConnectProbe({ onConnect }: ProbeProps) {
  const form = useGmailConnectForm({
    reconnect: false,
    importStartAt: null,
    senderFilter: null,
    pending: false,
    onConnect,
    onOpenChange: () => {},
  })

  return createElement(
    "div",
    null,
    createElement(
      "button",
      {
        type: "button",
        "data-slot": "period",
        onClick: () => form.setChoice("LAST_MONTH"),
      },
      "Último mes"
    ),
    createElement(
      "button",
      { type: "button", "data-slot": "submit", onClick: form.submit },
      "Conectar"
    ),
    createElement(
      "button",
      {
        type: "button",
        "data-slot": "continue",
        onClick: form.continueToGoogle,
      },
      "Continuar con Google"
    ),
    createElement(
      "button",
      {
        type: "button",
        "data-slot": "cancel",
        onClick: () => form.setGoogleNoticeOpen(false),
      },
      "Cancelar"
    ),
    createElement(
      "p",
      { "data-slot": "notice" },
      form.googleNoticeOpen ? "abierto" : "cerrado"
    )
  )
}

async function renderProbe(onConnect: (body: EmailConnectBody) => void) {
  // Desmontar reinicia el formulario: cada prueba arranca sin período elegido.
  await dom.render(null)
  await dom.render(
    createElement(
      QueryClientProvider,
      { client: queryClient },
      createElement(ConnectProbe, { onConnect })
    )
  )
}

function control(slot: string): HTMLElement {
  const element = dom.container.querySelector<HTMLElement>(
    `[data-slot="${slot}"]`
  )
  assert.ok(element, `falta el control ${slot}`)
  return element
}

function press(slot: string): Promise<void> {
  return act(async () => {
    control(slot).dispatchEvent(
      new window.MouseEvent("click", { bubbles: true })
    )
  })
}

function noticeIsOpen(): boolean {
  return control("notice").textContent === "abierto"
}

describe("useGmailConnectForm", () => {
  it("pide confirmación antes de salir a Google", async () => {
    const connected: EmailConnectBody[] = []
    await renderProbe((body) => connected.push(body))

    await press("period")
    await press("submit")

    assert.equal(noticeIsOpen(), true)
    assert.deepEqual(connected, [])
  })

  it("continúa con el cuerpo validado al confirmar", async () => {
    const connected: EmailConnectBody[] = []
    await renderProbe((body) => connected.push(body))

    await press("period")
    await press("submit")
    await press("continue")

    assert.deepEqual(connected, [{ period: "LAST_MONTH", senderFilter: null }])
    assert.equal(noticeIsOpen(), false)
  })

  it("cancelar conserva el formulario y no conecta", async () => {
    const connected: EmailConnectBody[] = []
    await renderProbe((body) => connected.push(body))

    await press("period")
    await press("submit")
    await press("cancel")

    assert.equal(noticeIsOpen(), false)
    assert.deepEqual(connected, [])

    // El período elegido sigue ahí: el siguiente envío vuelve a pedir el aviso.
    await press("submit")
    assert.equal(noticeIsOpen(), true)
    assert.deepEqual(connected, [])
  })

  it("no abre el aviso si el formulario no es válido", async () => {
    const connected: EmailConnectBody[] = []
    await renderProbe((body) => connected.push(body))

    await press("submit")

    assert.equal(noticeIsOpen(), false)
    assert.deepEqual(connected, [])
  })
})
