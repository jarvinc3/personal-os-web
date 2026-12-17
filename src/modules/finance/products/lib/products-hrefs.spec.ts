import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { buildInstitutionStackItems } from "@/src/modules/finance/shared/lib/accounts/institution-stack"
import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"

import { stackItemHref } from "./products-hrefs.ts"

const INSTITUTION: FinanceInstitution = {
  id: "inst-1",
  name: "Banco",
  type: "bank",
  color: "#1B4332",
  logoUrl: null,
  country: "DO",
  isActive: true,
}

const CASH_ACCOUNT: FinanceAccount = {
  id: "cash-1",
  institutionId: null,
  institutionName: null,
  name: "Efectivo",
  type: "CASH",
  currency: "DOP",
  accountNumberLast4: null,
  balance: "100.00",
  earmarkedAmount: "0.00",
  freeBalance: "100.00",
  color: null,
  isActive: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
}

describe("stackItemHref", () => {
  it("abre el detalle de la institución al pulsar su tarjeta", () => {
    const [item] = buildInstitutionStackItems({
      institutions: [INSTITUTION],
      accounts: [],
      cards: [],
      loans: [],
    })

    assert.ok(item)
    assert.equal(stackItemHref(item), "/finance/institutions/inst-1")
  })

  it("abre el detalle de efectivo para una cuenta sin institución", () => {
    const items = buildInstitutionStackItems({
      institutions: [],
      accounts: [CASH_ACCOUNT],
      cards: [],
      loans: [],
    })
    const item = items.find((candidate) => candidate.kind === "cash")

    assert.ok(item)
    assert.equal(stackItemHref(item), "/finance/cash/cash-1")
  })
})
