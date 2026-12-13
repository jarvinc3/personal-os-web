import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"

import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import type { SelectionAction } from "@/src/shared/components/shell/selection-action-bar"

type BarModule =
  typeof import("@/src/shared/components/shell/selection-action-bar")

let bar: BarModule
let dom: Awaited<ReturnType<typeof installTestDom>>

before(async () => {
  dom = await installTestDom()
  bar = await import("@/src/shared/components/shell/selection-action-bar")
})

beforeEach(async () => {
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

const SHARE_ICON = ({ className }: { className?: string }) =>
  createElement("svg", { className, "aria-hidden": true })

function action(
  id: string,
  label: string,
  onSelect: () => void
): SelectionAction {
  return { id, label, icon: SHARE_ICON, onSelect }
}

function bodyText(): string {
  return dom.container.ownerDocument.body.textContent ?? ""
}

function barButton(name: string): HTMLButtonElement {
  const found = Array.from(
    dom.container.ownerDocument.querySelectorAll<HTMLButtonElement>("button")
  ).find((button) => (button.textContent ?? "").includes(name))
  assert.ok(found, `no encontré el botón «${name}»`)
  return found
}

async function renderBar(element: React.ReactElement): Promise<void> {
  await dom.render(element)
  await dom.waitForScreen(() => {})
}

describe("SelectionActionBar", () => {
  it("no se ve mientras no hay nada seleccionado", async () => {
    await renderBar(
      createElement(bar.SelectionActionBar, {
        selection: { count: 0 },
        actions: [action("share", "Compartir", () => {})],
        onClear: () => {},
      })
    )

    assert.equal(
      dom.container.ownerDocument.querySelector('[role="region"]'),
      null
    )
  })

  it("cuenta los seleccionados y ofrece sus acciones", async () => {
    await renderBar(
      createElement(bar.SelectionActionBar, {
        selection: { count: 3 },
        actions: [
          action("share", "Compartir", () => {}),
          action("delete", "Eliminar", () => {}),
        ],
        onClear: () => {},
      })
    )

    await dom.waitForScreen(() => {
      assert.match(bodyText(), /3 seleccionados/)
      assert.ok(barButton("Compartir"))
      assert.ok(barButton("Eliminar"))
    })
  })

  it("ejecuta la acción al pulsarla", async () => {
    const tapped: string[] = []
    await renderBar(
      createElement(bar.SelectionActionBar, {
        selection: { count: 1 },
        actions: [action("share", "Compartir", () => tapped.push("share"))],
        onClear: () => {},
      })
    )

    await dom.waitForScreen(() => {
      assert.match(bodyText(), /1 seleccionado/)
    })
    await act(async () => {
      barButton("Compartir").click()
    })

    assert.deepEqual(tapped, ["share"])
  })

  it("sale de la selección con su botón", async () => {
    const cleared: number[] = []
    await renderBar(
      createElement(bar.SelectionActionBar, {
        selection: { count: 2 },
        actions: [action("share", "Compartir", () => {})],
        onClear: () => cleared.push(1),
      })
    )

    await dom.waitForScreen(() => {
      assert.match(bodyText(), /2 seleccionados/)
    })
    const exit = dom.container.ownerDocument.querySelector<HTMLButtonElement>(
      'button[aria-label="Salir de la selección"]'
    )
    assert.ok(exit, "falta la salida de la selección")
    await act(async () => {
      exit.click()
    })

    assert.deepEqual(cleared, [1])
  })

  it("bloquea la salida mientras la tanda está en curso", async () => {
    await renderBar(
      createElement(bar.SelectionActionBar, {
        selection: { count: 2 },
        actions: [action("share", "Compartir", () => {})],
        onClear: () => {},
        clearDisabled: true,
      })
    )

    await dom.waitForScreen(() => {
      assert.match(bodyText(), /2 seleccionados/)
    })
    const exit = dom.container.ownerDocument.querySelector<HTMLButtonElement>(
      'button[aria-label="Salir de la selección"]'
    )
    assert.ok(exit, "falta la salida de la selección")
    assert.equal(exit.disabled, true)
  })

  it("muestra el detalle de la selección cuando lo recibe", async () => {
    await renderBar(
      createElement(bar.SelectionActionBar, {
        selection: {
          count: 2,
          detail: { label: "Pendiente", value: "RD$ 4,250.00" },
        },
        actions: [action("share", "Compartir", () => {})],
        onClear: () => {},
      })
    )

    await dom.waitForScreen(() => {
      assert.match(bodyText(), /Pendiente/)
      assert.match(bodyText(), /RD\$ 4,250\.00/)
    })
  })
})
