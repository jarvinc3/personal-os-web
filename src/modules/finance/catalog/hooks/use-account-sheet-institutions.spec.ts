import assert from "node:assert/strict"
import { after, before, beforeEach, describe, it } from "node:test"

import { act, createElement } from "react"
import { useForm } from "react-hook-form"

import type { AccountFormValues } from "@/src/modules/finance/catalog/lib/account-form"
import type { FinanceInstitution } from "@/src/modules/finance/shared/types/entities.types"
import { installTestDom } from "@/src/shared/lib/fixtures/test-dom"

type HooksModule = typeof import("./use-account-sheet-institutions.ts")

const BROKER: FinanceInstitution = {
  id: "inst-broker",
  name: "Alcanza",
  type: "broker",
  color: null,
  logoUrl: null,
  country: "DO",
  isActive: true,
}
const BANK: FinanceInstitution = {
  id: "inst-bank",
  name: "Banreservas",
  type: "bank",
  color: null,
  logoUrl: null,
  country: "DO",
  isActive: true,
}
const WALLET: FinanceInstitution = {
  id: "inst-wallet",
  name: "Yappy",
  type: "digital_wallet",
  color: null,
  logoUrl: null,
  country: "PA",
  isActive: true,
}

const FORM_DEFAULTS: AccountFormValues = {
  name: "Ahorro",
  type: "CHECKING",
  currency: "DOP",
  institutionId: "",
  accountNumber: "",
  color: "",
  initialBalance: "",
  isDefaultForInstitution: false,
}

type Capture = {
  form: ReturnType<typeof useForm<AccountFormValues>>
  list: ReturnType<HooksModule["useAvailableInstitutions"]>
  actions: ReturnType<HooksModule["useAccountSheetInstitutionActions"]>
}

let dom: Awaited<ReturnType<typeof installTestDom>>
let hooks: HooksModule
let capture: Capture | null = null
const openCalls: string[] = []
const closeCalls: string[] = []

function Probe({
  institutions,
  isEdit,
}: {
  institutions: FinanceInstitution[]
  isEdit: boolean
}) {
  const form = useForm<AccountFormValues>({ defaultValues: FORM_DEFAULTS })
  const list = hooks.useAvailableInstitutions(institutions)
  const actions = hooks.useAccountSheetInstitutionActions({
    availableInstitutions: list.availableInstitutions,
    isEdit,
    setValue: form.setValue,
    openPicker: (next) => openCalls.push(next),
    closeHandlerFor: (current) => (isOpen) => {
      if (!isOpen) {
        closeCalls.push(current)
      }
    },
    setCreatedInstitution: list.setCreatedInstitution,
  })
  capture = { form, list, actions }
  return createElement(
    "output",
    null,
    `${list.availableInstitutions.length}|${form.watch("type")}|${form.watch("institutionId")}`
  )
}

async function renderProbe({
  institutions,
  isEdit = false,
}: {
  institutions: FinanceInstitution[]
  isEdit?: boolean
}): Promise<void> {
  await dom.render(createElement(Probe, { institutions, isEdit }))
}

function output(): string {
  return dom.container.querySelector("output")?.textContent ?? ""
}

before(async () => {
  dom = await installTestDom()
  hooks = await import("./use-account-sheet-institutions.ts")
})

beforeEach(async () => {
  capture = null
  openCalls.length = 0
  closeCalls.length = 0
  await dom.render(null)
})

after(async () => {
  await dom?.cleanup()
})

describe("useAccountSheetInstitutionActions", () => {
  it("al elegir un fondo en un alta cambia el tipo a inversión", async () => {
    await renderProbe({ institutions: [BROKER] })

    await act(async () => {
      capture?.actions.selectInstitution(BROKER.id)
    })

    assert.match(output(), /^1\|INVESTMENT\|inst-broker$/)
  })

  it("al editar una cuenta conserva el tipo elegido", async () => {
    await renderProbe({ institutions: [BROKER], isEdit: true })

    await act(async () => {
      capture?.actions.selectInstitution(BROKER.id)
    })

    assert.match(output(), /^1\|CHECKING\|inst-broker$/)
  })

  it("abre el selector o el alta de institución según haya instituciones", async () => {
    await renderProbe({ institutions: [] })
    capture?.actions.openInstitutionPicker()
    await renderProbe({ institutions: [BANK] })
    capture?.actions.openInstitutionPicker()

    assert.deepEqual(openCalls, ["institutionCreate", "institution"])
  })

  it("una institución creada cuenta de inmediato y cierra el alta", async () => {
    await renderProbe({ institutions: [] })

    await act(async () => {
      capture?.actions.handleInstitutionCreated(BROKER)
    })

    assert.match(output(), /^1\|INVESTMENT\|inst-broker$/)
    assert.deepEqual(closeCalls, ["institutionCreate"])
  })

  it("no duplica una institución que ya estaba en la lista", async () => {
    await renderProbe({ institutions: [BANK] })

    await act(async () => {
      capture?.actions.handleInstitutionCreated(BANK)
    })

    assert.match(output(), /^1\|CHECKING\|inst-bank$/)
  })

  it("al cambiar a efectivo quita la institución", async () => {
    await renderProbe({ institutions: [WALLET] })

    await act(async () => {
      capture?.actions.changeType("CASH")
    })

    assert.match(output(), /^1\|CASH\|__none__$/)
  })
})
