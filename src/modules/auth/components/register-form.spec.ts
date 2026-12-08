import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { RegisterForm } from "@/src/modules/auth/components/register-form"
import type { RegisterPayload } from "@/src/modules/auth/types/auth.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type RegisterFormProps = Parameters<typeof RegisterForm>[0]

/** Cada render monta un formulario nuevo: React reusa el árbol si el tipo no cambia. */
let renderCount = 0

describe("RegisterForm", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>

  before(async () => {
    dom = await installTestDom()
  })

  after(async () => {
    await dom?.cleanup()
  })

  async function renderForm({
    onSubmit = async () => {},
    ...overrides
  }: Partial<RegisterFormProps> = {}): Promise<void> {
    renderCount += 1
    await dom.render(
      createElement(RegisterForm, {
        key: `register-form-${renderCount}`,
        formId: "register-form",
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

  function fillValidForm(confirmPassword = "Secreta123"): void {
    writeField(0, "Ana Pérez")
    writeField(1, "ana@example.com")
    writeField(2, "Secreta123")
    writeField(3, confirmPassword)
  }

  it("pide nombre, correo y las dos contraseñas", async () => {
    await renderForm()

    assert.match(dom.container.innerHTML, /Nombre completo/)
    assert.match(dom.container.innerHTML, /Correo electrónico/)
    assert.match(dom.container.innerHTML, /Contraseña/)
    assert.match(dom.container.innerHTML, /Confirmar contraseña/)
    assert.equal(dom.container.querySelectorAll("input").length, 4)
  })

  it("avisa cuando las contraseñas no coinciden", async () => {
    const payloads: RegisterPayload[] = []
    await renderForm({
      onSubmit: async (payload) => {
        payloads.push(payload)
      },
    })

    fillValidForm("OtraClave123")
    submitForm()

    await dom.waitForScreen(() => {
      assert.match(dom.container.innerHTML, /Las contraseñas no coinciden/)
    })
    assert.equal(payloads.length, 0)
  })

  it("entrega el nombre, el correo y la contraseña sin la confirmación", async () => {
    const payloads: RegisterPayload[] = []
    await renderForm({
      onSubmit: async (payload) => {
        payloads.push(payload)
      },
    })

    fillValidForm()
    submitForm()

    await dom.waitForScreen(() => {
      assert.equal(payloads.length, 1)
    })
    assert.deepEqual(payloads[0], {
      fullName: "Ana Pérez",
      email: "ana@example.com",
      password: "Secreta123",
    })
  })

  it("avisa de cada campo que falta al enviar vacío", async () => {
    await renderForm()

    submitForm()

    await dom.waitForScreen(() => {
      assert.match(dom.container.innerHTML, /Ingresa tu nombre completo/)
      assert.match(dom.container.innerHTML, /Ingresa un email válido/)
      assert.match(dom.container.innerHTML, /al menos 6 caracteres/)
      assert.match(dom.container.innerHTML, /Confirma tu contraseña/)
    })
  })

  it("no rompe el formulario cuando el registro falla", async () => {
    await renderForm({
      onSubmit: async () => {
        throw new Error("sin red")
      },
    })

    fillValidForm()
    submitForm()

    await dom.waitForScreen(() => {
      assert.equal(
        dom.container.querySelector("form")?.getAttribute("aria-busy"),
        null
      )
    })
    assert.doesNotMatch(dom.container.innerHTML, /sin red/)
  })

  it("muestra el error del registro y bloquea el envío mientras espera", async () => {
    await renderForm({
      isPending: true,
      error: new Error("Ya existe una cuenta con este correo."),
    })

    assert.match(dom.container.innerHTML, /Error de registro/)
    assert.match(
      dom.container.innerHTML,
      /Ya existe una cuenta con este correo\./
    )
    assert.equal(
      dom.container.querySelector("form")?.getAttribute("aria-busy"),
      "true"
    )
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
