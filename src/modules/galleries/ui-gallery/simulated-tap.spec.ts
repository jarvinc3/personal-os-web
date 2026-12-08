import assert from "node:assert/strict"
import { afterEach, describe, it } from "node:test"

import { simulatedTap } from "@/src/modules/galleries/ui-gallery/simulated-tap"
import { appToast } from "@/src/shared/lib/feedback/app-toast"

type ToastPayload = { text1: string; text2?: string }

type ToastRecorder = { readonly payloads: ToastPayload[] }

const originalInfo = appToast.info

/** Cambia el aviso real por un grabador y devuelve lo que se llegue a mostrar. */
function spyOnInfo(): ToastRecorder {
  const recorder: { payloads: ToastPayload[] } = { payloads: [] }
  appToast.info = (payload: ToastPayload) => {
    recorder.payloads.push(payload)
  }
  return recorder
}

afterEach(() => {
  appToast.info = originalInfo
})

describe("simulatedTap", () => {
  it("avisa qué acción no se ejecutó", () => {
    const toast = spyOnInfo()

    simulatedTap("Editar")

    assert.deepEqual(toast.payloads, [
      { text1: "Toque simulado", text2: "Editar" },
    ])
  })

  it("explica por defecto que la acción no se ejecuta", () => {
    const toast = spyOnInfo()

    simulatedTap()

    assert.deepEqual(toast.payloads, [
      { text1: "Toque simulado", text2: "La acción no se ejecuta" },
    ])
  })
})
