import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"
import { createElement, useMemo, type ReactNode } from "react"

import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { TAB_QUERY_KEY } from "@/src/shared/hooks/use-tabs-behavior"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

const SHEET_KEY = "probe-sheet"

type SheetRender = {
  setOpen: unknown
  actions: ReactNode
}

const renders: SheetRender[] = []

/**
 * Copia el patrón del detalle de movimiento: el hook recibe sus opciones en
 * línea y su `setOpen` alimenta un `useMemo` de acciones; una identidad nueva
 * en cada render vuelve a disparar los efectos que dependen de esas acciones.
 */
function SheetOptionsProbe() {
  const { setOpen } = useSheetParam(SHEET_KEY, {
    clearOnOpen: [TAB_QUERY_KEY],
  })

  const actions = useMemo(
    () =>
      createElement(
        "button",
        { type: "button", onClick: () => setOpen(true) },
        "Opciones del movimiento"
      ),
    [setOpen]
  )

  renders.push({ setOpen, actions })

  return createElement("div", null, actions)
}

let dom: Awaited<ReturnType<typeof installTestDom>>

function renderProbe(): Promise<void> {
  return dom.render(
    createElement(
      TestNextRouter,
      { initialPath: "/finance/transactions/probe" },
      createElement(SheetOptionsProbe)
    )
  )
}

before(async () => {
  dom = await installTestDom()
})

after(async () => {
  await dom?.cleanup()
})

describe("useSheetParam", () => {
  it("conserva el callback y las acciones aunque las opciones vengan en línea", async () => {
    await renderProbe()
    await renderProbe()

    assert.equal(renders.length, 2)
    assert.equal(renders[0].setOpen, renders[1].setOpen)
    assert.equal(renders[0].actions, renders[1].actions)
  })
})
