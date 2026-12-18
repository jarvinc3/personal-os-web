import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TAB_SWIPE_ATTRIBUTE } from "@/src/shared/lib/interaction/tab-swipe"
import type { SwipeAction } from "@/src/shared/components/lists/swipe-action-row"

type RowModule = typeof import("@/src/shared/components/lists/swipe-action-row")

let row: RowModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  row = await import("@/src/shared/components/lists/swipe-action-row")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

const TRASH_ICON = ({ className }: { className?: string }) =>
  createElement("svg", { className, "aria-hidden": true })

function action(id: string, label: string, onSelect: () => void): SwipeAction {
  return { id, label, icon: TRASH_ICON, onSelect }
}

function strip(): HTMLElement {
  const found = dom.container.querySelector<HTMLElement>("[data-swipe-actions]")
  assert.ok(found, "no encontré la tira de acciones")
  return found
}

function content(): HTMLElement {
  const found = dom.container.querySelector<HTMLElement>("[data-swipe-content]")
  assert.ok(found, "no encontré la superficie deslizable")
  return found
}

function pointerEvent(
  type: string,
  clientX: number,
  clientY: number
): PointerEvent {
  return new window.PointerEvent(type, {
    bubbles: true,
    clientX,
    clientY,
    pointerId: 1,
    button: 0,
  })
}

async function swipeDown(): Promise<void> {
  await act(async () => {
    content().dispatchEvent(pointerEvent("pointerdown", 200, 100))
    window.dispatchEvent(pointerEvent("pointermove", 196, 60))
    window.dispatchEvent(pointerEvent("pointerup", 196, 60))
  })
}

async function swipeLeft(): Promise<void> {
  await act(async () => {
    content().dispatchEvent(pointerEvent("pointerdown", 220, 100))
    window.dispatchEvent(pointerEvent("pointermove", 140, 104))
    window.dispatchEvent(pointerEvent("pointerup", 140, 104))
  })
}

describe("SwipeActionRow", () => {
  it("pinta la card y sus acciones, ocultas mientras la fila está cerrada", async () => {
    await dom.render(
      createElement(
        row.SwipeActionRow,
        {
          actions: [action("archive", "Archivar", () => {})],
        },
        createElement("p", null, "Cuenta principal")
      )
    )

    assert.match(dom.container.textContent ?? "", /Cuenta principal/)
    const actions = strip()
    assert.equal(actions.getAttribute("aria-hidden"), "true")
    assert.equal(actions.hasAttribute("inert"), true)
    assert.match(actions.textContent ?? "", /Archivar/)
    assert.match(
      actions.getAttribute("style") ?? "",
      /clip-path:\s*inset\(0(?:px)? 0(?:px)? 0(?:px)? 96px\)/,
      "en reposo la tira de acciones queda fuera de la vista"
    )
  })

  it("acepta dos acciones y las muestra en orden", async () => {
    await dom.render(
      createElement(
        row.SwipeActionRow,
        {
          actions: [
            action("archive", "Archivar", () => {}),
            action("remove", "Eliminar", () => {}),
          ],
        },
        createElement("p", null, "Tarjeta")
      )
    )

    const labels = Array.from(strip().querySelectorAll("button")).map(
      (button) => button.textContent
    )
    assert.deepEqual(labels, ["Archivar", "Eliminar"])
  })

  it("pinta la acción destructiva y deshabilitada", async () => {
    await dom.render(
      createElement(
        row.SwipeActionRow,
        {
          actions: [
            {
              id: "remove",
              label: "Eliminar",
              icon: TRASH_ICON,
              destructive: true,
              disabled: true,
              onSelect: () => {},
            },
          ],
        },
        createElement("p", null, "Tarjeta")
      )
    )

    const button = strip().querySelector<HTMLButtonElement>("button")
    assert.ok(button, "falta el botón de la acción")
    assert.match(button.className, /text-destructive/)
    assert.equal(button.disabled, true)
  })

  it("la acción conserva su nombre accesible", async () => {
    const tapped: string[] = []
    await dom.render(
      createElement(
        row.SwipeActionRow,
        {
          actions: [action("remove", "Eliminar", () => tapped.push("remove"))],
        },
        createElement("p", null, "Tarjeta")
      )
    )

    const button = strip().querySelector<HTMLButtonElement>("button")
    assert.ok(button, "falta el botón de la acción")
    await act(async () => {
      button.click()
    })

    assert.deepEqual(tapped, ["remove"])
  })

  it("un roce vertical no abre la fila ni bloquea el toque", async () => {
    const tapped: string[] = []
    await dom.render(
      createElement(
        row.SwipeActionRow,
        { actions: [action("archive", "Archivar", () => {})] },
        createElement(
          "button",
          { type: "button", onClick: () => tapped.push("open") },
          "Abrir"
        )
      )
    )
    await swipeDown()
    assert.equal(strip().getAttribute("aria-hidden"), "true")
    const button = content().querySelector<HTMLButtonElement>("button")
    assert.ok(button, "falta el botón de la card")
    await act(async () => {
      button.click()
    })
    assert.deepEqual(tapped, ["open"])
  })

  it("deslizar abre la fila y el click que sigue no navega", async () => {
    const tapped: string[] = []
    await dom.render(
      createElement(
        row.SwipeActionRow,
        { actions: [action("archive", "Archivar", () => {})] },
        createElement(
          "button",
          { type: "button", onClick: () => tapped.push("open") },
          "Abrir"
        )
      )
    )
    await swipeLeft()
    assert.equal(strip().getAttribute("aria-hidden"), "false")
    const button = content().querySelector<HTMLButtonElement>("button")
    assert.ok(button, "falta el botón de la card")
    await act(async () => {
      button.click()
    })
    assert.deepEqual(tapped, [])
    assert.equal(
      strip().getAttribute("aria-hidden"),
      "false",
      "el click del desliz no cierra la fila recién abierta"
    )
  })

  it("dentro de unas pestañas con swipe horizontal la fila no se desliza", async () => {
    await dom.render(
      createElement(
        "div",
        { [TAB_SWIPE_ATTRIBUTE]: "" },
        createElement(
          row.SwipeActionRow,
          { actions: [action("archive", "Archivar", () => {})] },
          createElement("p", null, "Tarjeta en pestañas")
        )
      )
    )
    await swipeLeft()
    assert.equal(strip().getAttribute("aria-hidden"), "true")
  })
})
