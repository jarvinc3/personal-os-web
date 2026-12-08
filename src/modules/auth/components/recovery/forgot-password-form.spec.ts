import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { ForgotPasswordForm } from "@/src/modules/auth/components/recovery/forgot-password-form"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type ForgotPasswordFormProps = Parameters<typeof ForgotPasswordForm>[0]

describe("ForgotPasswordForm", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>
  let renderCount = 0

  before(async () => {
    dom = await installTestDom()
  })

  after(async () => {
    await dom?.cleanup()
  })

  async function renderForm({
    onSubmit = () => {},
    ...overrides
  }: Partial<ForgotPasswordFormProps> = {}): Promise<void> {
    renderCount += 1
    await dom.render(
      createElement(ForgotPasswordForm, {
        key: `forgot-password-${renderCount}`,
        formId: "forgot-password-form",
        isPending: false,
        error: null,
        onSubmit,
        ...overrides,
      })
    )
  }

  function submitForm(): void {
    const form = dom.container.querySelector("form")
    assert.ok(form)
    form.dispatchEvent(
      new window.Event("submit", { bubbles: true, cancelable: true })
    )
  }

  function writeEmail(value: string): void {
    const input = dom.container.querySelector("input")
    assert.ok(input)
    writeIntoInput(input, value)
  }

  it("pide el correo y ofrece volver a iniciar sesión", async () => {
    await renderForm()

    assert.match(dom.container.innerHTML, /Correo electrónico/)
    assert.match(dom.container.innerHTML, /Enviar enlace/)
    assert.match(dom.container.innerHTML, /Volver a iniciar sesión/)
    assert.equal(
      dom.container.querySelector("a")?.getAttribute("href"),
      "/login"
    )
  })

  it("avisa de un correo que no tiene forma de correo", async () => {
    await renderForm()

    writeEmail("ana")
    submitForm()

    await dom.waitForScreen(() => {
      assert.match(dom.container.innerHTML, /Ingresa un email válido/)
    })
  })

  it("entrega el correo escrito sin espacios", async () => {
    const requested: string[] = []
    await renderForm({
      onSubmit: (email) => {
        requested.push(email)
      },
    })

    writeEmail(" ana@example.com ")
    submitForm()

    await dom.waitForScreen(() => {
      assert.deepEqual(requested, ["ana@example.com"])
    })
  })

  it("muestra el error del envío", async () => {
    await renderForm({
      error: new Error("Demasiados correos. Espera unos minutos."),
    })

    assert.match(dom.container.innerHTML, /No se pudo enviar el correo/)
    assert.match(dom.container.innerHTML, /Demasiados correos/)
  })

  it("bloquea el envío mientras espera", async () => {
    await renderForm({ isPending: true })

    const form = dom.container.querySelector("form")
    const button = dom.container.querySelector<HTMLButtonElement>(
      'button[form="forgot-password-form"]'
    )

    assert.equal(form?.getAttribute("aria-busy"), "true")
    assert.equal(button?.disabled, true)
    assert.equal(dom.container.querySelector("input")?.disabled, true)
  })
})

/** React escucha el evento `input`, y su lector de valor necesita el setter nativo. */
function writeIntoInput(input: HTMLInputElement, value: string): void {
  const valueSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set

  valueSetter?.call(input, value)
  input.dispatchEvent(new window.Event("input", { bubbles: true }))
}
