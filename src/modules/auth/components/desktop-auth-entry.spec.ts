import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { DesktopAuthEntry } from "@/src/modules/auth/components/desktop-auth-entry"
import type { AuthActions } from "@/src/modules/auth/hooks/use-auth"
import {
  LANDING_LEGAL_PATHS,
  landingUrl,
} from "@/src/shared/constants/landing.mjs"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type MutationStub = {
  error: Error | null
  isPending: boolean
  mutate: (payload?: unknown) => void
  mutateAsync: (payload: unknown) => Promise<void>
}

function buildMutation(overrides: Partial<MutationStub> = {}): MutationStub {
  return {
    error: null,
    isPending: false,
    mutate: () => {},
    mutateAsync: async () => {},
    ...overrides,
  }
}

function buildAuth(overrides: Record<string, unknown> = {}): AuthActions {
  return {
    loginMutation: buildMutation(),
    loginWithGoogleMutation: buildMutation(),
    registerMutation: buildMutation(),
    ...overrides,
  } as unknown as AuthActions
}

describe("DesktopAuthEntry", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>

  before(async () => {
    dom = await installTestDom()
  })

  after(async () => {
    await dom?.cleanup()
  })

  let renderCount = 0

  async function renderEntry(auth: AuthActions = buildAuth()): Promise<void> {
    renderCount += 1
    await dom.render(
      createElement(DesktopAuthEntry, {
        key: `desktop-entry-${renderCount}`,
        auth,
      })
    )
  }

  it("abre en el formulario de inicio de sesión", async () => {
    await renderEntry()

    assert.match(dom.container.innerHTML, /Iniciar sesión/)
    assert.match(dom.container.innerHTML, /Correo electrónico/)
    assert.match(dom.container.innerHTML, /Regístrate/)
  })

  it("cambia al registro y vuelve al inicio de sesión", async () => {
    await renderEntry()

    clickSwitch()
    await dom.waitForScreen(() => {
      assert.match(dom.container.innerHTML, /Crear cuenta/)
      assert.match(dom.container.innerHTML, /Nombre completo/)
    })

    clickSwitch()
    await dom.waitForScreen(() => {
      assert.match(dom.container.innerHTML, /Iniciar sesión/)
    })
  })

  it("enlaza los términos y la privacidad al crear la cuenta", async () => {
    await renderEntry()

    clickSwitch()
    await dom.waitForScreen(() => {
      assert.match(dom.container.innerHTML, /Crear cuenta/)
    })

    const hrefs = Array.from(dom.container.querySelectorAll("a"), (link) =>
      link.getAttribute("href")
    )
    assert.deepEqual(hrefs, [
      landingUrl(LANDING_LEGAL_PATHS.terms),
      landingUrl(LANDING_LEGAL_PATHS.privacy),
    ])
  })

  it("no pide aceptar términos para iniciar sesión", async () => {
    await renderEntry()

    assert.doesNotMatch(dom.container.innerHTML, /Al crear una cuenta aceptas/)
  })

  function clickSwitch(): void {
    const buttons = dom.container.querySelectorAll<HTMLButtonElement>("button")
    buttons[buttons.length - 1]?.click()
  }

  it("muestra el error que devuelve el intento de sesión", async () => {
    await renderEntry(
      buildAuth({
        loginMutation: buildMutation({
          error: new Error("El correo o la contraseña no son correctos."),
        }),
      })
    )

    assert.match(dom.container.innerHTML, /Error de autenticación/)
  })

  it("bloquea el ingreso mientras la petición está en curso", async () => {
    await renderEntry(
      buildAuth({ loginMutation: buildMutation({ isPending: true }) })
    )

    assert.equal(
      dom.container.querySelector("form")?.getAttribute("aria-busy"),
      "true"
    )
    assert.match(dom.container.innerHTML, /Ingresando\.\.\./)
  })
})
