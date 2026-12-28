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

  it("posiciona la X a la izquierda y las acciones a la derecha en móvil", async () => {
    await renderHeader({
      title:
        "Un título largo que debe poder partirse sin chocar con los botones",
      description: "Descripción de apoyo",
      actions: createElement(
        "button",
        { type: "button", "aria-label": "Ayuda" },
        "?"
      ),
      onClose: () => {},
    })

    const close = closeButton()
    assert.ok(close, "falta la X")
    assert.match(close.className, /absolute/)
    assert.match(close.className, /top-3/)
    assert.match(close.className, /left-3/)
    assert.match(close.className, /md:static/)

    const help = closeButton("Ayuda")
    assert.ok(help, "falta la acción")
    const actions = help.parentElement
    assert.ok(actions, "falta el contenedor de acciones")
    assert.match(actions.className, /absolute/)
    assert.match(actions.className, /right-3/)
    assert.match(actions.className, /top-3/)
    assert.match(actions.className, /md:static/)

    const title = window.document.querySelector('[data-slot="drawer-title"]')
    assert.ok(title, "falta el título")
    assert.match(title.className, /break-words/)
    const content = title.parentElement
    assert.ok(content, "falta el bloque de título y descripción")
    assert.match(content.className, /gap-0\.5/)
    assert.doesNotMatch(content.className, /-space-y-2/)
    assert.match(content.className, /px-20/)
    assert.match(content.className, /text-center/)
    assert.match(content.className, /md:px-0/)
    assert.match(content.className, /md:text-left/)

    const description = window.document.querySelector(
      '[data-slot="drawer-description"]'
    )
    assert.ok(description, "falta la descripción")
    assert.match(description.className, /text-sm/)
    assert.match(description.className, /leading-tight/)
    assert.match(description.className, /break-words/)
  })

  it("conserva la acción inicial a la izquierda y su hueco en el título", async () => {
    await renderHeader({
      title: "Detalle",
      startAction: createElement(
        "button",
        { type: "button", "aria-label": "Volver" },
        "<"
      ),
    })

    assert.ok(closeButton("Volver"), "falta la acción inicial")
    const title = window.document.querySelector('[data-slot="drawer-title"]')
    const content = title?.parentElement
    assert.ok(content, "falta el bloque del título")
    assert.match(content.className, /md:px-20/)
  })
})
