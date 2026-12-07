import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import {
  paymentAccountsFor,
  pickerInstitutionsFor,
} from "./loan-account-options.ts"

const INSTITUTIONS = [
  { id: "inst-1", name: "Uno" },
  { id: "inst-2", name: "Dos" },
] as FinanceInstitution[]

const ACCOUNTS = [
  { id: "acc-1", institutionId: "inst-1", isActive: true },
  { id: "acc-2", institutionId: "inst-2", isActive: true },
  { id: "acc-3", institutionId: "inst-1", isActive: false },
] as FinanceAccount[]

describe("pickerInstitutionsFor", () => {
  it("offers every institution when none is chosen", () => {
    assert.deepEqual(
      pickerInstitutionsFor(INSTITUTIONS, CATALOG_NONE),
      INSTITUTIONS
    )
  })

  it("keeps only the chosen institution", () => {
    assert.deepEqual(
      pickerInstitutionsFor(INSTITUTIONS, "inst-2").map((item) => item.id),
      ["inst-2"]
    )
  })
})

describe("paymentAccountsFor", () => {
  it("accepts the active accounts of every institution by default", () => {
    assert.deepEqual(
      paymentAccountsFor(ACCOUNTS, CATALOG_NONE).map((item) => item.id),
      ["acc-1", "acc-2"]
    )
  })

  it("keeps the active accounts of the chosen institution", () => {
    assert.deepEqual(
      paymentAccountsFor(ACCOUNTS, "inst-1").map((item) => item.id),
      ["acc-1"]
    )
  })
})
