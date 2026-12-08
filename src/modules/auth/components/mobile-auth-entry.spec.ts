import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"

import { MobileAuthEntry } from "@/src/modules/auth/components/mobile-auth-entry"
import type { AuthActions } from "@/src/modules/auth/hooks/use-auth"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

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

const AUTH = {
  loginMutation: buildMutation(),
  loginWithGoogleMutation: buildMutation(),
  registerMutation: buildMutation(),
} as unknown as AuthActions

describe("MobileAuthEntry", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>
  let originalWidth = 0

  before(async () => {
    dom = await installTestDom()
    originalWidth = window.innerWidth
  })

  after(async () => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: originalWidth,
    })
    await dom?.cleanup()
  })

  let renderCount = 0

  async function renderEntry(onNavigate?: (url: string) => void) {
    renderCount += 1
    await dom.render(
      createElement(
        TestNextRouter,
        {
          key: `mobile-entry-${renderCount}`,
          initialPath: "/welcome",
          onNavigate,
        },
        createElement(MobileAuthEntry, { auth: AUTH })
      )
    )
  }

  it("abre la hoja de sesión desde el botón del teléfono", async () => {
    const navigations: string[] = []
    await renderEntry((url) => navigations.push(url))

    const button = dom.container.querySelector<HTMLButtonElement>(
      'button[aria-label="Iniciar sesión"]'
    )
    assert.ok(button)

    button.click()

    await dom.waitForScreen(() => {
      assert.ok(
        navigations.some((url) => url.includes("sheet=login-sheet")),
        `navegaciones: ${navigations.join(", ")}`
      )
    })
  })

  it("no pinta nada fuera del teléfono", async () => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 1200,
    })

    await renderEntry()

    assert.equal(
      dom.container.querySelector('button[aria-label="Iniciar sesión"]'),
      null
    )
  })
})
