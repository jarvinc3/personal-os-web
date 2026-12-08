import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { describeFinanceSettingsSheet } from "./finance-settings-sheet-description.ts"
import type { FinanceModuleConfig } from "@/src/modules/settings/types/module-config.types.ts"

const ACCOUNTS = [
  { id: "acc-1", name: "Cuenta nómina" },
  { id: "acc-2", name: "Cuenta ahorro" },
]

const config = {
  dashboardPeriod: "month",
  monthStartDay: 5,
  defaultAccountId: "acc-2",
  fixedIncome: { enabled: true },
  subscriptions: { reminderDaysBefore: 4 },
  notifications: {
    budgetAlerts: true,
    aiSuggestions: false,
    transactionDetected: true,
    monthlyReport: false,
    weeklySummary: true,
    cardDueDate: false,
    unusualExpense: true,
    recurringAlerts: false,
    subscriptionReminders: true,
    priceIncreaseAlerts: false,
    balanceIntegrity: true,
  },
} as unknown as FinanceModuleConfig

describe("describeFinanceSettingsSheet", () => {
  it("resume el panel y el mes con su valor guardado", () => {
    assert.equal(
      describeFinanceSettingsSheet({
        id: "display",
        config: { ...config, dashboardPeriod: "week" },
        accounts: ACCOUNTS,
      }),
      "Semana"
    )
    assert.equal(
      describeFinanceSettingsSheet({ id: "month", config, accounts: ACCOUNTS }),
      "Día 5"
    )
  })

  it("nombra la cuenta por defecto y cae en la principal si falta", () => {
    assert.equal(
      describeFinanceSettingsSheet({
        id: "movements",
        config,
        accounts: ACCOUNTS,
      }),
      "Cuenta ahorro"
    )
    assert.equal(
      describeFinanceSettingsSheet({
        id: "movements",
        config: { ...config, defaultAccountId: null },
        accounts: ACCOUNTS,
      }),
      "Cuenta principal"
    )
  })

  it("cuenta el ingreso fijo, los avisos y las alertas activas", () => {
    assert.equal(
      describeFinanceSettingsSheet({
        id: "fixedIncome",
        config,
        accounts: ACCOUNTS,
      }),
      "Activado"
    )
    assert.equal(
      describeFinanceSettingsSheet({
        id: "subscriptions",
        config,
        accounts: ACCOUNTS,
      }),
      "4 días antes"
    )
    assert.equal(
      describeFinanceSettingsSheet({
        id: "notifications",
        config,
        accounts: ACCOUNTS,
      }),
      "6 de 11 activas"
    )
  })
})

describe("valores que la app no reconoce", () => {
  it("un periodo de panel desconocido se resume como mes", () => {
    assert.equal(
      describeFinanceSettingsSheet({
        id: "display",
        config: { ...config, dashboardPeriod: "trimestre" },
        accounts: ACCOUNTS,
      }),
      "Mes"
    )
  })

  it("el ingreso fijo apagado lo dice", () => {
    assert.equal(
      describeFinanceSettingsSheet({
        id: "fixedIncome",
        config: { ...config, fixedIncome: { enabled: false } },
        accounts: ACCOUNTS,
      }),
      "Desactivado"
    )
  })

  it("una hoja sin resumen falla en vez de inventarlo", () => {
    assert.throws(
      () =>
        describeFinanceSettingsSheet({
          id: "invented" as never,
          config,
          accounts: ACCOUNTS,
        }),
      /Hoja de Ajustes no manejada: invented/
    )
  })
})
