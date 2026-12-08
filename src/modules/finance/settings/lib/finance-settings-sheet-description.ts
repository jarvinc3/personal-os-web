import { FINANCE_DASHBOARD_PERIOD_OPTIONS } from "@/src/modules/finance/shared/lib/planning/dashboard-period"
import type { FinanceSettingsSheetId } from "@/src/modules/finance/settings/lib/finance-settings-sheets"
import type { FinanceModuleConfig } from "@/src/modules/settings/types/module-config.types"

type AccountOption = {
  id: string
  name: string
}

type FinanceSettingsSheetDescriptionInput = {
  id: FinanceSettingsSheetId
  config: FinanceModuleConfig
  accounts: readonly AccountOption[]
}

/** Valor que resume cada hoja de Ajustes de Finanzas en su fila. */
export function describeFinanceSettingsSheet({
  id,
  config,
  accounts,
}: FinanceSettingsSheetDescriptionInput): string {
  switch (id) {
    case "display":
      return (
        FINANCE_DASHBOARD_PERIOD_OPTIONS.find(
          (option) => option.value === config.dashboardPeriod
        )?.label ?? "Mes"
      )
    case "month":
      return `Día ${config.monthStartDay}`
    case "movements":
      return (
        accounts.find((account) => account.id === config.defaultAccountId)
          ?.name ?? "Cuenta principal"
      )
    case "fixedIncome":
      return config.fixedIncome.enabled ? "Activado" : "Desactivado"
    case "subscriptions":
      return `${config.subscriptions.reminderDaysBefore} días antes`
    case "notifications": {
      const active = Object.values(config.notifications).filter(Boolean).length
      return `${active} de ${Object.keys(config.notifications).length} activas`
    }
    default: {
      const unhandledSheet: never = id
      throw new Error(`Hoja de Ajustes no manejada: ${String(unhandledSheet)}`)
    }
  }
}
