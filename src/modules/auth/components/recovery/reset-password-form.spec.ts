import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { ResetPasswordForm } from "@/src/modules/auth/components/recovery/reset-password-form"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type ResetPasswordFormProps = Parameters<typeof ResetPasswordForm>[0]

describe("ResetPasswordForm", () => {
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
  }: Partial<ResetPasswordFormProps> = {}): Promise<void> {
    renderCount += 1
    await dom.render(
      createElement(ResetPasswordForm, {
        key: `reset-password-${renderCount}`,
        formId: "reset-password-form",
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

  function writeField(index: number, value: string): void {
    const input = dom.container.querySelectorAll("input")[index]
    assert.ok(input)
    writeIntoInput(input, value)
  }

  it("pide la contraseña nueva dos veces", async () => {
    await renderForm()

    assert.match(dom.container.innerHTML, /Contraseña nueva/)
    assert.match(dom.container.innerHTML, /Repite la contraseña/)
    assert.match(dom.container.innerHTML, /Guardar contraseña/)
    assert.equal(dom.container.querySelectorAll("input").length, 2)
  })

  it("avisa de una contraseña que no cumple la política", async () => {
    await renderForm()

    writeField(0, "corta")
    writeField(1, "corta")
    submitForm()

    await dom.waitForScreen(() => {
      assert.match(dom.container.innerHTML, /al menos 6 caracteres/)
    })
  })

  it("avisa de la primera regla que falta", async () => {
    await renderForm()

    writeField(0, "secret123")
    writeField(1, "secret123")
    submitForm()

    await dom.waitForScreen(() => {
      assert.match(dom.container.innerHTML, /al menos una mayúscula/)
    })
  })

  it("avisa cuando las dos contraseñas no coinciden", async () => {
    const submitted: string[] = []
    await renderForm({
      onSubmit: (password) => {
        submitted.push(password)
      },
    })

    writeField(0, "Secreta123")
    writeField(1, "Secreta124")
    submitForm()

    await dom.waitForScreen(() => {
      assert.match(dom.container.innerHTML, /Las contraseñas no coinciden/)
    })
    assert.equal(submitted.length, 0)
  })

  it("entrega la contraseña nueva al enviar", async () => {
    const submitted: string[] = []
    await renderForm({
      onSubmit: (password) => {
        submitted.push(password)
      },
    })

    writeField(0, "Secreta123")
    writeField(1, "Secreta123")
    submitForm()

    await dom.waitForScreen(() => {
      assert.deepEqual(submitted, ["Secreta123"])
    })
  })

  it("muestra el error del cambio y bloquea mientras guarda", async () => {
    await renderForm({
      isPending: true,
      error: new Error("La contraseña no cumple la política de seguridad."),
    })

    const button = dom.container.querySelector<HTMLButtonElement>(
      'button[form="reset-password-form"]'
    )

    assert.match(dom.container.innerHTML, /No se pudo guardar la contraseña/)
    assert.match(dom.container.innerHTML, /política de seguridad/)
    assert.equal(button?.disabled, true)
    for (const input of dom.container.querySelectorAll("input")) {
      assert.equal(input.disabled, true)
    }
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
