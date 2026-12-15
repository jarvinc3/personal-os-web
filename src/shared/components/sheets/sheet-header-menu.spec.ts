import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type MenuModule =
  typeof import("@/src/shared/components/sheets/sheet-header-menu")

let menu: MenuModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  menu = await import("@/src/shared/components/sheets/sheet-header-menu")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

const PLUS_ICON = ({ className }: { className?: string }) =>
  createElement("svg", { className, "aria-hidden": true })

function trigger(label: string): HTMLButtonElement | null {
  return dom.container.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`
  )
}

function menuItem(label: string): HTMLElement | null {
  return (
    Array.from(
      dom.container.ownerDocument.querySelectorAll<HTMLElement>(
        "[data-slot='dropdown-menu-item']"
      )
    ).find((item) => (item.textContent ?? "").includes(label)) ?? null
  )
}

describe("SheetHeaderMenu", () => {
  it("abre el menú de tres puntos y ejecuta la acción elegida", async () => {
    const selected: string[] = []
    await dom.render(
      createElement(
        menu.SheetHeaderMenu,
        {
          label: "Opciones de la hoja",
          actions: [
            {
              id: "new",
              label: "Nuevo",
              icon: PLUS_ICON,
              onSelect: () => selected.push("new"),
            },
          ],
        },
        null
      )
    )

    const button = trigger("Opciones de la hoja")
    assert.ok(button, "falta el botón de tres puntos")

    await act(async () => {
      button.click()
    })
    await dom.waitForScreen(() => {
      assert.ok(menuItem("Nuevo"), "falta la acción del menú")
    })

    const item = menuItem("Nuevo")
    assert.ok(item)
    await act(async () => {
      item.click()
    })

    assert.deepEqual(selected, ["new"])
  })

  it("no pinta el botón cuando no hay acciones", async () => {
    await dom.render(
      createElement(menu.SheetHeaderMenu, {
        label: "Opciones de la hoja",
        actions: [],
      })
    )

    assert.equal(trigger("Opciones de la hoja"), null)
  })
})
