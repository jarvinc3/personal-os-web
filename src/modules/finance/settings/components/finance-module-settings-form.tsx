"use client"

import { FinanceIntegritySettingsSection } from "@/src/modules/finance/integrity"
import { FinanceSettingsSheet } from "@/src/modules/finance/settings/components/finance-settings-sheet"
import {
  FINANCE_SETTINGS_SHEETS,
  FINANCE_SETTINGS_SHEET_KEYS,
  type FinanceSettingsSheetId,
} from "@/src/modules/finance/settings/lib/finance-settings-sheets"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { FINANCE_DASHBOARD_PERIOD_OPTIONS } from "@/src/modules/finance/shared/lib/planning/dashboard-period"
import { ModuleSheetEnableRow } from "@/src/modules/settings/components/profile-ui"
import { SETTINGS_SHEET_KEYS, WipeDataSheet } from "@/src/modules/settings"
import { SETTINGS_REGISTRY } from "@/src/modules/settings/constants/settings-metadata"
import { useDataBranches } from "@/src/modules/settings/hooks/use-data-branches"
import { useModuleSheetEnable } from "@/src/modules/settings/hooks/use-module-sheet-enable"
import { useProfileSheetFormSync } from "@/src/modules/settings/hooks/use-profile-sheet"
import { useUserModuleConfig } from "@/src/modules/settings/hooks/use-user-module-config"
import { findAppBranches } from "@/src/modules/settings/lib/wipe/wipe-branches"
import { DATA_APP } from "@/src/modules/settings/types/wipe.types"
import { SheetHelpAction } from "@/src/modules/help"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { ErrorState } from "@/src/shared/components/feedback/error-state"
import { FormShell } from "@/src/shared/components/forms/form-shell"
import { Button } from "@/src/shared/components/ui/button"
import { Card } from "@/src/shared/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  ItemValue,
} from "@/src/shared/components/ui/item"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"

import { APP_ROUTES } from "@/src/shared/constants/app-routes"
import { getModule } from "@/src/shared/constants/module-registry"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"
import { useSheetParam } from "@/src/shared/hooks/use-sheet-params"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  ArrowLeftRight,
  ChevronRightIcon,
  Bell,
  CalendarRange,
  Coins,
  HandCoins,
  Repeat,
  SaveIcon,
  Scale,
  ScanEyeIcon,
  Tags,
  Trash2,
  XIcon,
  type LucideIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, type ReactNode } from "react"
import { useForm } from "react-hook-form"
import { DisplaySection } from "./display-section"
import { FinancialMonthSection } from "./financial-month-section"
import { FixedIncomeSection } from "./fixed-income-section"
import { MovementDefaultsSection } from "./movement-defaults-section"
import { NotificationsSection } from "./notifications-section"
import { SubscriptionsSection } from "./subscriptions-section"
import {
  configToFinanceFormValues,
  financeModuleSchema,
  parsePayDays,
  subscriptionsPatchFromFormValues,
  type FinanceModuleFormValues,
} from "@/src/modules/finance/settings/lib/finance-module-form"

const MODULE_ACCENT = getModule("finance").accent

const ACCESS_ROWS = [
  {
    key: "categories",
    label: "Categorías",
    description: "Gestiona las categorías de movimientos.",
    icon: Tags,
    href: APP_ROUTES.app.financeCategories,
  },
  {
    key: "currencies",
    label: "Monedas",
    description: "Monedas y tasas del ledger.",
    icon: Coins,
    href: APP_ROUTES.app.settingsFinanceCurrencies,
  },
  {
    key: "reconciliation",
    label: "Conciliación",
    description: "Cierres y cargos bancarios.",
    icon: Scale,
    href: APP_ROUTES.app.financeBankCharges,
  },
]

type SheetControl = ReturnType<typeof useSheetParam>

export function FinanceModuleSettingsForm({ onDone }: { onDone: () => void }) {
  const router = useRouter()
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
  const financeBranches = findAppBranches(branchesQuery.data, DATA_APP.FINANCE)
  const accountsQuery = useAccounts(isModuleEnabled)
  const accounts = accountsQuery.data ?? []
  const institutionsQuery = useInstitutions(isModuleEnabled)
  const institutions = institutionsQuery.data ?? []
  const moneyDisplay = {
    currency: config.baseCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }
  const displaySheet = useSheetParam(FINANCE_SHEET_KEYS.financeSettingsDisplay)
  const monthSheet = useSheetParam(FINANCE_SHEET_KEYS.financeSettingsMonth)
  const movementsSheet = useSheetParam(
    FINANCE_SHEET_KEYS.financeSettingsMovements
  )
  const fixedIncomeSheet = useSheetParam(
    FINANCE_SHEET_KEYS.financeSettingsFixedIncome
  )
  const subscriptionsSheet = useSheetParam(
    FINANCE_SHEET_KEYS.financeSettingsSubscriptions
  )
  const notificationsSheet = useSheetParam(
    FINANCE_SHEET_KEYS.financeSettingsNotifications
  )
  const wipeSheet = useSheetParam(SETTINGS_SHEET_KEYS.wipeData)
  const settingsSheets: Record<FinanceSettingsSheetId, SheetControl> = {
    display: displaySheet,
    month: monthSheet,
    movements: movementsSheet,
    fixedIncome: fixedIncomeSheet,
    subscriptions: subscriptionsSheet,
    notifications: notificationsSheet,
  }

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

  const describeSheet = (id: FinanceSettingsSheetId): string | undefined => {
    switch (id) {
      case "display":
        return FINANCE_DASHBOARD_PERIOD_OPTIONS.find(
          (option) => option.value === config.dashboardPeriod
        )?.label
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
        const active = Object.values(config.notifications).filter(
          Boolean
        ).length
        return `${active} de ${Object.keys(config.notifications).length} activas`
      }
    }
  }

  const onSubmit = submitForm(async (values) => {
    await updateConfig(
      {
        weekStartsOn: Number(values.weekStartsOn) as 0 | 1,
        dashboardPeriod: values.dashboardPeriod,
        display: {
          showCents: values.showCents,
          compactNumbers: values.compactNumbers,
        },
        amountEntry: values.amountEntry,
        defaultAccountId: values.defaultAccountId || null,
        monthStartDay: Number(values.monthStartDay),
        reminders: {
          cardDueDaysBefore: Number(values.cardDueDaysBefore),
        },
        fixedIncome: {
          enabled: values.fixedIncomeEnabled,
          amount: Number(values.fixedIncomeAmount) || 0,
          frequency: values.fixedIncomeFrequency,
          payDays: parsePayDays(values.fixedIncomePayDays),
          accountId: values.fixedIncomeAccountId || null,
        },
        subscriptions: subscriptionsPatchFromFormValues(values),
        notifications: {
          budgetAlerts: values.budgetAlerts,
          aiSuggestions: values.aiSuggestions,
          transactionDetected: values.transactionDetected,
          monthlyReport: values.monthlyReport,
          weeklySummary: values.weeklySummary,
          cardDueDate: values.cardDueDate,
          unusualExpense: values.unusualExpense,
          recurringAlerts: values.recurringAlerts,
          subscriptionReminders: values.subscriptionReminders,
          priceIncreaseAlerts: values.priceIncreaseAlerts,
          balanceIntegrity: values.balanceIntegrity,
        },
        reports: {
          weeklySummaryDay: Number(values.weeklySummaryDay),
        },
      },
      { isEnabled: moduleEnable.pendingEnabled }
    )
    moduleEnable.markSaved()
    appToast.success({
      text1: "Finanzas actualizadas",
      text2: "La configuración de la app se guardó.",
    })
    onDone()
  })

  const sheetIds = Object.keys(
    FINANCE_SETTINGS_SHEETS
  ) as FinanceSettingsSheetId[]

  return (
    <FormShell
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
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

      <section className="flex flex-col gap-2">
        <h2 className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Accesos
        </h2>
        <Card className="gap-0 bg-card p-1">
          <ItemGroup className="gap-0 divide-y divide-border/60">
            {ACCESS_ROWS.map(
              ({ key, label, description, icon: Icon, href }) => (
                <Item
                  key={key}
                  variant="plain"
                  className="min-h-[52px] px-3 py-3"
                  render={
                    <button type="button" onClick={() => router.push(href)} />
                  }
                >
                  <ItemMedia
                    className="size-9 rounded-md"
                    style={{ backgroundColor: `${MODULE_ACCENT}20` }}
                  >
                    <Icon
                      className="size-4.5"
                      style={{ color: MODULE_ACCENT }}
                    />
                  </ItemMedia>
                  <ItemContent className="gap-0.5">
                    <ItemTitle className="text-sm font-normal md:text-base">
                      {label}
                    </ItemTitle>
                    <ItemDescription className="text-xs">
                      {description}
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <ChevronRightIcon className="size-4.5 text-muted-foreground" />
                  </ItemActions>
                </Item>
              )
            )}
          </ItemGroup>
        </Card>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Configuración
        </h2>
        <Card className="gap-0 bg-card p-1">
          <ItemGroup className="gap-0 divide-y divide-border/60">
            {sheetIds.map((id) => {
              const sheet = FINANCE_SETTINGS_SHEETS[id]
              const SheetIcon = sheet.icon
              return (
                <Item
                  key={id}
                  variant="plain"
                  className="min-h-[52px] px-3 py-3"
                  render={
                    <button
                      type="button"
                      onClick={() => settingsSheets[id].setOpen(true)}
                    />
                  }
                >
                  <ItemMedia
                    className="size-9 rounded-md"
                    style={{ backgroundColor: `${MODULE_ACCENT}20` }}
                  >
                    <SheetIcon
                      className="size-4.5"
                      style={{ color: MODULE_ACCENT }}
                    />
                  </ItemMedia>
                  <ItemContent className="gap-0.5">
                    <ItemTitle className="text-sm font-normal md:text-base">
                      {sheet.title}
                    </ItemTitle>
                    <ItemDescription className="text-xs">
                      {sheet.description}
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <ItemValue className="max-w-[40vw] truncate text-xs md:max-w-[14rem] md:text-right">
                      {describeSheet(id)}
                    </ItemValue>
                    <ChevronRightIcon className="size-4.5 text-muted-foreground" />
                  </ItemActions>
                </Item>
              )
            })}
          </ItemGroup>
        </Card>
      </section>

      <FinanceIntegritySettingsSection
        enabled={isModuleEnabled}
        display={{
          currency: config.baseCurrency,
          showCents: config.display.showCents,
          compactNumbers: config.display.compactNumbers,
          locale: formatLocale,
        }}
      />

      {branchesQuery.isPending ? null : branchesQuery.isError ? (
        <ErrorState
          message="No se pudieron cargar las ramas de datos de Finanzas."
          onRetry={() => void branchesQuery.refetch()}
          isRetrying={branchesQuery.isFetching}
        />
      ) : financeBranches.length > 0 ? (
        <section className="flex flex-col gap-2">
          <div className="flex min-w-0 flex-col gap-0.5 px-1">
            <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Zona de peligro
            </h2>
            <p className="text-xs text-muted-foreground">
              Borra solo las ramas de Finanzas que elijas. La cuenta y sus
              preferencias se conservan.
            </p>
          </div>
          <Card className="gap-0 bg-card p-1">
            <ItemGroup className="gap-0">
              <Item
                variant="plain"
                className="min-h-[52px] px-3 py-3"
                render={
                  <button
                    type="button"
                    onClick={() => wipeSheet.setOpen(true)}
                  />
                }
              >
                <ItemMedia
                  className="size-9 rounded-md"
                  style={{
                    backgroundColor: `${SETTINGS_REGISTRY.danger.accent}20`,
                  }}
                >
                  <Trash2 className="size-4.5 text-destructive" />
                </ItemMedia>
                <ItemContent className="gap-0.5">
                  <ItemTitle className="text-sm font-normal text-destructive md:text-base">
                    Vaciar datos de Finanzas
                  </ItemTitle>
                  <ItemDescription className="text-xs">
                    Elige qué ramas vaciar: movimientos y saldos, productos,
                    planificación, y comercios y categorías.
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <ChevronRightIcon className="size-4.5 text-muted-foreground" />
                </ItemActions>
              </Item>
            </ItemGroup>
          </Card>
        </section>
      ) : null}

      <FinanceSettingsSheet
        id="display"
        open={displaySheet.open}
        onOpenChange={displaySheet.setOpen}
      >
        <DisplaySection control={control} baseCurrency={config.baseCurrency} />
      </FinanceSettingsSheet>

      <FinanceSettingsSheet
        id="month"
        open={monthSheet.open}
        onOpenChange={monthSheet.setOpen}
      >
        <FinancialMonthSection control={control} />
      </FinanceSettingsSheet>

      <FinanceSettingsSheet
        id="movements"
        open={movementsSheet.open}
        onOpenChange={movementsSheet.setOpen}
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
        open={fixedIncomeSheet.open}
        onOpenChange={fixedIncomeSheet.setOpen}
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
        open={subscriptionsSheet.open}
        onOpenChange={subscriptionsSheet.setOpen}
      >
        <SubscriptionsSection control={control} />
      </FinanceSettingsSheet>

      <FinanceSettingsSheet
        id="notifications"
        open={notificationsSheet.open}
        onOpenChange={notificationsSheet.setOpen}
      >
        <NotificationsSection control={control} />
      </FinanceSettingsSheet>

      <WipeDataSheet
        open={wipeSheet.open}
        onOpenChange={wipeSheet.setOpen}
        email={profileQuery.data?.email ?? ""}
        app={DATA_APP.FINANCE}
        title="Vaciar datos de Finanzas"
        description="Elige las ramas de Finanzas que quieres vaciar. La cuenta se conserva."
      />
    </FormShell>
  )
}
