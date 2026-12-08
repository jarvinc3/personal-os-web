import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { AuthFormFooter } from "@/src/modules/auth/components/auth-form-footer"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type FooterProps = Parameters<typeof AuthFormFooter>[0]

describe("AuthFormFooter", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>

  before(async () => {
    dom = await installTestDom()
  })

  after(async () => {
    await dom?.cleanup()
  })

  async function renderFooter(overrides: Partial<FooterProps> = {}) {
    const pressed: string[] = []
    await dom.render(
      createElement(AuthFormFooter, {
        formId: "login-form",
        primaryLabel: "Iniciar sesión",
        primaryPendingLabel: "Iniciando…",
        isPrimaryPending: false,
        isGooglePending: false,
        onGooglePress: () => pressed.push("google"),
        switchPrompt: "¿No tienes cuenta?",
        switchAction: "Regístrate",
        onSwitchPress: () => pressed.push("switch"),
        ...overrides,
      })
    )
    return pressed
  }

  it("pinta la acción principal y el acceso con Google", async () => {
    await renderFooter()

    const submit = dom.container.querySelector<HTMLButtonElement>(
      'button[form="login-form"]'
    )
    assert.equal(submit?.textContent?.trim(), "Iniciar sesión")
    assert.equal(submit?.disabled, false)
    assert.match(dom.container.innerHTML, /Continuar con Google/)
    assert.match(dom.container.innerHTML, /Regístrate/)
  })

  it("bloquea el formulario mientras la petición está en curso", async () => {
    await renderFooter({ isPrimaryPending: true })

    const buttons = dom.container.querySelectorAll<HTMLButtonElement>("button")
    assert.equal(buttons[0]?.textContent?.trim(), "Iniciando…")
    assert.equal(buttons[0]?.getAttribute("aria-busy"), "true")
    for (const button of buttons) {
      assert.equal(button.disabled, true)
    }
  })

  it("cuenta que ya está conectando con Google", async () => {
    await renderFooter({ isGooglePending: true })

    assert.match(dom.container.innerHTML, /Conectando\.\.\./)
    assert.doesNotMatch(dom.container.innerHTML, /Continuar con Google/)
    assert.equal(
      dom.container.querySelectorAll<HTMLButtonElement>("button")[1]?.disabled,
      true
    )
  })

  it("avisa de cada acción que se pulsa", async () => {
    const pressed = await renderFooter()

    const buttons = dom.container.querySelectorAll<HTMLButtonElement>("button")
    buttons[1]?.click()
    buttons[2]?.click()

    assert.deepEqual(pressed, ["google", "switch"])
  })
})
