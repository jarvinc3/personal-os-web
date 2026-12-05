"use client"

import { formatCalendarDate } from "@/src/modules/finance/shared/lib/ledger/ledger-form"
import { FinanceDateField } from "@/src/modules/finance/shared/components/forms/date-field"
import { FinanceSuggestionRow } from "@/src/modules/finance/shared/components/forms/form-blocks"
import { FinanceMoneyField } from "@/src/modules/finance/shared/components/forms/money-field"
import { DestinationPickerSheet } from "@/src/modules/finance/shared/components/pickers/destination-picker-sheet"
import { DestinationTrigger } from "@/src/modules/finance/shared/components/pickers/destination-trigger"
import { FinanceCurrencyPickerSheet } from "@/src/modules/finance/shared/components/pickers/finance-currency-picker-sheet"
import { CATALOG_NONE } from "@/src/modules/finance/shared/constants/catalog"
import {
  useCreateSavingsGoal,
  useUpdateSavingsGoal,
} from "@/src/modules/finance/shared/hooks/planning/use-savings-goals"
import { useAccounts } from "@/src/modules/finance/shared/hooks/accounts/use-accounts"
import { useDiscardChanges } from "@/src/modules/finance/shared/hooks/forms/use-discard-changes"
import { useFinanceEnabled } from "@/src/modules/finance/shared/hooks/query/use-finance-enabled"
import { useInstitutions } from "@/src/modules/finance/shared/hooks/accounts/use-institutions"
import { financeErrorMessage } from "@/src/modules/finance/shared/lib/query/finance-error"
import { formatFinanceMoney } from "@/src/modules/finance/shared/lib/money/money"
import {
  formatPlanningDate,
  monthlySavingsSuggestion,
} from "@/src/modules/finance/shared/lib/planning/planning-lists"
import {
  encodeLedgerTarget,
  splitLedgerTarget,
} from "@/src/modules/finance/shared/lib/ledger/ledger-payloads"
import { todayDateInput } from "@/src/modules/finance/shared/lib/ledger/ledger-form"
import { buildSavingsGoalBody } from "@/src/modules/finance/shared/lib/planning/planning-payloads"
import type { FinanceSavingsGoal } from "@/src/modules/finance/shared/types/entities.types"
import { SheetBody } from "@/src/shared/components/sheets/sheet-body"
import { SheetHeader } from "@/src/shared/components/sheets/sheet-header"
import { SHEET_FOOTER_CLASS } from "@/src/shared/components/sheets/sheet-layout"
import { FINANCE_SHEET_KEYS } from "@/src/modules/finance/shared/constants/sheet-keys"
import { SheetHelpAction } from "@/src/modules/help"
import { Button } from "@/src/shared/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
} from "@/src/shared/components/ui/drawer"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/src/shared/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/components/ui/input-group"
import { Spinner } from "@/src/shared/components/ui/spinner"
import { SummarySection } from "@/src/shared/components/data-display/summary"
import { appToast } from "@/src/shared/lib/feedback/app-toast"
import { createSheetSubmit } from "@/src/shared/lib/interaction/sheet-form"
import { usePicker } from "@/src/shared/hooks/use-picker"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  CircleAlert,
  NotebookPenIcon,
  PiggyBankIcon,
  TargetIcon,
  XIcon,
} from "lucide-react"
import { useEffect, useMemo } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import {
  savingsGoalSchema,
  type SavingsGoalFormValues,
} from "@/src/modules/finance/savings-goals/lib/savings-goal-form"

function toFormValues(
  goal: FinanceSavingsGoal | null,
  defaultCurrency: string
): SavingsGoalFormValues {
  return {
    name: goal?.name ?? "",
    description: goal?.description ?? "",
    targetAmount: goal?.targetAmount ?? "",
    accountId: goal?.accountId ?? "",
    mode: goal?.mode ?? "EARMARK",
    currentAmount: goal?.currentAmount ?? "",
    currency: goal?.currency ?? defaultCurrency,
    targetDate: formatPlanningDate(goal?.targetDate),
  }
}

type SavingsGoalSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  goal: FinanceSavingsGoal | null
  defaultCurrency: string
  pending?: boolean
}

export function SavingsGoalSheet({
  open,
  onOpenChange,
  goal,
  defaultCurrency,
  pending = false,
}: SavingsGoalSheetProps) {
  const isEdit = Boolean(goal)
  const createMutation = useCreateSavingsGoal()
  const updateMutation = useUpdateSavingsGoal()
  const isPending = createMutation.isPending || updateMutation.isPending
  const accountsQuery = useAccounts(open)
  const institutionsQuery = useInstitutions(open)
  const activeAccounts = (accountsQuery.data ?? []).filter(
    (account) => account.isActive
  )
  const institutions = institutionsQuery.data ?? []

  const {
    control,
    getValues,
    handleSubmit,
    reset,
    setValue,
    trigger,
    formState: { errors, isDirty },
  } = useForm<SavingsGoalFormValues>({
    resolver: zodResolver(savingsGoalSchema),
    defaultValues: toFormValues(goal, defaultCurrency),
  })

  const { requestOpenChange, discardChangesDialog } = useDiscardChanges({
    isDirty,
    onOpenChange,
  })
  const currency = useWatch({ control, name: "currency" })
  const targetAmount = useWatch({ control, name: "targetAmount" })
  const currentAmount = useWatch({ control, name: "currentAmount" })
  const targetDate = useWatch({ control, name: "targetDate" })
  const { config, formatLocale } = useFinanceEnabled()
  const display = {
    currency: currency || defaultCurrency,
    showCents: config.display.showCents,
    compactNumbers: config.display.compactNumbers,
    locale: formatLocale,
  }
  const suggestion = monthlySavingsSuggestion({
    targetAmount,
    currentAmount,
    targetDate,
    now: new Date(),
  })
  const { picker, openPicker, closeHandlerFor } = usePicker<
    "none" | "currency" | "account"
  >("none")

  useEffect(() => {
    if (open) {
      reset(toFormValues(goal, defaultCurrency))
    }
  }, [open, goal, defaultCurrency, reset])

  useEffect(() => {
    if (!open || getValues("accountId")) {
      return
    }
    const firstAccount = (accountsQuery.data ?? []).find(
      (account) => account.isActive
    )
    if (firstAccount) {
      setValue("accountId", firstAccount.id, { shouldValidate: true })
    }
  }, [open, accountsQuery.data, getValues, setValue])

  const submitForm = useMemo(
    () => createSheetSubmit(handleSubmit),
    [handleSubmit]
  )

  const onSubmit = submitForm(async (values) => {
    const payload = buildSavingsGoalBody(values, { isUpdate: isEdit })
    if (!payload.ok) {
      appToast.error({ text1: payload.error })
      return
    }
    try {
      if (goal) {
        await updateMutation.mutateAsync({ id: goal.id, body: payload.body })
        appToast.success({ text1: "Meta actualizada" })
      } else {
        await createMutation.mutateAsync(payload.body)
        appToast.success({ text1: "Meta creada" })
      }
      onOpenChange(false)
    } catch (error) {
      appToast.error({ text1: financeErrorMessage(error) })
    }
  })

  return (
    <>
      <Drawer open={open} onOpenChange={requestOpenChange}>
        <DrawerContent>
          <SheetHeader
            title={isEdit ? "Editar meta" : "Nueva meta"}
            description="Se marca como completada cuando lo ahorrado alcanza la meta."
            pending={pending}
            actions={<SheetHelpAction sheetKey={FINANCE_SHEET_KEYS.savings} />}
          />
          <SheetBody pending={pending}>
            <SummarySection title="Meta de ahorro" icon={PiggyBankIcon}>
              {goal ? (
                <FieldDescription className="text-xs">
                  {goal.isCompleted ? "Completada" : "En curso"}
                  {goal.isCompleted && goal.completedAt
                    ? ` · ${formatCalendarDate(goal.completedAt, display.locale)}`
                    : ""}
                </FieldDescription>
              ) : null}
              <Controller
                control={control}
                name="name"
                render={({ field }) => (
                  <Field
                    data-invalid={errors.name ? true : undefined}
                    className="gap-0.5"
                  >
                    <FieldLabel
                      htmlFor="goal-name"
                      className="pl-2 text-sm text-muted-foreground"
                    >
                      Nombre
                    </FieldLabel>
                    <InputGroup className="h-10 overflow-hidden px-1">
                      <InputGroupAddon align="inline-start">
                        <TargetIcon className="text-muted-foreground" />
                      </InputGroupAddon>
                      <InputGroupInput
                        id="goal-name"
                        value={field.value}
                        onChange={(event) => field.onChange(event.target.value)}
                        onBlur={field.onBlur}
                        placeholder=""
                        aria-invalid={errors.name ? true : undefined}
                      />
                    </InputGroup>
                    {errors.name?.message ? (
                      <FieldError>{errors.name.message}</FieldError>
                    ) : null}
                  </Field>
                )}
              />
              <Controller
                control={control}
                name="accountId"
                render={({ field }) => (
                  <Field className="gap-1">
                    <FieldLabel className="text-sm text-muted-foreground">
                      Cuenta de ahorro
                    </FieldLabel>
                    <DestinationTrigger
                      destination={
                        field.value
                          ? encodeLedgerTarget("account", field.value)
                          : CATALOG_NONE
                      }
                      accounts={activeAccounts}
                      cards={[]}
                      display={display}
                      placeholder="Elige la cuenta"
                      onClick={() => openPicker("account")}
                    />
                    {errors.accountId?.message ? (
                      <FieldError>{errors.accountId.message}</FieldError>
                    ) : null}
                  </Field>
                )}
              />
              <FieldDescription className="text-xs">
                Elige la cuenta donde guardas este dinero.
              </FieldDescription>
            </SummarySection>

            <SummarySection title="Progreso" icon={TargetIcon}>
              <Controller
                control={control}
                name="targetAmount"
                render={({ field }) => (
                  <FinanceMoneyField
                    calculatorKey="savings-goal-target"
                    label="Meta"
                    amount={field.value}
                    onAmountChange={field.onChange}
                    onAmountCommit={(next) => {
                      field.onChange(next)
                      void trigger("targetAmount")
                    }}
                    onAmountBlur={field.onBlur}
                    amountError={errors.targetAmount?.message}
                    currency={currency || defaultCurrency}
                    onCurrencyPress={() => openPicker("currency")}
                  />
                )}
              />
              <Controller
                control={control}
                name="currentAmount"
                render={({ field }) => (
                  <FinanceMoneyField
                    calculatorKey="savings-goal-saved"
                    label="Ahorrado"
                    amount={field.value}
                    onAmountChange={field.onChange}
                    onAmountCommit={(next) => {
                      field.onChange(next)
                      void trigger("currentAmount")
                    }}
                    onAmountBlur={field.onBlur}
                    amountError={errors.currentAmount?.message}
                    currency={currency || defaultCurrency}
                    disabled={isEdit}
                  />
                )}
              />
              <Controller
                control={control}
                name="targetDate"
                render={({ field }) => (
                  <FinanceDateField
                    label="Fecha objetivo"
                    value={field.value}
                    onChange={field.onChange}
                    minDate={todayDateInput()}
                    minYear={new Date().getFullYear()}
                    optional
                  />
                )}
              />
              {suggestion ? (
                <FinanceSuggestionRow>
                  {`${formatFinanceMoney(suggestion.monthlyAmount, display)} / mes · ${suggestion.months} meses · ${Math.round(suggestion.coveredPct)}% cubierto`}
                </FinanceSuggestionRow>
              ) : null}
            </SummarySection>

            <SummarySection
              title="Detalles opcionales"
              icon={CircleAlert}
              collapsible
            >
              <Controller
                control={control}
                name="description"
                render={({ field }) => (
                  <Field
                    data-invalid={errors.description ? true : undefined}
                    className="gap-0.5"
                  >
                    <FieldLabel
                      htmlFor="goal-description"
                      className="pl-2 text-sm text-muted-foreground"
                    >
                      Descripción
                    </FieldLabel>
                    <InputGroup className="h-10 overflow-hidden px-1">
                      <InputGroupAddon align="inline-start">
                        <NotebookPenIcon className="text-muted-foreground" />
                      </InputGroupAddon>
                      <InputGroupInput
                        id="goal-description"
                        value={field.value}
                        onChange={(event) => field.onChange(event.target.value)}
                        onBlur={field.onBlur}
                        aria-invalid={errors.description ? true : undefined}
                      />
                    </InputGroup>
                    {errors.description?.message ? (
                      <FieldError>{errors.description.message}</FieldError>
                    ) : null}
                  </Field>
                )}
              />
            </SummarySection>
          </SheetBody>
          {!pending ? (
            <DrawerFooter className={SHEET_FOOTER_CLASS}>
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => requestOpenChange(false)}
              >
                <XIcon className="size-4 shrink-0" aria-hidden="true" />
                Cancelar
              </Button>
              <Button
                type="button"
                disabled={isPending}
                className="flex-1"
                onClick={onSubmit}
              >
                {isPending ? <Spinner data-icon="inline-start" /> : null}
                Guardar
              </Button>
            </DrawerFooter>
          ) : null}
        </DrawerContent>
        <FinanceCurrencyPickerSheet
          open={picker === "currency"}
          onOpenChange={closeHandlerFor("currency")}
          value={currency || defaultCurrency}
          onSelect={(next) =>
            setValue("currency", next, { shouldValidate: true })
          }
        />

        <DestinationPickerSheet
          open={picker === "account"}
          onOpenChange={closeHandlerFor("account")}
          institutions={institutions}
          accounts={activeAccounts}
          cards={[]}
          display={display}
          accountsOnly
          onSelect={(next) =>
            setValue("accountId", splitLedgerTarget(next).accountId ?? "", {
              shouldValidate: true,
            })
          }
        />
      </Drawer>

      {discardChangesDialog}
    </>
  )
}
