import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { PenLineIcon } from "lucide-react"
import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type SheetHeaderMenuModule =
  typeof import("@/src/shared/components/sheets/sheet-header-menu")

let menu: SheetHeaderMenuModule
let dom: Awaited<ReturnType<typeof installTestDom>>

const LABEL = "Opciones de prueba"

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

function trigger(): HTMLButtonElement | null {
  return document.querySelector<HTMLButtonElement>(
    `button[aria-label="${LABEL}"]`
  )
}

function menuItem(label: string): HTMLElement | null {
  return (
    Array.from(
      document.querySelectorAll<HTMLElement>('[role="menuitem"]')
    ).find((item) => (item.textContent ?? "").includes(label)) ?? null
  )
}

async function openMenu(): Promise<void> {
  const button = trigger()
  assert.ok(button, "falta el botón de tres puntos")
  await act(async () => {
    button.click()
  })
}

describe("SheetHeaderMenu", () => {
  it("no pinta nada sin acciones", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(menu.SheetHeaderMenu, { label: LABEL, actions: [] })
      )
    )

    assert.equal(trigger(), null)
  })

  it("abre el menú y ejecuta la acción elegida", async () => {
    const tapped: string[] = []
    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(menu.SheetHeaderMenu, {
          label: LABEL,
          actions: [
            {
              id: "edit",
              label: "Editar",
              icon: PenLineIcon,
              onSelect: () => tapped.push("edit"),
            },
          ],
        })
      )
    )

    assert.equal(menuItem("Editar"), null)
    await openMenu()
    await dom.waitForScreen(() => {
      assert.ok(menuItem("Editar"), "falta la acción del menú")
    })

    const edit = menuItem("Editar")
    assert.ok(edit)
    await act(async () => {
      edit.click()
    })

    assert.deepEqual(tapped, ["edit"])
  })

  it("pinta acciones destructivas, deshabilitadas y en curso", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(menu.SheetHeaderMenu, {
          label: LABEL,
          actions: [
            {
              id: "delete",
              label: "Eliminar",
              icon: PenLineIcon,
              destructive: true,
              onSelect: () => {},
            },
            {
              id: "disabled",
              label: "Deshabilitada",
              icon: PenLineIcon,
              disabled: true,
              onSelect: () => {},
            },
            {
              id: "busy",
              label: "En curso",
              icon: PenLineIcon,
              busy: true,
              onSelect: () => {},
            },
          ],
        })
      )
    )

    await openMenu()
    await dom.waitForScreen(() => {
      assert.ok(menuItem("Eliminar"), "falta la acción destructiva")
      assert.ok(menuItem("Deshabilitada"), "falta la acción deshabilitada")
      assert.ok(menuItem("En curso"), "falta la acción en curso")
    })
    assert.ok(
      menuItem("En curso")?.querySelector("[data-slot='spinner']"),
      "falta el indicador de espera"
    )
  })

  it("pinta una acción de navegación como enlace", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        null,
        createElement(menu.SheetHeaderMenu, {
          label: LABEL,
          actions: [
            {
              id: "movement",
              label: "Ver movimiento",
              icon: PenLineIcon,
              href: "/finance/transactions/tx-1",
            },
          ],
        })
      )
    )

    await openMenu()
    await dom.waitForScreen(() => {
      assert.ok(menuItem("Ver movimiento"), "falta el enlace del menú")
    })

    const link = menuItem("Ver movimiento")
    assert.ok(link)
    assert.equal(link.tagName, "A")
    assert.equal(link.getAttribute("href"), "/finance/transactions/tx-1")
  })
})
