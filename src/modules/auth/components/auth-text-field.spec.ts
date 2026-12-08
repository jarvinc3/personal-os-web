import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { MailIcon } from "lucide-react"
import { createElement } from "react"

import { AuthTextField } from "@/src/modules/auth/components/auth-text-field"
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
    value: "",
    name: "email",
    onChange: () => {},
    onBlur: () => {},
    ref: () => {},
    ...overrides,
  }
}

describe("AuthTextField", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>

  before(async () => {
    dom = await installTestDom()
  })

  after(async () => {
    await dom?.cleanup()
  })

  async function renderField({
    field = buildField(),
    isLocked = false,
    errorMessage,
    onEnter,
  }: {
    field?: FieldStub
    isLocked?: boolean
    errorMessage?: string
    onEnter?: () => void
  } = {}): Promise<HTMLInputElement> {
    await dom.render(
      createElement(AuthTextField<Record<string, string>>, {
        field: field as never,
        inputId: "email-field",
        label: "Correo electrónico",
        input: {
          type: "email",
          autoComplete: "email",
          placeholder: "example@example.com",
        },
        isLocked,
        leadingIcon: MailIcon,
        errorMessage,
        onEnter,
      })
    )

    const input = dom.container.querySelector("input")
    assert.ok(input)
    return input
  }

  it("pinta la etiqueta, el valor y el autocompletado del campo", async () => {
    const input = await renderField({
      field: buildField({ value: "ana@example.com" }),
    })

    assert.match(dom.container.innerHTML, /Correo electrónico/)
    assert.equal(input.value, "ana@example.com")
    assert.equal(input.getAttribute("autocomplete"), "email")
    assert.equal(input.getAttribute("placeholder"), "example@example.com")
    assert.equal(input.getAttribute("aria-invalid"), null)
    assert.doesNotMatch(dom.container.innerHTML, /Ingresa un email válido/)
  })

  it("avisa del texto que se escribe", async () => {
    const written: string[] = []
    const input = await renderField({
      field: buildField({
        onChange: (value: string) => {
          written.push(value)
        },
      }),
    })

    writeIntoInput(input, "ana@example.com")

    assert.deepEqual(written, ["ana@example.com"])
  })

  it("muestra el error y marca el campo como inválido", async () => {
    await renderField({ errorMessage: "Ingresa un email válido" })

    const input = dom.container.querySelector("input")
    assert.equal(input?.getAttribute("aria-invalid"), "true")
    assert.match(dom.container.innerHTML, /Ingresa un email válido/)
  })

  it("deshabilita el campo mientras el formulario está ocupado", async () => {
    const input = await renderField({ isLocked: true })

    assert.equal(input.disabled, true)
  })

  it("lleva el foco al siguiente campo cuando se pulsa Enter", async () => {
    let entered = 0
    const input = await renderField({
      onEnter: () => {
        entered += 1
      },
    })

    const event = new window.KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    })
    const notCancelled = input.dispatchEvent(event)

    assert.equal(entered, 1)
    assert.equal(notCancelled, false)
    assert.equal(event.defaultPrevented, true)
  })

  it("ignora otras teclas y no exige un manejador de Enter", async () => {
    const input = await renderField({
      onEnter: () => {
        throw new Error("no debía llamarse")
      },
    })

    input.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "a", bubbles: true })
    )

    const withoutEnter = await renderField()
    withoutEnter.dispatchEvent(
      new window.KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      })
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
