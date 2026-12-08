import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  loanExtraFields,
  loanIdentityFields,
  loanMoneyFields,
  loanRateField,
  loanScheduleFields,
} from "./loan-create-fields.ts"

describe("loanMoneyFields", () => {
  it("reads the three money fields as numbers", () => {
    assert.deepEqual(
      loanMoneyFields({
        originalAmount: "1,000",
        currentBalance: "800.50",
        installmentAmount: "100",
      }),
      {
        ok: true,
        body: {
          originalAmount: 1000,
          currentBalance: 800.5,
          installmentAmount: 100,
        },
      }
    )
  })

  it("names the money field that cannot be read", () => {
    assert.deepEqual(
      loanMoneyFields({
        originalAmount: "mil",
        currentBalance: "800",
        installmentAmount: "100",
      }),
      { ok: false, error: "Monto original inválido" }
    )
    assert.deepEqual(
      loanMoneyFields({
        originalAmount: "1000",
        currentBalance: "",
        installmentAmount: "100",
      }),
      { ok: false, error: "Saldo inválido" }
    )
    assert.deepEqual(
      loanMoneyFields({
        originalAmount: "1000",
        currentBalance: "800",
        installmentAmount: "cuota",
      }),
      { ok: false, error: "Cuota inválido" }
    )
  })
})

describe("loanScheduleFields", () => {
  const schedule = {
    installmentFreq: "MONTHLY",
    totalInstallments: "12",
    nextDueDate: "2026-04-01",
  }

  it("keeps the frequency, the count and the next due date", () => {
    assert.deepEqual(loanScheduleFields(schedule), {
      ok: true,
      body: {
        installmentFreq: "MONTHLY",
        totalInstallments: 12,
        nextDueDate: "2026-04-01",
      },
    })
  })

  it("rejects a frequency the API does not know", () => {
    assert.deepEqual(
      loanScheduleFields({ ...schedule, installmentFreq: "DAILY" }),
      { ok: false, error: "Frecuencia inválida" }
    )
  })

  it("requires the installment count and at least one", () => {
    assert.deepEqual(
      loanScheduleFields({ ...schedule, totalInstallments: "0" }),
      { ok: false, error: "Cuotas totales inválido" }
    )
    assert.deepEqual(
      loanScheduleFields({ ...schedule, totalInstallments: "" }),
      {
        ok: false,
        error: "Cuotas totales obligatorio",
      }
    )
  })

  it("rejects a due date that is not an ISO day", () => {
    assert.deepEqual(
      loanScheduleFields({ ...schedule, nextDueDate: "01/04/2026" }),
      { ok: false, error: "Fecha inválida" }
    )
  })

  it("requires the next due date", () => {
    assert.deepEqual(loanScheduleFields({ ...schedule, nextDueDate: "  " }), {
      ok: false,
      error: "Próximo vencimiento obligatorio",
    })
  })

  it("adds the paid installments only when the form filled them", () => {
    const withPaid = loanScheduleFields({ ...schedule, paidInstallments: "3" })
    assert.equal(withPaid.ok, true)
    if (!withPaid.ok) {
      return
    }
    assert.equal(withPaid.body.paidInstallments, 3)

    const zeroPaid = loanScheduleFields({ ...schedule, paidInstallments: "0" })
    assert.equal(zeroPaid.ok, true)
    if (!zeroPaid.ok) {
      return
    }
    assert.equal(zeroPaid.body.paidInstallments, 0)
  })

  it("rejects paid installments that are not a whole number", () => {
    assert.deepEqual(
      loanScheduleFields({ ...schedule, paidInstallments: "1.5" }),
      { ok: false, error: "Cuotas pagadas inválido" }
    )
  })
})

describe("loanRateField", () => {
  it("sends the annual percent as a fraction", () => {
    assert.deepEqual(loanRateField({ interestRatePercent: "12" }), {
      ok: true,
      body: { interestRate: 0.12 },
    })
  })

  it("omits the rate when the form left it empty", () => {
    assert.deepEqual(loanRateField({}), {
      ok: true,
      body: { interestRate: undefined },
    })
  })

  it("rejects a percent out of range", () => {
    assert.deepEqual(loanRateField({ interestRatePercent: "200" }), {
      ok: false,
      error: "La tasa anual va de 0 a 100%",
    })
  })
})

describe("loanIdentityFields", () => {
  it("normalizes the identity fields on create", () => {
    assert.deepEqual(
      loanIdentityFields(
        {
          name: " Hipoteca ",
          institutionId: "inst-1",
          accountId: "acc-1",
          disbursementAccountId: "acc-2",
          currency: "usd",
          notes: " Nota ",
        },
        false
      ),
      {
        name: "Hipoteca",
        institutionId: "inst-1",
        accountId: "acc-1",
        disbursementAccountId: "acc-2",
        currency: "USD",
        notes: "Nota",
      }
    )
  })

  it("omits the fields the form left empty on create", () => {
    assert.deepEqual(loanIdentityFields({ name: "   " }, false), {})
  })

  it("sends an empty name on update so the field can be cleared", () => {
    assert.deepEqual(loanIdentityFields({}, true), { name: "" })
  })

  it("never sends the disbursement account on update", () => {
    assert.deepEqual(
      loanIdentityFields(
        { name: "Hipoteca", disbursementAccountId: "acc-2" },
        true
      ),
      { name: "Hipoteca" }
    )
  })
})

describe("loanExtraFields", () => {
  const noRate = {}

  it("keeps the rate and the rate type the form sent", () => {
    assert.deepEqual(
      loanExtraFields({ rateType: "FIXED" }, { interestRate: 0.12 }, false),
      { ok: true, body: { interestRate: 0.12, rateType: "FIXED" } }
    )
  })

  it("clears the rate on update when the form left it empty", () => {
    assert.deepEqual(loanExtraFields({}, noRate, true), {
      ok: true,
      body: { interestRate: null },
    })
  })

  it("keeps the insurance, the penalty and the disbursement date", () => {
    assert.deepEqual(
      loanExtraFields(
        {
          insuranceAmount: " 50 ",
          prepaymentPenaltyPct: "5",
          disbursementDate: "2026-01-05",
        },
        noRate,
        false
      ),
      {
        ok: true,
        body: {
          insuranceAmount: 50,
          prepaymentPenaltyPct: 0.05,
          disbursementDate: "2026-01-05",
        },
      }
    )
  })

  it("omits the extras the form left empty", () => {
    assert.deepEqual(
      loanExtraFields(
        { insuranceAmount: "  ", disbursementDate: null },
        noRate,
        false
      ),
      { ok: true, body: {} }
    )
  })

  it("rejects an insurance that is not money", () => {
    assert.deepEqual(
      loanExtraFields({ insuranceAmount: "mucho" }, noRate, false),
      { ok: false, error: "Seguro inválido" }
    )
  })

  it("rejects a penalty or a disbursement date that cannot be read", () => {
    assert.deepEqual(
      loanExtraFields({ prepaymentPenaltyPct: "200" }, noRate, false),
      { ok: false, error: "La tasa anual va de 0 a 100%" }
    )
    assert.deepEqual(
      loanExtraFields({ disbursementDate: "05/01/2026" }, noRate, false),
      { ok: false, error: "Fecha inválida" }
    )
  })
})
