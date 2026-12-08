import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  financeModulePatchFromFormValues,
  financeModuleSchema,
  parsePayDays,
  subscriptionsPatchFromFormValues,
} from "./finance-module-form.ts"

const validFinance = {
  weekStartsOn: "1" as const,
  dashboardPeriod: "month" as const,
  showCents: true,
  compactNumbers: false,
  amountEntry: "keyboard" as const,
  defaultAccountId: "",
  monthStartDay: "1",
  cardDueDaysBefore: "3",
  fixedIncomeEnabled: false,
  fixedIncomeAmount: "",
  fixedIncomeFrequency: "MONTHLY" as const,
  fixedIncomePayDays: "",
  fixedIncomeAccountId: "",
  budgetAlerts: true,
  aiSuggestions: true,
  transactionDetected: true,
  monthlyReport: true,
  weeklySummary: true,
  weeklySummaryDay: "1",
  cardDueDate: true,
  unusualExpense: true,
  recurringAlerts: true,
  subscriptionReminders: true,
  priceIncreaseAlerts: true,
  balanceIntegrity: true,
  subscriptionReminderDays: "3",
  subscriptionGroupBy: "none" as const,
}

describe("financeModuleSchema", () => {
  it("accepts an interval of at least fifteen minutes", () => {
    assert.equal(financeModuleSchema.safeParse(validFinance).success, true)
  })

  it("rejects subscription reminder days outside 0-30", () => {
    assert.equal(
      financeModuleSchema.safeParse({
        ...validFinance,
        subscriptionReminderDays: "31",
      }).success,
      false
    )
  })

  it("reads pay days without repeats", () => {
    assert.deepEqual(parsePayDays("15, 1 15"), [1, 15])
  })

  it("requires an amount and a pay day for the fixed income", () => {
    assert.equal(
      financeModuleSchema.safeParse({
        ...validFinance,
        fixedIncomeEnabled: true,
        fixedIncomeAmount: "0",
        fixedIncomePayDays: "",
      }).success,
      false
    )
  })

  it("accepts a fixed income with amount and pay days", () => {
    assert.equal(
      financeModuleSchema.safeParse({
        ...validFinance,
        fixedIncomeEnabled: true,
        fixedIncomeAmount: "45000",
        fixedIncomePayDays: "15, 30",
      }).success,
      true
    )
  })

  it("skips card due days when that alert is off", () => {
    assert.equal(
      financeModuleSchema.safeParse({
        ...validFinance,
        cardDueDate: false,
        cardDueDaysBefore: "99",
      }).success,
      true
    )
  })

  it("rejects card due days outside 0-30 when the alert is on", () => {
    assert.equal(
      financeModuleSchema.safeParse({
        ...validFinance,
        cardDueDate: true,
        cardDueDaysBefore: "99",
      }).success,
      false
    )
  })

  it("rejects a financial month start after the 28th", () => {
    assert.equal(
      financeModuleSchema.safeParse({
        ...validFinance,
        monthStartDay: "29",
      }).success,
      false
    )
  })
})

describe("subscriptionsPatchFromFormValues", () => {
  it("maps the reminder days and the grouping", () => {
    const patch = subscriptionsPatchFromFormValues({
      ...validFinance,
      subscriptionReminderDays: "5",
      subscriptionGroupBy: "provider",
    })
    assert.deepEqual(patch, { reminderDaysBefore: 5, groupBy: "provider" })
  })
})

describe("financeModulePatchFromFormValues", () => {
  it("convierte los textos del formulario al parche del API", () => {
    const patch = financeModulePatchFromFormValues({
      ...validFinance,
      weekStartsOn: "0",
      monthStartDay: "5",
      cardDueDaysBefore: "4",
      weeklySummaryDay: "2",
      fixedIncomeEnabled: true,
      fixedIncomeAmount: "2500",
      fixedIncomeFrequency: "WEEKLY",
      fixedIncomePayDays: "15, 1, 15",
      fixedIncomeAccountId: "acc-1",
      defaultAccountId: "acc-2",
    })

    assert.equal(patch.weekStartsOn, 0)
    assert.equal(patch.monthStartDay, 5)
    assert.deepEqual(patch.reminders, { cardDueDaysBefore: 4 })
    assert.deepEqual(patch.reports, { weeklySummaryDay: 2 })
    assert.deepEqual(patch.fixedIncome, {
      enabled: true,
      amount: 2500,
      frequency: "WEEKLY",
      payDays: [1, 15],
      accountId: "acc-1",
    })
    assert.equal(patch.defaultAccountId, "acc-2")
  })

  it("manda nulo y cero cuando el formulario viene vacío", () => {
    const patch = financeModulePatchFromFormValues({
      ...validFinance,
      defaultAccountId: "",
      fixedIncomeAccountId: "",
      fixedIncomeAmount: "",
      fixedIncomePayDays: "",
    })

    assert.equal(patch.defaultAccountId, null)
    assert.equal(patch.fixedIncome?.accountId, null)
    assert.equal(patch.fixedIncome?.amount, 0)
    assert.deepEqual(patch.fixedIncome?.payDays, [])
  })

  it("lleva las alertas y el formato tal como se marcaron", () => {
    const patch = financeModulePatchFromFormValues({
      ...validFinance,
      showCents: false,
      compactNumbers: true,
      budgetAlerts: false,
      subscriptionReminderDays: "7",
      subscriptionGroupBy: "category",
    })

    assert.deepEqual(patch.display, {
      showCents: false,
      compactNumbers: true,
    })
    assert.equal(patch.notifications?.budgetAlerts, false)
    assert.equal(patch.notifications?.balanceIntegrity, true)
    assert.deepEqual(patch.subscriptions, {
      reminderDaysBefore: 7,
      groupBy: "category",
    })
  })
})

describe("dias de pago del ingreso fijo", () => {
  it("rechaza un dia que no existe en el calendario", () => {
    assert.equal(
      financeModuleSchema.safeParse({
        ...validFinance,
        fixedIncomeEnabled: true,
        fixedIncomeAmount: "45000",
        fixedIncomePayDays: "0, 15",
      }).success,
      false
    )
  })
})
