import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { act, createElement } from "react"
import { WalletIcon } from "lucide-react"

import type { WipeRow } from "@/src/modules/settings/lib/wipe/wipe-sections"
import type { WipeBranchRow as WipeBranchRowComponent } from "@/src/modules/settings/components/wipe-branch-row"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

const ROW: WipeRow = {
  branch: { id: "movements", label: "Movimientos", count: 3, includes: [] },
  label: "Movimientos",
  description: "Se borran los movimientos de Finanzas.",
  icon: WalletIcon,
  checked: true,
  locked: false,
  selectable: true,
  countLabel: "3 registros",
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let WipeBranchRow: typeof WipeBranchRowComponent

before(async () => {
  dom = await installTestDom()
  ;({ WipeBranchRow } =
    await import("@/src/modules/settings/components/wipe-branch-row"))
})

after(async () => {
  await dom?.cleanup()
})

async function mountRow(disabled: boolean) {
  const picked: string[] = []

  await dom.render(
    createElement(WipeBranchRow, {
      row: ROW,
      checkboxId: "wipe-movements",
      isLastRow: true,
      showBalanceScope: true,
      balanceScopeLabel: "3 movimientos",
      disabled,
      onToggle: () => {},
      onPickInstitution: () => picked.push("pick"),
    })
  )

  return picked
}

function institutionButton(): HTMLButtonElement | null {
  const buttons = Array.from(
    dom.container.querySelectorAll<HTMLButtonElement>("button")
  )

  return (
    buttons.find((button) => button.textContent?.includes("Institución")) ??
    null
  )
}

describe("WipeBranchRow", () => {
  it("deshabilita la fila Institución mientras el vaciado está en curso", async () => {
    const picked = await mountRow(true)
    const button = institutionButton()

    assert.equal(button?.disabled, true)

    await act(async () => {
      button?.click()
    })

    assert.deepEqual(picked, [])
  })

  it("abre el selector de institución cuando no hay vaciado en curso", async () => {
    const picked = await mountRow(false)
    const button = institutionButton()

    assert.equal(button?.disabled, false)

    await act(async () => {
      button?.click()
    })

    assert.deepEqual(picked, ["pick"])
  })
})
