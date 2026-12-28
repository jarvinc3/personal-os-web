import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type DrawerModule = typeof import("@/src/shared/components/ui/drawer")
type DrawerProps = Parameters<DrawerModule["Drawer"]>[0]

let drawer: DrawerModule
let dom: Awaited<ReturnType<typeof installTestDom>>

/**
 * La hoja de Base UI resuelve su portal en un efecto de montaje: el módulo se
 * carga después de instalar el DOM para que lo encuentre al montar.
 */
before(async () => {
  dom = await installTestDom()
  drawer = await import("@/src/shared/components/ui/drawer")
})

after(async () => {
  await dom?.cleanup()
})

function drawerBody(): ReturnType<typeof createElement> {
  return createElement(
    drawer.DrawerHeader,
    null,
    createElement(drawer.DrawerTitle, null, "Conversaciones"),
    createElement(drawer.DrawerDescription, null, "Retoma una conversación.")
  )
}

function drawerBodyWithFooter(): ReturnType<typeof createElement> {
  return createElement(
    "div",
    null,
    drawerBody(),
    createElement(drawer.DrawerFooter, null, "Cancelar")
  )
}

function popup(): HTMLElement | null {
  return window.document.querySelector<HTMLElement>(
    '[data-slot="drawer-popup"]'
  )
}

function overlay(): HTMLElement | null {
  return window.document.querySelector<HTMLElement>(
    '[data-slot="drawer-overlay"]'
  )
}

function swipeHandle(): Element | null {
  return window.document.querySelector('[data-slot="drawer-swipe-handle"]')
}

/** La hoja monta su portal en el documento, no en el contenedor de la prueba. */
async function renderOpenDrawer(props: DrawerProps): Promise<void> {
  await dom.render(
    createElement(
      drawer.Drawer,
      { ...props, open: true, onOpenChange: () => {} },
      createElement(drawer.DrawerContent, null, drawerBody())
    )
  )
  await dom.waitForScreen(() => {
    assert.ok(popup(), "el panel de la hoja no montó")
  })
}

function setViewportWidth(width: number): void {
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: width,
  })
}

describe("Drawer", () => {
  it("avisa cuando el contenido se pinta fuera de una hoja", () => {
    assert.throws(
      () => renderToStaticMarkup(createElement(drawer.DrawerContent, null)),
      /useDrawer must be used within a Drawer/
    )
  })

  it("desliza hacia abajo en móvil y hacia la derecha en escritorio", async () => {
    setViewportWidth(390)
    await renderOpenDrawer({})
    assert.equal(popup()?.getAttribute("data-swipe-direction"), "down")
    assert.equal(popup()?.getAttribute("data-swipe-axis"), "y")

    setViewportWidth(1280)
    await renderOpenDrawer({})
    assert.equal(popup()?.getAttribute("data-swipe-direction"), "right")
    assert.equal(popup()?.getAttribute("data-swipe-axis"), "x")
  })

  it("respeta la dirección que le pasa la pantalla", async () => {
    setViewportWidth(390)

    await renderOpenDrawer({ swipeDirection: "up" })
    assert.equal(popup()?.getAttribute("data-swipe-direction"), "up")
    assert.equal(popup()?.getAttribute("data-swipe-axis"), "y")

    await renderOpenDrawer({ swipeDirection: "left" })
    assert.equal(popup()?.getAttribute("data-swipe-direction"), "left")
    assert.equal(popup()?.getAttribute("data-swipe-axis"), "x")
  })

  it("marca la hoja y su velo cuando hay puntos de anclaje", async () => {
    setViewportWidth(390)
    await renderOpenDrawer({ snapPoints: [0.5, 1] })

    assert.equal(popup()?.hasAttribute("data-snap-points"), true)
    assert.equal(overlay()?.hasAttribute("data-snap-points"), true)
  })

  it("no deja una lista vacía de puntos de anclaje como si hubiera", async () => {
    setViewportWidth(390)
    await renderOpenDrawer({ snapPoints: [], snapPoint: null })

    assert.equal(popup()?.hasAttribute("data-snap-points"), false)
    assert.equal(overlay()?.hasAttribute("data-snap-points"), false)
  })

  it("separa el pie con un borde y un padding superior corto", async () => {
    await dom.render(
      createElement(
        drawer.Drawer,
        { open: true, onOpenChange: () => {} },
        createElement(drawer.DrawerContent, null, drawerBodyWithFooter())
      )
    )
    await dom.waitForScreen(() => {
      assert.ok(popup(), "el panel de la hoja no montó")
    })

    const footer = window.document.querySelector('[data-slot="drawer-footer"]')
    assert.ok(footer, "falta el pie de la hoja")
    assert.match(footer.className, /border-t/)
    assert.match(footer.className, /pt-3/)
  })

  it("pinta el asa de arrastre solo cuando la pantalla la pide", async () => {
    setViewportWidth(390)

    await renderOpenDrawer({ showSwipeHandle: true })
    assert.ok(swipeHandle(), "falta el asa de arrastre")

    await renderOpenDrawer({})
    assert.equal(swipeHandle(), null)
  })
})
