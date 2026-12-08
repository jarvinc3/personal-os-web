import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import {
  getNotificationPermission,
  isPushServiceUnavailableError,
  isWebPushSupported,
} from "./web-push-support.ts"

describe("isPushServiceUnavailableError", () => {
  it("detects AbortError from a missing browser push service", () => {
    const error = Object.assign(
      new Error("Registration failed - push service not available"),
      {
        name: "AbortError",
      }
    )

    assert.equal(isPushServiceUnavailableError(error), true)
  })

  it("detects the push-service message even without AbortError", () => {
    assert.equal(
      isPushServiceUnavailableError(new Error("Push service not available")),
      true
    )
  })

  it("returns false for unrelated errors", () => {
    assert.equal(
      isPushServiceUnavailableError(new Error("Network request failed")),
      false
    )
    assert.equal(isPushServiceUnavailableError(null), false)
    assert.equal(isPushServiceUnavailableError("abort"), false)
    assert.equal(isPushServiceUnavailableError({}), false)
  })
})

describe("isWebPushSupported", () => {
  let dom: Awaited<ReturnType<typeof installTestDom>>

  before(async () => {
    dom = await installTestDom()
  })

  after(async () => {
    await dom?.cleanup()
  })

  it("no ofrece push cuando el navegador no tiene el servicio", () => {
    assert.equal(isWebPushSupported(), false)
    assert.equal(getNotificationPermission(), "unsupported")
  })

  it("lo ofrece cuando existen el service worker, PushManager y avisos", () => {
    const windowWithPush = globalThis.window as unknown as Record<
      string,
      unknown
    >
    Object.defineProperty(windowWithPush, "PushManager", {
      configurable: true,
      value: class {},
    })
    Object.defineProperty(windowWithPush, "Notification", {
      configurable: true,
      value: { permission: "granted" },
    })
    Object.defineProperty(globalThis.navigator, "serviceWorker", {
      configurable: true,
      value: {},
    })
    Object.defineProperty(globalThis, "Notification", {
      configurable: true,
      value: { permission: "granted" },
    })

    assert.equal(isWebPushSupported(), true)
    assert.equal(getNotificationPermission(), "granted")
  })

  it("no rompe cuando falta el objeto global de avisos", () => {
    const savedWindow = globalThis.window

    Reflect.deleteProperty(globalThis, "window")
    try {
      assert.equal(isWebPushSupported(), false)
    } finally {
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        writable: true,
        value: savedWindow,
      })
    }
  })
})
