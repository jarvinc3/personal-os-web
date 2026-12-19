import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { ApiError, mapStatusToError } from "@/src/config/api-client.utils.ts"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type { ImportReviewCandidate } from "@/src/modules/finance/shared/types/entities.types"

import {
  importReviewAmountLabel,
  importReviewInitialDate,
  importReviewMovementLabel,
  importReviewPendingFailure,
  importReviewPendingLabel,
  importReviewProductLabel,
  importReviewReasonLabel,
  importReviewReceivedLabel,
  importReviewRows,
  isImportReviewEndpointUnavailable,
  readImportReviewCandidate,
  readImportReviewItem,
  shouldShowImportReviewBanner,
} from "./import-review-view.ts"
import { importReviewEndpointPayload } from "./import-review.fixtures.ts"

const display: FinanceMoneyDisplay = {
  currency: "DOP",
  showCents: true,
  compactNumbers: false,
  locale: "es-DO",
}

function candidateOf(
  overrides: Partial<ImportReviewCandidate> = {}
): ImportReviewCandidate {
  return {
    amount: 2500,
    currency: "DOP",
    transactionDate: "2026-11-10T14:30:00.000Z",
    suggestedTransactionDate: null,
    merchant: "Supermercado",
    bankReference: "REF-1",
    movementClass: "PURCHASE",
    last4: "4821",
    accountNumberLast4: null,
    ...overrides,
  }
}

const emptyCandidate: ImportReviewCandidate = {
  amount: null,
  currency: null,
  transactionDate: null,
  suggestedTransactionDate: null,
  merchant: null,
  bankReference: null,
  movementClass: null,
  last4: null,
  accountNumberLast4: null,
}

describe("readImportReviewCandidate", () => {
  it("reads the transaction inside the candidate returned by the endpoint", () => {
    const candidate = readImportReviewCandidate(
      importReviewEndpointPayload[0].candidate
    )

    assert.deepEqual(candidate, {
      amount: 1250,
      currency: "DOP",
      transactionDate: "2026-11-10T14:30:00.000Z",
      suggestedTransactionDate: null,
      merchant: "Supermercado Ejemplo",
      bankReference: "REF-8891",
      movementClass: "PURCHASE",
      last4: "4821",
      accountNumberLast4: null,
    })
  })

  it("returns nulls when the candidate has no transaction", () => {
    const candidatesWithoutTransaction: unknown[] = [
      null,
      undefined,
      "texto",
      42,
      [],
      { relevance: true, routes: ["FINANCE"], confidence: 0.92 },
      { transaction: [] },
    ]

    for (const value of candidatesWithoutTransaction) {
      assert.deepEqual(readImportReviewCandidate(value), emptyCandidate)
    }
  })

  it("rejects wrong types instead of coercing them", () => {
    const candidate = readImportReviewCandidate({
      transaction: { amount: "2500", currency: 123, merchant: "   " },
    })

    assert.equal(candidate.amount, null)
    assert.equal(candidate.currency, null)
    assert.equal(candidate.merchant, null)
  })
})

describe("readImportReviewItem", () => {
  it("unwraps the transaction and keeps the signal data", () => {
    const item = readImportReviewItem(importReviewEndpointPayload[1])

    assert.equal(item.id, "import-2")
    assert.equal(item.reviewReason, "CARD_PAYMENT_SOURCE_ACCOUNT_AMBIGUOUS")
    assert.equal(item.candidate.amount, 2500)
    assert.equal(item.candidate.currency, "DOP")
    assert.equal(item.candidate.last4, "4821")
    assert.equal(item.candidate.accountNumberLast4, "0016")
    assert.equal(
      item.candidate.suggestedTransactionDate,
      "2026-11-11T00:00:00.000Z"
    )
    assert.equal(item.candidate.merchant, null)
  })
})

describe("importReviewReasonLabel", () => {
  it("translates a known code", () => {
    assert.equal(
      importReviewReasonLabel("CARD_PAYMENT_SOURCE_ACCOUNT_AMBIGUOUS"),
      "Varias cuentas de origen coinciden"
    )
  })

  it("shows an unknown code instead of hiding it", () => {
    assert.equal(
      importReviewReasonLabel("ALGO_NUEVO_DEL_BACK"),
      "ALGO_NUEVO_DEL_BACK"
    )
  })

  it("explains a missing reason", () => {
    assert.equal(importReviewReasonLabel(null), "Sin motivo indicado")
  })
})

describe("importReviewMovementLabel", () => {
  it("translates the movement class", () => {
    assert.equal(importReviewMovementLabel("CARD_PAYMENT"), "Pago de tarjeta")
  })

  it("returns null when there is nothing to translate", () => {
    assert.equal(importReviewMovementLabel(null), null)
    assert.equal(importReviewMovementLabel("DESCONOCIDO"), null)
  })
})

describe("importReviewAmountLabel", () => {
  it("formats the amount in the candidate currency", () => {
    assert.match(importReviewAmountLabel(candidateOf(), display) ?? "", /2,500/)
  })

  it("omits the amount when the candidate has no currency", () => {
    const label = importReviewAmountLabel(
      candidateOf({ currency: null }),
      display
    )

    assert.equal(label, null)
  })

  it("returns null without an amount", () => {
    assert.equal(
      importReviewAmountLabel(candidateOf({ amount: null }), display),
      null
    )
  })
})

describe("importReviewProductLabel", () => {
  it("labels the account, the card or both", () => {
    assert.equal(
      importReviewProductLabel(candidateOf({ accountNumberLast4: "0016" })),
      "Cuenta ****0016 · Tarjeta ****4821"
    )
    assert.equal(
      importReviewProductLabel(
        candidateOf({ accountNumberLast4: null, last4: "4821" })
      ),
      "Tarjeta ****4821"
    )
    assert.equal(
      importReviewProductLabel(
        candidateOf({ accountNumberLast4: null, last4: null })
      ),
      null
    )
  })
})

describe("importReviewRows", () => {
  it("skips the rows the candidate does not have", () => {
    const rows = importReviewRows(
      candidateOf({ merchant: null, bankReference: null, last4: null }),
      display
    )

    assert.deepEqual(
      rows.map((row) => row.label),
      ["Fecha"]
    )
  })

  it("marks a header date as suggested", () => {
    const rows = importReviewRows(
      candidateOf({
        transactionDate: null,
        suggestedTransactionDate: "2026-11-09T00:00:00.000Z",
      }),
      display
    )

    assert.equal(rows[0].label, "Fecha sugerida")
  })

  it("lists amount-free data when the candidate has it", () => {
    const rows = importReviewRows(candidateOf(), display)

    assert.deepEqual(
      rows.map((row) => row.label),
      ["Fecha", "Comercio", "Referencia", "Producto"]
    )
    assert.equal(rows[1].value, "Supermercado")
  })
})

describe("importReviewReceivedLabel", () => {
  it("labels when the import entered review", () => {
    assert.match(
      importReviewReceivedLabel("2026-11-10T15:00:00.000Z", "es-DO") ?? "",
      /En revisión desde el .*2026/
    )
  })

  it("returns null without a date", () => {
    assert.equal(importReviewReceivedLabel("", "es-DO"), null)
  })
})

describe("isImportReviewEndpointUnavailable", () => {
  it("treats a 404 as an environment without the endpoint", () => {
    assert.equal(
      isImportReviewEndpointUnavailable(new ApiError(404, "Not Found")),
      true
    )
  })

  it("does not hide real failures", () => {
    assert.equal(
      isImportReviewEndpointUnavailable(new ApiError(500, "Server Error")),
      false
    )
    assert.equal(isImportReviewEndpointUnavailable(new Error("fallo")), false)
    assert.equal(isImportReviewEndpointUnavailable(null), false)
  })
})

describe("importReviewPendingFailure", () => {
  it("lee el motivo nuevo de un 422 que deja el import en revisión", () => {
    const error = mapStatusToError(422, {
      message: "El import sigue en revisión",
      details: {
        importId: "import-1",
        reason: "CARD_PAYMENT_SOURCE_ACCOUNT_AMBIGUOUS",
      },
    })

    assert.deepEqual(importReviewPendingFailure(error), {
      reason: "CARD_PAYMENT_SOURCE_ACCOUNT_AMBIGUOUS",
    })
  })

  it("conserva un 422 sin motivo y no confunde otros fallos", () => {
    assert.deepEqual(
      importReviewPendingFailure(
        new ApiError(422, "El import sigue en revisión")
      ),
      { reason: null }
    )
    assert.equal(
      importReviewPendingFailure(new ApiError(400, "Acción inválida")),
      null
    )
    assert.equal(
      importReviewPendingFailure(new ApiError(404, "No existe")),
      null
    )
    assert.equal(importReviewPendingFailure(new Error("sin red")), null)
  })
})

describe("importReviewInitialDate", () => {
  it("toma la fecha de operación y si no la sugerida", () => {
    assert.equal(importReviewInitialDate(candidateOf()), "2026-11-10")
    assert.equal(
      importReviewInitialDate(
        candidateOf({
          transactionDate: null,
          suggestedTransactionDate: "2026-11-11T00:00:00.000Z",
        })
      ),
      "2026-11-11"
    )
  })

  it("queda vacía sin ninguna fecha", () => {
    assert.equal(
      importReviewInitialDate(
        candidateOf({ transactionDate: null, suggestedTransactionDate: null })
      ),
      ""
    )
  })
})

describe("importReviewPendingLabel", () => {
  it("usa singular para un pendiente y plural para varios", () => {
    assert.equal(importReviewPendingLabel(1), "Tienes 1 movimiento por revisar")
    assert.equal(
      importReviewPendingLabel(4),
      "Tienes 4 movimientos por revisar"
    )
  })

  it("no escribe aviso cuando no hay pendientes", () => {
    assert.equal(importReviewPendingLabel(0), "")
    assert.equal(importReviewPendingLabel(-1), "")
  })
})

describe("shouldShowImportReviewBanner", () => {
  it("se oculta sin módulo, con 0 pendientes o si la consulta falla", () => {
    assert.equal(
      shouldShowImportReviewBanner({ isEnabled: false, error: null, count: 2 }),
      false
    )
    assert.equal(
      shouldShowImportReviewBanner({ isEnabled: true, error: null, count: 0 }),
      false
    )
    assert.equal(
      shouldShowImportReviewBanner({
        isEnabled: true,
        error: new ApiError(404, "Not Found"),
        count: 2,
      }),
      false
    )
    assert.equal(
      shouldShowImportReviewBanner({
        isEnabled: true,
        error: new ApiError(500, "Server Error"),
        count: 2,
      }),
      false
    )
  })

  it("se muestra habilitado con pendientes y sin error", () => {
    assert.equal(
      shouldShowImportReviewBanner({ isEnabled: true, error: null, count: 2 }),
      true
    )
  })
})
