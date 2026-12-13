import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import type { RowContextAction } from "@/src/shared/components/lists/row-context-menu"

type MenuModule =
  typeof import("@/src/shared/components/lists/row-context-menu")

let menu: MenuModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  menu = await import("@/src/shared/components/lists/row-context-menu")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

const PENCIL_ICON = ({ className }: { className?: string }) =>
  createElement("svg", { className, "aria-hidden": true })

function action(
  id: string,
  label: string,
  onSelect: () => void
): RowContextAction {
  return { id, label, icon: PENCIL_ICON, onSelect }
}

function trigger(): HTMLElement {
  const found = dom.container.querySelector<HTMLElement>(
    "[data-slot='context-menu-trigger']"
  )
  assert.ok(found, "no encontré el disparador del menú")
  return found
}

async function openMenu(): Promise<void> {
  await act(async () => {
    trigger().dispatchEvent(
      new window.MouseEvent("contextmenu", {
        bubbles: true,
        cancelable: true,
        clientX: 12,
        clientY: 12,
      })
    )
  })
}

function menuItem(label: string): HTMLElement | null {
  return (
    Array.from(
      dom.container.ownerDocument.querySelectorAll<HTMLElement>(
        "[data-slot='context-menu-item']"
      )
    ).find((item) => (item.textContent ?? "").includes(label)) ?? null
  )
}

describe("RowContextMenu", () => {
  it("pinta la card sin menú hasta que se pide", async () => {
    await dom.render(
      createElement(
        menu.RowContextMenu,
        { actions: [action("edit", "Editar", () => {})] },
        createElement("p", null, "Ana Pérez")
      )
    )

    assert.match(dom.container.textContent ?? "", /Ana Pérez/)
    assert.equal(menuItem("Editar"), null)
  })

  it("abre las acciones de la card y «Seleccionar» al mantener presionada o pedir el menú", async () => {
    await dom.render(
      createElement(
        menu.RowContextMenu,
        {
          actions: [action("edit", "Editar", () => {})],
          onSelectRow: () => {},
        },
        createElement("p", null, "Ana Pérez")
      )
    )

    await openMenu()

    await dom.waitForScreen(() => {
      assert.ok(menuItem("Editar"), "falta la acción de la card")
      assert.ok(menuItem("Seleccionar"), "falta «Seleccionar»")
    })
  })

  it("resalta la card mientras el menú está abierto", async () => {
    await dom.render(
      createElement(
        menu.RowContextMenu,
        { actions: [action("edit", "Editar", () => {})] },
        createElement("p", null, "Ana Pérez")
      )
    )

    assert.equal(trigger().hasAttribute("data-popup-open"), false)

    await openMenu()

    await dom.waitForScreen(() => {
      assert.equal(trigger().hasAttribute("data-popup-open"), true)
    })
  })

  it("empieza la selección con «Seleccionar»", async () => {
    const selected: number[] = []
    await dom.render(
      createElement(
        menu.RowContextMenu,
        { actions: [], onSelectRow: () => selected.push(1) },
        createElement("p", null, "Ana Pérez")
      )
    )

    await openMenu()
    await dom.waitForScreen(() => {
      assert.ok(menuItem("Seleccionar"), "falta «Seleccionar»")
    })

    const select = menuItem("Seleccionar")
    assert.ok(select)
    await act(async () => {
      select.click()
    })

    assert.deepEqual(selected, [1])
  })

  it("ejecuta la acción elegida", async () => {
    const tapped: string[] = []
    await dom.render(
      createElement(
        menu.RowContextMenu,
        {
          actions: [action("edit", "Editar", () => tapped.push("edit"))],
          onSelectRow: () => {},
        },
        createElement("p", null, "Ana Pérez")
      )
    )

    await openMenu()
    await dom.waitForScreen(() => {
      assert.ok(menuItem("Editar"), "falta la acción de la card")
    })

    const edit = menuItem("Editar")
    assert.ok(edit)
    await act(async () => {
      edit.click()
    })

    assert.deepEqual(tapped, ["edit"])
  })
})
