import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { registerServiceWorker } from "./register-service-worker.ts"

describe("registerServiceWorker sin navegador", () => {
  it("no intenta registrar donde no hay ventana", async () => {
    assert.equal(await registerServiceWorker(), null)
  })
})

describe("registerServiceWorker en el navegador", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>

  before(async () => {
    dom = await installTestDom()
  })

  after(async () => {
    await dom?.cleanup()
  })

  it("registra el service worker en la raíz", async () => {
    const registered: { path: string; scope?: string }[] = []
    Object.defineProperty(globalThis.navigator, "serviceWorker", {
      configurable: true,
      value: {
        register: async (path: string, options?: RegistrationOptions) => {
          registered.push({ path, scope: options?.scope })
          return { scope: "/" }
        },
      },
    })

    const registration = await registerServiceWorker()

    assert.deepEqual(registered, [{ path: "/sw.js", scope: "/" }])
    assert.equal(registration?.scope, "/")
  })

  it("devuelve null cuando el navegador rechaza el registro", async () => {
    Object.defineProperty(globalThis.navigator, "serviceWorker", {
      configurable: true,
      value: {
        register: async () => {
          throw new Error("sin permiso")
        },
      },
    })

    assert.equal(await registerServiceWorker(), null)
  })
})
