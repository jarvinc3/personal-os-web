import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { LoginForm } from "@/src/modules/auth/components/login-form"
import type { LoginPayload } from "@/src/modules/auth/types/auth.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type LoginFormProps = Parameters<typeof LoginForm>[0]

/** Cada render monta un formulario nuevo: React reusa el árbol si el tipo no cambia. */
let renderCount = 0

describe("LoginForm", () => {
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
  }: Partial<LoginFormProps> = {}): Promise<void> {
    renderCount += 1
    await dom.render(
      createElement(LoginForm, {
        key: `login-form-${renderCount}`,
        formId: "login-form",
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

  it("pide correo y contraseña sin mostrar ningún error", async () => {
    await renderForm()

    assert.match(dom.container.innerHTML, /Correo electrónico/)
    assert.match(dom.container.innerHTML, /Contraseña/)
    assert.equal(dom.container.querySelectorAll("input").length, 2)
    assert.doesNotMatch(dom.container.innerHTML, /Error de autenticación/)
  })

  it("lleva a recuperar la contraseña", async () => {
    await renderForm()

    const link = [...dom.container.querySelectorAll("a")].find((element) =>
      /Olvidaste tu contraseña/.test(element.textContent ?? "")
    )

    assert.ok(link)
    assert.equal(link.getAttribute("href"), "/forgot-password")
  })

  it("avisa del correo y la contraseña que no cumplen", async () => {
    await renderForm()

    submitForm()

    await dom.waitForScreen(() => {
      assert.match(dom.container.innerHTML, /Ingresa un email válido/)
      assert.match(dom.container.innerHTML, /al menos 6 caracteres/)
    })
  })

  it("entrega el correo y la contraseña al enviar", async () => {
    const payloads: LoginPayload[] = []
    await renderForm({
      onSubmit: async (payload) => {
        payloads.push(payload)
      },
    })

    writeField(0, "ana@example.com")
    writeField(1, "Secreta123")
    submitForm()

    await dom.waitForScreen(() => {
      assert.equal(payloads.length, 1)
    })
    assert.deepEqual(payloads[0], {
      email: "ana@example.com",
      password: "Secreta123",
    })
  })

  it("muestra el error que devuelve el intento", async () => {
    await renderForm({
      error: new Error("El correo o la contraseña no son correctos."),
    })

    assert.match(dom.container.innerHTML, /Error de autenticación/)
    assert.match(dom.container.innerHTML, /no son correctos/)
  })

  it("no rompe el formulario cuando el intento falla", async () => {
    await renderForm({
      onSubmit: async () => {
        throw new Error("sin red")
      },
    })

    writeField(0, "ana@example.com")
    writeField(1, "Secreta123")
    submitForm()

    await dom.waitForScreen(() => {
      assert.equal(
        dom.container.querySelector("form")?.getAttribute("aria-busy"),
        null
      )
    })
    assert.doesNotMatch(dom.container.innerHTML, /sin red/)
  })

  it("bloquea el formulario mientras la petición está en curso", async () => {
    await renderForm({ isPending: true })

    const form = dom.container.querySelector("form")
    assert.equal(form?.getAttribute("aria-busy"), "true")
    assert.match(dom.container.innerHTML, /pointer-events-none/)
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
