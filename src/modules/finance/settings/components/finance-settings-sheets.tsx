"use client"

import { DisplaySection } from "@/src/modules/finance/settings/components/display-section"
import { FinanceSettingsSheet } from "@/src/modules/finance/settings/components/finance-settings-sheet"
import { FinancialMonthSection } from "@/src/modules/finance/settings/components/financial-month-section"
import { FixedIncomeSection } from "@/src/modules/finance/settings/components/fixed-income-section"
import { MovementDefaultsSection } from "@/src/modules/finance/settings/components/movement-defaults-section"
import { NotificationsSection } from "@/src/modules/finance/settings/components/notifications-section"
import { SubscriptionsSection } from "@/src/modules/finance/settings/components/subscriptions-section"
import type { FinanceSettingsSheetId } from "@/src/modules/finance/settings/lib/finance-settings-sheets"
import type { FinanceModuleFormValues } from "@/src/modules/finance/settings/lib/finance-module-form"
import type { FinanceMoneyDisplay } from "@/src/modules/finance/shared/lib/money/money"
import type {
  FinanceAccount,
  FinanceInstitution,
} from "@/src/modules/finance/shared/types/entities.types"
import type { FinanceModuleConfig } from "@/src/modules/settings/types/module-config.types"
import type { SheetControl } from "@/src/modules/finance/settings/hooks/use-finance-settings-sheets"
import type { Control } from "react-hook-form"

type FinanceSettingsSheetsProps = {
  sheets: Record<FinanceSettingsSheetId, SheetControl>
  control: Control<FinanceModuleFormValues>
  config: FinanceModuleConfig
  accounts: FinanceAccount[]
  institutions: FinanceInstitution[]
  moneyDisplay: FinanceMoneyDisplay
}

/** Las seis hojas de configuración de Finanzas, cada una con su sección. */
export function FinanceSettingsSheets({
  sheets,
  control,
  config,
  accounts,
  institutions,
  moneyDisplay,
}: FinanceSettingsSheetsProps) {
  return (
    <>
      <FinanceSettingsSheet
        id="display"
        open={sheets.display.open}
        onOpenChange={sheets.display.setOpen}
      >
        <DisplaySection control={control} baseCurrency={config.baseCurrency} />
      </FinanceSettingsSheet>

      <FinanceSettingsSheet
        id="month"
        open={sheets.month.open}
        onOpenChange={sheets.month.setOpen}
      >
        <FinancialMonthSection control={control} />
      </FinanceSettingsSheet>

      <FinanceSettingsSheet
        id="movements"
        open={sheets.movements.open}
        onOpenChange={sheets.movements.setOpen}
      >
        <MovementDefaultsSection
          control={control}
          institutions={institutions}
          accounts={accounts}
          display={moneyDisplay}
        />
      </FinanceSettingsSheet>

      <FinanceSettingsSheet
        id="fixedIncome"
        open={sheets.fixedIncome.open}
        onOpenChange={sheets.fixedIncome.setOpen}
      >
        <FixedIncomeSection
          control={control}
          baseCurrency={config.baseCurrency}
          institutions={institutions}
          accounts={accounts}
          display={moneyDisplay}
        />
      </FinanceSettingsSheet>

      <FinanceSettingsSheet
        id="subscriptions"
        open={sheets.subscriptions.open}
        onOpenChange={sheets.subscriptions.setOpen}
      >
        <SubscriptionsSection control={control} />
      </FinanceSettingsSheet>

      <FinanceSettingsSheet
        id="notifications"
        open={sheets.notifications.open}
        onOpenChange={sheets.notifications.setOpen}
      >
        <NotificationsSection control={control} />
      </FinanceSettingsSheet>
    </>
  )
}
