"use client"

import { FinanceCurrenciesView } from "@/src/modules/finance/settings/components/finance-currencies-view"
import { SettingsSecondaryPage } from "@/src/modules/settings/components/layout/settings-secondary-page"
import { SettingsGate } from "@/src/modules/settings/layout/settings-gate"

export function FinanceCurrenciesSettingsScreen() {
  return (
    <SettingsGate>
      <FinanceCurrenciesSettingsScreenBody />
    </SettingsGate>
  )
}

function FinanceCurrenciesSettingsScreenBody() {
  return (
    <SettingsSecondaryPage title="Tipos de moneda">
      <FinanceCurrenciesView />
    </SettingsSecondaryPage>
  )
}
