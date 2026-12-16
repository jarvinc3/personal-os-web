import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type DrawerModule = typeof import("@/src/shared/components/ui/drawer")
type HeaderModule = typeof import("@/src/shared/components/sheets/sheet-header")

let drawer: DrawerModule
let header: HeaderModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  drawer = await import("@/src/shared/components/ui/drawer")
  header = await import("@/src/shared/components/sheets/sheet-header")
})

after(async () => {
  await dom?.cleanup()
})

async function renderHeader(
  props: Parameters<HeaderModule["SheetHeader"]>[0]
): Promise<void> {
  await dom.render(
    createElement(
      drawer.Drawer,
      { open: true, onOpenChange: () => {} },
      createElement(
        drawer.DrawerContent,
        null,
        createElement(header.SheetHeader, props)
      )
    )
  )
  await dom.waitForScreen(() => {
    assert.ok(
      window.document.querySelector('[data-slot="drawer-popup"]'),
      "la hoja no montó"
    )
  })
}

function closeButton(label = "Cerrar"): HTMLButtonElement | null {
  return window.document.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`
  )
}

describe("SheetHeader", () => {
  it("cierra con la X del encabezado", async () => {
    let closed = 0
    await renderHeader({
      title: "Detalle",
      onClose: () => {
        closed += 1
      },
    })

    const button = closeButton()
    assert.ok(button, "falta la X de cierre")
    await act(async () => {
      button.click()
    })

    assert.equal(closed, 1)
  })

  it("respeta la etiqueta accesible y convive con las acciones", async () => {
    await renderHeader({
      title: "Revisar",
      actions: createElement("button", { "aria-label": "Ayuda" }, "?"),
      onClose: () => {},
      closeLabel: "Salir del modo foco",
    })

    assert.ok(closeButton("Salir del modo foco"), "falta la X con su etiqueta")
    assert.ok(closeButton("Ayuda"), "falta la acción del encabezado")
  })

  it("no pinta la X si la hoja no la pide o está cargando", async () => {
    await renderHeader({ title: "Detalle" })
    assert.equal(closeButton(), null)

    await renderHeader({ title: "Detalle", pending: true, onClose: () => {} })
    assert.equal(closeButton(), null)
  })
})
