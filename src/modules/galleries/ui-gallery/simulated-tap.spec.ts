import assert from "node:assert/strict"
import { afterEach, describe, it } from "node:test"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type ToastPayload = { text1: string; text2?: string }

const originalInfo = appToast.info

function captureInfo(): ToastPayload[] {
  const payloads: ToastPayload[] = []
  appToast.info = (payload: ToastPayload) => {
    payloads.push(payload)
  }
  return payloads
}

afterEach(() => {
  appToast.info = originalInfo
})

describe("simulatedTap", () => {
  it("avisa qué acción no se ejecutó", () => {
    const payloads = captureInfo()

    simulatedTap("Editar")

    assert.deepEqual(payloads, [{ text1: "Toque simulado", text2: "Editar" }])
  })

  it("explica por defecto que la acción no se ejecuta", () => {
    const payloads = captureInfo()

    simulatedTap()

    assert.deepEqual(payloads, [
      { text1: "Toque simulado", text2: "La acción no se ejecuta" },
    ])
  })
})
