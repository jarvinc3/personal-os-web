import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { AuthPasswordField } from "@/src/modules/auth/components/auth-password-field"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type FieldStub = {
  value: string
  name: string
  onChange: (value: string) => void
  onBlur: () => void
  ref: () => void
}

function buildField(overrides: Partial<FieldStub> = {}): FieldStub {
  return {
    value: "Secreta123",
    name: "password",
    onChange: () => {},
    onBlur: () => {},
    ref: () => {},
    ...overrides,
  }
}

describe("AuthPasswordField", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>

  before(async () => {
    dom = await installTestDom()
  })

  after(async () => {
    await dom?.cleanup()
  })

  let renderCount = 0

  async function renderField({
    isLocked = false,
    errorMessage,
  }: {
    isLocked?: boolean
    errorMessage?: string
  } = {}): Promise<HTMLInputElement> {
    renderCount += 1
    await dom.render(
      createElement(AuthPasswordField<Record<string, string>>, {
        key: `password-field-${renderCount}`,
        field: buildField() as never,
        inputId: "password-field",
        label: "Contraseña",
        autoComplete: "current-password",
        isLocked,
        errorMessage,
        placeholder: "********",
      })
    )

    const input = dom.container.querySelector("input")
    assert.ok(input)
    return input
  }

  it("oculta la contraseña y ofrece mostrarla", async () => {
    const input = await renderField()

    assert.equal(input.value, "Secreta123")
    assert.equal(input.type, "password")
    assert.equal(input.getAttribute("autocomplete"), "current-password")
    assert.match(dom.container.innerHTML, /Mostrar contraseña/)
  })

  it("muestra la contraseña al tocar el ojo y la vuelve a ocultar", async () => {
    await renderField()

    const toggle = dom.container.querySelector<HTMLButtonElement>(
      'button[aria-label="Mostrar contraseña"]'
    )
    assert.ok(toggle)
    toggle.click()

    await dom.waitForScreen(() => {
      assert.equal(dom.container.querySelector("input")?.type, "text")
      assert.equal(
        dom.container.querySelector("button")?.getAttribute("aria-label"),
        "Ocultar contraseña"
      )
    })

    dom.container.querySelector<HTMLButtonElement>("button")?.click()

    await dom.waitForScreen(() => {
      assert.equal(dom.container.querySelector("input")?.type, "password")
    })
  })

  it("muestra el error del campo", async () => {
    await renderField({ errorMessage: "Mínimo 6 caracteres" })

    const input = dom.container.querySelector("input")
    assert.equal(input?.getAttribute("aria-invalid"), "true")
    assert.match(dom.container.innerHTML, /Mínimo 6 caracteres/)
  })

  it("no deja revelar ni escribir mientras el formulario está ocupado", async () => {
    const input = await renderField({ isLocked: true })

    const toggle = dom.container.querySelector<HTMLButtonElement>("button")
    assert.equal(input.disabled, true)
    assert.equal(toggle?.disabled, true)
  })
})
