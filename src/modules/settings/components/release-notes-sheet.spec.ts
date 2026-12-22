import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { LATEST_RELEASE_VERSION } from "@/src/shared/constants/release-notes"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type ReleaseNotesSheetModule =
  typeof import("@/src/modules/settings/components/release-notes-sheet")

let sheet: ReleaseNotesSheetModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  Object.defineProperty(globalThis, "StorageEvent", {
    configurable: true,
    writable: true,
    value: window.StorageEvent,
  })
  sheet = await import("@/src/modules/settings/components/release-notes-sheet")
})

beforeEach(async () => {
  window.localStorage.clear()
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

function renderSheet(onMarkSeen: (version: string) => void): Promise<void> {
  return dom.render(
    createElement(
      TestNextRouter,
      { initialPath: "/finance?sheet=release-notes-sheet" },
      createElement(sheet.ReleaseNotesSheet, {
        lastSeenVersion: "0.1.0",
        onMarkSeen,
      })
    )
  )
}

function footerButton(label: string): HTMLButtonElement | null {
  return (
    Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        "[data-slot='drawer-footer'] button"
      )
    ).find((button) => (button.textContent ?? "").includes(label)) ?? null
  )
}

describe("ReleaseNotesSheet", () => {
  it("lleva Entendido al pie primario, sin menú de tres puntos y conserva la X", async () => {
    const seen: string[] = []
    await renderSheet((version) => seen.push(version))

    await dom.waitForScreen(() => {
      assert.ok(footerButton("Entendido"), "falta Entendido en el pie")
    })
    assert.equal(
      document.querySelector('button[aria-label="Opciones de novedades"]'),
      null
    )
    assert.ok(
      document.querySelector('button[aria-label="Cerrar"]'),
      "falta la X del encabezado"
    )

    const understood = footerButton("Entendido")
    assert.ok(understood)
    await act(async () => {
      understood.click()
    })

    await dom.waitForScreen(() => {
      assert.deepEqual(seen, [LATEST_RELEASE_VERSION])
    })
  })
})
