import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  accountLastFour,
  buildAccountPreview,
  type AccountPreviewValues,
} from "./account-preview.ts"

const VALUES: AccountPreviewValues = {
  name: "  Nómina ",
  type: "CHECKING",
  currency: "USD",
  color: "#123456",
  accountNumber: "0001-2233-4455",
  initialBalance: " 250.00 ",
}

const ACCOUNT = {
  id: "acc-1",
  name: "Ahorro",
  balance: "100.00",
  accountNumberLast4: "9999",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-02-01T00:00:00.000Z",
} as FinanceAccount

const INSTITUTION = {
  id: "inst-1",
  name: "Banco",
  color: "#000000",
  logoUrl: "https://logo",
  country: "DO",
  isActive: true,
} as FinanceInstitution

describe("accountLastFour", () => {
  it("takes the last four digits written by hand", () => {
    assert.equal(accountLastFour(VALUES, null), "4455")
  })

  it("falls back to the saved account when nothing was typed", () => {
    assert.equal(
      accountLastFour({ ...VALUES, accountNumber: "" }, ACCOUNT),
      "9999"
    )
    assert.equal(accountLastFour({ ...VALUES, accountNumber: "" }, null), null)
  })
})

describe("buildAccountPreview", () => {
  it("builds the draft shown while creating", () => {
    const preview = buildAccountPreview({
      account: null,
      isEdit: false,
      values: VALUES,
      institution: INSTITUTION,
    })

    assert.equal(preview.id, "preview")
    assert.equal(preview.name, "Nómina")
    assert.equal(preview.institutionId, "inst-1")
    assert.equal(preview.institutionName, "Banco")
    assert.equal(preview.balance, "250.00")
    assert.equal(preview.freeBalance, "250.00")
    assert.equal(preview.accountNumberLast4, "4455")
    assert.equal(preview.color, "#123456")
    assert.equal(preview.isActive, true)
  })

  it("keeps the saved balance and dates while editing", () => {
    const preview = buildAccountPreview({
      account: ACCOUNT,
      isEdit: true,
      values: { ...VALUES, name: "", color: "", accountNumber: "" },
      institution: null,
    })

    assert.equal(preview.id, "acc-1")
    assert.equal(preview.name, "Nueva cuenta")
    assert.equal(preview.balance, "100.00")
    assert.equal(preview.createdAt, "2026-01-01T00:00:00.000Z")
    assert.equal(preview.institutionId, null)
    assert.equal(preview.color, null)
  })

  it("hides the last four digits for cash", () => {
    const preview = buildAccountPreview({
      account: null,
      isEdit: false,
      values: { ...VALUES, type: "CASH", initialBalance: "" },
      institution: null,
    })

    assert.equal(preview.accountNumberLast4, null)
    assert.equal(preview.balance, "0")
  })
})

describe("borrador con datos incompletos", () => {
  it("al editar sin cuenta cargada el saldo empieza en cero", () => {
    const preview = buildAccountPreview({
      account: null,
      isEdit: true,
      values: VALUES,
      institution: null,
    })

    assert.equal(preview.balance, "0")
  })
})
