"use client"

import type { FinanceSettingsSheetId } from "@/src/modules/finance/settings/lib/finance-settings-sheets"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"

export type SheetControl = ReturnType<typeof useSheetParam>

/** Una hoja por ajuste de Finanzas, cada una abierta por su parámetro de URL. */
export function useFinanceSettingsSheets(): Record<
  FinanceSettingsSheetId,
  SheetControl
> {
  const display = useSheetParam(FINANCE_SHEET_KEYS.financeSettingsDisplay)
  const month = useSheetParam(FINANCE_SHEET_KEYS.financeSettingsMonth)
  const movements = useSheetParam(FINANCE_SHEET_KEYS.financeSettingsMovements)
  const fixedIncome = useSheetParam(
    FINANCE_SHEET_KEYS.financeSettingsFixedIncome
  )
  const subscriptions = useSheetParam(
    FINANCE_SHEET_KEYS.financeSettingsSubscriptions
  )
  const notifications = useSheetParam(
    FINANCE_SHEET_KEYS.financeSettingsNotifications
  )

  return {
    display,
    month,
    movements,
    fixedIncome,
    subscriptions,
    notifications,
  }
}
