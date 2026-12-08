"use client"

import { FinanceIntegritySettingsSection } from "@/src/modules/finance/integrity"
import { FinanceSettingsAccessRows } from "@/src/modules/finance/settings/components/finance-settings-access-rows"
import { FinanceSettingsConfigRows } from "@/src/modules/finance/settings/components/finance-settings-config-rows"
import { FinanceSettingsDangerZone } from "@/src/modules/finance/settings/components/finance-settings-danger-zone"
import { FinanceSettingsSheets } from "@/src/modules/finance/settings/components/finance-settings-sheets"
import {
  configToFinanceFormValues,
  financeModulePatchFromFormValues,
  financeModuleSchema,
  type FinanceModuleFormValues,
} from "@/src/modules/finance/settings/lib/finance-module-form"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { ModuleSheetEnableRow } from "@/src/modules/settings/components/profile-ui"
import { useDataBranches } from "@/src/modules/settings/hooks/use-data-branches"
import { useModuleSheetEnable } from "@/src/modules/settings/hooks/use-module-sheet-enable"
import { useProfileSheetFormSync } from "@/src/modules/settings/hooks/use-profile-sheet"
import { useFinanceSettingsSheets } from "@/src/modules/finance/settings/hooks/use-finance-settings-sheets"
import { useUserModuleConfig } from "@/src/modules/settings/hooks/use-user-module-config"
import { findAppBranches } from "@/src/modules/settings/lib/wipe/wipe-branches"
import { DATA_APP } from "@/src/modules/settings/types/wipe.types"
import { FormShell } from "@/src/shared/components/forms/form-shell"
import { getModule } from "@/src/shared/constants/module-registry"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { SaveIcon } from "lucide-react"
import { useEffect, useMemo } from "react"
import { useForm } from "react-hook-form"

const MODULE_ACCENT = getModule("finance").accent

export function FinanceModuleSettingsForm({ onDone }: { onDone: () => void }) {
  const {
    config,
    isModuleEnabled,
    updateConfig,
    updateMutation,
    formatLocale,
    profileQuery,
  } = useUserModuleConfig("finance")
  const moduleEnable = useModuleSheetEnable("finance")
  const branchesQuery = useDataBranches()
  const accounts = useAccounts(isModuleEnabled).data ?? []
  const institutions = useInstitutions(isModuleEnabled).data ?? []
  const moneyDisplay = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }
  const sheets = useFinanceSettingsSheets()

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<FinanceModuleFormValues>({
    resolver: zodResolver(financeModuleSchema),
    defaultValues: configToFinanceFormValues(config),
  })

  const formValues = useMemo(() => configToFinanceFormValues(config), [config])
  useProfileSheetFormSync(true, reset, formValues)

  const syncPendingOnSheetOpen = moduleEnable.syncPendingOnSheetOpen
  useEffect(() => {
    syncPendingOnSheetOpen()
  }, [syncPendingOnSheetOpen])

  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const onSubmit = submitForm(async (values) => {
    await updateConfig(financeModulePatchFromFormValues(values), {
      isEnabled: moduleEnable.pendingEnabled,
    })
    moduleEnable.markSaved()
    appToast.success({
      text1: "Finanzas actualizadas",
      text2: "La configuración de la app se guardó.",
    })
    onDone()
  })

  return (
    <FormShell
      onSubmit={(event) => {
        event.preventDefault()
        void onSubmit()
      }}
      submitEmphasis={moduleEnable.isEnabledDirty}
      submitLabel="Guardar"
      submitIcon={SaveIcon}
      isSubmitting={updateMutation.isPending}
      submitDisabled={
        !(isDirty || moduleEnable.isEnabledDirty) || updateMutation.isPending
      }
    >
      <ModuleSheetEnableRow
        state={moduleEnable.state}
        accentColor={MODULE_ACCENT}
        isEnabled={moduleEnable.sheetEnabled}
        pending={moduleEnable.isEnabledDirty}
        onEnabledChange={moduleEnable.handleEnabledChange}
        disabled={updateMutation.isPending}
      />

      <FinanceSettingsAccessRows />

      <FinanceSettingsConfigRows
        config={config}
        accounts={accounts}
        onOpenSheet={(id) => sheets[id].setOpen(true)}
      />

      <FinanceIntegritySettingsSection
        enabled={isModuleEnabled}
        display={moneyDisplay}
      />

      <FinanceSettingsDangerZone
        isPending={branchesQuery.isPending}
        isError={branchesQuery.isError}
        isFetching={branchesQuery.isFetching}
        hasBranches={
          findAppBranches(branchesQuery.data, DATA_APP.FINANCE).length > 0
        }
        onRetry={() => void branchesQuery.refetch()}
        email={profileQuery.data?.email ?? ""}
      />

      <FinanceSettingsSheets
        sheets={sheets}
        control={control}
        config={config}
        accounts={accounts}
        institutions={institutions}
        moneyDisplay={moneyDisplay}
      />
    </FormShell>
  )
}
