import assert from "node:assert/strict"
import { describe, it } from "node:test"

import type {
  FinanceBalanceDrift,
  FinanceReconciliationStatusItem,
} from "@/src/modules/finance/shared/types/entities.types"
import { irregularityCounts } from "./irregularity-counts.ts"

function reconciliation(
  overrides: Partial<FinanceReconciliationStatusItem>
): FinanceReconciliationStatusItem {
  return {
    key: "account-1",
    kind: "account",
    accountId: "account-1",
    cardId: null,
    currency: "DOP",
    name: "Cuenta principal",
    institutionName: "Banco Popular",
    balance: "500.00",
    reconciled: false,
    lastReconciledAt: null,
    ...overrides,
  }
}

function drift(id: string): FinanceBalanceDrift {
  return {
    id,
    accountId: "account-1",
    cardId: null,
    currency: "DOP",
    name: "Cuenta principal",
    storedBalance: "500.00",
    expectedBalance: "450.00",
    difference: "50.00",
    detectedAt: "2026-12-14T10:00:00.000Z",
    resolvedAt: null,
  }
}

describe("irregularityCounts", () => {
  it("cuenta los descuadres y solo los productos sin conciliar con saldo", () => {
    const counts = irregularityCounts({
      drifts: [drift("a"), drift("b")],
      reconciliationItems: [
        reconciliation({ key: "pending" }),
        reconciliation({ key: "done", reconciled: true }),
        reconciliation({ key: "empty", balance: "0.00" }),
      ],
    })

    assert.deepEqual(counts, {
      driftCount: 2,
      pendingReconciliationCount: 1,
    })
  })

  it("sin datos deja los dos contadores en cero", () => {
    assert.deepEqual(
      irregularityCounts({ drifts: [], reconciliationItems: [] }),
      { driftCount: 0, pendingReconciliationCount: 0 }
    )
  })
})
