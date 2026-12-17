import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement, useState } from "react"

import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import {
  HeaderProvider,
  useHeaderContext,
} from "@/src/shared/context/header-context"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"
import { TestNextRouter } from "@/src/shared/lib/fixtures/test-next-router"

type HeaderHookModule =
  typeof import("@/src/modules/finance/institutions/hooks/use-institution-detail-header")

let dom: Awaited<ReturnType<typeof installTestDom>>
let headerHook: HeaderHookModule

const INSTITUTION: FinanceInstitution = {
  id: "inst-1",
  name: "Banco",
  type: "bank",
  color: "#1B4332",
  logoUrl: null,
  country: "DO",
  isActive: true,
}

const DETAIL = {
  backHref: "/finance/products",
  institution: INSTITUTION,
  accent: "#1B4332",
}

function HeaderActionsSlot() {
  const { config } = useHeaderContext()
  return createElement("div", null, config.actions ?? null)
}

function HeaderProbe() {
  const [opened, setOpened] = useState(0)
  headerHook.useInstitutionDetailHeader({
    detail: DETAIL,
    onOpenOptions: () => setOpened((value) => value + 1),
  })
  return createElement(
    "output",
    { "data-test": "opened-count" },
    String(opened)
  )
}

before(async () => {
  dom = await installTestDom()
  headerHook =
    await import("@/src/modules/finance/institutions/hooks/use-institution-detail-header")
})

after(async () => {
  await dom?.cleanup()
})

describe("useInstitutionDetailHeader", () => {
  it("no entra en un bucle de renders con el callback de opciones en línea", async () => {
    await dom.render(
      createElement(
        TestNextRouter,
        { initialPath: "/finance/institutions/inst-1" },
        createElement(
          HeaderProvider,
          null,
          createElement(HeaderActionsSlot),
          createElement(HeaderProbe)
        )
      )
    )

    await dom.waitForScreen(() => {
      assert.ok(
        document.querySelector(
          'button[aria-label="Opciones de la institución"]'
        ),
        "las opciones de la institución tienen que estar en el encabezado"
      )
    })

    const button = document.querySelector<HTMLButtonElement>(
      'button[aria-label="Opciones de la institución"]'
    )
    assert.ok(button)
    await act(async () => {
      button.click()
    })
    await dom.waitForScreen(() => {
      assert.equal(
        document.querySelector('[data-test="opened-count"]')?.textContent,
        "1"
      )
    })
  })
})
